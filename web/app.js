/* Ziyrak: reja, ekranlar va navigatsiya */
{
const { $, $$, svg, esc } = Z;
const S = () => Z.S();
const UZM = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const UZD = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const SH = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

/* ---------- dates and plan ---------- */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return keyOf(d); };
const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const today = () => window.__TODAY || keyOf(new Date());
const dowOf = k => (parse(k).getDay() + 6) % 7;
const nice = k => { const d = parse(k); return `${d.getDate()}-${UZM[d.getMonth()]}`; };
Z.today = today; Z.nice = nice;
const plan = (k = today()) => {
  const st = S().profile.start || '2027-01-04', idx = diff(st, k);
  if (idx < 0) return { pre: true, left: -idx, start: st, week: 0, dow: dowOf(k) };
  return { pre: false, idx, week: Math.floor(idx / 7) + 1, dow: idx % 7, start: st, after: idx >= 56 };
};
const dayOf = k => S().days[k] || (S().days[k] = { c: {}, res: [] });
const testKey = w => w == 8 ? 'b8' : 'w' + w;
const baseDone = key => { const t = S().tests[key]; return t && t.parts && ['words', 'room', 'focus', 'math', 'sudoku'].every(p => t.parts[p]); };
const todayDrill = p => {
  if (p.pre || p.after) return null;
  const W = Z.WEEKS[p.week];
  if (p.dow == 6) return { id: W.testDrill, test: true };
  if (p.week == 1 && p.dow == 0 && !baseDone('b0')) return { id: 'base0', base: true };
  return { id: W.drill(p.dow) };
};
Z.plan = plan;

/* ---------- results ---------- */
const allRes = () => {
  const out = [];
  for (const [k, d] of Object.entries(S().days)) (d.res || []).forEach(r => out.push({ ...r, date: k }));
  for (const [k, t] of Object.entries(S().tests)) if (t.k) out.push({ ...t, date: t.date, test: k });
  return out.sort((a, b) => (a.ts || 0) - (b.ts || 0));
};
Z.lastOf = kind => { const r = allRes().filter(x => x.k == kind); return r[r.length - 1]; };
const sumText = r => {
  if (!r) return '';
  switch (r.k) {
    case 'breath': case 'deep': return `${r.min} daqiqa, ${r.dist} chalg'ish`;
    case 'look': case 'people': case 'room': return `${r.ok} ta to'g'ri, ${r.n} tadan`;
    case 'scene': case 'person': case 'faces': return `${r.ok} / ${r.of} to'g'ri`;
    case 'changed': return `${r.found} / 3 topildi, ${r.sec} soniya`;
    case 'link': return r.later != null ? `${r.later} / ${r.n} so'z, 1 soatdan keyin` : `${r.n} so'z yodlandi, eslash kutilmoqda`;
    case 'words': return `${r.ok} / ${r.n} so'z${r.later != null ? `, ertasi kuni ${r.later}` : ''}`;
    case 'palace': return `${r.ok} / ${r.n} joy${r.later != null ? `, 24 soatdan keyin ${r.later}` : ''}`;
    case 'digits': return `${r.ok} / ${r.n} raqam`;
    case 'digitsFaces': return `raqam ${r.d} / 20, ism ${r.f} / 5`;
    case 'math': return `${r.ok} / 10 to'g'ri, ${Z.msS(r.sec)}`;
    case 'sudoku': return r.solved ? `${Z.msS(r.sec)} da yechildi` : 'yechilmadi';
  }
  return '';
};
Z.sumText = sumText;
const mainNum = r => {
  switch (r.k) {
    case 'breath': case 'deep': return [r.dist, "chalg'ish", 'low'];
    case 'look': case 'people': case 'room': return [r.ok, `ta to'g'ri, ${r.n} tadan`];
    case 'scene': case 'person': case 'faces': return [r.ok, `/ ${r.of} to'g'ri`];
    case 'changed': return [r.found, "/ 3 o'zgarish"];
    case 'link': return [r.n, "so'z yodlandi"];
    case 'words': case 'palace': case 'digits': return [r.ok, `/ ${r.n}`];
    case 'digitsFaces': return [r.d, `/ 20 raqam, ism ${r.f} / 5`];
    case 'math': return [r.ok, `/ 10, ${Z.msS(r.sec)}`];
    case 'sudoku': return [r.solved ? Z.msS(r.sec) : '-', r.solved ? 'vaqt' : 'yechilmadi'];
  }
  return ['', ''];
};

/* pending recalls */
Z.addPend = ({ kind, items, loci, label, hours, src }) => {
  const id = 'p' + Date.now();
  S().pend.push({ id, kind, items, loci, label, due: Date.now() + hours * 3600e3, made: Date.now(), hours, date: today(), test: src && src.test ? src.testKey : null });
  Z.save('pend'); return id;
};
const linkPend = (p, score) => {
  if (p.test) { const t = S().tests[p.test]; if (t) { t.later = score; t.ts2 = Date.now(); Z.save('test', p.test); } }
  else { const d = S().days[p.date]; const r = d && d.res.find(x => x.pend == p.id); if (r) { r.later = score; Z.save('day', p.date); } }
  S().pend = S().pend.filter(x => x.id != p.id); Z.save('pend');
};

/* ---------- streaks and stats ---------- */
const doneDay = k => { const d = S().days[k]; return !!(d && d.c && d.c.m); };
const streak = () => {
  let k = today(), n = 0; if (!doneDay(k)) k = addDays(k, -1);
  while (doneDay(k)) { n++; k = addDays(k, -1); }
  return n;
};
const bestStreak = () => {
  const ks = Object.keys(S().days).filter(doneDay).sort(); let best = 0, run = 0, prev = null;
  for (const k of ks) { run = prev && diff(prev, k) == 1 ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  return best;
};

/* ---------- navigation ---------- */
const TABS = ['home', 'drills', 'tests', 'grow'];
let stack = [], cur = null, cleanups = [];
const SCR = {};
function show(name, arg, how = 'tab') {
  cleanups.forEach(f => f()); cleanups = [];
  Z.closeSheet(true);
  const old = $('#view .scr:last-child'), el = document.createElement('div');
  el.className = 'scr'; $('#view').appendChild(el);
  cur = { name, arg };
  SCR[name](el, arg);
  const tab = TABS.includes(name);
  $('#nav').classList.toggle('hide', !tab);
  if (tab) { const i = TABS.indexOf(name); $('#pill').style.transform = `translateX(calc(${i * 100}% + ${i * 10}px))`; $$('.nav button').forEach((b, j) => b.classList.toggle('on', j == i)); }
  if (old && !Z.RM && how != 'none') {
    const k = how == 'push' ? [['translateX(0)', 'translateX(-28%) scale(.94)'], ['translateX(100%)', 'translateX(0)']]
      : how == 'pop' ? [['translateX(0)', 'translateX(100%)'], ['translateX(-28%) scale(.94)', 'translateX(0)']]
        : [['translateY(0)', 'translateY(-14px)'], ['translateY(22px) scale(.98)', 'translateY(0)']];
    old.style.pointerEvents = 'none';
    old.animate([{ transform: k[0][0], opacity: 1 }, { transform: k[0][1], opacity: how == 'tab' ? 0 : .3 }], { duration: how == 'tab' ? 220 : 420, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).onfinish = () => old.remove();
    el.animate([{ transform: k[1][0], opacity: how == 'tab' ? 0 : 1 }, { transform: k[1][1], opacity: 1 }], { duration: how == 'tab' ? 420 : 460, easing: 'cubic-bezier(.16,1,.3,1)' });
  } else if (old) old.remove();
  if (how == 'none') $$('#view .scr').forEach(x => x != el && x.remove());
}
Z.go = (name, arg) => { if (TABS.includes(name)) { stack = []; show(name, arg, 'tab'); } else { stack.push(cur); show(name, arg, 'push'); } };
Z.back = () => { const p = stack.pop() || { name: 'home' }; show(p.name, p.arg, 'pop'); };
Z.home = (tab = 'home') => { stack = []; show(tab, null, 'pop'); };
const rerender = () => { if (cur && TABS.includes(cur.name)) show(cur.name, cur.arg, 'none'); };
Z.rerender = rerender;

/* ---------- start activities ---------- */
Z.start = (id, ctx = {}) => {
  if (id == 'base0' || id == 'base8') return Z.go('base', { key: id == 'base0' ? 'b0' : 'b8', ctx });
  Z.go('run', { id, ctx });
};
const store = (id, ctx, r) => {
  const t = today(), rec = { ...r, d: id, ts: Date.now() };
  if (ctx.mode == 'test') { S().tests[ctx.testKey] = { ...rec, date: t }; Z.save('test', ctx.testKey); }
  if (ctx.mode == 'part') { const tk = S().tests[ctx.baseKey] || (S().tests[ctx.baseKey] = { parts: {} }); tk.parts[ctx.part] = rec; tk.ts = Date.now(); Z.save('test', ctx.baseKey); }
  if (ctx.mode == 'daily' || ctx.mode == 'free' || ctx.mode == 'test') {
    const d = dayOf(t);
    if (ctx.mode != 'test') d.res.push({ ...rec, free: ctx.mode == 'free' ? 1 : undefined });
    if (ctx.mode == 'daily' || ctx.today) { if (!d.c.m) d.justM = 1; d.c.m = true; }
    d.ts = Date.now(); Z.save('day', t);
  }
};

/* runner screen */
SCR.run = (el, { id, ctx }) => {
  el.classList.add('runner');
  el.innerHTML = `<div class="top2"><button class="icobtn" id="bk" aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick" id="kk"></div><h2 class="disp" id="tt"></h2></div></div><div id="ph"></div>`;
  let ints = [];
  const P = {
    busy: () => false,
    title: (k, t) => { $('#kk', el).textContent = k || ''; $('#tt', el).textContent = t; },
    set: (html, mount) => {
      const ph = $('#ph', el), nw = document.createElement('div'); nw.className = 'phase'; nw.innerHTML = html;
      ph.innerHTML = ''; ph.appendChild(nw); el.scrollTop = 0;
      if (!Z.RM) nw.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      mount && mount(nw);
    },
    every: (f, ms) => { const i = setInterval(f, ms); ints.push(i); return i; },
    clear: i => clearInterval(i),
    back: () => Z.back(),
    swap: nid => { show('run', { id: nid, ctx }, 'none'); },
    finish: r => { ints.forEach(clearInterval); Z.awake(false); store(id, ctx, r); show('result', { id, ctx, r }, 'push'); }
  };
  cleanups.push(() => { ints.forEach(clearInterval); Z.awake(false); });
  $('#bk', el).onclick = () => P.busy() ? Z.confirm("Mashqni to'xtatasizmi?", 'Bu urinish saqlanmaydi.', "Ha, to'xtatish", 'Davom etish', () => Z.back()) : Z.back();
  if (id == 'recall') return recallRun(P, ctx);
  Z.RUN[id](P, { ...ctx });
};
function recallRun(P, ctx) {
  const p = S().pend.find(x => x.id == ctx.pend); if (!p) return Z.back();
  P.title(p.label, 'Eslash vaqti');
  const fin = ok => { linkPend(p, ok); Z.chime(); show('result', { id: 'recall', ctx, r: { k: 'recall', ok, n: p.items.length, kind: p.kind } }, 'push'); };
  if (p.kind == 'palace') Z.recallPalace(P, p.loci, p.items, "Saroy bo'ylab yuring", fin);
  else Z.recallWords(P, p.items, `${p.hours} soat oldin yodlagan so'zlaringiz`, fin);
}

/* result screen */
SCR.result = (el, { id, ctx, r }) => {
  const prev = allRes().filter(x => x.k == r.k && x.ts && x.ts < Date.now() - 2000).pop();
  let [num, lab, low] = r.k == 'recall' ? [r.ok, `/ ${r.n} esladingiz`] : mainNum(r);
  let cmp = '', good = false;
  if (prev && typeof num == 'number') {
    const pv = mainNum(prev)[0];
    if (typeof pv == 'number') { const better = low ? num < pv : num > pv, same = num == pv; good = better; cmp = same ? `O'tgan safar ham ${pv} edi` : better ? `O'tgan safardan yaxshi: oldin ${pv} edi` : `O'tgan safar ${pv} edi. Bu normal, natija oyma-oy o'sadi.`; }
  }
  const pct = r.of ? r.ok / r.of : (r.k == 'look' || r.k == 'people') ? r.ok / r.goal : r.k == 'room' ? null : r.n && r.ok != null ? r.ok / r.n : null;
  if (pct != null && pct >= .8) good = true;
  if (r.k == 'link') cmp = "1 soatdan keyin Bugun sahifasida eslash oynasi chiqadi.";
  if (r.pend && r.k != 'link') cmp = (cmp ? cmp + ' ' : '') + "Ertangi tekshiruv Sinovlar bo'limida kutadi.";
  const art = good ? 'x-zor' : pct != null && pct < .5 ? 'x-davom' : 'x-yaxshi';
  const title = good ? 'Zo\'r natija!' : r.k == 'link' ? 'Yodlandi' : 'Bajarildi';
  el.innerHTML = `<div class="resw">
    <div class="art-big">${Z.img(art, `<div class="medal ${good ? 'gold' : ''}">${svg(good ? 'trophy' : 'check', 1.8)}</div>`)}</div>
    <h1 class="disp center">${title}</h1>
    <div class="bignum"><b class="disp num" id="bn">${typeof num == 'number' ? 0 : esc(num)}</b><span>${esc(lab)}</span></div>
    ${cmp ? `<p class="sub center">${esc(cmp)}</p>` : ''}
    ${ctx.mode == 'daily' || ctx.today ? `<div class="okline">${svg('check', 3, 18)}Bugungi mashq belgilandi</div>` : ''}
    <button class="cta" id="ok" style="margin-top:26px">Tayyor</button></div>`;
  if (typeof num == 'number') Z.countUp($('#bn', el), num, 900);
  setTimeout(() => { if (good) { Z.confetti($('.art-big', el), 46); Z.chime(); } }, 350);
  $('#ok', el).onclick = () => {
    if (ctx.mode == 'part') { stack = stack.filter(s => s && s.name != 'run'); const b = stack.pop(); return show(b && b.name == 'base' ? 'base' : 'tests', b && b.arg, 'pop'); }
    Z.home(ctx.from || 'home');
  };
};

/* ---------- home ---------- */
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Xayrli tong' : h < 17 ? 'Xayrli kun' : 'Xayrli kech'; };
SCR.home = el => {
  const p = plan(), t = today(), d = S().days[t] || { c: {} }, c = d.c || {};
  const done = [!!c.b, !!c.m, !!c.y], st = streak();
  let top = `<div class="bar"><div class="hello">${greet()}<b>Jumabek</b></div>
  <div class="row" style="gap:10px"><span class="flame">${Z.flame()}<span class="num" id="streak">${st}</span></span><button class="icobtn" data-go="settings" aria-label="Sozlamalar">${Z.img('i-sozlama', svg('gear', 2), 'gearimg')}</button></div></div>`;
  if (p.pre) {
    el.innerHTML = top + (Z.has('x-kutish') ? `<div class="herob">${Z.img('x-kutish', '')}</div>` : Z.eye([0, 0, 0], true)) + `<div class="weekname"><span class="chip"><span class="dot"></span>Reja ${p.left} kundan keyin boshlanadi</span>
    <div class="disp">${nice(p.start)}, dushanba</div><div class="sub" style="margin-top:6px">8 hafta: diqqat, kuzatish va xotira. Kuniga 25-30 daqiqa.</div></div>
    ${pendCards()}
    <div class="sect"><h2 class="disp">Hozirdan tayyorlaning</h2></div>
    <div class="list">
      ${listBtn(baseDone('b0') ? 'check' : 'flask', baseDone('b0') ? "Boshlang'ich o'lchov bajarildi" : "Boshlang'ich o'lchovni hozir qilish", baseDone('b0') ? "4-yanvar o'rniga shu natija bilan solishtiriladi" : '5 qism, 25 daqiqa. Natijani 8-haftada solishtirasiz', 'start:base0', 'i-olchov')}
      ${listBtn('target', 'Mashqlarni sinab ko\'rish', "Rasm, so'z, raqam, Sudoku va boshqalar", 'go:drills', 'i-mashqlar')}
      ${listBtn('cal', 'Boshlanish sanasini o\'zgartirish', `Hozir: ${nice(p.start)}`, 'go:settings', 'i-kalendar')}
    </div>`;
    mountHome(el, [0, 0, 0]);
    return;
  }
  if (p.after) {
    el.innerHTML = top + (Z.has('x-bosqich') ? `<div class="herob wide">${Z.img('x-bosqich', '')}</div>` : Z.eye([1, 1, 1])) + `<div class="weekname"><span class="chip"><span class="dot"></span>1-bosqich tugadi</span><div class="disp">2 oylik qism yakunlandi</div>
    <div class="sub" style="margin-top:6px">Keyingi oylar (fikrlash, odamlar, strategiya) ilovaga tez orada qo'shiladi.</div></div>${pendCards()}
    <div class="list" style="margin-top:22px">${listBtn('trophy', "Natijalarni solishtirish", "4-yanvar va 8-hafta yonma-yon", 'go:grow', 'x-olchov8')}${listBtn('target', 'Erkin mashqlar', 'Mashqlarni davom ettirish', 'go:drills', 'i-mashqlar')}</div>`;
    mountHome(el, [1, 1, 1]); return;
  }
  const W = Z.WEEKS[p.week], td = todayDrill(p), D = Z.DRILLS[td.id], topic = Z.TOPICS[p.dow];
  const weekStart = addDays(p.start, (p.week - 1) * 7);
  const beads = SH.map((s, i) => { const k = addDays(weekStart, i), ok = doneDay(k), now = k == t; return `<div class="bd ${ok ? 'ok' : ''} ${now ? 'now' : ''} ${i == 6 && !ok ? 'sun' : ''} ${!ok && !now && k < t ? 'miss' : ''}"><i>${ok ? svg('check', 3.2, 18) : i == 6 ? svg('flask', 2.2, 18) : parse(k).getDate()}</i>${s}</div>`; }).join('');
  const pct = SH.filter((_, i) => doneDay(addDays(weekStart, i))).length;
  const mres = (d.res || []).filter(r => !r.free).pop();
  const tasks = [
    { i: 0, ic: 'book', img: 'i-bilim', t: p.dow == 6 ? 'Bilim: takrorlash' : 'Bilim, 10 daqiqa', b: topic.t, dsc: (d.fact && p.dow != 6) ? `Fakt: ${d.fact}` : topic.d, act: 'bilim' },
    { i: 1, ic: 'target', img: 'i-mashq', t: td.test ? 'Haftalik sinov' : td.base ? "Boshlang'ich o'lchov" : 'Haftaning mashqi', b: D.s, dsc: c.m && mres ? `Natija: ${sumText(mres)}` : td.test ? W.test : td.base ? "Birinchi kun: 5 ta o'lchov. Keyin ular bilan o'sishingiz solishtiriladi." : W.daily, act: 'mashq' },
    { i: 2, ic: 'pen', img: 'i-yozuv', t: 'Kun yozuvi', b: '1 daqiqa', dsc: d.note ? `Yozuv: ${d.note}` : 'Bugungi natija va bitta kuzatuv.', act: 'yozuv' }
  ];
  el.innerHTML = top + Z.eye(done) + `<div class="weekname"><span class="chip" style="color:${W.col};background:${W.col}1f"><span class="dot"></span>1-bosqich, poydevor · ${p.week}-hafta</span>
  <div class="disp">${esc(W.title)}</div><div class="sub" style="margin-top:6px">${UZD[p.dow]}, ${nice(t)}. Bugun <b class="num" id="cnt" style="color:var(--ink)">${done.filter(Boolean).length}</b> / 3 bajarildi</div></div>
  <div class="beads" style="--pr:${Math.max(0, (pct - .5) / 6 * 100)}%">${beads}</div>
  ${pendCards()}
  <div class="sect"><h2 class="disp">Bugungi ish</h2><span class="mut">25-30 daqiqa</span></div>
  <div class="trail">${tasks.map(k => `<div class="task ${done[k.i] ? 'done' : ''}" data-i="${k.i}">
    <button class="node" data-chk="${k.i}" aria-label="${done[k.i] ? 'Belgini olib tashlash' : 'Bajarildi deb belgilash'}">${done[k.i] ? Z.TICK : Z.img(k.img, svg(k.ic, 2), 'nodeimg')}</button>
    <div class="tbody" data-act="${k.act}"><div class="tt">${esc(k.t)}<span class="badge">${esc(k.b)}</span></div><div class="td">${esc(k.dsc)}</div>
    ${k.i == 1 && !done[1] ? `<div class="focus"><div class="row"><div class="dico">${Z.img(td.test ? 'x-yakshanba' : Z.DIMG[td.id] || 'i-mashq', svg(D.ic, 2))}</div><div><b>${esc(D.t)}</b><div class="mut" style="color:#D9CEFF">${esc(D.s)}</div></div></div><div class="row"><button class="cta" data-start="1">${svg('play')}${td.test ? 'Sinovni boshlash' : td.base ? "O'lchovni boshlash" : 'Mashqni boshlash'}</button></div>
    ${W.alt && !td.test ? `<button class="linkbtn" data-alt="${W.alt}">Yoki ilova ichidagi rasm bilan</button>` : ''}</div>` : ''}</div></div>`).join('')}</div>
  ${p.dow != 6 ? `<div class="teaser" data-go="tests"><div class="ic">${Z.img('x-yakshanba', svg('flask', 2))}</div><div><div style="font-weight:800">Yakshanba: haftalik sinov</div><div class="mut">${esc(W.test)}</div></div></div>` : ''}`;
  mountHome(el, done);
  $$('[data-start]', el).forEach(b => b.onclick = () => Z.start(td.id, td.test ? { mode: 'test', testKey: testKey(p.week), today: 1, test: 1 } : td.base ? { mode: 'daily', today: 1 } : { mode: 'daily' }));
  $$('[data-alt]', el).forEach(b => b.onclick = () => Z.start(b.dataset.alt, { mode: 'daily' }));
  $$('[data-act]', el).forEach(b => b.onclick = e => {
    if (e.target.closest('button')) return;
    const a = b.dataset.act; if (a == 'bilim') bilimSheet(p); if (a == 'yozuv') yozuvSheet(); if (a == 'mashq' && done[1]) Z.go('day', t);
  });
  $$('[data-chk]', el).forEach(b => b.onclick = () => toggleTask(+b.dataset.chk, b, el));
};
function mountHome(el, done) {
  const d = S().days[today()];
  const just = d && d.justM; if (just) { delete d.justM; }
  Z.fillEye(el, done.map((v, i) => i == 1 && just ? 0 : v), !just);
  if (just) setTimeout(() => { Z.fillEye(el, done, false); const n = $('.task[data-i="1"] .node', el); n && n.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' }); Z.confetti(n); allDoneCheck(el, done); }, 500);
  if (!Z.RM) $$('.bd,.task,.teaser,.list>*,.pend', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 250 + i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  $$('[data-go]', el).forEach(b => b.onclick = () => Z.go(b.dataset.go));
  $$('[data-l]', el).forEach(b => b.onclick = () => { const [a, v] = b.dataset.l.split(':'); a == 'go' ? Z.go(v) : Z.start(v, { mode: 'daily', today: 1 }); });
  $$('[data-pend]', el).forEach(b => b.onclick = () => Z.go('run', { id: 'recall', ctx: { pend: b.dataset.pend } }));
  const tk = setInterval(() => { $$('[data-due]', el).forEach(x => { const l = +x.dataset.due - Date.now(); if (l <= 0) { clearInterval(tk); rerender(); } else x.textContent = l > 3600e3 ? `${Math.ceil(l / 3600e3)} soatdan keyin` : `${Math.ceil(l / 60e3)} daqiqadan keyin`; }); }, 15000);
  cleanups.push(() => clearInterval(tk));
}
const listBtn = (ic, t, s, l, img) => `<button class="teaser lb" data-l="${l}"><div class="ic">${Z.img(img, svg(ic, 2))}</div><div style="flex:1;text-align:left"><div style="font-weight:800">${esc(t)}</div><div class="mut">${esc(s)}</div></div>${svg('chev', 2.2, 20)}</button>`;
function pendCards() {
  const P = S().pend; if (!P.length) return '';
  return P.map(p => { const due = p.due <= Date.now(); return `<div class="pend ${due ? 'due' : ''}"><div class="ic">${Z.img(due ? 'x-eslash' : 'i-eslatma', svg('bell', 2))}</div><div style="flex:1"><div style="font-weight:800">${due ? 'Eslash vaqti keldi' : 'Eslash kutilmoqda'}</div><div class="mut">${esc(p.label)}${due ? '' : `, <span data-due="${p.due}">${Math.ceil((p.due - Date.now()) / 60e3)} daqiqadan keyin</span>`}</div></div>${due ? `<button class="cta sm" data-pend="${p.id}">Eslash</button>` : `<button class="linkbtn" data-pend="${p.id}">Hozir</button>`}</div>`; }).join('');
}
function toggleTask(i, btn, el) {
  const t = today(), d = dayOf(t), keys = ['b', 'm', 'y']; d.c[keys[i]] = !d.c[keys[i]]; d.ts = Date.now(); Z.save('day', t);
  const on = d.c[keys[i]], task = $(`.task[data-i="${i}"]`, el);
  Z.buzz(on ? 20 : 8);
  task.classList.toggle('done', on);
  const imgs = { 0: ['i-bilim', 'book'], 1: ['i-mashq', 'target'], 2: ['i-yozuv', 'pen'] };
  btn.innerHTML = on ? Z.TICK : Z.img(imgs[i][0], svg(imgs[i][1], 2), 'nodeimg');
  const foc = $('.focus', task); if (foc && on && i == 1) foc.animate([{ opacity: 1, height: foc.offsetHeight + 'px' }, { opacity: 0, height: '0px', marginTop: 0, paddingTop: 0, paddingBottom: 0 }], { duration: 350, easing: 'ease-in', fill: 'forwards' });
  if (on) { btn.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' }); Z.confetti(btn); Z.ping(880, .1); }
  const done = [!!d.c.b, !!d.c.m, !!d.c.y];
  Z.fillEye(el, done, false);
  const cn = $('#cnt', el); if (cn) { cn.textContent = done.filter(Boolean).length; Z.bump(cn); }
  const st = $('#streak', el); if (st) { const v = streak(); if (+st.textContent != v) { st.textContent = v; st.parentElement.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'cubic-bezier(.34,1.56,.64,1)' }); } }
  if (i == 1) setTimeout(() => { rerender(); if (done.every(Boolean)) allDoneCheck($('#view .scr:last-child'), done); }, 700); else allDoneCheck(el, done);
}
function allDoneCheck(el, done) {
  if (!done.every(Boolean)) return;
  setTimeout(() => {
    Z.chime(); Z.confetti($('.eye', el), 60);
    const e = $('.eye svg', el); e && !Z.RM && e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08) rotate(4deg)' }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    Z.toast('Bugungi 3 ish bajarildi!');
    if (Z.has('x-hammasi') && !Z.RM) { const c = document.createElement('div'); c.className = 'celeb'; c.innerHTML = Z.img('x-hammasi', ''); $('#stage').appendChild(c); setTimeout(() => c.classList.add('out'), 1900); setTimeout(() => c.remove(), 2500); c.onclick = () => c.remove(); }
  }, 400);
}

/* knowledge and journal sheets */
function bilimSheet(p) {
  const t = today(), d = dayOf(t), topic = Z.TOPICS[p.dow];
  if (p.dow == 6) {
    const ws = addDays(p.start, (p.week - 1) * 7), facts = [0, 1, 2, 3, 4, 5].map(i => { const x = S().days[addDays(ws, i)]; return x && x.fact; }).filter(Boolean);
    const f3 = d.facts3 || ['', '', ''];
    Z.sheet(`<div class="shhead">${Z.img('m-takror', `<div class="ic">${svg('book', 2)}</div>`, 'shimg')}<div><div class="kick">Yakshanba</div><h2 class="disp">3 ta faktni takrorlang</h2></div></div>
    ${facts.length ? `<div class="facts">${facts.map(f => `<div>${esc(f)}</div>`).join('')}</div>` : '<p class="mut">Bu hafta saqlangan fakt yo\'q. Esingizda qolganlarini yozing.</p>'}
    <p class="sub" style="margin:12px 0 8px">Hafta davomida o'qiganingizdan 3 ta faktni o'z so'zingiz bilan yozing yoki kimgadir aytib bering.</p>
    ${f3.map((v, i) => `<input class="inp" data-i="${i}" value="${esc(v)}" placeholder="${i + 1}-fakt">`).join('')}
    <button class="cta" id="sv" style="margin-top:14px">Saqlash va belgilash</button>`, s => {
      $('#sv', s).onclick = () => { d.facts3 = $$('.inp', s).map(x => x.value.trim()); d.c.b = true; d.ts = Date.now(); Z.save('day', t); Z.closeSheet(); rerender(); };
    });
    return;
  }
  const img = ['m-fan', 'm-tarix', 'm-geografiya', 'm-psixologiya', 'm-sanat', 'm-texnika'][p.dow];
  Z.sheet(`<div class="shhead">${Z.img(img, `<div class="ic">${svg('book', 2)}</div>`, 'shimg')}<div><div class="kick">${UZD[p.dow]}</div><h2 class="disp">${esc(topic.t)}</h2></div></div>
  <p class="sub" style="margin:10px 0 14px">${esc(topic.d)} 10 daqiqa o'qing.</p>
  <a class="cta ghost" href="https://uz.wikipedia.org/wiki/Maxsus:Tasodifiy_sahifa" target="_blank" rel="noopener">${svg('ext', 2.2)}Vikipediyada tasodifiy maqola</a>
  <div class="mini10" id="m10"><button class="chipbtn" id="t10">${Z.img('i-taymer', svg('play', 2, 16), 'chipimg')}10 daqiqalik taymer</button></div>
  <label class="lbl">Esda qolgan bitta fakt</label><textarea class="inp" id="fa" rows="3" placeholder="Masalan: Orol dengizi bir paytlar dunyodagi eng katta ko'llardan biri edi">${esc(d.fact || '')}</textarea>
  <button class="cta" id="sv" style="margin-top:14px">Saqlash va belgilash</button>`, s => {
    $('#sv', s).onclick = () => { d.fact = $('#fa', s).value.trim(); d.c.b = true; d.ts = Date.now(); Z.save('day', t); Z.closeSheet(); Z.toast('Fakt saqlandi'); rerender(); };
    $('#t10', s).onclick = () => {
      const end = Date.now() + 600e3, box = $('#m10', s);
      box.innerHTML = `<div class="m10"><b class="num disp" id="mc">10:00</b><span class="mut">o'qish vaqti</span></div>`;
      const i = setInterval(() => { const l = Math.max(0, (end - Date.now()) / 1000), mc = $('#mc'); if (!mc) return clearInterval(i); mc.textContent = Z.mmss(Math.ceil(l)); if (l <= 0) { clearInterval(i); Z.chime(); Z.buzz(80); mc.textContent = 'Tayyor!'; } }, 500);
    };
  });
}
function yozuvSheet() {
  const t = today(), d = dayOf(t), rs = (d.res || []).map(r => `<div>${esc((Z.DRILLS[r.d] || {}).t || '')}: ${esc(sumText(r))}</div>`).join('');
  Z.sheet(`<div class="shhead">${Z.img('i-yozuv', `<div class="ic">${svg('pen', 2)}</div>`, 'shimg')}<div><div class="kick">1 daqiqa</div><h2 class="disp">Kun yozuvi</h2></div></div>
  ${rs ? `<div class="facts">${rs}</div>` : '<p class="mut" style="margin-top:8px">Bugun hali mashq natijasi yo\'q.</p>'}
  <label class="lbl">Bugun payqagan bitta narsa</label><textarea class="inp" id="nt" rows="4" placeholder="Masalan: qo'shnining derazasidagi gullar almashibdi">${esc(d.note || '')}</textarea>
  <button class="cta" id="sv" style="margin-top:14px">Saqlash va belgilash</button>`, s => {
    $('#sv', s).onclick = () => { d.note = $('#nt', s).value.trim(); d.c.y = true; d.ts = Date.now(); Z.save('day', t); Z.closeSheet(); rerender(); };
  });
}

/* ---------- day detail ---------- */
SCR.day = (el, k) => {
  const d = S().days[k] || { res: [] };
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick">${UZD[dowOf(k)]}</div><h2 class="disp">${nice(k)}</h2></div></div>
  ${(d.res || []).length ? (d.res || []).map(r => `<div class="teaser"><div class="ic">${svg((Z.DRILLS[r.d] || {}).ic || 'target', 2)}</div><div><div style="font-weight:800">${esc((Z.DRILLS[r.d] || {}).t || '')}${r.free ? ' (erkin)' : ''}</div><div class="mut">${esc(sumText(r))}</div></div></div>`).join('') : '<p class="sub">Bu kunda mashq natijasi yo\'q.</p>'}
  ${d.fact ? `<div class="card"><div class="kick">Fakt</div><p>${esc(d.fact)}</p></div>` : ''}${d.note ? `<div class="card"><div class="kick">Yozuv</div><p>${esc(d.note)}</p></div>` : ''}`;
  $('[data-back]', el).onclick = Z.back;
};

/* ---------- drills tab ---------- */
SCR.drills = el => {
  const p = plan();
  el.innerHTML = `<h1 class="disp" style="margin:6px 0 4px">Mashqlar</h1><p class="sub">Birinchi 2 oy, 8 hafta. Har hafta bitta ko'nikma.</p>
  <div class="weeks">${Z.WEEKS.slice(1).map(W => { const st = p.pre ? 'soon' : p.after || W.n < p.week ? 'past' : W.n == p.week ? 'now' : 'soon';
    return `<button class="wcard ${st}" data-w="${W.n}" style="--c:${W.col}"><div class="wbadge">${Z.img('h-' + W.n, `<b class="disp">${W.n}</b>`)}</div><div style="flex:1;text-align:left"><div class="wt">${esc(W.title)}</div><div class="mut">${esc(W.short)}</div></div>${st == 'now' ? '<span class="badge hon">Shu hafta</span>' : st == 'past' ? `${Z.img('i-tasdiq', `<span class="wdone">${svg('check', 3, 16)}</span>`, 'tdimg')}` : svg('chev', 2.2, 20)}</button>`; }).join('')}</div>
  <div class="sect"><h2 class="disp">Erkin mashqlar</h2><span class="mut">istalgan payt</span></div>
  <div class="free">${Z.FREE.map((id, i) => { const D = Z.DRILLS[id]; return `<button class="fcard" data-f="${id}" style="animation-delay:${i * 40}ms"><div class="fic">${Z.img(Z.DIMG[id], svg(D.ic, 2))}</div><b>${esc(D.t)}</b><span class="mut">${esc(D.s)}</span></button>`; }).join('')}</div>`;
  $$('[data-w]', el).forEach(b => b.onclick = () => Z.go('week', +b.dataset.w));
  $$('[data-f]', el).forEach(b => b.onclick = () => Z.start(b.dataset.f, { mode: 'free', from: 'drills' }));
  if (!Z.RM) $$('.wcard,.fcard', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 80 + i * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};
const freeImg = id => ({ scene: 'i-rasm', person: 'i-odam', link15: 'i-zanjir', palace10: 'i-saroy', digits20: 'i-raqam', faces5: 'i-yuz', sudoku: 'i-sudoku', math10: 'i-hisob', breath10: 'i-nafas', deep20: 'i-diqqat', changed: 'i-ozgardi' }[id]);

SCR.week = (el, n) => {
  const W = Z.WEEKS[n], p = plan(), isNow = !p.pre && !p.after && p.week == n, locked = !p.after && (p.pre || n > p.week);
  const tk = testKey(n), tr = n == 8 ? null : S().tests[tk];
  const ws = addDays(p.start, (n - 1) * 7), days = SH.map((s, i) => { const k = addDays(ws, i); return `<div class="bd ${doneDay(k) ? 'ok' : ''} ${k == today() ? 'now' : ''}"><i>${doneDay(k) ? svg('check', 3.2, 18) : parse(k).getDate()}</i>${s}</div>`; }).join('');
  const dd = W.drill(isNow ? p.dow : 0);
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick" style="color:${W.col}">${n}-hafta, ${nice(ws)} - ${nice(addDays(ws, 6))}</div><h2 class="disp">${esc(W.title)}</h2></div></div>
  <div class="whero" style="--c:${W.col}">${Z.img('h-' + n, `<div class="wnum disp">${n}</div>`, 'wimg' + (locked ? ' dim' : ''))}</div>
  <div class="beads">${days}</div>
  <div class="card"><div class="kick">Har kuni</div><p style="margin-top:4px">${esc(W.daily)}</p></div>
  <div class="card"><div class="kick" style="color:var(--lilac)">Yakshanba sinovi</div>${locked ? `<div class="lockart">${Z.img('x-qulf', '')}</div>` : ''}<p style="margin-top:4px">${esc(W.test)}</p>${tr ? `<div class="okline" style="margin-top:10px">${svg('check', 3, 16)}${esc(sumText(tr))}</div>` : ''}</div>
  <div class="card"><div class="kick" style="color:var(--honey)">O'sish belgisi</div><p style="margin-top:4px">${esc(W.sign)}</p></div>
  <div class="col" style="margin-top:18px"><button class="cta" id="dl">${svg('play')}${isNow && p.dow != 6 ? 'Bugungi mashqni boshlash' : 'Mashq qilib ko\'rish'}</button>
  ${W.alt ? `<button class="cta ghost" id="al">${svg('image', 2.2)}Ilova ichidagi rasm bilan</button>` : ''}
  <button class="cta lil" id="ts" ${locked ? 'disabled' : ''}>${svg(locked ? 'lock' : 'flask')}${locked ? `${n}-haftada ochiladi` : 'Haftalik sinovni boshlash'}</button></div>`;
  $('[data-back]', el).onclick = Z.back;
  $('#dl', el).onclick = () => Z.start(dd, isNow && p.dow != 6 ? { mode: 'daily' } : { mode: 'free' });
  const al = $('#al', el); if (al) al.onclick = () => Z.start(W.alt, isNow && p.dow != 6 ? { mode: 'daily' } : { mode: 'free' });
  $('#ts', el).onclick = () => { if (locked) return; Z.start(W.testDrill, { mode: 'test', testKey: tk, today: isNow && p.dow == 6 ? 1 : 0, test: 1 }); };
};

/* ---------- tests tab ---------- */
const PARTS = [['words', "So'z xotirasi", "20 so'z, 2 daqiqa", 'baseWords', 'i-zanjir', 'link'], ['room', 'Xona kuzatuvi', '1 daqiqa qarash', 'room', 'i-kuzatish', 'eye'], ['focus', 'Diqqat', '10 daqiqa nafas', 'baseBreath', 'i-nafas', 'wind'], ['math', 'Hisob', "10 ta ko'paytirish", 'math10', 'i-hisob', 'hash'], ['sudoku', 'Mantiq', 'bitta Sudoku', 'sudoku', 'i-sudoku', 'grid']];
SCR.tests = el => {
  const p = plan(), b0 = S().tests.b0, b8 = S().tests.b8;
  const bcard = (key, title, sub, open) => { const t = S().tests[key], n = t && t.parts ? Object.keys(t.parts).length : 0, all = n == 5;
    return `<button class="bcard ${all ? 'all' : ''}" data-b="${key}" ${open ? '' : 'disabled'}><div class="bimg">${Z.img(key == 'b0' ? 'x-olchov' : 'x-olchov8', svg('flask', 1.8))}</div><div style="flex:1;text-align:left"><div class="row sp"><h2 class="disp">${title}</h2>${all ? Z.img('i-tasdiq', `<span class="wdone">${svg('check', 3, 16)}</span>`, 'tdimg') : open ? '' : Z.img('i-qulf', svg('lock', 2.2, 20), 'tdimg')}</div><div class="mut">${esc(sub)}</div>
    <div class="parts">${PARTS.map(x => `<i class="${t && t.parts && t.parts[x[0]] ? 'on' : ''}"></i>`).join('')}</div></div></button>`; };
  const wk = Z.WEEKS.slice(1, 8).map(W => { const tk = testKey(W.n), r = S().tests[tk], open = p.after || (!p.pre && W.n <= p.week);
    return `<button class="teaser tl" data-t="${W.n}" ${open ? '' : 'disabled'}><div class="ic" style="${r ? 'background:rgba(61,232,195,.16);color:var(--iris)' : open ? '' : 'background:var(--raise);color:var(--mut)'}">${r ? Z.img('i-tasdiq', svg('check', 3)) : Z.img(open ? 'i-sinovlar' : 'i-qulf', svg(open ? 'flask' : 'lock', 2))}</div><div style="flex:1;text-align:left"><div style="font-weight:800">${W.n}-hafta: ${esc(W.title)}</div><div class="mut">${esc(r ? sumText(r) : open ? Z.DRILLS[W.testDrill].t + ', ' + Z.DRILLS[W.testDrill].s : `${nice(addDays(p.start, W.n * 7 - 1))} kuni ochiladi`)}</div></div></button>`; }).join('');
  el.innerHTML = `<h1 class="disp" style="margin:6px 0 4px">Sinovlar</h1><p class="sub">O'lchovni rejaning boshida va 8-hafta oxirida qilasiz. Ilova ikkalasini solishtiradi.</p>
  ${S().pend.length ? `<div class="sect"><h2 class="disp">Kutilayotgan eslash</h2></div>${pendCards()}` : `<div class="noPend">${Z.img('x-bosh-eslash', '')}<div><b>Kutilayotgan eslash yo'q</b><div class="mut">So'z va saroy mashqlaridan keyin 1 yoki 24 soatlik eslash shu yerda chiqadi.</div></div></div>`}
  <div style="margin-top:16px">${bcard('b0', "Boshlang'ich o'lchov", b0 && b0.parts ? `${nice(b0.parts.words ? b0.parts.words.date || today() : today())} dan` : "4-yanvar, 5 qism, 25 daqiqa", true)}
  ${bcard('b8', '8-hafta o\'lchovi', baseDone('b0') ? '8-hafta yakshanbasida' : "Avval boshlang'ich o'lchovni qiling", baseDone('b0'))}</div>
  <div class="sect"><h2 class="disp">Haftalik sinovlar</h2><span class="mut">yakshanba kunlari</span></div>${wk}`;
  $$('[data-b]', el).forEach(b => b.onclick = () => Z.go('base', { key: b.dataset.b, ctx: { from: 'tests' } }));
  $$('[data-t]', el).forEach(b => b.onclick = () => { const n = +b.dataset.t, W = Z.WEEKS[n]; Z.start(W.testDrill, { mode: 'test', testKey: testKey(n), today: !p.pre && p.week == n && p.dow == 6 ? 1 : 0, test: 1, from: 'tests' }); });
  $$('[data-pend]', el).forEach(b => b.onclick = () => Z.go('run', { id: 'recall', ctx: { pend: b.dataset.pend } }));
  if (!Z.RM) $$('.bcard,.tl,.pend', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 80 + i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};

SCR.base = (el, { key, ctx = {} }) => {
  const t = S().tests[key] || { parts: {} }, parts = t.parts || {}, n = Object.keys(parts).length, p = plan();
  const isToday = (key == 'b0' && !p.pre && p.week == 1 && p.dow == 0) || (key == 'b8' && !p.pre && p.week == 8 && p.dow == 6);
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick" style="color:var(--lilac)">${n} / 5 qism bajarildi</div><h2 class="disp">${key == 'b0' ? "Boshlang'ich o'lchov" : "8-hafta o'lchovi"}</h2></div></div>
  <div class="art-slot">${Z.img(key == 'b0' ? 'x-olchov' : 'x-olchov8', `<div class="bigic">${svg('flask', 1.6)}</div>`)}</div>
  <p class="sub center">${key == 'b0' ? "Hozirgi darajangizni o'lchaymiz. Har qismni alohida qilish mumkin, natija saqlanib boradi." : "4-yanvardagi bilan bir xil 5 qism. Oxirida ikkalasi yonma-yon chiqadi."}</p>
  <div class="steps">${PARTS.map(([k, tt, s, id, img, ic], i) => { const r = parts[k], nxt = !r && PARTS.slice(0, i).every(x => parts[x[0]]);
    return `<button class="stp ${r ? 'on' : ''} ${nxt ? 'nx' : ''}" data-p="${k}"><i>${r ? svg('check', 3, 18) : i + 1}</i><div style="flex:1;text-align:left"><b>${tt}</b><div class="mut">${esc(r ? sumText(r) : s)}</div></div>${r ? '' : svg('play', 2, 18)}</button>`; }).join('')}</div>
  ${n == 5 ? `<button class="cta" id="cmp" style="margin-top:18px">${svg('trophy')}Natijalarni ko'rish</button>` : ''}`;
  $('[data-back]', el).onclick = Z.back;
  $$('[data-p]', el).forEach(b => b.onclick = () => {
    const x = PARTS.find(q => q[0] == b.dataset.p);
    const go = () => Z.go('run', { id: x[3], ctx: { mode: 'part', baseKey: key, part: x[0], kick: `${key == 'b0' ? "Boshlang'ich o'lchov" : "8-hafta o'lchovi"}, ${PARTS.indexOf(x) + 1}-qism` } });
    parts[x[0]] ? Z.confirm('Qayta o\'tkazasizmi?', "Bu qismning eski natijasi yangisi bilan almashadi.", 'Ha, qayta', 'Yo\'q', go) : go();
  });
  const cm = $('#cmp', el); if (cm) cm.onclick = () => Z.home('grow');
  if (n == 5 && isToday) { const d = dayOf(today()); if (!d.c.m) { d.c.m = true; d.justM = 1; d.ts = Date.now(); Z.save('day', today()); } }
  if (n == 5 && !t.celebrated) { t.celebrated = 1; Z.save('test', key); setTimeout(() => { Z.confetti($('.art-slot', el), 50); Z.chime(); }, 400); }
  if (!Z.RM) $$('.stp', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};

/* ---------- growth tab ---------- */
const MEAS = [['words', "So'z xotirasi", r => r.ok, v => `${v} / 20`, 0], ['room', 'Xona kuzatuvi', r => r.ok, v => `${v} ta`, 0], ['focus', "Chalg'ishlar", r => r.dist, v => `${v}`, 1], ['math', 'Hisob vaqti', r => r.sec, v => Z.msS(v), 1], ['sudoku', 'Sudoku vaqti', r => r.solved ? r.sec : null, v => v == null ? 'yechilmadi' : Z.msS(v), 1]];
SCR.grow = el => {
  const p = plan(), st = streak(), best = bestStreak(), b0 = (S().tests.b0 || {}).parts || {}, b8 = (S().tests.b8 || {}).parts || {};
  const has0 = Object.keys(b0).length, has8 = Object.keys(b8).length;
  const rows = MEAS.map(([k, t, get, fmt, low], i) => {
    const a = b0[k] ? get(b0[k]) : null, b = b8[k] ? get(b8[k]) : null;
    if (a == null && b == null) return `<div class="cr"><div class="h"><span>${t}</span><span class="v">-</span></div></div>`;
    const mx = Math.max(a || 0, b || 0) || 1, mn = Math.min(...[a, b].filter(v => v != null && v > 0)) || 1;
    const w = v => v == null ? 0 : low ? Math.max(8, mn / v * 88) : Math.max(6, v / mx * 88);
    return `<div class="cr"><div class="h"><span>${t}</span><span class="v">${a != null ? fmt(a) : '-'}${has8 ? ` → <em>${b != null ? fmt(b) : '-'}</em>` : ''}</span></div>
    <div class="tr"><i class="a" style="width:${w(a)}%;animation-delay:${200 + i * 90}ms"></i></div>${has8 ? `<div class="tr" style="margin-top:5px"><i class="b" style="width:${w(b)}%;animation-delay:${350 + i * 90}ms"></i></div>` : ''}</div>`;
  }).join('');
  const start = p.start, lv = [...Array(56)].map((_, i) => { const k = addDays(start, i), d = S().days[k], c = d && d.c || {}, n = (c.b ? 1 : 0) + (c.m ? 1 : 0) + (c.y ? 1 : 0); return `<i class="l${n} ${k == today() ? 'td' : ''} ${k > today() ? 'fu' : ''}" style="animation-delay:${300 + i * 12}ms" title="${nice(k)}"></i>`; }).join('');
  const doneCnt = [...Array(56)].filter((_, i) => doneDay(addDays(start, i))).length;
  const wtests = Z.WEEKS.slice(1, 8).map(W => { const r = S().tests['w' + W.n]; if (!r) return ''; const [v] = mainNum(r); const pc = r.of ? r.ok / r.of : r.n ? r.ok / r.n : r.k == 'breath' || r.k == 'deep' ? Math.max(.1, 1 - r.dist / 20) : .6;
    return `<div class="wk"><span class="mut">${W.n}-hafta</span><div class="tr"><i class="b" style="width:${Math.round(pc * 100)}%"></i></div><b>${esc(sumText(r))}</b></div>`; }).join('');
  const kinds = [['breath', "Nafas: chalg'ishlar", 'dist', 1], ['scene', 'Rasm: to\'g\'ri javob', 'ok'], ['link', "So'z zanjiri: eslangan", 'later'], ['palace', 'Saroy: eslangan', 'ok'], ['digits', 'Raqamlar: to\'g\'ri', 'ok'], ['deep', "Diqqat: chalg'ishlar", 'dist', 1]];
  const all = allRes();
  const spark = kinds.map(([k, t, f, low]) => { const v = all.filter(r => r.k == k && r[f] != null).slice(-10).map(r => r[f]); if (v.length < 2) return '';
    const mx = Math.max(...v, 1); return `<div class="spk"><div class="row sp"><b>${t}</b><span class="mut">${v[0]} → ${v[v.length - 1]}</span></div><div class="bars">${v.map((x, i) => `<i style="height:${Math.max(8, x / mx * 100)}%;animation-delay:${i * 50}ms;${low ? 'background:var(--rose)' : ''}"></i>`).join('')}</div></div>`; }).join('');
  el.innerHTML = `<h1 class="disp" style="margin:6px 0 4px">O'sish</h1>
  <div class="hero2">${Z.flame(true)}<div><div class="big num" id="sk">0</div><div style="font-weight:800;margin-top:6px">kun ketma-ket</div><div class="mut" style="color:#CFC3FF">${best > st ? `Eng uzun seriya: ${best} kun` : st ? 'Eng uzun seriya ham shu' : 'Bugungi mashq bilan boshlanadi'}</div></div></div>
  <h2 class="disp">${has8 ? "2 oyda nima o'zgardi" : "Boshlang'ich o'lchov"}</h2>
  ${has0 ? `<div class="legend" style="margin:10px 0 10px"><span style="--c:#4A3A8C">Boshida</span>${has8 ? '<span style="--c:#3DE8C3">8-hafta</span>' : ''}</div><div class="cmp">${rows}</div>${has8 ? '' : '<p class="mut" style="margin-top:8px">8-hafta oxirida qayta o\'lchaysiz va shu yerda yonma-yon ko\'rinadi.</p>'}`
    : `<div class="empty">${Z.img('x-bosh-natija', `<div class="bigic">${svg('flask', 1.6)}</div>`)}<p class="sub center">Hali o'lchov yo'q. Uni qilsangiz, 8 haftalik o'sishingiz shu yerda ko'rinadi.</p><button class="cta lil" id="b0">${svg('play')}O'lchovni boshlash</button></div>`}
  <div class="card"><div class="row sp"><h2 class="disp">8 hafta</h2><span class="mut">${doneCnt} / 56 kun</span></div><div class="days">${SH.map(d => `<span>${d}</span>`).join('')}</div><div class="heat">${lv}</div>
  <div class="legend" style="margin-top:12px"><span style="--c:rgba(61,232,195,.28)">1 ish</span><span style="--c:rgba(61,232,195,.6)">2 ish</span><span style="--c:#3DE8C3">3 ish</span></div></div>
  ${wtests ? `<div class="card"><h2 class="disp">Haftalik sinovlar</h2>${wtests}</div>` : ''}
  ${spark ? `<div class="card"><h2 class="disp">Mashq natijalari</h2><p class="mut" style="margin:2px 0 6px">Oxirgi 10 ta urinish</p>${spark}</div>` : ''}`;
  Z.countUp($('#sk', el), st);
  const b = $('#b0', el); if (b) b.onclick = () => Z.go('base', { key: 'b0', ctx: { from: 'grow' } });
};

/* ---------- settings ---------- */
SCR.settings = el => {
  const pr = S().profile;
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div style="flex:1"><div class="kick">Ziyrak</div><h2 class="disp">Sozlamalar</h2></div>${Z.img('ilova-belgisi', '', 'logo')}</div>
  <div class="card"><div class="kick">Boshlanish sanasi</div><p class="mut" style="margin:4px 0 10px">Reja dushanbadan boshlanadi. Boshqa kun tanlasangiz, o'sha haftaning dushanbasi olinadi.</p><input type="date" class="inp" id="sd" value="${pr.start}"><button class="cta sm" id="sds" style="margin-top:10px">Sanani saqlash</button></div>
  <div class="card"><div class="kick">Xotira saroyi joylari</div><p class="mut" style="margin:4px 0 10px">Uyingizdagi yo'l bo'ylab joylar, tartib bilan, har biri yangi qatorda. 20 tagacha.</p><textarea class="inp" id="lc" rows="8">${esc((pr.loci || []).join('\n'))}</textarea><button class="cta sm" id="lcs" style="margin-top:10px">Joylarni saqlash</button></div>
  <div class="card"><div class="kick">Raqam shakllari</div><p class="mut" style="margin:4px 0 10px">0 dan 9 gacha har raqamning shakli, har biri yangi qatorda.</p><textarea class="inp" id="sh" rows="10">${esc(pr.shapes.join('\n'))}</textarea><button class="cta sm" id="shs" style="margin-top:10px">Shakllarni saqlash</button></div>
  <div class="card"><div class="kick">Saqlash</div><p class="mut" style="margin:4px 0 10px" id="md">${Z.mode == 'account' ? 'Natijalar Claude hisobingizda saqlanadi va boshqa qurilmada ham ochiladi. Ularni faqat siz ko\'rasiz.' : 'Natijalar hozircha faqat shu qurilmada saqlanmoqda.'}</p>
  <div class="col"><button class="cta ghost sm" id="cp">${svg('copy', 2.2)}Nusxa olish</button><button class="cta ghost sm" id="rs">Nusxadan tiklash</button><button class="cta rose sm" id="wp">Hammasini o'chirish</button></div></div>`;
  $('[data-back]', el).onclick = Z.back;
  $('#sds', el).onclick = () => { const v = $('#sd', el).value; if (!v) return; const mon = addDays(v, -dowOf(v)); pr.start = mon; Z.save('profile'); $('#sd', el).value = mon; Z.toast(`Boshlanish: ${nice(mon)}, dushanba`); };
  $('#lcs', el).onclick = () => { pr.loci = $('#lc', el).value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 20); Z.save('profile'); Z.toast(`${pr.loci.length} ta joy saqlandi`); };
  $('#shs', el).onclick = () => { const v = $('#sh', el).value.split('\n').map(s => s.trim()).filter(Boolean); if (v.length != 10) return Z.toast('Aniq 10 ta qator kerak'); pr.shapes = v; Z.save('profile'); Z.toast('Shakllar saqlandi'); };
  $('#cp', el).onclick = async () => { const txt = JSON.stringify(S()); try { await navigator.clipboard.writeText(txt); Z.toast('Nusxa olindi. Uni xavfsiz joyga saqlang.'); } catch (e) { Z.sheet(`<h2 class="disp">Nusxa</h2><p class="sub" style="margin:6px 0 10px">Matnni belgilab, nusxa oling.</p><textarea class="inp" rows="8" readonly>${esc(txt)}</textarea>`); } };
  $('#rs', el).onclick = () => Z.sheet(`<h2 class="disp">Nusxadan tiklash</h2><p class="sub" style="margin:6px 0 10px">Oldin olingan nusxani shu yerga qo'ying. Hozirgi ma'lumotlar almashadi.</p><textarea class="inp" id="rt" rows="6"></textarea><button class="cta" id="rg" style="margin-top:12px">Tiklash</button>`, s => {
    $('#rg', s).onclick = () => { try { const o = JSON.parse($('#rt', s).value); if (!o || !o.profile) throw 0; Z.replaceAll(o); Z.closeSheet(); Z.toast('Tiklandi'); Z.home(); } catch (e) { Z.shake($('#rt', s)); Z.toast("Bu matn Ziyrak nusxasi emas"); } };
  });
  $('#wp', el).onclick = () => Z.confirm("Hammasini o'chirasizmi?", "Barcha kunlar, sinovlar va sozlamalar o'chadi. Buni qaytarib bo'lmaydi.", "Ha, o'chirish", 'Bekor qilish', async () => { await Z.wipe(); Z.toast("O'chirildi"); Z.home(); }, true);
};

/* ---------- Android back button ---------- */
window.ZiyrakFlush = () => {};
window.ZiyrakBack = () => {
  if ($('.shwrap')) { Z.closeSheet(); return true; }
  if ($('.celeb')) { $('.celeb').remove(); return true; }
  const bk = $('#view .scr:last-child #bk') || $('#view .scr:last-child [data-back]');
  if (bk) { bk.click(); return true; }
  if (cur && cur.name == 'result') { const ok = $('#view .scr:last-child #ok'); if (ok) { ok.click(); return true; } }
  if (cur && cur.name != 'home') { Z.go('home'); return true; }
  return false;
};

/* ---------- boot ---------- */
const NAVI = { home: 'i-bugun', drills: 'i-mashqlar', tests: 'i-sinovlar', grow: 'i-osish' };
$$('.nav button').forEach(b => { const n = NAVI[b.dataset.go]; if (Z.has(n)) b.insertAdjacentHTML('afterbegin', `<img class="navimg" src="img/${n}.webp" alt="">`); });
const welcome = () => { const pr = S().profile; if (pr.welcomed || window.__NOWELCOME) return; pr.welcomed = 1; Z.save('profile');
  Z.sheet(`<div class="welc">${Z.img('x-salom', '')}</div><h2 class="disp center">Ziyrakka xush kelibsiz</h2><p class="sub center" style="margin:8px 0 16px">8 hafta davomida har kuni 25-30 daqiqa: bilim, haftaning mashqi va qisqa yozuv. Yakshanba kunlari sinov, boshida va 8-haftada o'lchov.</p><button class="cta" id="wk">Boshladik</button>`, s => { $('#wk', s).onclick = () => Z.closeSheet(); }); };
setTimeout(welcome, 900);
$$('.nav button').forEach(b => b.onclick = () => { if (cur && cur.name == b.dataset.go) return; Z.go(b.dataset.go); });
const startTab = window.__START || 'home';
show(TABS.includes(startTab) ? startTab : 'home', null, 'none');
if (window.__START_RUN) Z.start(window.__START_RUN, { mode: 'free' });
Z.connect(() => { if (cur && TABS.includes(cur.name)) rerender(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && cur && cur.name == 'home') rerender(); });
}
