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
  return { pre: false, idx, week: Math.floor(idx / 7) + 1, dow: idx % 7, start: st };
};
/* stage 1: weeks 1-8, stage 2: weeks 9-16, stage 3: the personal plan, which has no end */
const stageNo = w => w <= 8 ? 1 : w <= 16 ? 2 : 3;
const STAGE = ['', '1-bosqich, poydevor', "2-bosqich, qo'llash", '3-bosqich, shaxsiy reja'];
const isBase = w => w % 8 == 0;                       // every 8th Sunday repeats the 5 part measurement
const baseWeek = key => +key.slice(1);                // 'b0' -> 0, 'b16' -> 16
const baseName = key => key == 'b0' ? "Boshlang'ich o'lchov" : `${baseWeek(key)}-hafta o'lchovi`;
const weekOf = n => {
  if (isBase(n) && !Z.DRILLS['base' + n]) Z.DRILLS['base' + n] = { ...Z.DRILLS.base8, t: baseName('b' + n) };
  if (Z.WEEKS[n]) return Z.WEEKS[n];
  const T = Z.WEEKS.filter(W => W && !isBase(W.n)).map(W => W.testDrill), i = n - 17, id = isBase(n) ? 'base' + n : T[(i - Math.floor(i / 8)) % T.length], D = Z.DRILLS[id];
  return { n, title: 'Shaxsiy reja', stage: 3, col: '#B9A2FF', img: 'i-osish', short: "Eng sust 3 ko'nikma navbat bilan", daily: "Ilova oxirgi 4 haftadagi eng sust 3 ko'nikmangizni navbat bilan beradi.",
    test: isBase(n) ? "5 qismli o'lchov: boshlang'ich natija bilan yana solishtirasiz." : `${D.t}: ${D.s}.`, sign: "Sust ko'nikma foizi 4 hafta oldingidan yuqori.", drill: personal, testDrill: id };
};
Z.weekOf = weekOf;
/* the three weakest skills of the last 4 weeks take turns; today's own results do not change today's choice */
const personal = d => {
  const t = today(), from = addDays(t, -28), res = allRes().filter(r => r.date >= from && r.date < t);
  const rank = SK.filter(s => s.core).map(s => { const v = res.flatMap(r => s.k.map(sp => skScore(r, sp))).filter(x => x != null); return { id: s.drill, a: v.length ? v.reduce((x, y) => x + y, 0) / v.length : .5 }; }).sort((x, y) => x.a - y.a);
  return rank[d % 3].id;
};
Z.personal = personal;
const weekImg = (W, cls, fall) => Z.img(W.img || 'h-' + W.n, fall, cls);
const weekKick = (w, test) => w > 8 ? { kick: `${w}-hafta${test ? ' sinovi' : ''}` } : {};
const fold = (t, s, html) => html ? `<details class="fold"><summary><div><b>${esc(t)}</b><span class="mut">${esc(s)}</span></div>${svg('chev', 2.4, 20)}</summary>${html}</details>` : '';
const dayOf = k => S().days[k] || (S().days[k] = { c: {}, res: [] });
const testKey = w => (isBase(w) ? 'b' : 'w') + w;
const baseDone = key => { const t = S().tests[key]; return t && t.parts && ['words', 'room', 'focus', 'math', 'sudoku'].every(p => t.parts[p]); };
const todayDrill = p => {
  if (p.pre) return null;
  const W = weekOf(p.week);
  if ((S().days[today()] || {}).busy) { const id = W.drill(p.dow == 6 ? 0 : p.dow); return { id: Z.SHORT[id] || id, busy: true }; }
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
    case 'breath': return r.cycles != null ? `${r.min} daqiqa, ${r.cycles} to'g'ri aylana, ${r.dist} xato` : `${r.min} daqiqa, ${r.dist} chalg'ish`;
    case 'deep': return r.v == 3 ? `${Math.round(r.sec / 60)} daqiqa, ${r.probes ? `ishda ${Math.round(r.on / r.probes * 100)}%, ` : ''}${r.dist} chalg'ish${r.leave ? `, ${r.leave} marta ilovadan chiqish` : ''}` : r.probes != null ? `${r.min} daqiqa, ${r.probes ? `ishda ${r.on} / ${r.probes}, ` : ''}${r.dist} chalg'ish` : `${r.min} daqiqa, ${r.dist} chalg'ish`;
    case 'look': case 'people': return r.v == 3 ? `${r.ok} / ${r.goal} to'g'ri detal${r.place ? `, ${r.place}` : ''}` : `${r.ok} ta to'g'ri, ${r.n} tadan`;
    case 'room': return r.hit != null ? `${r.hit} / ${r.of} tanildi, ${r.fa} xato` : `${r.ok} ta to'g'ri, ${r.n} tadan`;
    case 'roomScene': return `${r.hit} / ${r.of} tanildi, ${r.fa} xato, joy ${r.pos} / ${r.posOf}`;
    case 'scene': case 'person': case 'faces': return `${r.ok} / ${r.of} to'g'ri`;
    case 'changed': return `${r.found} / ${r.of || 3} topildi, ${r.sec} soniya`;
    case 'order': return `${r.ok} / ${r.n} tartibda`;
    case 'link': return r.later != null ? `${r.later} / ${r.n} so'z, 1 soatdan keyin` : `${r.n} so'z yodlandi, eslash kutilmoqda`;
    case 'words': return `${r.ok} / ${r.n} so'z${r.later != null ? `, ertasi kuni ${r.later}` : ''}`;
    case 'palace': return `${r.ok} / ${r.n} joy${r.later != null ? `, 24 soatdan keyin ${r.later}` : ''}`;
    case 'digits': return `${r.ok} / ${r.n} raqam`;
    case 'digitsFaces': return `raqam ${r.d} / ${r.n || 20}, ism ${r.f} / ${r.of || 5}`;
    case 'math': return `${r.ok} / ${r.of || 10} to'g'ri, ${Z.msS(r.sec)}`;
    case 'sudoku': return r.solved ? `${Z.msS(r.sec)} da yechildi` : 'yechilmadi';
    case 'pause': return `${r.ok} / ${r.n} javob o'ylab berildi, o'rtacha ${(r.avgPause / 1000).toFixed(1).replace('.', ',')} s`;
    case 'no': return `${r.ok} / ${r.n} qisqa «yo'q»`;
    case 'voice': return r.wpm != null ? `daqiqasiga ${r.wpm} so'z` : `${r.sec} soniya erkin nutq`;
    case 'pressure': return `bosimda ${r.ok} / ${r.of}, xotirjam ${r.calm} / ${r.n}`;
    case 'talk': return `${r.ok} / ${r.n} to'g'ri javob`;
    case 'control': return `${r.fa} ta shoshib bosish, ${r.hits} / ${r.go} bosildi`;
    case 'nego': return r.deal ? `${Z.fmtSum(r.price)} so'mga kelishildi` : "kelishuv bo'lmadi";
    case 'time': return `${r.ok} / ${r.n} ish bajarildi`;
  }
  return '';
};
Z.sumText = sumText;
const DLV = { look: 'look', deep20: 'deep', xPause: 'pause', xNo: 'no', xVoice: 'voice', xPressure: 'pressure', xTalk: 'talk', xControl: 'control', xNego: 'nego', scene: 'scene', roomScene: 'room', person: 'person', changed: 'changed', order: 'order', link15: 'words', palace10: 'palace', palace15: 'palace', palace20: 'palace', digits20: 'digits', faces5: 'faces', sudoku: 'sudoku', math10: 'math' };
const drillSub = id => {
  const D = Z.DRILLS[id] || {};
  if (!Z.LEVELS) return D.s || '';
  if (id == 'digitsFaces') return `${Z.lv('digits').step.label} + ${Z.lv('faces').step.label}`;
  const k = DLV[id]; if (!k) return D.s || '';
  const L = Z.lv(k); return `${L.i + 1}-daraja: ${L.step.label}`;
};
Z.drillSub = drillSub;
const mainNum = r => {
  switch (r.k) {
    case 'breath': return r.cycles != null ? [r.cycles, `to'g'ri aylana, ${r.dist} xato`, 0, 'tap'] : [r.dist, "chalg'ish", 'low'];
    case 'deep': return r.v == 3 ? [Math.round((Z.score(r) || 0) * 100), `% diqqat bali, ${Math.round(r.sec / 60)} daqiqa`, 0, 'pct'] : [r.dist, "chalg'ish", 'low'];
    case 'look': case 'people': return r.v == 3 ? [r.ok, `/ ${r.goal} to'g'ri detal`, 0, 'v3'] : [r.ok, `ta to'g'ri, ${r.n} tadan`];
    case 'room': return r.hit != null ? [r.hit, `/ ${r.of} tanildi`, 0, 'rec'] : [r.ok, `ta to'g'ri, ${r.n} tadan`];
    case 'roomScene': return [Math.round(Z.score(r) * 100), `% to'g'ri, ${r.n} narsa`, 0, 'pct'];
    case 'scene': case 'person': case 'faces': return [r.ok, `/ ${r.of} to'g'ri`];
    case 'changed': return [r.found, `/ ${r.of || 3} o'zgarish`];
    case 'order': return [r.ok, `/ ${r.n} tartibda`];
    case 'link': return [r.n, "so'z yodlandi"];
    case 'words': case 'palace': case 'digits': return [r.ok, `/ ${r.n}`];
    case 'digitsFaces': return [r.d, `/ ${r.n || 20} raqam, ism ${r.f} / ${r.of || 5}`];
    case 'math': return [r.ok, `/ ${r.of || 10}, ${Z.msS(r.sec)}`];
    case 'sudoku': return [r.solved ? Z.msS(r.sec) : '-', r.solved ? 'vaqt' : 'yechilmadi'];
    case 'pause': return [r.ok, `/ ${r.n} javob o'ylab berildi`];
    case 'no': return [r.ok, `/ ${r.n} qisqa «yo'q»`];
    case 'voice': return r.wpm != null ? [r.wpm, "so'z daqiqasiga", 0, 'wpm'] : [Math.round((r.p || 0) * 100), '% ball, erkin nutq', 0, 'pct'];
    case 'pressure': return [r.ok, `/ ${r.of} bosim ostida`];
    case 'talk': return [r.ok, `/ ${r.n} to'g'ri`];
    case 'control': return [r.fa, `shoshib bosish, ${r.nogo} tadan`, 'low'];
    case 'nego': return [Math.round((r.p || 0) * 100), r.deal ? `% ball, ${Z.fmtSum(r.price)} so'm` : "% ball, kelishilmadi", 0, 'pct'];
    case 'time': return [r.ok, `/ ${r.n} ish bajarildi`];
  }
  return ['', ''];
};

/* pending recalls */
const dueAt = (from, h) => { if (h < 24) return from + h * 3600e3; const d = new Date(from); d.setHours(5, 0, 0, 0); d.setDate(d.getDate() + Math.round(h / 24)); return d.getTime(); };
Z.dueAt = dueAt;
Z.addPend = ({ kind, items, loci, label, hours, stages, src, lv }) => {
  const st = stages && stages.length ? stages : [hours || 24], made = Date.now();
  const id = 'p' + made + Math.floor(Math.random() * 1000);
  S().pend.push({ id, kind, items, loci, label, st: 0, stages: st, hours: st[0], due: dueAt(made, st[0]), made, date: today(), test: src && src.test ? src.testKey : null, lv: lv || null, hist: [] });
  Z.save('pend'); return id;
};
const stageOf = p => p.stages ? p.stages[p.st || 0] : p.hours;
const agoTxt = h => h >= 24 ? `${Math.round(h / 24)} kun` : `${h} soat`;
const linkPend = (p, score) => {
  const h = stageOf(p), n = p.items.length, first = !(p.hist && p.hist.length), out = { first: first ? null : p.hist[0].ok, lvs: [] };
  const rec = { h, ok: score, n, kind: p.kind, d: today() };
  let r = null;
  if (p.test) { r = S().tests[p.test]; if (r) { r.ts2 = Date.now(); if (first) r.later = score; (r.rec = r.rec || []).push(rec); Z.save('test', p.test); } }
  else { const d = S().days[p.date]; r = d && d.res.find(x => x.pend == p.id || x.pend2 == p.id); if (r) { if (first && (r.k == 'link' || r.k == 'words' || r.k == 'palace')) r.later = score; (r.rec = r.rec || []).push(rec); } }
  if (first && p.lv && Z.LEVELS[p.lv]) { const u = Z.lvUpdate(p.lv, n ? score / n : 0); const lv = { key: u.key, from: u.from, to: u.to, note: u.note }; out.lvs.push(lv); if (r) (r.lvs = r.lvs || []).push(lv); }
  if (r && !p.test) { S().days[p.date].ts = Date.now(); Z.save('day', p.date); }
  p.hist = [...(p.hist || []), { h, ok: score, d: today() }];
  const nx = (p.st || 0) + 1;
  if (p.stages && nx < p.stages.length) { p.st = nx; p.hours = p.stages[nx]; p.due = Math.max(dueAt(p.made, p.stages[nx]), dueAt(Date.now(), p.stages[nx] - h)); }
  else Z.dropPend([p.id]);
  Z.save('pend');
  return out;
};

/* ---------- streaks and stats ---------- */
const doneDay = k => { const d = S().days[k]; return !!(d && d.c && d.c.m); };
/* One missed day a week is a rest day and does not break the streak. It is worked out forward from the stored days,
   so the answer for a past day never changes: a missed day is forgiven when the last forgiven one was 7 or more days before. */
const REST = 7;
const streakInfo = () => {
  const t = today(), ks = Object.keys(S().days).filter(k => k <= t && doneDay(k)).sort(), rest = new Set();
  let run = 0, best = 0, prev = null, lr = null;
  const free = k => !lr || diff(lr, k) >= REST;
  for (const k of ks) {
    const g = prev ? diff(prev, k) : 0, miss = addDays(k, -1);
    if (g == 1) run++;
    else if (g == 2 && free(miss)) { run++; lr = miss; rest.add(miss); }
    else { run = 1; lr = null; }
    best = Math.max(best, run); prev = k;
  }
  const g = prev ? diff(prev, t) : 9, y = addDays(t, -1); let saved = false;
  if (g == 2 && free(y)) { saved = true; rest.add(y); } else if (g > 1) run = 0;
  return { cur: run, best, rest, saved };
};
Z.streakInfo = streakInfo;
const streak = () => streakInfo().cur;
const bestStreak = () => streakInfo().best;

/* ---------- navigation ---------- */
const TABS = ['home', 'drills', 'tests', 'grow'];
let stack = [], cur = null, cleanups = [];
const SCR = {};
function show(name, arg, how = 'tab') {
  stale = false;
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
/* while a sheet is open the redraw waits, so typed text is not lost; it runs once the sheet closes */
let stale = false;
const openSheet = () => $('.shwrap:not([data-closing])');
Z.sheetClosed = () => { if (stale) rerender(); };
const rerender = () => { if (openSheet()) { stale = true; return; } if (cur && TABS.includes(cur.name)) show(cur.name, cur.arg, 'none'); };
Z.rerender = rerender;

/* ---------- start activities ---------- */
const XKEY = { xPause: 'pause', xNo: 'no', xVoice: 'voice', xTalk: 'talk', xControl: 'control', xTime: 'time', xPressure: 'pressure', xNego: 'nego' };
Z.start = (id, ctx = {}) => {
  const xk = XKEY[id], pr = S().profile;
  if (xk && !window.__NOLESSON && !(pr.xSeen || []).includes(xk) && Z.XLESSONS[xk]) { pr.xSeen = [...(pr.xSeen || []), xk]; Z.save('profile'); return lessonSheet(0, () => Z.start(id, ctx), { ...Z.XLESSONS[xk], kick: 'Qisqa dars, 1 daqiqa' }); }
  if (/^base\d+$/.test(id)) return Z.go('base', { key: 'b' + id.slice(4), ctx });
  if (ctx.mode == 'test' && !ctx.again && S().tests[ctx.testKey]) return Z.confirm("Qayta topshirasizmi?", `Oldingi natija: ${esc(sumText(S().tests[ctx.testKey]))}. Yangisi uning o'rniga yoziladi.`, 'Ha, qayta', "Yo'q", () => Z.start(id, { ...ctx, again: 1 }));
  Z.go('run', { id, ctx });
};
const store = (id, ctx, r) => {
  const t = today(), rec = { ...r, d: id, ts: Date.now() };
  if (ctx.mode == 'test') { S().tests[ctx.testKey] = { ...rec, date: t }; Z.save('test', ctx.testKey); const old = S().pend.filter(x => x.test == ctx.testKey && x.id != r.pend).map(x => x.id); if (old.length) Z.dropPend(old); }
  if (ctx.mode == 'part') { const tk = S().tests[ctx.baseKey] || (S().tests[ctx.baseKey] = { parts: {} }); tk.parts[ctx.part] = rec; tk.ts = Date.now(); Z.save('test', ctx.baseKey); }
  if (ctx.mode == 'daily' || ctx.mode == 'free' || ctx.mode == 'test') {
    const d = dayOf(t);
    if (ctx.mode != 'test') d.res.push({ ...rec, free: ctx.mode == 'free' ? 1 : undefined });
    if (ctx.mode == 'daily' || ctx.today) { if (!d.c.m) d.justM = 1; d.c.m = true; }
    if (ctx.x) { d.x = d.x || {}; d.x.f = 1; }
    d.ts = Date.now(); Z.save('day', t);
  }
};

/* runner screen */
SCR.run = (el, { id, ctx }) => {
  el.classList.add('runner');
  el.innerHTML = `<div class="top2"><button class="icobtn" id="bk" aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick" id="kk"></div><h2 class="disp" id="tt"></h2></div></div><div id="ph"></div>`;
  let ints = [], outs = [], fins = [];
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
    later: (f, ms) => { const t = setTimeout(f, ms); outs.push(t); return t; },
    cleanup: f => fins.push(f),
    back: () => Z.back(),
    swap: nid => { show('run', { id: nid, ctx }, 'none'); },
    finish: r => { ints.forEach(clearInterval); outs.forEach(clearTimeout); Z.awake(false); store(id, ctx, r); show('result', { id, ctx, r }, 'push'); }
  };
  cleanups.push(() => { ints.forEach(clearInterval); outs.forEach(clearTimeout); fins.forEach(f => { try { f(); } catch (e) {} }); Z.awake(false); });
  $('#bk', el).onclick = () => P.busy() ? Z.confirm("Mashqni to'xtatasizmi?", 'Bu urinish saqlanmaydi.', "Ha, to'xtatish", 'Davom etish', () => Z.back()) : Z.back();
  if (id == 'recall') return recallRun(P, ctx);
  Z.RUN[id](P, { ...ctx });
};
function recallRun(P, ctx) {
  const p = S().pend.find(x => x.id == ctx.pend); if (!p) return Z.back();
  const h = stageOf(p), ago = agoTxt(h);
  P.title(p.label, `${ago}dan keyingi eslash`);
  const fin = ok => { const o = linkPend(p, ok); Z.chime(); show('result', { id: 'recall', ctx, r: { k: 'recall', ok, n: p.items.length, kind: p.kind, h, first: o.first, lvs: o.lvs, next: S().pend.some(x => x.id == p.id) ? S().pend.find(x => x.id == p.id).due : null } }, 'push'); };
  if (p.kind == 'palace') Z.recallPalace(P, p.loci, p.items, `${ago} oldingi saroyingiz`, fin, { off: p.off || 0 });
  else if (p.kind == 'digits') Z.recallDigits(P, p.items, `${ago} oldin yodlagan son`, fin);
  else if (p.kind == 'faces') { P.set(`<div class="art-slot">${Z.img('i-yuz', '')}</div><p class="sub center">${ago} oldin tanishgan ${p.items.length} kishi. Har birining ismini eslang.</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Boshlash</button>`, el => $('#go', el).onclick = () => Z.quizFaces(P, p.items, ok => fin(ok))); }
  else Z.recallWords(P, p.items, `${ago} oldin yodlagan so'zlaringiz`, fin);
}

/* result screen */
const lvCard = u => {
  const D = Z.LEVELS[u.key]; if (!D) return '';
  const max = D.steps.length, txt = Z.lvText({ ...u, name: D.name, toL: D.steps[u.to].label, fromL: D.steps[u.from].label, max });
  const tag = u.note == 'up' ? 'Daraja oshdi' : u.note == 'down' ? 'Yengillashdi' : `${u.to + 1}-daraja`;
  return `<div class="lvc ${u.note}" data-to="${u.to}" data-from="${u.from}"><div class="row sp"><b>${esc(D.name)}</b><span class="lvtag">${tag}</span></div>
  <div class="lvbar">${Array.from({ length: max }, (_, j) => `<i class="${j <= u.from ? 'on' : ''}" style="transition-delay:${j * 70}ms"></i>`).join('')}</div><p class="mut">${esc(txt)}</p></div>`;
};
const anCard = r => {
  const an = Z.analyze(r); if (!an || (!an.L.length && !an.tip)) return '';
  return `<div class="card tahlil"><div class="kick">Tahlil</div>${an.L.map(l => `<p>${esc(l)}</p>`).join('')}${an.tip ? `<div class="tipb">${svg('spark', 2, 20)}<div><b>Keyingi safar uchun</b><span>${esc(an.tip)}</span></div></div>` : ''}</div>`;
};
SCR.result = (el, { id, ctx, r }) => {
  const sc = Z.score(r);
  const prev = r.k == 'recall' ? null : allRes().filter(x => x.k == r.k && x.ts && x.ts < Date.now() - 2000).pop();
  let [num, lab, low, tag] = r.k == 'recall' ? [r.ok, `/ ${r.n} esladingiz`] : mainNum(r);
  let cmp = '', good = false;
  if (prev) {
    const [pv, , , ptag] = mainNum(prev), ps = Z.score(prev);
    const same = (ptag || '') == (tag || '') && (prev.n || prev.of || 0) == (r.n || r.of || 0) && (r.k != 'breath' || prev.min == r.min);
    if (same && typeof num == 'number' && typeof pv == 'number') { const better = low ? num < pv : num > pv; good = better && (sc == null || sc >= .6); cmp = num == pv ? `O'tgan safar ham ${pv} edi` : better ? `O'tgan safardan yaxshi: oldin ${pv} edi` : `O'tgan safar ${pv} edi. Bu normal, natija oyma-oy o'sadi.`; }
    else if (sc != null && ps != null) { const a = Math.round(sc * 100), b = Math.round(ps * 100); good = a > b && sc >= .6; cmp = a == b ? `O'tgan safar ham ${b}% edi` : a > b ? `O'tgan safardan yaxshi: ${b}% edi, endi ${a}%` : `O'tgan safar ${b}% edi. Qiyinlik o'zgargan bo'lishi mumkin, bu normal.`; }
  }
  if (sc != null && sc >= .8) good = true;
  if (r.k == 'recall') cmp = r.first != null ? `Birinchi eslashda ${r.first} / ${r.n} edi.` : '';
  if (r.k == 'recall' && r.next) cmp = (cmp ? cmp + ' ' : '') + `Keyingi takrorlash: ${nice(keyOf(new Date(r.next)))}.`;
  const pend = r.pend && S().pend.find(x => x.id == r.pend);
  if (r.k == 'link') cmp = pend && pend.stages.length > 1 ? "1 soatdan keyin Bugun sahifasida eslash chiqadi, keyin 1, 3 va 7 kundan keyin." : "1 soatdan keyin Bugun sahifasida eslash oynasi chiqadi.";
  else if (pend) cmp = (cmp ? cmp + ' ' : '') + (pend.test ? "Ertangi tekshiruv Bugun va Sinovlar sahifasida kutadi." : "1, 3 va 7 kundan keyin takrorlash Bugun sahifasida chiqadi.");
  const art = good ? 'x-zor' : sc != null && sc < .5 ? 'x-davom' : 'x-yaxshi';
  const title = good ? "Zo'r natija!" : r.k == 'link' ? 'Yodlandi' : r.k == 'recall' ? 'Eslandi' : 'Bajarildi';
  const lvs = (r.lvs || []).map(lvCard).join('');
  el.innerHTML = `<div class="resw">
    <div class="art-big">${Z.img(art, `<div class="medal ${good ? 'gold' : ''}">${svg(good ? 'trophy' : 'check', 1.8)}</div>`)}</div>
    <h1 class="disp center">${title}</h1>
    <div class="bignum"><b class="disp num" id="bn">${typeof num == 'number' ? 0 : esc(num)}</b><span>${esc(lab)}</span></div>
    ${cmp ? `<p class="sub center">${esc(cmp)}</p>` : ''}
    ${ctx.mode == 'daily' || ctx.today ? `<div class="okline">${svg('check', 3, 18)}Bugungi mashq belgilandi</div>` : ''}
    ${lvs}${Z.deepStrip ? Z.deepStrip(r) : ''}${anCard(r)}
    <button class="cta" id="ok" style="margin-top:22px">Tayyor</button></div>`;
  if (typeof num == 'number') Z.countUp($('#bn', el), num, 900);
  setTimeout(() => { if (good) { Z.confetti($('.art-big', el), 46); Z.chime(); } }, 350);
  setTimeout(() => $$('.lvc', el).forEach(c => { const to = +c.dataset.to, from = +c.dataset.from; $$('.lvbar i', c).forEach((x, j) => x.classList.toggle('on', j <= to)); if (to > from) { Z.ping(1170, .1); Z.bump($('.lvtag', c)); } }), 900);
  if (!Z.RM) $$('.lvc,.tahlil', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 500 + i * 140, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  $('#ok', el).onclick = () => {
    if (ctx.mode == 'part') { stack = stack.filter(s => s && s.name != 'run'); const b = stack.pop(); return show(b && b.name == 'base' ? 'base' : 'tests', b && b.arg, 'pop'); }
    Z.home(ctx.from || 'home');
  };
};

/* ---------- home ---------- */
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Xayrli tong' : h < 17 ? 'Xayrli kun' : 'Xayrli kech'; };
SCR.home = el => {
  const p = plan(), t = today(), d = S().days[t] || { c: {} }, c = d.c || {};
  const done = [!!c.b, !!c.m, !!c.y], SI = streakInfo(), st = SI.cur;
  let top = `<div class="bar"><div class="hello">${greet()}<b>${esc(S().profile.name || 'Ziyrak')}</b></div>
  <div class="row" style="gap:10px"><span class="flame">${Z.flame()}<span class="num" id="streak">${st}</span></span><button class="icobtn" data-go="settings" aria-label="Sozlamalar">${Z.img('i-sozlama', svg('gear', 2), 'gearimg')}</button></div></div>`;
  if (p.pre) {
    el.innerHTML = top + (Z.has('x-kutish') ? `<div class="herob">${Z.img('x-kutish', '')}</div>` : Z.eye([0, 0, 0], true)) + `<div class="weekname"><span class="chip"><span class="dot"></span>Reja ${p.left} kundan keyin boshlanadi</span>
    <div class="disp">${nice(p.start)}, dushanba</div><div class="sub" style="margin-top:6px">Ikki bosqich, 16 hafta: diqqat, kuzatish, xotira va fikrlash. Kuniga 25-30 daqiqa.</div></div>
    ${pendCards()}${factCard()}${xCard()}
    <div class="sect"><h2 class="disp">Hozirdan tayyorlaning</h2></div>
    <div class="list">
      ${listBtn(baseDone('b0') ? 'check' : 'flask', baseDone('b0') ? "Boshlang'ich o'lchov bajarildi" : "Boshlang'ich o'lchovni hozir qilish", baseDone('b0') ? `${nice(p.start)} o'rniga shu natija bilan solishtiriladi` : '5 qism, 25 daqiqa. Natijani 8-haftada solishtirasiz', 'start:base0', 'i-olchov')}
      ${listBtn('target', 'Mashqlarni sinab ko\'rish', "Rasm, so'z, raqam, Sudoku va boshqalar", 'go:drills', 'i-mashqlar')}
      ${listBtn('cal', 'Boshlanish sanasini o\'zgartirish', `Hozir: ${nice(p.start)}`, 'go:settings', 'i-kalendar')}
    </div>`;
    mountHome(el, [0, 0, 0]);
    return;
  }
  const W = weekOf(p.week), td = todayDrill(p), D = Z.DRILLS[td.id], topic = Z.TOPICS[p.dow];
  const weekStart = addDays(p.start, (p.week - 1) * 7);
  const beads = SH.map((s, i) => { const k = addDays(weekStart, i), ok = doneDay(k), now = k == t, rs = SI.rest.has(k); return `<div class="bd ${ok ? 'ok' : ''} ${now ? 'now' : ''} ${i == 6 && !ok ? 'sun' : ''} ${rs ? 'rest' : !ok && !now && k < t ? 'miss' : ''}"${rs ? ' title="Dam kuni"' : ''}><i>${ok ? svg('check', 3.2, 18) : rs ? svg('pause', 2.6, 18) : i == 6 ? svg('flask', 2.2, 18) : parse(k).getDate()}</i>${s}</div>`; }).join('');
  const pct = SH.filter((_, i) => doneDay(addDays(weekStart, i))).length;
  const mres = (d.res || []).filter(r => !r.free).pop();
  const tasks = [
    { i: 0, ic: 'book', img: 'i-bilim', t: p.dow == 6 ? 'Bilim: takrorlash' : `Bilim, ${td.busy ? 3 : 10} daqiqa`, b: topic.t, dsc: (d.fact && p.dow != 6) ? `Fakt: ${d.fact}` : topic.d, act: 'bilim' },
    { i: 1, ic: 'target', img: 'i-mashq', t: td.test ? 'Haftalik sinov' : td.base ? "Boshlang'ich o'lchov" : 'Haftaning mashqi', b: td.test || td.base ? D.s : drillSub(td.id).replace(/^\d+-daraja: /, ''), dsc: c.m && mres ? `Natija: ${sumText(mres)}` : td.busy ? 'Qisqa variant, 3-5 daqiqa.' : td.test ? W.test : td.base ? "Birinchi kun: 5 ta o'lchov. Keyin ular bilan o'sishingiz solishtiriladi." : W.daily, act: 'mashq' },
    { i: 2, ic: 'pen', img: 'i-yozuv', t: 'Kundalik', b: td.busy ? '1 daqiqa' : '2 daqiqa', dsc: d.note ? `Yozuv: ${d.note}` : 'Bugungi natija va bitta kuzatuv.', act: 'yozuv' }
  ];
  el.innerHTML = top + Z.eye(done) + `<div class="weekname"><span class="chip" style="color:${W.col};background:${W.col}1f"><span class="dot"></span>${STAGE[stageNo(p.week)]} · ${p.week}-hafta</span>
  <div class="disp">${esc(W.title)}</div><div class="sub" style="margin-top:6px">${UZD[p.dow]}, ${nice(t)}. Bugun <b class="num" id="cnt" style="color:var(--ink)">${done.filter(Boolean).length}</b> / 3 bajarildi</div></div>
  <div class="beads" style="--pr:${Math.max(0, (pct - .5) / 6 * 100)}%">${beads}</div>
  ${SI.saved && !done[1] ? `<p class="restnote">Kecha dam kuni bo'ldi, ${st} kunlik seriya saqlandi. Bugun qisqa mashq ham yetadi.</p>` : ''}
  ${p.week <= 2 && !td.base && !baseDone('b0') ? `<div class="list" style="margin-top:16px">${listBtn('flask', "Boshlang'ich o'lchov qilinmagan", "5 qism, 25 daqiqa. Usiz 8-haftada o'sishni solishtirib bo'lmaydi", 'start:base0', 'i-olchov')}</div>` : ''}${newStage(p)}${reportTeaser(p)}${pendCards()}${factCard()}
  <div class="sect"><h2 class="disp">Bugungi ish</h2><span class="mut">${td.busy ? '8-10' : td.base ? '35-40' : '25-30'} daqiqa${revMin() ? `, takrorlash ~${revMin()}` : ''}</span></div>
  ${done[1] ? '' : `<div class="busyrow"><div><b>${td.busy ? 'Band kun rejimi' : 'Bugun vaqtingiz kammi?'}</b><div class="mut">${td.busy ? `Qisqa mashq ham seriyani saqlaydi.${p.dow == 6 ? ' Haftalik sinov Sinovlar sahifasida kutadi.' : ''}` : 'Qisqa variant, seriya saqlanadi'}</div></div><button class="chipbtn ${td.busy ? 'on' : ''}" data-busy>${td.busy ? "To'liq reja" : 'Band kunim'}</button></div>`}
  <div class="trail">${tasks.map(k => `<div class="task ${done[k.i] ? 'done' : ''}" data-i="${k.i}">
    <button class="node" data-chk="${k.i}" aria-label="${done[k.i] ? 'Belgini olib tashlash' : 'Bajarildi deb belgilash'}">${done[k.i] ? Z.TICK : Z.img(k.img, svg(k.ic, 2), 'nodeimg')}</button>
    <div class="tbody" data-act="${k.act}"><div class="tt">${esc(k.t)}<span class="badge">${esc(k.b)}</span></div><div class="td">${esc(k.dsc)}</div>
    ${k.i == 1 && !done[1] ? `<div class="focus"><div class="row"><div class="dico">${Z.img(td.test ? 'x-yakshanba' : Z.DIMG[td.id] || 'i-mashq', svg(D.ic, 2))}</div><div><b>${esc(D.t)}</b><div class="mut" style="color:#D9CEFF">${esc(td.test || td.base ? D.s : drillSub(td.id))}</div></div></div><div class="row"><button class="cta" data-start="1">${svg('play')}${td.test ? 'Sinovni boshlash' : td.base ? "O'lchovni boshlash" : 'Mashqni boshlash'}</button></div>
    ${W.alt && !td.test && !td.busy ? `<button class="linkbtn" data-alt="${W.alt}">Yoki ilova ichidagi rasm bilan</button>` : ''}</div>` : ''}</div></div>`).join('')}</div>
  ${moreOpen(d, p, () => `${missionCard(p, d)}
  ${xCard()}
  ${p.dow != 6 ? `<div class="teaser" data-go="tests"><div class="ic">${Z.img('x-yakshanba', svg('flask', 2))}</div><div><div style="font-weight:800">Yakshanba: haftalik sinov</div><div class="mut">${esc(W.test)}</div></div></div>` : ''}`)}`;
  mountHome(el, done);
  const mb = $('#more', el); if (mb) mb.onclick = () => { const pr = S().profile, on = !pr.moreOpen; pr.moreOpen = on ? 1 : 0; Z.save('profile'); mb.setAttribute('aria-expanded', on); $('#morebox', el).hidden = !on; Z.buzz(8); };
  $$('[data-start]', el).forEach(b => b.onclick = () => Z.start(td.id, td.test ? { mode: 'test', testKey: testKey(p.week), today: 1, test: 1, ...weekKick(p.week, 1) } : td.base ? { mode: 'daily', today: 1 } : { mode: 'daily', ...weekKick(p.week) }));
  $$('[data-alt]', el).forEach(b => b.onclick = () => Z.start(b.dataset.alt, { mode: 'daily' }));
  $$('[data-act]', el).forEach(b => b.onclick = e => {
    if (e.target.closest('button')) return;
    const a = b.dataset.act; if (a == 'bilim') bilimSheet(p); if (a == 'yozuv') yozuvSheet(); if (a == 'mashq' && done[1]) Z.go('day', t);
  });
  $$('[data-chk]', el).forEach(b => b.onclick = () => toggleTask(+b.dataset.chk, b, el));
  const bz = $('[data-busy]', el); if (bz) bz.onclick = () => { const x = dayOf(t); x.busy = x.busy ? 0 : 1; x.ts = Date.now(); Z.save('day', t); Z.buzz(12); rerender(); };
  if (!td.busy) maybeLesson(p);
};
/* the first two days of a new stage */
const newStage = p => (p.week == 9 || p.week == 17) && p.dow <= 1 ? `<div class="list" style="margin-top:16px">${listBtn('trophy', `${stageNo(p.week) - 1}-bosqich tugadi`, p.week == 9 ? "Endi 2-bosqich: hisob, mantiq, tartib va bosim. O'sishingizni ko'ring" : "Endi shaxsiy reja: har kuni eng sust ko'nikmalaringiz. O'sishingizni ko'ring", 'go:grow', 'x-bosqich')}</div>` : '';
/* rough minutes for the reviews that are due now */
const revMin = () => S().pend.filter(x => x.due <= Date.now()).length * 2 + Math.ceil(Math.min(5, dueFacts().length) / 2);
/* everything beyond the 3 daily tasks, folded; the choice is remembered */
const moreOpen = (d, p, html) => { const on = !!S().profile.moreOpen, m = d.mis && d.mis.w == p.week;
  return `<button class="morebtn" id="more" aria-expanded="${on}" aria-controls="morebox"><div><b>Qo'shimcha, ixtiyoriy</b><span class="mut">Xarakter yo'li ${xDone()}/3, hayotiy topshiriq${m ? ' bajarildi' : ''}</span></div>${svg('chev', 2.4, 20)}</button><div class="more" id="morebox" ${on ? '' : 'hidden'}>${html()}</div>`; };
/* ---------- xarakter yo'li: home card ---------- */
const xDone = () => { const t = today(), d = S().days[t] || {}, x = d.x || {}; return [x.f, x.l, Z.braveToday(t).done].filter(Boolean).length; };
const xWeek = () => { const pr = S().profile; if (!pr.xStart) { pr.xStart = today(); Z.save('profile'); } return Math.max(1, Math.floor(diff(pr.xStart, today()) / 7) + 1); };
const planTxt = st => st == 'plan' ? 'Rejani tekshirish' : st == 'done' ? 'Reja tekshirildi' : 'Kun rejasi';
const xCard = () => {
  const t = today(), d = S().days[t] || {}, x = d.x || {}, wk = xWeek(), F = Z.xFocus(wk);
  const br = Z.braveToday(t), jr = !!(d.jr && (d.jr.a || d.jr.b || d.jr.c)), ps = Z.planState(t);
  const n = xDone();
  const urg = (x.urges || []).length;
  return `<div class="xcard" style="--xp:${n / 3}"><div class="row sp"><div><div class="kick">Xarakter yo'li, ${wk}-hafta</div><h2 class="disp">${esc(F.t)}</h2></div><div class="xring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="r0"/><circle cx="22" cy="22" r="18" class="r1"/></svg><b class="num">${n}/3</b></div></div>
  <button class="xrow ${x.f ? 'done' : ''}" data-xs="${F.id}"><div class="dico">${Z.img(F.img, svg(F.ic, 2))}</div><div class="xt"><b>${x.f ? 'Xarakter mashqi bajarildi' : 'Xarakter mashqi'}</b><span>${esc(F.id == 'xTime' ? planTxt(ps) : drillSub(F.id))}</span></div><i class="xgo">${x.f ? svg('check', 3, 16) : svg('play', 2.4, 16)}</i></button>
  <button class="xrow ${x.l ? 'done' : ''}" data-xl><div class="xbox">${x.l ? svg('check', 3, 16) : ''}</div><div class="xt"><b>Hayotda</b><span>${esc(F.life)}</span></div></button>
  <button class="xrow ${br.done ? 'done' : ''}" data-xb><div class="dico">${Z.img('i-yulduz', svg('spark', 2))}</div><div class="xt"><b>${br.done || br.part ? `Jasorat: qo'rquv ${br.b} → ${br.a}` : br.fail ? 'Jasorat: ertaga yana' : br.plan ? 'Jasorat rejalandi: natijani belgilang' : 'Bugungi jasorat'}</b><span>${esc(Z.braveText(br))}</span></div></button>
  <div class="xchips"><button class="chipbtn ${ps == 'done' ? 'on' : ''}" data-xt>${svg('cal', 2, 15)}${planTxt(ps)}</button><button class="chipbtn" data-xu>${svg('pause', 2, 15)}To'xta${urg ? ` (${urg})` : ''}</button>${plan().pre ? `<button class="chipbtn ${jr ? 'on' : ''}" data-xj>${svg('pen', 2, 15)}Kundalik</button>` : ''}</div></div>`;
};
function mountX(el) {
  const t = today(), F = Z.xFocus(xWeek());
  $$('[data-xs]', el).forEach(b => b.onclick = () => Z.start(b.dataset.xs, { mode: 'free', x: 1, kick: "Xarakter yo'li" }));
  $$('[data-xl]', el).forEach(b => b.onclick = () => { const d = dayOf(t); d.x = d.x || {}; d.x.l = d.x.l ? 0 : 1; d.ts = Date.now(); Z.save('day', t); Z.buzz(12); if (d.x.l) Z.ping(990, .1); rerender(); });
  $$('[data-xb]', el).forEach(b => b.onclick = () => Z.braveSheet(t, rerender));
  $$('[data-xt]', el).forEach(b => b.onclick = () => Z.start('xTime', { mode: 'free', x: F.id == 'xTime' ? 1 : 0, kick: "Xarakter yo'li" }));
  $$('[data-xu]', el).forEach(b => b.onclick = () => Z.urgeSheet(t, rerender));
  $$('[data-xj]', el).forEach(b => b.onclick = () => yozuvSheet());
}
function mountHome(el, done) {
  mountX(el);
  const d = S().days[today()];
  const just = d && d.justM; if (just) { delete d.justM; }
  Z.fillEye(el, done.map((v, i) => i == 1 && just ? 0 : v), !just);
  if (just) setTimeout(() => { Z.fillEye(el, done, false); const n = $('.task[data-i="1"] .node', el); n && n.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' }); Z.confetti(n); allDoneCheck(el, done); }, 500);
  if (!Z.RM) $$('.bd,.task,.teaser,.list>*,.pend,.xcard', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 250 + i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  $$('[data-go]', el).forEach(b => b.onclick = () => Z.go(b.dataset.go));
  $$('[data-l]', el).forEach(b => b.onclick = () => { const [a, v] = b.dataset.l.split(':'); a == 'go' ? Z.go(v) : Z.start(v, { mode: 'daily', today: 1 }); });
  $$('[data-pend]', el).forEach(b => b.onclick = () => Z.go('run', { id: 'recall', ctx: { pend: b.dataset.pend } }));
  $$('[data-facts]', el).forEach(b => b.onclick = factSheet);
  $$('[data-rep]', el).forEach(b => b.onclick = () => Z.go('report', +b.dataset.rep));
  $$('[data-mis]', el).forEach(b => b.onclick = () => missionSheet(plan()));
  const tk = setInterval(() => { $$('[data-due]', el).forEach(x => { const l = +x.dataset.due - Date.now(); if (l <= 0) { clearInterval(tk); rerender(); } else x.textContent = dueTxt(+x.dataset.due); }); }, 15000);
  cleanups.push(() => clearInterval(tk));
}
const listBtn = (ic, t, s, l, img) => `<button class="teaser lb" data-l="${l}"><div class="ic">${Z.img(img, svg(ic, 2))}</div><div style="flex:1;text-align:left"><div style="font-weight:800">${esc(t)}</div><div class="mut">${esc(s)}</div></div>${svg('chev', 2.2, 20)}</button>`;
const dueTxt = due => { const l = due - Date.now(); return l > 20 * 3600e3 ? `${nice(keyOf(new Date(due)))} kuni` : l > 3600e3 ? `${Math.ceil(l / 3600e3)} soatdan keyin` : `${Math.max(1, Math.ceil(l / 60e3))} daqiqadan keyin`; };
function pendCards(all) {
  const L = S().pend.slice().sort((a, b) => a.due - b.due); if (!L.length) return '';
  const t = Date.now(), due = L.filter(p => p.due <= t), soon = L.filter(p => p.due > t && (all || p.due - t < 3 * 3600e3)), later = L.filter(p => p.due > t && !soon.includes(p));
  const card = p => { const d = p.due <= t, h = stageOf(p), long = h >= 24;
    return `<div class="pend ${d ? 'due' : ''}"><div class="ic">${Z.img(d ? 'x-eslash' : 'i-eslatma', svg('bell', 2))}</div><div style="flex:1"><div style="font-weight:800">${d ? (long ? 'Takrorlash vaqti' : 'Eslash vaqti keldi') : long ? 'Takrorlash kutilmoqda' : 'Eslash kutilmoqda'}</div><div class="mut">${esc(p.label)}, ${agoTxt(h)}dan keyin${d ? '' : `: <span data-due="${p.due}">${dueTxt(p.due)}</span>`}</div></div>${d ? `<button class="cta sm" data-pend="${p.id}">${long ? 'Takrorlash' : 'Eslash'}</button>` : long ? '' : `<button class="linkbtn" data-pend="${p.id}">Hozir</button>`}</div>`; };
  let html = [...(all ? due : due.slice(0, 1)), ...soon].map(card).join('');
  if (!all && due.length > 1) html += `<button class="linkbtn more" data-go="tests">Yana ${due.length - 1} ta takrorlash navbatda</button>`;
  if (all) html += later.map(card).join('');
  else if (later.length) { const k = keyOf(new Date(later[0].due)), n = later.filter(x => keyOf(new Date(x.due)) == k).length; html += `<div class="nextrev">${svg('cal', 2, 16)}<span>Keyingi takrorlash: ${nice(k)}, ${n} ta</span></div>`; }
  return html;
}

/* ---------- knowledge cards: Leitner boxes 1, 3, 7, 14, 30 days ---------- */
const INT = [1, 3, 7, 14, 30];
const srs = () => S().srs || (S().srs = { cards: [] });
Z.srs = srs;
const factCardSave = (k, f, q, topic) => {
  const C = srs(); let c = C.cards.find(x => x.id == k);
  if (!f) { if (c) { C.cards = C.cards.filter(x => x !== c); C.del = { ...(C.del || {}), [k]: Date.now() }; Z.save('srs'); } return; }
  if (!c) { c = { id: k, box: 0, due: addDays(k, 1), made: k, n: 0, ok: 0 }; C.cards.push(c); }
  c.f = f.slice(0, 400); c.q = (q || '').slice(0, 200); c.t = topic; c.ts = Date.now(); Z.save('srs');
};
const dueFacts = () => srs().cards.filter(c => c.due <= today()).sort((a, b) => a.due < b.due ? -1 : 1);
const factCard = () => { const n = dueFacts().length; if (!n) return '';
  return `<div class="pend due fact"><div class="ic">${Z.img('m-takror', svg('book', 2))}</div><div style="flex:1"><div style="font-weight:800">Bilim kartalari</div><div class="mut">${Math.min(n, 5)} ta fakt takrorlash vaqti${n > 5 ? `, yana ${n - 5} tasi keyin` : ''}</div></div><button class="cta sm" data-facts>Takrorlash</button></div>`; };
function factSheet() {
  const list = dueFacts().slice(0, 5); if (!list.length) return;
  let i = 0, got = 0;
  Z.sheet(`<div id="fx"></div>`, s => {
    const box = $('#fx', s);
    const step = () => {
      if (i >= list.length) {
        box.innerHTML = `<div class="center"><div class="art-slot sm">${Z.img(got == list.length ? 'x-zor' : 'x-yaxshi', '')}</div><h2 class="disp">${got} / ${list.length} esladingiz</h2><p class="sub" style="margin:8px 0 16px">Eslaganlaringiz keyinroq, unutilganlari ertaga yana chiqadi.</p><button class="cta" id="fc">Yopish</button></div>`;
        $('#fc', box).onclick = () => { Z.closeSheet(); rerender(); }; if (got == list.length) Z.confetti(box); return;
      }
      const c = list[i];
      box.innerHTML = `<div class="shhead">${Z.img('m-takror', `<div class="ic">${svg('book', 2)}</div>`, 'shimg')}<div><div class="kick">Bilim kartasi, ${i + 1} / ${list.length}</div><h2 class="disp">${esc(c.q || `${c.t || 'Fakt'}: ${nice(c.made)} kuni yozgan faktingiz`)}</h2></div></div>
      <p class="sub" style="margin:10px 0">Avval o'zingiz ichingizda ayting, keyin oching.</p><div class="fback" id="fb" hidden>${esc(c.f)}</div>
      <button class="cta" id="fs" style="margin-top:12px">Javobni ko'rish</button><div class="pair" id="fg" hidden style="margin-top:12px"><button class="cta" id="fy">Esladim</button><button class="cta ghost" id="fn">Esdan chiqibdi</button></div>`;
      $('#fs', box).onclick = () => { $('#fb', box).hidden = false; $('#fs', box).remove(); $('#fg', box).hidden = false; if (!Z.RM) $('#fb', box).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); };
      const grade = yes => { c.n = (c.n || 0) + 1; if (yes) { c.ok = (c.ok || 0) + 1; c.box = Math.min(INT.length - 1, (c.box || 0) + 1); got++; Z.ping(990, .1); } else c.box = 0; c.due = addDays(today(), INT[c.box]); c.last = today(); c.ts = Date.now(); Z.save('srs'); i++; step(); };
      $('#fy', box).onclick = () => grade(1); $('#fn', box).onclick = () => grade(0);
    };
    step();
  });
}

/* ---------- weekly lesson ---------- */
function lessonSheet(w, then, obj) {
  const Ls = obj || (Z.LESSONS && Z.LESSONS[w]); if (!Ls) return;
  const pr = S().profile; if (!obj) { pr.lessonsSeen = [...new Set([...(pr.lessonsSeen || []), w])]; Z.save('profile'); }
  const cards = [...Ls.cards, ['Misol', Ls.ex]];
  Z.sheet(`<div class="shhead">${Z.img(Ls.img, `<div class="ic">${svg('book', 2)}</div>`, 'shimg')}<div><div class="kick">${Ls.kick || `${w}-hafta darsi, 2 daqiqa`}</div><h2 class="disp">${esc(Ls.t)}</h2></div></div>
  <div class="lcards" id="lc">${cards.map((c, i) => `<div class="lcard"><div class="lnum">${i + 1} / ${cards.length}</div><h3 class="disp">${esc(c[0])}</h3><p>${esc(c[1])}</p></div>`).join('')}</div>
  <div class="ldots">${cards.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
  <button class="cta" id="ln">Keyingisi</button>`, s => {
    const lc = $('#lc', s), dots = $$('.ldots i', s), btn = $('#ln', s);
    const idx = () => Math.max(0, Math.min(cards.length - 1, Math.round(lc.scrollLeft / Math.max(1, lc.clientWidth))));
    const upd = () => { const i = idx(); dots.forEach((d, j) => d.classList.toggle('on', j == i)); btn.textContent = i >= cards.length - 1 ? 'Tushunarli' : 'Keyingisi'; };
    lc.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    btn.onclick = () => { const i = idx(); if (i >= cards.length - 1) { Z.closeSheet(); then && then(); } else { lc.scrollTo({ left: (i + 1) * lc.clientWidth, behavior: Z.RM ? 'auto' : 'smooth' }); setTimeout(upd, 450); } };
  });
}
Z.lessonSheet = lessonSheet;
let lessonAsked = 0;
const maybeLesson = p => {
  const pr = S().profile;
  if (window.__NOLESSON || p.pre || !Z.LESSONS[p.week] || lessonAsked == p.week || (pr.lessonsSeen || []).includes(p.week)) return;
  lessonAsked = p.week;
  setTimeout(() => { if (cur && cur.name == 'home' && !$('.shwrap')) lessonSheet(p.week); }, 1100);
};

/* ---------- real-life mission ---------- */
const missionOf = p => { const L = Z.MISSIONS && Z.MISSIONS[(p.week - 1) % 16 + 1]; return L ? L[p.dow % L.length] : null; };
const missionCard = (p, d) => {
  const M = missionOf(p); if (!M) return '';
  const m = d.mis && d.mis.w == p.week ? d.mis : null;
  return `<div class="mission ${m ? 'done' : ''}"><div class="ic">${Z.img('i-yulduz', svg('spark', 2))}</div><div style="flex:1"><div class="kick">Hayotiy topshiriq, ixtiyoriy</div><b>${esc(M[0])}</b><div class="mut">${esc(m ? `Bajarildi${m.of ? `: ${m.ok} / ${m.of}` : ''}${m.note ? `. ${m.note}` : ''}` : M[1])}</div></div>${m ? Z.img('i-tasdiq', `<span class="wdone">${svg('check', 3, 16)}</span>`, 'tdimg') : `<button class="cta sm" data-mis>Bajardim</button>`}</div>`;
};
function missionSheet(p) {
  const t = today(), d = dayOf(t), M = missionOf(p); if (!M) return;
  const m = d.mis && d.mis.w == p.week ? d.mis : {};
  const v = { of: m.of || 10, ok: m.ok != null ? m.ok : 0 }; let photo = null;
  Z.sheet(`<div class="shhead">${Z.img('i-yulduz', `<div class="ic">${svg('spark', 2)}</div>`, 'shimg')}<div><div class="kick">Hayotiy topshiriq</div><h2 class="disp">${esc(M[0])}</h2></div></div>
  <p class="sub" style="margin:10px 0 12px">${esc(M[1])}</p>
  ${M[2] == 'p' ? `<label class="chipbtn">${svg('image', 2, 18)}<span id="mpt">Suratga qarab tekshirish (ixtiyoriy)</span><input type="file" accept="image/*" capture="environment" id="mpf" hidden></label><div id="mpv"></div>` : ''}
  ${M[2] != 'n' ? `<div class="mstep"><div><span class="mut">Nechta edi</span><div class="stepper sm"><button data-s="of" data-d="-1" aria-label="Kamaytirish">−</button><b class="num" id="v-of">${v.of}</b><button data-s="of" data-d="1" aria-label="Ko'paytirish">+</button></div></div><div><span class="mut">Nechtasi to'g'ri</span><div class="stepper sm"><button data-s="ok" data-d="-1" aria-label="Kamaytirish">−</button><b class="num" id="v-ok">${v.ok}</b><button data-s="ok" data-d="1" aria-label="Ko'paytirish">+</button></div></div></div>` : ''}
  <label class="lbl">Qisqa izoh, ixtiyoriy</label><textarea class="inp" id="mnt" rows="2" placeholder="Qanday o'tdi?">${esc(m.note || '')}</textarea>
  <button class="cta" id="msv" style="margin-top:14px">Bajarildi deb saqlash</button>`, s => {
    $$('[data-s]', s).forEach(b => b.onclick = () => { const k = b.dataset.s; v[k] = Math.max(0, Math.min(99, v[k] + +b.dataset.d)); if (v.ok > v.of) { if (k == 'ok') v.ok = v.of; else v.ok = v.of; } $('#v-of', s).textContent = v.of; $('#v-ok', s).textContent = v.ok; Z.bump($('#v-' + k, s)); Z.buzz(8); });
    const f = $('#mpf', s);
    if (f) f.onchange = () => { const file = f.files && f.files[0]; if (!file) return; if (photo) URL.revokeObjectURL(photo); photo = URL.createObjectURL(file); $('#mpt', s).textContent = 'Surat tayyor'; $('#mpv', s).innerHTML = `<img class="phcheck" src="${photo}" alt="Siz olgan surat">`; };
    $('#msv', s).onclick = () => {
      d.mis = { w: p.week, i: p.dow % 3, done: 1, note: $('#mnt', s).value.trim().slice(0, 200), photo: photo ? 1 : 0 };
      if (M[2] != 'n') { d.mis.of = v.of; d.mis.ok = Math.min(v.ok, v.of); }
      if (photo) URL.revokeObjectURL(photo);
      d.ts = Date.now(); Z.save('day', t); Z.closeSheet(); Z.toast('Topshiriq saqlandi'); Z.chime(); rerender();
    };
  });
}

/* ---------- weekly report teaser ---------- */
const repSeen = w => (S().profile.repSeen || []).includes(w);
const reportTeaser = p => {
  let w = 0;
  if (!p.pre && p.week >= 2 && p.dow <= 1 && !repSeen(p.week - 1)) w = p.week - 1;
  else if (!p.pre && p.dow == 6 && S().tests[testKey(p.week)] && !repSeen(p.week)) w = p.week;
  if (!w) return '';
  return `<button class="teaser rep" data-rep="${w}"><div class="ic">${Z.img('i-osish', svg('trophy', 2))}</div><div style="flex:1;text-align:left"><div style="font-weight:800">${w}-hafta hisobi tayyor</div><div class="mut">Darajalar, rekordlar va eng sust ko'nikma</div></div>${svg('chev', 2.2, 20)}</button>`;
};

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
  const mins = d.busy ? 3 : 10;
  const img = ['m-fan', 'm-tarix', 'm-geografiya', 'm-psixologiya', 'm-sanat', 'm-texnika'][p.dow];
  Z.sheet(`<div class="shhead">${Z.img(img, `<div class="ic">${svg('book', 2)}</div>`, 'shimg')}<div><div class="kick">${UZD[p.dow]}</div><h2 class="disp">${esc(topic.t)}</h2></div></div>
  <p class="sub" style="margin:10px 0 14px">${esc(topic.d)} ${mins} daqiqa o'qing.</p>
  <a class="cta ghost" href="https://uz.wikipedia.org/wiki/Special:Random" target="_blank" rel="noopener">${svg('ext', 2.2)}Vikipediyada tasodifiy maqola</a>
  <div class="mini10" id="m10"><button class="chipbtn" id="t10">${Z.img('i-taymer', svg('play', 2, 16), 'chipimg')}${mins} daqiqalik taymer</button></div>
  <label class="lbl">Esda qolgan bitta fakt</label><textarea class="inp" id="fa" rows="3" placeholder="Masalan: Orol dengizi bir paytlar dunyodagi eng katta ko'llardan biri edi">${esc(d.fact || '')}</textarea>
  <label class="lbl">Shu fakt uchun savol, ixtiyoriy</label><input class="inp" id="fq" value="${esc(d.factQ || '')}" placeholder="Masalan: Orol dengizi qanday ko'l edi?">
  <p class="mut" style="margin-top:6px">Fakt bilim kartasiga aylanadi va 1, 3, 7, 14, 30 kundan keyin takrorlanadi.</p>
  <button class="cta" id="sv" style="margin-top:14px">Saqlash va belgilash</button>`, s => {
    $('#sv', s).onclick = () => { const fa = $('#fa', s), fq = $('#fq', s); if (fa.value != fa.defaultValue) d.fact = fa.value.trim(); if (fq.value != fq.defaultValue) d.factQ = fq.value.trim(); d.c.b = true; d.ts = Date.now(); Z.save('day', t); factCardSave(t, d.fact, d.factQ, topic.t); Z.closeSheet(); Z.toast(d.fact ? 'Fakt saqlandi, ertaga takrorlanadi' : 'Belgilandi'); rerender(); };
    $('#t10', s).onclick = () => {
      const end = Date.now() + mins * 60e3, box = $('#m10', s);
      box.innerHTML = `<div class="m10"><b class="num disp" id="mc">${Z.mmss(mins * 60)}</b><span class="mut">o'qish vaqti</span></div>`;
      const i = setInterval(() => { const l = Math.max(0, (end - Date.now()) / 1000), mc = $('#mc'); if (!mc) return clearInterval(i); mc.textContent = Z.mmss(Math.ceil(l)); if (l <= 0) { clearInterval(i); Z.chime(); Z.buzz(80); mc.textContent = 'Tayyor!'; } }, 500);
    };
  });
}
const JQ = [['a', "Bugun nima bo'ldi?", 'Bitta muhim voqea, 1-2 gap'], ['b', 'Nimani his qildim?', "Masalan: majlisda xavotir, keyin yengillik"], ['c', 'Ertaga nimani boshqacha qilaman?', 'Bitta aniq ish']];
function yozuvSheet() {
  const t = today(), d = dayOf(t), jr = d.jr || {}, rs = (d.res || []).map(r => `<div>${esc((Z.DRILLS[r.d] || {}).t || '')}: ${esc(sumText(r))}</div>`).join('');
  const jdays = Object.values(S().days).filter(x => x.jr && (x.jr.a || x.jr.b || x.jr.c)).length;
  Z.sheet(`<div class="shhead">${Z.img('i-yozuv', `<div class="ic">${svg('pen', 2)}</div>`, 'shimg')}<div><div class="kick">2 daqiqa${jdays ? `, ${jdays} kun yozildi` : ''}</div><h2 class="disp">Kundalik</h2></div></div>
  ${rs ? `<div class="facts">${rs}</div>` : ''}
  ${JQ.map(([k, l, ph]) => `<label class="lbl">${l}</label><textarea class="inp" data-j="${k}" rows="2" placeholder="${esc(ph)}" maxlength="400">${esc(jr[k] || '')}</textarea>`).join('')}
  <label class="lbl">Bugun payqagan bitta narsa</label><textarea class="inp" id="nt" rows="2" placeholder="Masalan: qo'shnining derazasidagi gullar almashibdi" maxlength="400">${esc(d.note || '')}</textarea>
  <p class="mut" style="margin-top:8px">Yozuvlar faqat sizda saqlanadi.</p>
  <button class="cta" id="sv" style="margin-top:12px">Saqlash va belgilash</button>`, s => {
    $('#sv', s).onclick = () => {
      const j = { ...(d.jr || {}) }; $$('[data-j]', s).forEach(x => { if (x.value == x.defaultValue) return; const v = x.value.trim(); if (v) j[x.dataset.j] = v; else delete j[x.dataset.j]; });
      d.jr = Object.keys(j).length ? j : undefined; const nt = $('#nt', s); if (nt.value != nt.defaultValue) d.note = nt.value.trim();
      if (d.jr || d.note) d.c.y = true;
      d.ts = Date.now(); Z.save('day', t); Z.closeSheet(); if (d.jr || d.note) Z.toast('Kundalik saqlandi'); rerender();
    };
  });
}

/* ---------- day detail ---------- */
SCR.day = (el, k) => {
  const d = S().days[k] || { res: [] };
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick">${UZD[dowOf(k)]}</div><h2 class="disp">${nice(k)}</h2></div></div>
  ${(d.res || []).length ? (d.res || []).map(r => `<div class="teaser"><div class="ic">${svg((Z.DRILLS[r.d] || {}).ic || 'target', 2)}</div><div><div style="font-weight:800">${esc((Z.DRILLS[r.d] || {}).t || '')}${r.free ? ' (erkin)' : ''}</div><div class="mut">${esc(sumText(r))}</div></div></div>`).join('') : '<p class="sub">Bu kunda mashq natijasi yo\'q.</p>'}
  ${d.fact ? `<div class="card"><div class="kick">Fakt</div><p>${esc(d.fact)}</p></div>` : ''}${d.note ? `<div class="card"><div class="kick">Payqagan narsa</div><p>${esc(d.note)}</p></div>` : ''}
  ${d.jr ? `<div class="card"><div class="kick">Kundalik</div>${JQ.filter(([k]) => d.jr[k]).map(([k, l]) => `<p><b>${l}</b> ${esc(d.jr[k])}</p>`).join('')}</div>` : ''}
  ${d.x && d.x.br && (d.x.br.done || d.x.br.part) ? `<div class="card"><div class="kick">Jasorat${d.x.br.part ? ', qisman' : ''}</div><p>${esc(Z.braveText(d.x.br))}</p><p class="mut">Qo'rquv ${d.x.br.b} → ${d.x.br.a}${d.x.br.happened === 0 ? ". Qo'rqqan narsa bo'lmadi" : ''}${d.x.br.note ? `. ${esc(d.x.br.note)}` : ''}</p></div>` : ''}
  ${d.plan3 ? `<div class="card"><div class="kick">Kun rejasi</div>${d.plan3.items.map(x => `<p>${x.done ? '✓' : d.plan3.rev ? '✗' : '·'} ${esc(x.t)} <span class="mut">${x.est} daq${x.act != null && d.plan3.rev ? `, haqiqatda ${x.act}` : ''}</span></p>`).join('')}</div>` : ''}`;
  $('[data-back]', el).onclick = Z.back;
};

/* ---------- drills tab ---------- */
SCR.drills = el => {
  const p = plan();
  const sn = p.pre ? 1 : stageNo(p.week), rng = (x, y) => Array.from({ length: y - x + 1 }, (_, i) => x + i);
  const wcard = W => { const st = p.pre || W.n > p.week ? 'soon' : W.n < p.week ? 'past' : 'now';
    return `<button class="wcard ${st}" data-w="${W.n}" style="--c:${W.col}"><div class="wbadge">${weekImg(W, '', `<b class="disp">${W.n}</b>`)}</div><div style="flex:1;text-align:left"><div class="wt">${esc(W.title)}</div><div class="mut">${W.n > 8 ? `${W.n}-hafta. ` : ''}${esc(W.short)}</div></div>${st == 'now' ? '<span class="badge hon">Shu hafta</span>' : st == 'past' ? `${Z.img('i-tasdiq', `<span class="wdone">${svg('check', 3, 16)}</span>`, 'tdimg')}` : svg('chev', 2.2, 20)}</button>`; };
  const cards = (x, y) => `<div class="weeks">${rng(x, y).map(n => wcard(weekOf(n))).join('')}</div>`;
  el.innerHTML = `<h1 class="disp" style="margin:6px 0 4px">Mashqlar</h1><p class="sub">${STAGE[sn]}. ${sn == 3 ? "Har kuni eng sust ko'nikmalaringizdan biri." : `${sn * 8 - 7}-${sn * 8}-hafta, har hafta bitta ko'nikma.`}</p>
  ${sn == 3 ? cards(p.week, p.week) : cards(sn * 8 - 7, sn * 8)}
  ${sn != 1 ? fold('1-bosqich, poydevor', '1-8-hafta', cards(1, 8)) : ''}${sn != 2 ? fold("2-bosqich, qo'llash", '9-16-hafta', cards(9, 16)) : ''}
  <div class="sect"><h2 class="disp">Xarakter yo'li</h2><span class="mut">har kuni 5-10 daqiqa</span></div>
  <div class="free xfree">${Z.XS.map((F, i) => `<button class="fcard" data-x="${F.id}" style="animation-delay:${i * 40}ms"><div class="fic">${Z.img(F.img, svg(F.ic, 2))}</div><b>${esc(F.t)}</b><span class="mut">${esc(F.id == 'xTime' ? planTxt(Z.planState(today())) : drillSub(F.id))}</span></button>`).join('')}
  <button class="fcard" data-xb2><div class="fic">${Z.img('i-yulduz', svg('spark', 2))}</div><b>Kunlik jasorat</b><span class="mut">${Z.lv('brave').i + 1}-daraja: ${esc(Z.lv('brave').step.label)}</span></button>
  <button class="fcard" data-xu2><div class="fic">${svg('pause', 2)}</div><b>To'xta, 90 soniya</b><span class="mut">istakni kuzatish</span></button></div>
  <div class="sect"><h2 class="disp">Erkin mashqlar</h2><span class="mut">istalgan payt</span></div>
  <div class="free">${Z.FREE.map((id, i) => { const D = Z.DRILLS[id]; return `<button class="fcard" data-f="${id}" style="animation-delay:${i * 40}ms"><div class="fic">${Z.img(Z.DIMG[id], svg(D.ic, 2))}</div><b>${esc(D.t)}</b><span class="mut">${esc(drillSub(id))}</span></button>`; }).join('')}</div>`;
  $$('[data-w]', el).forEach(b => b.onclick = () => Z.go('week', +b.dataset.w));
  $$('[data-f]', el).forEach(b => b.onclick = () => Z.start(b.dataset.f, { mode: 'free', from: 'drills' }));
  const XF = Z.xFocus(xWeek()).id;
  $$('[data-x]', el).forEach(b => b.onclick = () => Z.start(b.dataset.x, { mode: 'free', from: 'drills', x: b.dataset.x == XF ? 1 : 0, kick: "Xarakter yo'li" }));
  $$('[data-xb2]', el).forEach(b => b.onclick = () => Z.braveSheet(today(), rerender));
  $$('[data-xu2]', el).forEach(b => b.onclick = () => Z.urgeSheet(today(), rerender));
  if (!Z.RM) $$('.wcard,.fcard', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 80 + i * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};
const freeImg = id => ({ scene: 'i-rasm', person: 'i-odam', link15: 'i-zanjir', palace10: 'i-saroy', digits20: 'i-raqam', faces5: 'i-yuz', sudoku: 'i-sudoku', math10: 'i-hisob', breath10: 'i-nafas', deep20: 'i-diqqat', changed: 'i-ozgardi' }[id]);

SCR.week = (el, n) => {
  const W = weekOf(n), p = plan(), isNow = !p.pre && p.week == n, locked = p.pre || n > p.week, rest = streakInfo().rest;
  const tk = testKey(n), tr = isBase(n) ? null : S().tests[tk];
  const ws = addDays(p.start, (n - 1) * 7), days = SH.map((s, i) => { const k = addDays(ws, i); return `<div class="bd ${doneDay(k) ? 'ok' : ''} ${rest.has(k) ? 'rest' : ''} ${k == today() ? 'now' : ''}"><i>${doneDay(k) ? svg('check', 3.2, 18) : rest.has(k) ? svg('pause', 2.6, 18) : parse(k).getDate()}</i>${s}</div>`; }).join('');
  const dd = W.drill(isNow ? p.dow : 0);
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick" style="color:${W.col}">${n}-hafta, ${nice(ws)} - ${nice(addDays(ws, 6))}</div><h2 class="disp">${esc(W.title)}</h2></div></div>
  <div class="whero" style="--c:${W.col}">${weekImg(W, 'wimg' + (locked ? ' dim' : ''), `<div class="wnum disp">${n}</div>`)}</div>
  <div class="beads">${days}</div>
  ${Z.LESSONS && Z.LESSONS[n] ? `<button class="teaser lb" id="lsn"><div class="ic">${Z.img(Z.LESSONS[n].img, svg('book', 2))}</div><div style="flex:1;text-align:left"><div style="font-weight:800">Haftaning darsi</div><div class="mut">${esc(Z.LESSONS[n].t)}, 2 daqiqa</div></div>${svg('chev', 2.2, 20)}</button>` : ''}
  <div class="card"><div class="kick">Har kuni</div><p style="margin-top:4px">${esc(W.daily)}</p></div>
  <div class="card"><div class="kick" style="color:var(--lilac)">Yakshanba sinovi</div>${locked ? `<div class="lockart">${Z.img('x-qulf', '')}</div>` : ''}<p style="margin-top:4px">${esc(W.test)}</p>${tr ? `<div class="okline" style="margin-top:10px">${svg('check', 3, 16)}${esc(sumText(tr))}</div>` : ''}</div>
  <div class="card"><div class="kick" style="color:var(--honey)">O'sish belgisi</div><p style="margin-top:4px">${esc(W.sign)}</p></div>
  <div class="col" style="margin-top:18px"><button class="cta" id="dl">${svg('play')}${isNow && p.dow != 6 ? 'Bugungi mashqni boshlash' : 'Mashq qilib ko\'rish'}</button>
  ${W.alt ? `<button class="cta ghost" id="al">${svg('image', 2.2)}Ilova ichidagi rasm bilan</button>` : ''}
  <button class="cta lil" id="ts" ${locked ? 'disabled' : ''}>${svg(locked ? 'lock' : 'flask')}${locked ? `${n}-haftada ochiladi` : 'Haftalik sinovni boshlash'}</button>
  ${!locked ? `<button class="cta ghost" id="rp">${svg('trophy', 2.2)}Hafta hisobi</button>` : ''}</div>`;
  $('[data-back]', el).onclick = Z.back;
  $('#dl', el).onclick = () => Z.start(dd, { mode: isNow && p.dow != 6 ? 'daily' : 'free', ...weekKick(n) });
  const al = $('#al', el); if (al) al.onclick = () => Z.start(W.alt, isNow && p.dow != 6 ? { mode: 'daily' } : { mode: 'free' });
  $('#ts', el).onclick = () => { if (locked) return; Z.start(W.testDrill, { mode: 'test', testKey: tk, today: isNow && p.dow == 6 ? 1 : 0, test: 1, ...weekKick(n, 1) }); };
  const ls = $('#lsn', el); if (ls) ls.onclick = () => lessonSheet(n);
  const rp = $('#rp', el); if (rp) rp.onclick = () => Z.go('report', n);
};

/* ---------- tests tab ---------- */
const PARTS = [['words', "So'z xotirasi", "20 so'z, 2 daqiqa", 'baseWords', 'i-zanjir', 'link'], ['room', 'Xona kuzatuvi', '1 daqiqa qarash, 20 ta tanlash', 'roomBase', 'i-kuzatish', 'eye'], ['focus', 'Diqqat', '10 daqiqa nafas sanash', 'baseBreath', 'i-nafas', 'wind'], ['math', 'Hisob', "10 ta ko'paytirish", 'math10', 'i-hisob', 'hash'], ['sudoku', 'Mantiq', 'bitta Sudoku', 'sudoku', 'i-sudoku', 'grid']];
/* the day the measurement was started, from the part times */
const baseDay = t => { const ts = Object.values(t.parts || {}).map(x => x.ts).filter(Boolean); return ts.length ? keyOf(new Date(Math.min(...ts))) : today(); };
SCR.tests = el => {
  const p = plan(), b0 = S().tests.b0, sn = p.pre ? 1 : stageNo(p.week);
  const bks = Array.from({ length: Math.max(1, Math.ceil(p.week / 8)) }, (_, i) => 'b' + (i + 1) * 8), lastB = bks[bks.length - 1];
  const bcard = (key, title, sub, open) => { const t = S().tests[key], n = t && t.parts ? Object.keys(t.parts).length : 0, all = n == 5;
    return `<button class="bcard ${all ? 'all' : ''}" data-b="${key}" ${open ? '' : 'disabled'}><div class="bimg">${Z.img(key == 'b0' ? 'x-olchov' : 'x-olchov8', svg('flask', 1.8))}</div><div style="flex:1;text-align:left"><div class="row sp"><h2 class="disp">${title}</h2>${all ? Z.img('i-tasdiq', `<span class="wdone">${svg('check', 3, 16)}</span>`, 'tdimg') : open ? '' : Z.img('i-qulf', svg('lock', 2.2, 20), 'tdimg')}</div><div class="mut">${esc(sub)}</div>
    <div class="parts">${PARTS.map(x => `<i class="${t && t.parts && t.parts[x[0]] ? 'on' : ''}"></i>`).join('')}</div></div></button>`; };
  const rows = (x, y) => Array.from({ length: Math.max(0, y - x + 1) }, (_, i) => x + i).filter(n => !isBase(n)).map(n => { const W = weekOf(n), tk = testKey(n), r = S().tests[tk], open = !p.pre && n <= p.week;
    return `<button class="teaser tl" data-t="${W.n}" ${open ? '' : 'disabled'}><div class="ic" style="${r ? 'background:rgba(61,232,195,.16);color:var(--iris)' : open ? '' : 'background:var(--raise);color:var(--mut)'}">${r ? Z.img('i-tasdiq', svg('check', 3)) : Z.img(open ? 'i-sinovlar' : 'i-qulf', svg(open ? 'flask' : 'lock', 2))}</div><div style="flex:1;text-align:left"><div style="font-weight:800">${W.n}-hafta: ${esc(W.title)}</div><div class="mut">${esc(r ? sumText(r) : open ? Z.DRILLS[W.testDrill].t + ', ' + Z.DRILLS[W.testDrill].s : `${nice(addDays(p.start, W.n * 7 - 1))} kuni ochiladi`)}</div></div></button>`; }).join('');
  const from = sn == 3 ? Math.max(17, p.week - 6) : sn * 8 - 7;
  el.innerHTML = `<h1 class="disp" style="margin:6px 0 4px">Sinovlar</h1><p class="sub">O'lchovni rejaning boshida va har 8 hafta oxirida qilasiz. Ilova ularni solishtiradi.</p>
  ${S().pend.length ? `<div class="sect"><h2 class="disp">Eslash va takrorlash</h2><span class="mut">${S().pend.length} ta</span></div>${pendCards(true)}` : `<div class="noPend">${Z.img('x-bosh-eslash', '')}<div><b>Kutilayotgan eslash yo'q</b><div class="mut">So'z, saroy, raqam va yuz mashqlaridan keyin 1 soat, 1, 3 va 7 kunlik takrorlash shu yerda chiqadi.</div></div></div>`}
  <div style="margin-top:16px">${bcard('b0', "Boshlang'ich o'lchov", b0 && b0.parts ? `${nice(baseDay(b0))} dan` : `${nice(p.start)}, 5 qism, 25 daqiqa`, true)}
  ${bcard(lastB, baseName(lastB), baseDone('b0') ? `${baseWeek(lastB)}-hafta yakshanbasida` : "Avval boshlang'ich o'lchovni qiling", baseDone('b0'))}
  ${fold("Oldingi o'lchovlar", `${bks.length - 1} ta`, bks.slice(0, -1).map(k => bcard(k, baseName(k), '5 qism, 25 daqiqa', baseDone('b0'))).join(''))}</div>
  <div class="sect"><h2 class="disp">Haftalik sinovlar</h2><span class="mut">yakshanba kunlari</span></div>${rows(from, sn == 3 ? p.week : sn * 8)}${fold('Oldingi sinovlar', `1-${from - 1}-hafta`, rows(1, from - 1))}`;
  $$('[data-b]', el).forEach(b => b.onclick = () => Z.go('base', { key: b.dataset.b, ctx: { from: 'tests' } }));
  $$('[data-t]', el).forEach(b => b.onclick = () => { const n = +b.dataset.t, W = weekOf(n); Z.start(W.testDrill, { mode: 'test', testKey: testKey(n), today: !p.pre && p.week == n && p.dow == 6 ? 1 : 0, test: 1, from: 'tests', ...weekKick(n, 1) }); });
  $$('[data-pend]', el).forEach(b => b.onclick = () => Z.go('run', { id: 'recall', ctx: { pend: b.dataset.pend } }));
  if (!Z.RM) $$('.bcard,.tl,.pend', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 80 + i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};

SCR.base = (el, { key, ctx = {} }) => {
  const t = S().tests[key] || { parts: {} }, parts = t.parts || {}, n = Object.keys(parts).length, p = plan();
  const isToday = (key == 'b0' && !p.pre && p.week == 1 && p.dow == 0) || (key != 'b0' && !p.pre && p.week == baseWeek(key) && p.dow == 6);
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick" style="color:var(--lilac)">${n} / 5 qism bajarildi</div><h2 class="disp">${baseName(key)}</h2></div></div>
  <div class="art-slot">${Z.img(key == 'b0' ? 'x-olchov' : 'x-olchov8', `<div class="bigic">${svg('flask', 1.6)}</div>`)}</div>
  <p class="sub center">${key == 'b0' ? "Hozirgi darajangizni o'lchaymiz. Har qismni alohida qilish mumkin, natija saqlanib boradi." : "Boshlang'ich o'lchov bilan bir xil 5 qism. Oxirida ikkalasi yonma-yon chiqadi."}</p>
  <div class="steps">${PARTS.map(([k, tt, s, id, img, ic], i) => { const r = parts[k], nxt = !r && PARTS.slice(0, i).every(x => parts[x[0]]);
    return `<button class="stp ${r ? 'on' : ''} ${nxt ? 'nx' : ''}" data-p="${k}"><i>${r ? svg('check', 3, 18) : i + 1}</i><div style="flex:1;text-align:left"><b>${tt}</b><div class="mut">${esc(r ? sumText(r) : s)}</div></div>${r ? '' : svg('play', 2, 18)}</button>`; }).join('')}</div>
  ${n == 5 ? `<button class="cta" id="cmp" style="margin-top:18px">${svg('trophy')}Natijalarni ko'rish</button>` : ''}`;
  $('[data-back]', el).onclick = Z.back;
  $$('[data-p]', el).forEach(b => b.onclick = () => {
    const x = PARTS.find(q => q[0] == b.dataset.p);
    const go = () => Z.go('run', { id: x[3], ctx: { mode: 'part', baseKey: key, part: x[0], kick: `${baseName(key)}, ${PARTS.indexOf(x) + 1}-qism` } });
    parts[x[0]] ? Z.confirm('Qayta o\'tkazasizmi?', "Bu qismning eski natijasi yangisi bilan almashadi.", 'Ha, qayta', 'Yo\'q', go) : go();
  });
  const cm = $('#cmp', el); if (cm) cm.onclick = () => Z.home('grow');
  if (n == 5 && isToday) { const d = dayOf(today()); if (!d.c.m) { d.c.m = true; d.justM = 1; d.ts = Date.now(); Z.save('day', today()); } }
  if (n == 5 && !t.celebrated) { t.celebrated = 1; Z.save('test', key); setTimeout(() => { Z.confetti($('.art-slot', el), 50); Z.chime(); }, 400); }
  if (!Z.RM) $$('.stp', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};

/* ---------- growth tab ---------- */
const roomV = r => r.k == 'roomScene' || r.hit != null ? Math.round((Z.score(r) || 0) * 100) : r.ok;
const MEAS = [['words', "So'z xotirasi", r => r.ok, v => `${v} / 20`, 0], ['room', 'Xona kuzatuvi', roomV, (v, r) => r && (r.k == 'roomScene' || r.hit != null) ? `${v}%` : `${v} ta`, 0], ['focus', "Diqqat: xato va adashish", r => r.dist, v => `${v}`, 1], ['math', 'Hisob vaqti', r => r.sec, v => Z.msS(v), 1], ['sudoku', 'Sudoku vaqti', r => r.solved ? r.sec : null, v => v == null ? 'yechilmadi' : Z.msS(v), 1]];
SCR.grow = el => {
  const p = plan(), st = streak(), best = bestStreak(), b0 = (S().tests.b0 || {}).parts || {}, lk = Object.keys(S().tests).filter(k => /^b[1-9]\d*$/.test(k) && Object.keys(S().tests[k].parts || {}).length).sort((a, b) => baseWeek(b) - baseWeek(a))[0], b8 = lk ? S().tests[lk].parts : {};
  const has0 = Object.keys(b0).length, has8 = Object.keys(b8).length;
  const rows = MEAS.map(([k, t, get, fmt, low], i) => {
    const a = b0[k] ? get(b0[k]) : null, b = b8[k] ? get(b8[k]) : null;
    if (a == null && b == null) return `<div class="cr"><div class="h"><span>${t}</span><span class="v">-</span></div></div>`;
    const mx = Math.max(a || 0, b || 0) || 1, mn = Math.min(...[a, b].filter(v => v != null)), z = mn > 0 ? 0 : 1; // z keeps a perfect 0 finite
    const w = v => v == null ? 0 : low ? Math.max(8, (mn + z) / (v + z) * 88) : Math.max(6, v / mx * 88);
    const kindNote = k == 'room' && b0[k] && b8[k] && (b0[k].k == 'roomScene') != (b8[k].k == 'roomScene') ? '<small class="mut"> usul o\'zgargan</small>' : '';
    return `<div class="cr"><div class="h"><span>${t}${kindNote}</span><span class="v">${a != null ? fmt(a, b0[k]) : '-'}${has8 ? ` → <em>${b != null ? fmt(b, b8[k]) : '-'}</em>` : ''}</span></div>
    <div class="tr"><i class="a" style="width:${w(a)}%;animation-delay:${200 + i * 90}ms"></i></div>${has8 ? `<div class="tr" style="margin-top:5px"><i class="b" style="width:${w(b)}%;animation-delay:${350 + i * 90}ms"></i></div>` : ''}</div>`;
  }).join('');
  const sn = p.pre ? 1 : Math.ceil(p.week / 8), start = addDays(p.start, (sn - 1) * 56), lv = [...Array(56)].map((_, i) => { const k = addDays(start, i), d = S().days[k], c = d && d.c || {}, n = (c.b ? 1 : 0) + (c.m ? 1 : 0) + (c.y ? 1 : 0); return `<i class="l${n} ${k == today() ? 'td' : ''} ${k > today() ? 'fu' : ''}" style="animation-delay:${300 + i * 12}ms" title="${nice(k)}"></i>`; }).join('');
  const doneCnt = [...Array(56)].filter((_, i) => doneDay(addDays(start, i))).length;
  const wtests = Object.keys(S().tests).filter(k => /^w\d+$/.test(k)).map(k => +k.slice(1)).sort((a, b) => a - b).slice(-8).map(n => { const W = { n }, r = S().tests['w' + n]; if (!r || !r.k) return ''; const [v] = mainNum(r); const pc = r.k == 'changed' ? Z.score(r) || 0 : r.of ? r.ok / r.of : r.n ? r.ok / r.n : r.k == 'breath' || r.k == 'deep' ? Math.max(.1, 1 - r.dist / 20) : Z.score(r) != null ? Z.score(r) : .6;
    return `<div class="wk"><span class="mut">${W.n}-hafta</span><div class="tr"><i class="b" style="width:${Math.round(pc * 100)}%"></i></div><b>${esc(sumText(r))}</b></div>`; }).join('');
  const kinds = [['breath', "Nafas: chalg'ishlar", 'dist', 1], ['scene', 'Rasm: to\'g\'ri javob', 'ok'], ['link', "So'z zanjiri: eslangan", 'later'], ['palace', 'Saroy: eslangan', 'ok'], ['digits', 'Raqamlar: to\'g\'ri', 'ok'], ['deep', "Diqqat: chalg'ishlar", 'dist', 1]];
  const all = allRes();
  const spark = kinds.map(([k, t, f, low]) => { const v = all.filter(r => r.k == k && r[f] != null && !(k == 'breath' && r.min < 10)).slice(-10).map(r => r[f]); if (v.length < 2) return '';
    const mx = Math.max(...v, 1); return `<div class="spk"><div class="row sp"><b>${t}</b><span class="mut">${v[0]} → ${v[v.length - 1]}</span></div><div class="bars">${v.map((x, i) => `<i style="height:${Math.max(8, x / mx * 100)}%;animation-delay:${i * 50}ms;${low ? 'background:var(--rose)' : ''}"></i>`).join('')}</div></div>`; }).join('');
  const LV = S().profile.lv || {};
  const lvRows = Object.entries(Z.LEVELS || {}).map(([k, D]) => { const st0 = LV[k]; if (!st0) return ''; const i = Math.max(0, Math.min(D.steps.length - 1, st0.i)); return `<div class="lvrow"><span>${esc(D.name)}</span><span class="lvd">${D.steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</span><b class="num">${i + 1}</b></div>`; }).join('');
  const recs = all.flatMap(r => r.rec || []);
  const ret = [[1, '1 soatdan keyin'], [24, '1 kundan keyin'], [72, '3 kundan keyin'], [168, '7 kundan keyin']].map(([h, t]) => { const g = recs.filter(x => x.h == h && x.n); if (!g.length) return ''; const pc = Math.round(g.reduce((a, x) => a + x.ok / x.n, 0) / g.length * 100); return `<div class="wk"><span class="mut">${t}</span><div class="tr"><i class="b" style="width:${pc}%"></i></div><b>${pc}%</b></div>`; }).join('');
  const wls = p.pre ? [] : Array.from({ length: p.week }, (_, i) => i + 1).filter(w => w < p.week || p.dow == 6).reverse().map(w => { const W = weekOf(w); return listBtn('trophy', `${w}-hafta hisobi`, W.title, 'rep:' + w, W.img || 'h-' + w).replace('data-l=', 'data-rw="' + w + '" data-x='); });
  const wl = wls.length ? `<div class="list">${wls.slice(0, 8).join('')}</div>${fold('Oldingi hisoblar', `${wls.length - 8} ta`, wls.length > 8 ? `<div class="list">${wls.slice(8).join('')}</div>` : '')}` : '';
  el.innerHTML = `<h1 class="disp" style="margin:6px 0 4px">O'sish</h1>
  <div class="hero2">${Z.flame(true)}<div><div class="big num" id="sk">0</div><div style="font-weight:800;margin-top:6px">kunlik seriya</div><div class="mut" style="color:#CFC3FF">${best > st ? `Eng uzun seriya: ${best} kun` : st ? 'Eng uzun seriya ham shu' : 'Bugungi mashq bilan boshlanadi'}. Haftada 1 kun dam olsangiz, uzilmaydi.</div></div></div>
  <h2 class="disp">${has8 ? `${baseWeek(lk)} haftada nima o'zgardi` : "Boshlang'ich o'lchov"}</h2>
  ${has0 ? `<div class="legend" style="margin:10px 0 10px"><span style="--c:#4A3A8C">Boshida</span>${has8 ? `<span style="--c:#3DE8C3">${baseWeek(lk)}-hafta</span>` : ''}</div><div class="cmp">${rows}</div>${has8 ? '' : '<p class="mut" style="margin-top:8px">8-hafta oxirida qayta o\'lchaysiz va shu yerda yonma-yon ko\'rinadi.</p>'}`
    : `<div class="empty">${Z.img('x-bosh-natija', `<div class="bigic">${svg('flask', 1.6)}</div>`)}<p class="sub center">Hali o'lchov yo'q. Uni qilsangiz, 8 haftalik o'sishingiz shu yerda ko'rinadi.</p><button class="cta lil" id="b0">${svg('play')}O'lchovni boshlash</button></div>`}
  <div class="card"><div class="row sp"><h2 class="disp">${sn * 8 - 7}-${sn * 8}-hafta</h2><span class="mut">${doneCnt} / 56 kun</span></div><div class="days">${SH.map(d => `<span>${d}</span>`).join('')}</div><div class="heat">${lv}</div>
  <div class="legend" style="margin-top:12px"><span style="--c:rgba(61,232,195,.28)">1 ish</span><span style="--c:rgba(61,232,195,.6)">2 ish</span><span style="--c:#3DE8C3">3 ish</span></div></div>
  ${wtests ? `<div class="card"><h2 class="disp">Haftalik sinovlar</h2>${wtests}</div>` : ''}
  ${spark ? `<div class="card"><h2 class="disp">Mashq natijalari</h2><p class="mut" style="margin:2px 0 6px">Oxirgi 10 ta urinish</p>${spark}</div>` : ''}
  ${xStatCard(xStats([...Array(28)].map((_, i) => addDays(today(), -i))), "Xarakter yo'li, 4 hafta")}
  ${lvRows ? `<div class="card"><h2 class="disp">Darajalar</h2><p class="mut" style="margin:2px 0 8px">Yaxshi natijada mashq qiyinlashadi, xato ko'p bo'lsa yengillashadi.</p>${lvRows}</div>` : ''}
  ${ret ? `<div class="card"><h2 class="disp">Eslab qolish</h2><p class="mut" style="margin:2px 0 8px">Takrorlashda o'rtacha necha foizini eslaysiz</p>${ret}</div>` : ''}
  ${wl ? `<div class="sect"><h2 class="disp">Haftalik hisoblar</h2></div>${wl}` : ''}`;
  Z.countUp($('#sk', el), st);
  $$('[data-rw]', el).forEach(b => b.onclick = () => Z.go('report', +b.dataset.rw));
  const b = $('#b0', el); if (b) b.onclick = () => Z.go('base', { key: 'b0', ctx: { from: 'grow' } });
};

/* ---------- weekly report ---------- */
const SK = [
  { n: 'Diqqat', core: 1, k: ['breath', 'deep'], drill: 'breath10', lv: ['deep'] },
  { n: 'Kuzatish', core: 1, k: ['scene', 'look', 'roomScene', 'changed', 'room'], drill: 'scene', lv: ['look', 'scene', 'room', 'changed'] },
  { n: "So'z xotirasi", core: 1, k: ['link', 'words'], drill: 'link15', lv: ['words'] },
  { n: 'Xotira saroyi', core: 1, k: ['palace'], drill: 'palace10', lv: ['palace'] },
  { n: 'Raqamlar', core: 1, k: ['digits', 'digitsFaces:d'], drill: 'digits20', lv: ['digits'] },
  { n: 'Yuz va ismlar', core: 1, k: ['faces', 'digitsFaces:f'], drill: 'faces5', lv: ['faces'] },
  { n: 'Odamlar', core: 1, k: ['person', 'people'], drill: 'person', lv: ['person'] },
  { n: 'Ketma-ketlik', core: 1, k: ['order'], drill: 'order', lv: ['order'] },
  { n: 'Hisob', core: 1, k: ['math'], drill: 'math10', lv: ['math'] },
  { n: 'Mantiq', core: 1, k: ['sudoku'], drill: 'sudoku', lv: ['sudoku'] },
  { n: "O'ylab javob", k: ['pause'], drill: 'xPause', lv: ['pause'] },
  { n: 'Qisqa rad etish', k: ['no'], drill: 'xNo', lv: ['no'] },
  { n: 'Ovoz va qomat', k: ['voice'], drill: 'xVoice', lv: ['voice'] },
  { n: 'Muloqot', k: ['talk'], drill: 'xTalk', lv: ['talk'] },
  { n: "O'zini boshqarish", k: ['control'], drill: 'xControl', lv: ['control'] },
  { n: 'Intizom va vaqt', k: ['time'], drill: 'xTime' },
  { n: 'Bosimda aniqlik', k: ['pressure'], drill: 'xPressure', lv: ['pressure'] },
  { n: 'Muzokara', k: ['nego'], drill: 'xNego', lv: ['nego'] }
];
/* brave acts, journal, urges and life missions over a list of day keys */
const xStats = keys => {
  const ds = keys.map(k => S().days[k]).filter(Boolean), br = ds.map(d => d.x && d.x.br).filter(b => b && (b.done || b.part));
  const drops = br.filter(b => b.b != null && b.a != null).map(b => b.b - b.a), urges = ds.flatMap(d => (d.x && d.x.urges) || []);
  return { brave: br.length, drop: drops.length ? drops.reduce((a, b) => a + b, 0) / drops.length : null, fearB: br.length ? br.reduce((a, b) => a + (b.b || 0), 0) / br.length : null, fearA: br.length ? br.reduce((a, b) => a + (b.a || 0), 0) / br.length : null,
    jr: ds.filter(d => d.jr && (d.jr.a || d.jr.b || d.jr.c)).length, urges: urges.length, urgeOk: urges.filter(u => u.ok).length, life: ds.filter(d => d.x && d.x.l).length, focus: ds.filter(d => d.x && d.x.f).length };
};
Z.xStats = xStats;
const xStatCard = (X, title) => !(X.brave || X.jr || X.urges || X.life || X.focus) ? '' : `<div class="card"><h2 class="disp">${title}</h2>
  <div class="xstats"><div><b class="num">${X.focus}</b><span>kun mashq</span></div><div><b class="num">${X.life}</b><span>hayotda</span></div><div><b class="num">${X.brave}</b><span>jasorat</span></div><div><b class="num">${X.jr}</b><span>kun kundalik</span></div></div>
  ${X.brave && X.drop != null ? `<p class="mut" style="margin-top:10px">Jasoratda qo'rquv o'rtacha ${X.fearB.toFixed(1).replace('.', ',')} dan ${X.fearA.toFixed(1).replace('.', ',')} ga tushdi.</p>` : ''}
  ${X.urges ? `<p class="mut" style="margin-top:6px">To'xta taymeri: ${X.urges} marta, ${X.urgeOk} tasida istak o'tdi.</p>` : ''}</div>`;
const skScore = (r, spec) => spec == 'digitsFaces:d' ? (r.k == 'digitsFaces' && r.n ? r.d / r.n : null) : spec == 'digitsFaces:f' ? (r.k == 'digitsFaces' && r.of ? r.f / r.of : null) : r.k == spec ? Z.score(r) : null;
Z.weekReport = w => {
  const p = plan(), ws = addDays(p.start, (w - 1) * 7), we = addDays(ws, 6), days = [...Array(7)].map((_, i) => addDays(ws, i));
  const inW = k => k >= ws && k <= we, all = allRes();
  const res = all.filter(r => r.date && inW(r.date)), before = all.filter(r => r.date && r.date < ws);
  const tasks = days.map(k => (S().days[k] || {}).c || {});
  const skills = SK.map(sk => {
    const sc = res.flatMap(r => sk.k.map(sp => skScore(r, sp))).filter(v => v != null);
    if (!sc.length) return null;
    const pb = before.flatMap(r => sk.k.map(sp => skScore(r, sp))).filter(v => v != null);
    const best = Math.max(...sc), avg = sc.reduce((a, b) => a + b, 0) / sc.length;
    let lv = null;
    for (const key of sk.lv || []) {
      const st0 = (S().profile.lv || {})[key]; if (!st0 || !st0.hist) continue;
      const h = st0.hist, inside = h.filter(x => inW(x.d)); if (!inside.length) continue;
      const after = h.find(x => x.d > we), to = after ? after.i : st0.i;
      lv = { key, from: inside[0].i, to };
      break;
    }
    return { ...sk, cnt: sc.length, avg, best, record: pb.length > 0 && best > Math.max(...pb) + .001, lv };
  }).filter(Boolean);
  const rec = all.flatMap(r => (r.rec || []).filter(x => inW(x.d)));
  const facts = srs().cards.filter(c => c.last && inW(c.last));
  return {
    w, ws, we, days: days.filter(doneDay).length, b: tasks.filter(c => c.b).length, m: tasks.filter(c => c.m).length, y: tasks.filter(c => c.y).length,
    mis: days.filter(k => { const d = S().days[k]; return d && d.mis && d.mis.done; }).length, skills, rec, ret: rec.length ? rec.reduce((a, x) => a + (x.n ? x.ok / x.n : 0), 0) / rec.length : null,
    facts: facts.length, x: xStats(days), test: isBase(w) ? null : S().tests['w' + w], weak: skills.length > 1 ? skills.slice().sort((a, b) => a.avg - b.avg)[0] : null, total: res.length
  };
};
SCR.report = (el, w) => {
  const pr = S().profile; if (!repSeen(w)) { pr.repSeen = [...(pr.repSeen || []), w]; Z.save('profile'); }
  const R = Z.weekReport(w), W = weekOf(w);
  const stat = (v, l, c) => `<div class="rst"><b class="disp num" data-v="${v}" style="color:${c}">0</b><span>${l}</span></div>`;
  const skillRow = (k, i) => `<div class="srow" style="animation-delay:${200 + i * 70}ms"><div class="row sp"><b>${esc(k.n)}${k.record ? ` <span class="rec">${Z.img('i-yulduz', svg('trophy', 2, 14), 'recimg')}Rekord</span>` : ''}</b><span class="num">${Math.round(k.avg * 100)}%</span></div>
    <div class="tr"><i class="b" style="width:${Math.max(4, Math.round(k.avg * 100))}%"></i></div><div class="mut">${k.cnt} ta urinish${k.lv && k.lv.to != k.lv.from ? `, daraja ${k.lv.from + 1} → ${k.lv.to + 1}` : ''}</div></div>`;
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div><div class="kick" style="color:${W.col}">${nice(R.ws)} - ${nice(R.we)}</div><h2 class="disp">${w}-hafta hisobi</h2></div></div>
  <div class="whero sm" style="--c:${W.col}">${weekImg(W, 'wimg', `<div class="wnum disp">${w}</div>`)}</div>
  <div class="rstats">${stat(R.days, 'kun / 7', 'var(--iris)')}${stat(R.total, 'mashq', 'var(--lilac)')}${stat(R.mis, 'topshiriq', 'var(--honey)')}</div>
  ${R.weak ? `<div class="card weak"><div class="kick" style="color:var(--rose)">Eng sust ko'nikma</div><h2 class="disp" style="margin-top:4px">${esc(R.weak.n)}: ${Math.round(R.weak.avg * 100)}%</h2><p class="mut" style="margin:6px 0 12px">Keyingi haftada har kuni shunga 5 daqiqa qo'shing. Qisqa, lekin har kuni.</p><button class="cta sm" id="wk">${svg('play')}5 daqiqa mashq qilish</button></div>` : ''}
  ${R.skills.length ? `<div class="card"><h2 class="disp">Ko'nikmalar</h2><p class="mut" style="margin:2px 0 8px">O'rtacha natija, foizda</p>${R.skills.map(skillRow).join('')}</div>` : `<div class="empty">${Z.img('x-bosh-natija', '')}<p class="sub center">Bu haftada hali mashq natijasi yo'q.</p></div>`}
  ${R.ret != null ? `<div class="card"><h2 class="disp">Takrorlash</h2><p style="margin-top:4px">${R.rec.length} marta eslash, o'rtacha ${Math.round(R.ret * 100)}%.${R.facts ? ` ${R.facts} ta bilim kartasi takrorlandi.` : ''}</p></div>` : R.facts ? `<div class="card"><h2 class="disp">Takrorlash</h2><p style="margin-top:4px">${R.facts} ta bilim kartasi takrorlandi.</p></div>` : ''}
  <div class="card"><h2 class="disp">Kunlik ishlar</h2><div class="wk"><span class="mut">Bilim</span><div class="tr"><i class="b" style="width:${R.b / 7 * 100}%"></i></div><b>${R.b} / 7</b></div><div class="wk"><span class="mut">Mashq</span><div class="tr"><i class="b" style="width:${R.m / 7 * 100}%"></i></div><b>${R.m} / 7</b></div><div class="wk"><span class="mut">Kundalik</span><div class="tr"><i class="b" style="width:${R.y / 7 * 100}%"></i></div><b>${R.y} / 7</b></div></div>
  ${xStatCard(R.x, "Xarakter yo'li")}
  ${R.test ? `<div class="card"><div class="kick" style="color:var(--lilac)">Yakshanba sinovi</div><p style="margin-top:4px">${esc(sumText(R.test))}</p></div>` : ''}`;
  $('[data-back]', el).onclick = Z.back;
  $$('.rst b', el).forEach(b => Z.countUp(b, +b.dataset.v, 800));
  const wb = $('#wk', el); if (wb) wb.onclick = () => Z.start(R.weak.drill, { mode: 'free', from: 'grow' });
  if (!Z.RM) $$('.srow,.card,.rst', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120 + i * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};

/* ---------- settings ---------- */
SCR.settings = el => {
  const pr = S().profile;
  el.innerHTML = `<div class="top2"><button class="icobtn" data-back aria-label="Orqaga">${svg('back', 2.4)}</button><div style="flex:1"><div class="kick">Ziyrak</div><h2 class="disp">Sozlamalar</h2></div>${Z.img('ilova-belgisi', '', 'logo')}</div>
  <div class="card"><div class="kick">Ismingiz</div><p class="mut" style="margin:4px 0 10px">Bugun sahifasidagi salomlashuvda chiqadi.</p><input class="inp" id="nm" maxlength="30" value="${esc(pr.name || '')}" placeholder="Ismingizni yozing"><button class="cta sm" id="nms" style="margin-top:10px">Ismni saqlash</button></div>
  <div class="card"><div class="kick">Boshlanish sanasi</div><p class="mut" style="margin:4px 0 10px">Reja dushanbadan boshlanadi. Boshqa kun tanlasangiz, o'sha haftaning dushanbasi olinadi.</p><input type="date" class="inp" id="sd" value="${pr.start}"><button class="cta sm" id="sds" style="margin-top:10px">Sanani saqlash</button></div>
  ${window.Android && Android.setReminder ? `<div class="card"><div class="kick">Kunlik eslatma</div><p class="mut" style="margin:4px 0 10px">Har kuni shu vaqtda telefon mashq vaqti kelganini eslatadi.</p><div class="row" style="gap:12px"><input type="time" class="inp" id="rmt" value="${esc(pr.rem || '08:00')}" style="flex:1"><label class="sw"><input type="checkbox" id="rmo" ${pr.remOn ? 'checked' : ''}><span></span></label></div><button class="cta sm" id="rms" style="margin-top:10px">Eslatmani saqlash</button></div>` : ''}
  <div class="card"><div class="kick">Xotira saroylari</div><p class="mut" style="margin:4px 0 10px">${Z.palaces().map(x => `${esc(x.name)}: ${x.loci.length} joy`).join(', ')}. 3 tagacha saroy, har birida 30 tagacha joy.</p><button class="cta sm" id="lcs">Saroylarni boshqarish</button></div>
  <div class="card"><div class="kick">Raqam shakllari</div><p class="mut" style="margin:4px 0 10px">0 dan 9 gacha har raqamning shakli, har biri yangi qatorda.</p><textarea class="inp" id="sh" rows="10">${esc(pr.shapes.join('\n'))}</textarea><button class="cta sm" id="shs" style="margin-top:10px">Shakllarni saqlash</button></div>
  <div class="card"><div class="kick">Saqlash</div><p class="mut" style="margin:4px 0 10px" id="md">${Z.mode == 'account' ? 'Natijalar Claude hisobingizda saqlanadi va boshqa qurilmada ham ochiladi. Ularni faqat siz ko\'rasiz.' : 'Natijalar hozircha faqat shu qurilmada saqlanmoqda.'}</p>
  <div class="col"><button class="cta ghost sm" id="cp">${svg('copy', 2.2)}Nusxa olish</button><button class="cta ghost sm" id="rs">Nusxadan tiklash</button><button class="cta rose sm" id="wp">Hammasini o'chirish</button></div></div>`;
  $('[data-back]', el).onclick = Z.back;
  $('#nms', el).onclick = () => { pr.name = $('#nm', el).value.trim().slice(0, 30); Z.save('profile'); Z.toast('Ism saqlandi'); };
  const rms = $('#rms', el);
  if (rms) rms.onclick = () => { const v = $('#rmt', el).value || '08:00', on = $('#rmo', el).checked, [h, m] = v.split(':').map(Number); pr.rem = v; pr.remOn = on ? 1 : 0; Z.save('profile');
    try { if (on) { Android.setReminder(h, m); Z.toast(`Har kuni ${v} da eslatiladi`); } else { Android.cancelReminder(); Z.toast("Eslatma o'chirildi"); } } catch (e) { Z.toast("Eslatmani o'rnatib bo'lmadi"); } };
  $('#sds', el).onclick = () => { const v = $('#sd', el).value; if (!v) return; const mon = addDays(v, -dowOf(v)); pr.start = mon; Z.save('profile'); $('#sd', el).value = mon; Z.toast(`Boshlanish: ${nice(mon)}, dushanba`); };
  $('#lcs', el).onclick = () => Z.palaceSheet(() => SCR.settings(el));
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
  if ($('.probe:not([hidden])')) return true;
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
  Z.sheet(`<div class="welc">${Z.img('x-salom', '')}</div><h2 class="disp center">Ziyrakka xush kelibsiz</h2><p class="sub center" style="margin:8px 0 16px">16 hafta davomida har kuni 25-30 daqiqa: bilim, haftaning mashqi va qisqa kundalik. Keyin ilova sizga shaxsiy reja tuzadi. Mashqlar natijangizga qarab qiyinlashadi, har natijadan keyin tahlil va maslahat chiqadi.</p><button class="cta" id="wk">Boshladik</button>`, s => { $('#wk', s).onclick = () => { Z.closeSheet(); lessonAsked = 0; setTimeout(() => cur && cur.name == 'home' && maybeLesson(plan()), 450); }; }); };
setTimeout(welcome, 900);
$$('.nav button').forEach(b => b.onclick = () => { if (cur && cur.name == b.dataset.go) return; Z.go(b.dataset.go); });
const startTab = window.__START || 'home';
show(TABS.includes(startTab) ? startTab : 'home', null, 'none');
if (window.__START_RUN) Z.start(window.__START_RUN, { mode: 'free' });
Z.connect(() => { const w = openSheet(); if (w && !w.dataset.touched && w.querySelector('input,textarea')) Z.closeSheet(true); rerender(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && cur && cur.name == 'home') rerender(); });
}
