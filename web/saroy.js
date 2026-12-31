/* Ziyrak: Xotira saroyi 3.0.
   - Bir nechta saroy (3 tagacha, har birida 30 tagacha joy) va ularni boshqarish.
   - Har mashq uchun hozir takrorlash kutayotgan joylarga tegmaydigan saroy qismi tanlanadi, shunda eski va yangi ro'yxat aralashmaydi.
   - Joylash bitta-bitta yurib qilinadi: har joyga vaqt o'lchanadi, yuqori darajada vaqt chegarasi bor.
   - Eslash darajaga qarab oldinga, teskari yoki aralash tartibda.
   - Tekshirish kechirimli: kirill yozuvi, tutuq belgisi va bitta harf xatosi to'g'ri sanaladi, lekin belgilanadi.
   - Xatolar turi: bo'sh, boshqa joyga ko'chgan, eski ro'yxatdan aralashgan, noto'g'ri. Har joyning tarixi saqlanadi. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const R = Z.RUN;
const now = () => Date.now();
const MAXP = 3, MAXL = 30;

/* ---------- matching ---------- */
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: "'", ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h' };
const lat = s => String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, ch => CYR[ch] != null ? CYR[ch] : ch);
/* compare key: latin, no apostrophes, hyphens or spaces */
const key = s => lat(s).replace(/[ʻʼ‘’`´']/g, '').replace(/[^a-z0-9]/g, '');
Z.palKey = key;
const lev = (a, b) => {
  if (a == b) return 0; if (!a.length) return b.length; if (!b.length) return a.length;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1)); p = c; }
  return p[b.length];
};
Z.lev = lev;
/* 'ok' exact (ignoring script, apostrophes and spacing), 'near' one typo (two for long words), else null */
Z.palMatch = (typed, item) => {
  const a = key(typed), b = key(item); if (!a || !b) return null;
  if (a == b) return 'ok';
  const d = lev(a, b), L = Math.max(a.length, b.length);
  return (L >= 4 && d <= 1) || (L >= 8 && d <= 2) ? 'near' : null;
};
let WK = null;
const realWord = t => { if (!WK) WK = new Set([...(Z.WORDS || []), ...(Z.GROCERY || [])].map(key)); return WK.has(key(t)); };
/* check one recall sheet. answers[i] belongs to locus i. old = earlier items that once stood on the same loci */
Z.palCheck = (items, answers, old = []) => {
  const st = items.map((it, i) => {
    const t = (answers[i] || '').trim(); if (!t) return { s: 'blank' };
    const m = Z.palMatch(t, it); if (m == 'ok') return { s: 'ok' };
    const exact = x => Z.palMatch(t, x) == 'ok';
    const j = items.findIndex((x, k) => k != i && exact(x)); if (j >= 0) return { s: 'moved', j };
    const o = (old[i] || []).find(exact); if (o) return { s: 'old', o };
    // a typo is forgiven only when the typed text is not itself another real word
    if (m == 'near' && !realWord(t)) return { s: 'near' };
    const j2 = items.findIndex((x, k) => k != i && Z.palMatch(t, x)); if (j2 >= 0) return { s: 'moved', j: j2 };
    const o2 = (old[i] || []).find(x => Z.palMatch(t, x)); if (o2) return { s: 'old', o: o2 };
    return { s: 'wrong' };
  });
  const cnt = s => st.filter(x => x.s == s).length;
  return { st, ok: cnt('ok') + cnt('near'), near: cnt('near'), blank: cnt('blank'), moved: cnt('moved'), old: cnt('old'), wrong: cnt('wrong') };
};

/* ---------- palaces ---------- */
Z.palaces = () => {
  const pr = Z.S().profile;
  if (!Array.isArray(pr.palaces) || !pr.palaces.length) { pr.palaces = [{ id: 'p1', name: 'Uyim', loci: (pr.loci || []).filter(Boolean).slice(0, MAXL) }]; if (pr.palaces[0].loci.length) setTimeout(() => Z.save('profile')); }
  pr.palaces.forEach(p => { p.loci = (p.loci || []).map(x => String(x).trim()).filter(Boolean).slice(0, MAXL); });
  return pr.palaces;
};
const savePal = () => { const pr = Z.S().profile, P0 = Z.palaces(); pr.loci = P0[0].loci.slice(0, 20); Z.save('profile'); };
Z.savePalaces = savePal;
const lociSt = pid => { const pr = Z.S().profile; pr.lociSt = pr.lociSt || {}; return pr.lociSt[pid] || (pr.lociSt[pid] = []); };
Z.weakLoci = pid => lociSt(pid).map((x, i) => x && x.n >= 3 && x.ok / x.n < .5 ? i : -1).filter(i => i >= 0);
/* loci indexes still waiting for a review, per palace */
const busy = () => {
  const out = {}, P0 = Z.palaces();
  for (const p of Z.S().pend || []) {
    if (p.kind != 'palace') continue;
    const pid = p.pal || P0[0].id, off = p.off || 0, set = out[pid] || (out[pid] = new Set());
    (p.loci || []).forEach((_, i) => set.add(off + i));
  }
  return out;
};
Z.palBusy = busy;
/* pick the palace part to use: free of pending reviews first, then the one used longest ago */
Z.palPick = n => {
  const P0 = Z.palaces(), B = busy(), use = Z.S().profile.palUse || {};
  const cand = [];
  for (const p of P0) {
    if (p.loci.length < n) continue;
    const offs = new Set(); for (let o = 0; o + n <= p.loci.length; o += n) offs.add(o); offs.add(p.loci.length - n);
    for (const off of offs) {
      let clash = 0; for (let i = off; i < off + n; i++) if (B[p.id] && B[p.id].has(i)) clash++;
      cand.push({ p, off, clash, last: use[p.id + ':' + off] || 0 });
    }
  }
  if (!cand.length) return null;
  cand.sort((a, b) => a.clash - b.clash || a.last - b.last || a.off - b.off);
  return cand[0];
};
/* items that once stood on these loci and may still be in memory: pending lists and the last 14 days of results */
const oldOn = (pid, off, n) => {
  const P0 = Z.palaces(), out = Array.from({ length: n }, () => []);
  const add = (pal, o, items) => { if ((pal || P0[0].id) != pid) return; (items || []).forEach((it, i) => { const k = (o || 0) + i - off; if (k >= 0 && k < n) out[k].push(it); }); };
  (Z.S().pend || []).forEach(p => p.kind == 'palace' && add(p.pal, p.off, p.items));
  const since = Date.now() - 14 * 864e5;
  Object.values(Z.S().days || {}).forEach(d => (d.res || []).forEach(r => r.k == 'palace' && r.ts > since && add(r.pal, r.off, r.items)));
  return out;
};
Z.palOld = oldOn;
/* n items with no two alike (no shared 4-letter start, no 1-2 letter difference), avoiding items still in pending lists */
Z.palItems = (pool, n) => {
  const avoid = new Set((Z.S().pend || []).flatMap(p => p.kind == 'palace' ? (p.items || []).map(key) : []));
  const out = [];
  for (const w of Z.shuffle(pool)) {
    const k = key(w); if (avoid.has(k) && pool.length - avoid.size > n * 2) continue;
    if (out.some(x => { const y = key(x); return y.slice(0, 4) == k.slice(0, 4) || lev(y, k) <= 2; })) continue;
    out.push(w); if (out.length == n) break;
  }
  for (const w of Z.shuffle(pool)) { if (out.length >= n) break; if (!out.includes(w)) out.push(w); }
  return out;
};

/* ---------- palace manager (used in the drill and in Settings) ---------- */
Z.palaceManager = (host, opts = {}) => {
  const P0 = Z.palaces(); let cur = Math.min(opts.idx || 0, P0.length - 1);
  const draft = P0.map(p => ({ ...p, loci: p.loci.slice() }));
  const sugFor = i => i == 0 ? Z.LOCI : i == 1 ? Z.LOCI_B : [];
  function draw() {
    const p = draft[cur], weak = new Set(Z.weakLoci(p.id)), seen = {};
    const dup = p.loci.map(l => { const k = key(l); const d = k && seen[k]; seen[k] = 1; return !!d; });
    const st = lociSt(p.id);
    host.innerHTML = `<div class="pmtabs">${draft.map((x, i) => `<button class="chipbtn ${i == cur ? 'on' : ''}" data-tab="${i}">${esc(x.name || `${i + 1}-saroy`)}<small>${x.loci.length}</small></button>`).join('')}${draft.length < MAXP ? `<button class="chipbtn" data-new>${svg('home', 2, 15)}Yangi saroy</button>` : ''}</div>
    <label class="lbl">Saroy nomi</label><input class="inp" id="pmn" value="${esc(p.name || '')}" maxlength="30" placeholder="Masalan: Uyim, Ishxona, Bolalik uyim">
    <div class="row sp" style="margin:16px 0 6px"><b>Yo'l bo'ylab joylar</b><span class="mut num">${p.loci.length} / ${MAXL}</span></div>
    ${opts.need ? `<p class="mut" style="margin-bottom:8px">Bu mashq uchun kamida ${opts.need} ta joy kerak.</p>` : ''}
    <div class="pml">${p.loci.map((l, i) => `<div class="pmr ${dup[i] ? 'dup' : ''} ${weak.has(i) ? 'weak' : ''}"><span class="pmi">${i + 1}</span><input value="${esc(l)}" data-l="${i}" maxlength="40">
      <button class="pmb" data-up="${i}" aria-label="Yuqoriga" ${i ? '' : 'disabled'}>↑</button><button class="pmb" data-dn="${i}" aria-label="Pastga" ${i < p.loci.length - 1 ? '' : 'disabled'}>↓</button><button class="pmb del" data-rm="${i}" aria-label="O'chirish">${svg('x', 2.4, 14)}</button>
      ${dup[i] ? `<small>Bu joy yuqorida bor. Takror joy eslashni chalkashtiradi.</small>` : weak.has(i) ? `<small>Bu joyda ${st[i].n - st[i].ok} / ${st[i].n} marta unutildi. Aniqroq joyga almashtiring.</small>` : ''}</div>`).join('')}</div>
    <div class="col" style="margin-top:10px">${p.loci.length < MAXL ? `<button class="cta ghost sm" id="pma">${svg('home', 2, 16)}Joy qo'shish</button>` : ''}${sugFor(cur).some(x => !p.loci.includes(x)) && p.loci.length < MAXL ? `<button class="linkbtn" id="pms">Taklif qilingan joylar bilan to'ldirish</button>` : ''}</div>
    <div class="tip">${svg('spark', 2, 18)}<span>Yaxshi joy: har doim o'sha yerda turadi, boshqasiga o'xshamaydi va yo'l bo'ylab ketma-ket keladi. Har joyni bir soniya ko'z oldingizga keltirib ko'ring.</span></div>
    <div class="col" style="margin-top:14px"><button class="cta" id="pmv">${opts.save || 'Saqlash'}</button>${draft.length > 1 ? `<button class="linkbtn rose" id="pmx">Bu saroyni o'chirish</button>` : ''}</div>`;
    const sync = () => { p.name = $('#pmn', host).value.trim().slice(0, 30); $$('[data-l]', host).forEach(x => { p.loci[+x.dataset.l] = x.value; }); };
    $$('[data-tab]', host).forEach(b => b.onclick = () => { sync(); cur = +b.dataset.tab; draw(); });
    const nb = $('[data-new]', host); if (nb) nb.onclick = () => { sync(); const id = 'p' + (Math.max(0, ...draft.map(x => +String(x.id).slice(1) || 0)) + 1); draft.push({ id, name: draft.length == 1 ? 'Ishxona' : `${draft.length + 1}-saroy`, loci: [] }); cur = draft.length - 1; draw(); };
    $$('[data-up]', host).forEach(b => b.onclick = () => { sync(); const i = +b.dataset.up; [p.loci[i - 1], p.loci[i]] = [p.loci[i], p.loci[i - 1]]; draw(); Z.buzz(8); });
    $$('[data-dn]', host).forEach(b => b.onclick = () => { sync(); const i = +b.dataset.dn; [p.loci[i + 1], p.loci[i]] = [p.loci[i], p.loci[i + 1]]; draw(); Z.buzz(8); });
    $$('[data-rm]', host).forEach(b => b.onclick = () => { sync(); p.loci.splice(+b.dataset.rm, 1); draw(); });
    const add = $('#pma', host); if (add) add.onclick = () => { sync(); p.loci.push(''); draw(); const ins = $$('[data-l]', host); ins[ins.length - 1] && ins[ins.length - 1].focus(); };
    const sg = $('#pms', host); if (sg) sg.onclick = () => { sync(); for (const x of sugFor(cur)) { if (p.loci.length >= MAXL) break; if (!p.loci.some(l => key(l) == key(x))) p.loci.push(x); } draw(); };
    const px = $('#pmx', host); if (px) px.onclick = () => { draft.splice(cur, 1); cur = 0; draw(); };
    $('#pmv', host).onclick = () => {
      sync();
      draft.forEach(x => { x.loci = x.loci.map(l => String(l).trim()).filter(Boolean).slice(0, MAXL); x.name = x.name || 'Saroy'; });
      const d = draft.find(x => { const k = x.loci.map(key); return k.some((v, i) => k.indexOf(v) != i); });
      if (d) { cur = draft.indexOf(d); draw(); return Z.toast('Takror joylarni almashtiring'); }
      if (opts.need && !draft.some(x => x.loci.length >= opts.need)) { draw(); return Z.toast(`Kamida bitta saroyda ${opts.need} ta joy bo'lsin`); }
      const pr = Z.S().profile, ids = new Set(draft.map(x => x.id));
      // a palace whose loci changed order or names loses its per-locus history
      draft.forEach(x => { const old = P0.find(y => y.id == x.id); if (old && old.loci.join('|') != x.loci.join('|') && pr.lociSt && pr.lociSt[x.id]) pr.lociSt[x.id] = x.loci.map(l => { const j = old.loci.indexOf(l); return j >= 0 ? pr.lociSt[x.id][j] : null; }); });
      if (pr.lociSt) Object.keys(pr.lociSt).forEach(k => { if (!ids.has(k)) delete pr.lociSt[k]; });
      pr.palaces = draft; savePal(); Z.toast(`${draft.length} ta saroy saqlandi`); opts.done && opts.done();
    };
  }
  draw();
};
Z.palaceSheet = (done) => Z.sheet(`<div class="shhead">${Z.img('i-saroy', `<div class="ic">${svg('home', 2)}</div>`, 'shimg')}<div><div class="kick">3 tagacha saroy</div><h2 class="disp">Saroylarim</h2></div></div><div id="pmh"></div>`, s => Z.palaceManager($('#pmh', s), { done: () => { Z.closeSheet(); done && done(); } }));

/* ---------- the drill ---------- */
const HINT = ["Kattalashtiring: narsa joydan ham katta bo'lsin.", 'Harakatga keltiring: u sakraydi, aylanadi yoki yiqiladi.', 'Ovoz qo\'shing: u gapiradi, qichqiradi yoki jiringlaydi.', "Hid yoki ta'm qo'shing: kuygan, shirin, achchiq.", "Kulgili qiling: u kiyim kiygan yoki raqsga tushyapti.", "Joyning o'ziga bog'lang: narsa o'sha joyni buzadi yoki to'ldiradi.", "Rang bering: yorqin qizil, oltin yoki yaltiroq.", "O'zingizni qo'shing: siz unga tegasiz yoki undan qochasiz."];
const SR = [24, 72, 168];
function palace(P, c, fixedN, test) {
  const S = Z.S(), ad = !test && Z.adapt(c);
  const L = ad ? Z.lvl('palace', c) : Z.lvl('palace', c, { n: fixedN, sec: 0, order: 'fwd', label: '', force: 1 });
  const { n } = L.step, sec = L.step.sec ? (window.__PAL_SEC || L.step.sec) : 0, order = L.step.order || 'fwd';
  P.title(c.kick || (test ? '4-hafta sinovi' : 'Xotira saroyi'), test ? "Xarid ro'yxati" : `Xotira saroyi: ${n} joy`);
  const pick = Z.palPick(n);
  if (!pick) return manage();
  intro(pick);
  function manage() {
    P.busy = () => false;
    P.set(`<div class="art-slot">${Z.img('i-saroy', `<div class="bigic">${svg('home', 1.6)}</div>`)}</div><h2 class="disp center">Saroyingizni quring</h2><p class="sub center" style="margin:6px 0 14px">Uyingizda eshikdan boshlab yuradigan yo'lingizdagi ${n} ta aniq joyni tartib bilan yozing. Ilova taklif qilgan joylarni o'zingiznikiga almashtiring.</p><div id="pmh"></div>`, el => {
      Z.palaceManager($('#pmh', el), { need: n, save: 'Saroyni saqlash', done: () => { const pk = Z.palPick(n); if (pk) intro(pk); else manage(); } });
    });
  }
  function intro(pk) {
    P.busy = () => false;
    const { p, off, clash } = pk, loci = p.loci.slice(off, off + n), many = Z.palaces().length;
    const ordTxt = order == 'rev' ? 'oxiridan boshiga' : order == 'rand' ? 'aralash tartibda' : 'boshidan oxirigacha';
    P.set(`<div class="art-slot">${Z.img(test ? 'i-xarid' : 'i-saroy', `<div class="bigic">${svg('home', 1.6)}</div>`)}</div>${Z.badge(L)}
    <div class="palpick"><div><span class="mut">Saroy</span><b>${esc(p.name)}</b></div><div><span class="mut">Joylar</span><b class="num">${off + 1}-${off + n}</b></div><div><span class="mut">Eslash</span><b>${ordTxt}</b></div></div>
    <p class="sub center">${test ? "20 ta xarid ro'yxati. Har narsani saroyingizdagi joyga g'alati holatda joylang. Darhol va 24 soatdan keyin yozasiz." : `Yo'l bo'ylab bitta-bitta yurasiz: har joyda narsani g'alati, kulgili holatda tasavvur qiling.${sec ? ` Har joyga ${sec} soniya.` : ''}`}</p>
    ${clash ? `<div class="tip warn">${svg('spark', 2, 18)}<span>Bu joylarning ${clash} tasida eski ro'yxat hali takrorlash kutyapti. Tasvirlar aralashishi mumkin. ${many < MAXP ? "Ikkinchi saroy qo'shsangiz, ilova ularni navbat bilan ishlatadi." : ''}</span></div>` : ''}
    <button class="cta" id="go" style="margin-top:18px">${svg('play')}Joylashni boshlash</button><button class="linkbtn" id="pm" style="display:block;margin:12px auto 0">Saroylarim</button>`, el => {
      $('#go', el).onclick = () => walk(pk, loci, Z.palItems(test ? Z.GROCERY : Z.WORDS, n));
      $('#pm', el).onclick = () => Z.palaceSheet(() => { const pk2 = Z.palPick(n); pk2 ? intro(pk2) : manage(); });
    });
  }
  function walk(pk, loci, items) {
    P.busy = () => true;
    const enc = Array(n).fill(0), notes = Array(n).fill(''), t0 = now(); let i = 0, ti = now(), timer = null;
    const hints = Z.shuffle(HINT);
    const draw = () => {
      ti = now();
      P.set(`<div class="row sp"><span class="mut num">${i + 1} / ${n}</span><span class="mut">${esc(pk.p.name)}</span></div>
      <div class="pdots">${loci.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div>
      ${sec ? `<div class="drain" style="margin-top:10px"><span class="fill" id="dr"></span><span>Tasavvur qiling</span><b class="num" id="cl">${Z.msS(sec)}</b></div>` : ''}
      <div class="pcard"><div class="plo"><span>${pk.off + i + 1}-joy</span><b>${esc(loci[i])}</b></div><div class="parr">${svg('chev', 2.6, 18)}</div><div class="pit disp">${esc(items[i])}</div><p class="phint">${esc(hints[i % hints.length])}</p></div>
      ${sec ? '' : `<input class="inp" id="nt" maxlength="80" placeholder="Tasviringiz (ixtiyoriy)" value="${esc(notes[i])}" autocomplete="off">`}
      <div class="${i && !sec ? 'pair' : 'col'}" style="margin-top:14px">${i && !sec ? `<button class="cta ghost" id="pb">Orqaga</button>` : ''}<button class="cta" id="nx">${i < n - 1 ? 'Keyingi joy' : 'Yo\'l tugadi'}</button></div>`, el => {
        const nt = $('#nt', el);
        const go = d => { if (timer) P.clear(timer); enc[i] += now() - ti; if (nt) notes[i] = nt.value.trim(); i += d; if (i >= n) return review(); draw(); };
        $('#nx', el).onclick = () => { Z.buzz(8); go(1); };
        const pb = $('#pb', el); if (pb) pb.onclick = () => go(-1);
        if (nt) nt.onkeydown = e => { if (e.key == 'Enter') { e.preventDefault(); go(1); } };
        if (sec) timer = Z.drainTimer(P, el, sec, () => { timer = null; go(1); });
      });
    };
    draw();
    function review() {
      const studySec = Math.round((now() - t0) / 1000);
      if (sec) return recall(pk, loci, items, enc, notes, studySec);
      P.set(`<h2 class="disp">Yo'lni bir aylanib chiqing</h2><p class="sub" style="margin:6px 0 14px">Ko'zingizni yumib, saroy bo'ylab yana yuring. Har joyda tasvir ko'rinsa, tayyorsiz.</p>
      <div class="path">${loci.map((l, j) => `<div class="stop" style="animation-delay:${j * 40}ms"><i>${pk.off + j + 1}</i><span class="lo">${esc(l)}</span><b class="mut">?</b></div>`).join('')}</div><button class="cta" id="ok">Tayyorman</button>`, el => {
        $('#ok', el).onclick = () => recall(pk, loci, items, enc, notes, Math.round((now() - t0) / 1000));
      });
    }
  }
  function recall(pk, loci, items, enc, notes, studySec) {
    const idx = order == 'rev' ? loci.map((_, i) => n - 1 - i) : order == 'rand' ? Z.shuffle(loci.map((_, i) => i)) : loci.map((_, i) => i);
    const old = oldOn(pk.p.id, pk.off, n);
    Z.recallPalace(P, loci, items, order == 'rev' ? 'Oxiridan boshiga yuring' : order == 'rand' ? 'Joylar aralash tartibda' : "Yo'l bo'ylab yuring", (ok, det) => {
      const st = test ? [24] : c.mode == 'daily' ? SR : [];
      const id = st.length ? Z.addPend({ kind: 'palace', items, loci, label: test ? `${c.kick || '4-hafta sinovi'}: 24 soatdan keyin` : `Xotira saroyi: ${n} joy`, stages: st, src: c }) : undefined;
      if (id) { const pe = Z.S().pend.find(x => x.id == id); if (pe) { pe.pal = pk.p.id; pe.off = pk.off; } }
      const pr = Z.S().profile; pr.palUse = { ...(pr.palUse || {}), [pk.p.id + ':' + pk.off]: now() };
      const ls = lociSt(pk.p.id); det.hit.forEach((h, i) => { const j = pk.off + i, x = ls[j] || { n: 0, ok: 0 }; x.n++; x.ok += h; ls[j] = x; }); Z.save('profile');
      const r = { k: 'palace', n, ok, items, loci, ...det, enc: enc.map(x => Math.round(x / 100) / 10), notes: notes.filter(Boolean).length, studySec, order, sec, pal: pk.p.id, pname: pk.p.name, off: pk.off, test: test ? 1 : undefined, pend: id };
      P.finish(Z.lvDone(r, test ? null : L, ok / n));
    }, { idx, old, notes, off: pk.off });
  }
}

/* recall sheet: loci in the given order, answers checked kindly. then(ok, det) as before */
Z.recallPalace = (P, loci, items, title, then, o = {}) => {
  P.busy = () => true;
  const n = loci.length, idx = o.idx || loci.map((_, i) => i), off = o.off || 0;
  P.set(`<h2 class="disp">${title}</h2><p class="sub" style="margin:6px 0 12px">Har joyda nima turganini yozing. Bilmasangiz, bo'sh qoldiring.</p>
  <div class="loci rec">${idx.map((i, k) => `<label data-i="${i}"><span>${off + i + 1}</span><em>${esc(loci[i])}</em><input data-k="${k}" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="${k < n - 1 ? 'next' : 'done'}"></label>`).join('')}</div><button class="cta lil" id="ok">Tekshirish</button>`, el => {
    const ins = $$('input', el);
    ins.forEach((x, k) => x.onkeydown = e => { if (e.key == 'Enter') { e.preventDefault(); if (ins[k + 1]) ins[k + 1].focus(); else x.blur(); } });
    $('#ok', el).onclick = () => {
      const ans = Array(n).fill(''); ins.forEach((x, k) => { ans[idx[k]] = x.value; });
      const C = Z.palCheck(items, ans, o.old || []);
      const lab = { near: 'yaqin, bitta harf farqi', moved: 'boshqa joyniki', old: "eski ro'yxatdan", wrong: "noto'g'ri", blank: "bo'sh" };
      $$('label', el).forEach(lb => {
        const i = +lb.dataset.i, s = C.st[i]; lb.classList.add(s.s == 'ok' || s.s == 'near' ? 'hitt' : 'miss');
        if (s.s == 'near') lb.insertAdjacentHTML('beforeend', `<small class="nr">To'g'ri sanaldi: ${esc(items[i])}</small>`);
        else if (s.s != 'ok') lb.insertAdjacentHTML('beforeend', `<small>${esc(items[i])}<i>${lab[s.s]}${s.s == 'moved' ? `: ${off + s.j + 1}-joyda edi` : ''}</i>${o.notes && o.notes[i] ? `<u>Tasviringiz: ${esc(o.notes[i])}</u>` : ''}</small>`);
      });
      $('#ok', el).outerHTML = `<p class="sub center" style="margin:10px 0">${C.ok} / ${n} to'g'ri${C.near ? `, ${C.near} tasi kichik xato bilan` : ''}.</p><button class="cta" id="fin">Davom etish</button>`;
      if (C.ok >= n * .75) Z.confetti($('.loci', el));
      $('#fin', el).onclick = () => then(C.ok, { hit: C.st.map(s => s.s == 'ok' || s.s == 'near' ? 1 : 0), shift: C.moved, near: C.near, blank: C.blank, old: C.old, wrong: C.wrong, moved: C.st.map((s, i) => s.s == 'moved' ? [i, s.j] : null).filter(Boolean), typed: ans.map(a => a.trim().slice(0, 40)) });
    };
  });
};
R.palace10 = (P, c) => palace(P, c, 10);
R.palace15 = (P, c) => palace(P, c, 15);
R.palace20 = (P, c) => palace(P, c, 20);
R.palaceTest = (P, c) => palace(P, c, 20, true);
}
