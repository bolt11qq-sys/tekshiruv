/* Ziyrak: saqlash. Hisobda (claude db, faqat shu odamga ko'rinadi), bo'lmasa shu qurilmada. */
window.Z = window.Z || {};
{
const LS = 'ziyrak.v1';
const blank = () => ({ profile: { start: '2027-01-04', loci: [], shapes: Z.SHAPES.slice() }, days: {}, tests: {}, pend: [], srs: { cards: [] } });
let S = blank(), db = null, col = null, uid = null;
Z.mode = 'local';
try { const raw = localStorage.getItem(LS); if (raw) { S = Object.assign(blank(), JSON.parse(raw)); if (!S.srs || !Array.isArray(S.srs.cards)) S.srs = { cards: [] }; if (!Array.isArray(S.pend)) S.pend = []; } } catch (e) {}
Z.S = () => S;

const docKey = (kind, key) => kind == 'day' ? 'd-' + key : kind == 'test' ? 't-' + key : kind;
const docVal = (kind, key) => kind == 'day' ? S.days[key] : kind == 'test' ? S.tests[key] : kind == 'pend' ? { list: S.pend } : kind == 'srs' ? { cards: (S.srs && S.srs.cards) || [] } : S.profile;
const timers = {};
Z.save = (kind, key) => {
  try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {}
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
Z.replaceAll = (obj) => { S = Object.assign(blank(), obj); if (!S.srs || !Array.isArray(S.srs.cards)) S.srs = { cards: [] }; if (!Array.isArray(S.pend)) S.pend = []; Z.saveAll(); };
Z.wipe = async () => {
  const old = S; S = blank();
  try { localStorage.removeItem(LS); } catch (e) {}
  if (col) {
    const ids = ['profile', 'pend', 'srs', ...Object.keys(old.days).map(k => 'd-' + k), ...Object.keys(old.tests).map(k => 't-' + k)];
    for (const id of ids) { try { await db.doc(col + '/' + id).delete(); } catch (e) {} }
  }
};

/* connect to the account store when the page runs inside Claude */
Z.connect = async (onData) => {
  try {
    if (!window.claude || !claude.use) return;
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    db = d; uid = id;
    const path = 'data/users/' + id;
    const snap = await new Promise((res, rej) => { const t = setTimeout(() => rej('vaqt'), 10000); db.collection(path).get().then(s => { clearTimeout(t); res(s); }, e => { clearTimeout(t); rej(e); }); });
    col = path; Z.mode = 'account';
    if (!snap.docs.length) {
      if (snap.metadata && snap.metadata.fromCache) return; // not sure it's empty: don't overwrite
      if (Object.keys(S.days).length || Object.keys(S.tests).length) Z.saveAll(); // move this device's data up
      return;
    }
    const n = blank();
    for (const s of snap.docs) {
      const k = s.id, v = s.data();
      if (k == 'profile') n.profile = Object.assign(n.profile, v);
      else if (k == 'pend') n.pend = v.list || [];
      else if (k == 'srs') n.srs = { cards: v.cards || [] };
      else if (k.startsWith('d-')) n.days[k.slice(2)] = v;
      else if (k.startsWith('t-')) n.tests[k.slice(2)] = v;
    }
    // keep anything newer that exists only on this device
    for (const k in S.days) if (!n.days[k] || (S.days[k].ts || 0) > (n.days[k].ts || 0)) { n.days[k] = S.days[k]; setTimeout(() => Z.save('day', k)); }
    for (const k in S.tests) if (!n.tests[k] || (S.tests[k].ts || 0) > (n.tests[k].ts || 0)) { n.tests[k] = S.tests[k]; setTimeout(() => Z.save('test', k)); }
    if (!snap.docs.some(x => x.id == 'srs') && S.srs && S.srs.cards && S.srs.cards.length) { n.srs = S.srs; setTimeout(() => Z.save('srs')); }
    S = n;
    try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {}
    onData && onData();
  } catch (e) { col = null; Z.mode = 'local'; }
};
}
