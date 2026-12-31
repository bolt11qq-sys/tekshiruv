/* Ziyrak: saqlash. Hisobda (claude db, faqat shu odamga ko'rinadi), bo'lmasa shu qurilmada. */
window.Z = window.Z || {};
{
const LS = 'ziyrak.v1';
const blank = () => ({ profile: { start: '2027-01-04', loci: [], shapes: Z.SHAPES.slice() }, days: {}, tests: {}, pend: [], pendDone: [], srs: { cards: [] } });
const load = o => { const s = Object.assign(blank(), o); if (!s.srs || !Array.isArray(s.srs.cards)) s.srs = { cards: [] }; if (!Array.isArray(s.pend)) s.pend = []; if (!Array.isArray(s.pendDone)) s.pendDone = []; return s; };
let S = blank(), db = null, col = null;
Z.mode = 'local';
try { const raw = localStorage.getItem(LS); if (raw) S = load(JSON.parse(raw)); } catch (e) {}
Z.S = () => S;
const keepLocal = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };

/* profile.fts: when each profile field last changed, so two devices can be merged field by field */
const snapOf = p => { const o = {}; for (const k in p) if (k != 'fts') o[k] = JSON.stringify(p[k]); return o; };
let snap = snapOf(S.profile);
const stamp = () => {
  const p = S.profile, n = snapOf(p), t = Date.now(); p.fts = p.fts || {};
  for (const k of new Set([...Object.keys(snap), ...Object.keys(n)])) if (snap[k] !== n[k]) p.fts[k] = t;
  snap = n;
};

const docKey = (kind, key) => kind == 'day' ? 'd-' + key : kind == 'test' ? 't-' + key : kind;
const docVal = (kind, key) => kind == 'day' ? S.days[key] : kind == 'test' ? S.tests[key] : kind == 'pend' ? { list: S.pend, done: S.pendDone } : kind == 'srs' ? { cards: S.srs.cards, del: S.srs.del || {} } : S.profile;
const timers = {};
Z.save = (kind, key) => {
  if (kind == 'profile') stamp();
  keepLocal();
  if (!col) return;
  const id = docKey(kind, key);
  clearTimeout(timers[id]);
  timers[id] = setTimeout(() => {
    const v = docVal(kind, key);
    const d = db.doc(col + '/' + id);
    (v == null ? d.delete() : d.set(JSON.parse(JSON.stringify(v)))).catch(() => {});
  }, 350);
};
Z.saveAll = () => {
  Z.save('profile'); Z.save('pend'); Z.save('srs');
  Object.keys(S.days).forEach(k => Z.save('day', k));
  Object.keys(S.tests).forEach(k => Z.save('test', k));
};
/* finished or replaced recalls: ids are remembered, so another device does not bring them back */
Z.dropPend = ids => { S.pend = S.pend.filter(x => !ids.includes(x.id)); S.pendDone = [...new Set([...S.pendDone, ...ids])].slice(-400); Z.save('pend'); };

const removeDocs = async ids => { for (const id of ids) { try { await db.doc(col + '/' + id).delete(); } catch (e) {} } };
/* restore a backup: everything older, here and in the account, is replaced (profile.resetAt marks the moment) */
Z.replaceAll = async obj => {
  const old = S; S = load(obj); S.profile.resetAt = Date.now(); snap = snapOf(S.profile); keepLocal();
  if (col) await removeDocs([...Object.keys(old.days).filter(k => !S.days[k]).map(k => 'd-' + k), ...Object.keys(old.tests).filter(k => !S.tests[k]).map(k => 't-' + k)]);
  Z.saveAll();
};
Z.wipe = async () => {
  const old = S; S = blank(); S.profile.resetAt = Date.now(); snap = snapOf(S.profile); keepLocal();
  if (col) await removeDocs(['pend', 'srs', ...Object.keys(old.days).map(k => 'd-' + k), ...Object.keys(old.tests).map(k => 't-' + k)]);
  Z.save('profile');
};

/* ---------- merging this device with the account ---------- */
/* objects are updated in place: an open sheet or a running drill may be holding them */
const into = (t, s) => { if (t === s) return t; for (const k of Object.keys(t)) delete t[k]; return Object.assign(t, s); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const UNION = ['xSeen', 'lessonsSeen', 'repSeen', 'pauseSeen'];
const filled = v => Array.isArray(v) && v.some(x => x && (!x.loci || x.loci.length));
const lvAge = x => { const h = (x && x.hist) || []; return [(x && x.t) || 0, h.length ? h[h.length - 1].d : '', h.length]; };
const later = (a, b) => { const x = lvAge(a), y = lvAge(b); for (let i = 0; i < x.length; i++) if (x[i] != y[i]) return x[i] > y[i]; return false; };
const mergeProfile = (r, l) => {
  const out = {}, rf = r.fts || {}, lf = l.fts || {};
  for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) {
    const a = r[k], b = l[k]; let v;
    if (k == 'fts') { v = { ...rf }; for (const f in lf) v[f] = Math.max(v[f] || 0, lf[f]); }
    else if (k == 'lv') { v = { ...(a || {}) }; for (const s in b || {}) if (!v[s] || later(b[s], v[s])) v[s] = b[s]; }
    else if (UNION.includes(k)) v = [...new Set([...(a || []), ...(b || [])])].slice(-60);
    else if (k == 'xStart') v = a && b ? (a < b ? a : b) : a || b;
    else if ((k == 'palaces' || k == 'loci') && filled(a) != filled(b)) v = filled(a) ? a : b;
    else v = (lf[k] || 0) > (rf[k] || 0) || (a === undefined && !rf[k]) ? b : a;
    if (v !== undefined) out[k] = v;
  }
  return out;
};
const mergeList = (loc, rem, newer) => {
  const out = loc.slice();
  for (const r of rem) { const l = out.find(x => x.id == r.id); if (!l) out.push(r); else if (!newer(l, r)) into(l, r); }
  return out;
};
const tsOf = v => Math.max((v && v.ts) || 0, (v && v.ts2) || 0);

/* connect to the account store when the page runs inside Claude */
Z.connect = async (onData) => {
  try {
    if (!window.claude || !claude.use) return;
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    db = d;
    const path = 'data/users/' + id;
    const got = await new Promise((res, rej) => { const t = setTimeout(() => rej('vaqt'), 10000); db.collection(path).get().then(s => { clearTimeout(t); res(s); }, e => { clearTimeout(t); rej(e); }); });
    col = path; Z.mode = 'account';
    if (!got.docs.length) {
      if (got.metadata && got.metadata.fromCache) return; // not sure it's empty: don't overwrite
      if (Object.keys(S.days).length || Object.keys(S.tests).length || S.pend.length || S.srs.cards.length || S.profile.fts) Z.saveAll(); // move this device's data up
      return;
    }
    const n = { profile: null, pend: null, srs: null, days: {}, tests: {} };
    for (const s of got.docs) {
      const k = s.id, v = s.data();
      if (k == 'profile') n.profile = v;
      else if (k == 'pend') n.pend = v;
      else if (k == 'srs') n.srs = v;
      else if (k.startsWith('d-')) n.days[k.slice(2)] = v;
      else if (k.startsWith('t-')) n.tests[k.slice(2)] = v;
    }
    let rp = n.profile, rl = (n.pend && n.pend.list) || [], rc = (n.srs && n.srs.cards) || [];
    // a restore or "delete all" on one side: older data on the other side is dropped
    const ra = (rp && rp.resetAt) || 0, la = S.profile.resetAt || 0, gone = [];
    if (la > ra) {
      rp = null; rl = rl.filter(p => p.made > la); rc = rc.filter(c => (c.ts || 0) > la);
      for (const [kind, pre] of [['days', 'd-'], ['tests', 't-']]) for (const k of Object.keys(n[kind])) if (tsOf(n[kind][k]) <= la) { delete n[kind][k]; if (!S[kind][k]) gone.push(pre + k); }
    } else if (ra > la) {
      into(S.profile, rp);
      S.pend = S.pend.filter(p => p.made > ra); S.srs.cards = S.srs.cards.filter(c => (c.ts || 0) > ra);
      for (const kind of ['days', 'tests']) for (const k of Object.keys(S[kind])) if (tsOf(S[kind][k]) <= ra) delete S[kind][k];
    }
    if (rp) into(S.profile, mergeProfile(rp, S.profile));
    snap = snapOf(S.profile);
    const push = [];
    for (const [kind, one] of [['days', 'day'], ['tests', 'test']]) {
      for (const k in n[kind]) { const l = S[kind][k]; if (!l) S[kind][k] = n[kind][k]; else if (tsOf(l) <= tsOf(n[kind][k])) into(l, n[kind][k]); }
      for (const k in S[kind]) if (!same(S[kind][k], n[kind][k])) push.push([one, k]);
    }
    S.pendDone = [...new Set([...((n.pend && n.pend.done) || []), ...S.pendDone])].slice(-400);
    S.pend = mergeList(S.pend, rl, (l, r) => (l.st || 0) > (r.st || 0)).filter(p => !S.pendDone.includes(p.id));
    const del = { ...((n.srs && n.srs.del) || {}) }; for (const k in S.srs.del || {}) del[k] = Math.max(del[k] || 0, S.srs.del[k]);
    S.srs.cards = mergeList(S.srs.cards, rc, (l, r) => (l.ts || 0) != (r.ts || 0) ? (l.ts || 0) > (r.ts || 0) : (l.n || 0) > (r.n || 0)).filter(c => !(del[c.id] > (c.ts || 0)));
    S.srs.del = del;
    keepLocal();
    await removeDocs(gone);
    if (!same(S.profile, n.profile)) Z.save('profile');
    if (!same(docVal('pend'), n.pend)) Z.save('pend');
    if (!same(docVal('srs'), n.srs)) Z.save('srs');
    push.forEach(([a, b]) => Z.save(a, b));
    onData && onData();
  } catch (e) { col = null; Z.mode = 'local'; }
};
}
