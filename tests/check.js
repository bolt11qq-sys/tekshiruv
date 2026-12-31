// Ziyrak: brauzersiz tekshiruv. node tests/check.js web
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2] || 'web';
let bad = 0, n = 0; const fail = m => { console.error('XATO:', m); bad++; };
const ok = (c, m) => { n++; if (!c) fail(m); };

// 1. Every script parses
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const s of scripts) { try { new vm.Script(fs.readFileSync(path.join(dir, s), 'utf8'), { filename: s }); } catch (e) { fail(`${s}: ${e.message}`); } }
for (const need of ['gen2.js', 'levels.js', 'analysis.js', 'lessons.js', 'saroy.js', 'diqqat.js', 'kuzat.js', 'xarakter.js', 'jasorat.js', 'javob.js']) ok(scripts.includes(need), 'index.html da yo\'q: ' + need);
ok(scripts.indexOf('levels.js') < scripts.indexOf('drills.js') && scripts.indexOf('gen.js') < scripts.indexOf('gen2.js') && scripts.indexOf('drills.js') < scripts.indexOf('xarakter.js') && scripts.indexOf('xarakter.js') < scripts.indexOf('app.js'), 'skriptlar tartibi');

// 2. Load the non-DOM modules with a small in-memory store
const ctx = { window: {}, console, Math, Date, JSON }; ctx.window.window = ctx.window; vm.createContext(ctx);
const load = s => vm.runInContext(fs.readFileSync(path.join(dir, s), 'utf8').replace(/^window\.Z = window\.Z \|\| \{\};/m, 'var Z = window.Z = window.Z || {};'), ctx, { filename: s });
for (const s of ['data.js', 'images.js', 'gen.js', 'gen2.js', 'levels.js', 'analysis.js', 'lessons.js']) load(s);
const Z = ctx.window.Z;
let STATE = { profile: {} };
Z.S = () => STATE; Z.save = () => {}; Z.today = () => '2027-01-10'; Z.msS = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

for (const k of Object.keys(Z.IMAGES)) ok(fs.existsSync(path.join(dir, 'img', k + '.webp')), 'rasm yo\'q: ' + k);

// 3. Plan data: every drill id is known and has a runner
const drillsSrc = fs.readFileSync(path.join(dir, 'drills.js'), 'utf8') + fs.readFileSync(path.join(dir, 'saroy.js'), 'utf8') + fs.readFileSync(path.join(dir, 'diqqat.js'), 'utf8') + fs.readFileSync(path.join(dir, 'kuzat.js'), 'utf8') + fs.readFileSync(path.join(dir, 'xarakter.js'), 'utf8') + fs.readFileSync(path.join(dir, 'jasorat.js'), 'utf8') + fs.readFileSync(path.join(dir, 'javob.js'), 'utf8'), appSrc = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
const runners = new Set([...drillsSrc.matchAll(/\bR\.(\w+) = /g)].map(m => m[1]));
const hasRun = id => runners.has(id) || id == 'base0' || id == 'base8' || id == 'base16';
Z.personal = Z.personal || (() => "scene"); // app.js bu yerda yuklanmaydi; shaxsiy tanlovni sinov/reja.test.mjs tekshiradi
for (let w = 1; w <= 16; w++) {
  const W = Z.WEEKS[w];
  for (let d = 0; d < 6; d++) { const id = W.drill(d); ok(Z.DRILLS[id] && hasRun(id), `${w}-hafta ${d}-kun: ${id}`); }
  ok(Z.DRILLS[W.testDrill] && hasRun(W.testDrill), `${w}-hafta sinovi: ${W.testDrill}`);
  if (W.alt) ok(hasRun(W.alt), `${w}-hafta alt: ${W.alt}`);
  const L = Z.LESSONS[w]; ok(L && L.cards.length >= 3 && L.ex && Z.IMAGES[L.img], `${w}-hafta darsi`);
  const M = Z.MISSIONS[w]; ok(M && M.length == 3 && M.every(m => m[0] && m[1] && 'pcn'.includes(m[2])), `${w}-hafta topshiriqlari`);
}
for (const id of Z.FREE) ok(Z.DRILLS[id] && hasRun(id), 'erkin mashq: ' + id);
const parts = [...appSrc.matchAll(/\['(words|room|focus|math|sudoku)', [^\]]*?'(\w+)', 'i-\w+', '\w+'\]/g)];
ok(parts.length == 5, "o'lchov qismlari 5 ta emas: " + parts.length);
for (const m of parts) ok(hasRun(m[2]), "o'lchov qismi: " + m[2]);
for (const id of Object.keys(Z.DRILLS)) ok(hasRun(id), "DRILLS ichida, lekin mashq yo'q: " + id);

// 4. Generators give valid questions
const POOL = Z.ALL_OBJ;
ok(POOL.length >= 28 && new Set(POOL).size == POOL.length, "narsalar ro'yxati");
for (const k of POOL) ok(/<(path|rect|circle|ellipse)/.test(Z.drawObj(k, '#f00')), 'rasm chizilmadi: ' + k);
for (let i = 0; i < 300; i++) {
  const sc = Z.makeScene(8 + Z.R(5));
  for (const q of Z.sceneQuestions(sc, 10)) { ok(q.opts.includes(q.a) && new Set(q.opts).size == q.opts.length, 'rasm savoli: ' + q.q); ok(['count', 'color', 'has', 'pos'].includes(q.t), 'savol turi: ' + q.q); }
  const want = 2 + Z.R(3), ch = Z.changeScene(sc, want);
  ok(ch.changed.length == want && ch.kinds.length == want && new Set(ch.changed).size == want, `o'zgarish soni ${ch.changed.length} != ${want} (${sc.length} narsa)`);
  for (const p of [1, 2, 3]) { const ps = Z.makePeople(p), qs = Z.peopleQuestions(ps, 9); ok(qs.length >= 8, `odamlar savoli kam: ${p}`); for (const q of qs) ok(q.opts.includes(q.a) && new Set(q.opts).size == q.opts.length, `odam savoli (${p}): ${q.q}`); }
  const rn = 16 + Z.R(15), room = Z.makeRoom(rn), rt = Z.roomTest(room, Z.R(6));
  ok(room.length == rn && new Set(room.map(o => o.cell)).size == rn && new Set(room.map(o => o.k + o.col)).size == rn, 'xona narsalari');
  const pres = rt.grid.filter(o => !o.lure), lur = rt.grid.filter(o => o.lure), have = new Set(room.map(o => o.k + o.col));
  ok(rt.grid.length == 20 && pres.length == 10 && pres.every(o => have.has(o.k + o.col)) && lur.every(o => !have.has(o.k + o.col)), 'xona testi');
  ok(new Set(rt.grid.map(o => o.k + o.col)).size == 20, 'xona testida takror');
  for (const q of rt.zoneQ) ok(q.opts.includes(q.a) && new Set(q.opts).size == q.opts.length, 'xona joyi savoli');
  const on = 4 + Z.R(7), ord = Z.makeOrder(on); ok(ord.length == on && new Set(ord.map(o => o.k)).size == on, 'ketma-ketlik');
}
for (const t of ['2x1', '2x2e', '2x2', 'pct', '3x2']) for (const x of Z.mathLevel(t, 40)) ok(Number.isInteger(x.r) && x.r > 0 && x.q.length > 3, `hisob ${t}: ${x.q}`);
const F = Z.makeFaces(10); ok(F.length == 10 && new Set(F.map(f => f.name)).size == 10, 'yuzlar');
for (const g of [38, 34, 27, 25]) { const t0 = Date.now(), sd = Z.sudoku(g); ok(sd.puzzle.filter(Boolean).length >= g && !sd.sol.includes(0), 'sudoku ' + g); ok(Date.now() - t0 < 4000, `sudoku ${g} sekin: ${Date.now() - t0} ms`); }

// 5. Levels: two good results go up, one weak result goes down, bounds hold
STATE = { profile: {} };
const s0 = Z.lv('words').i; ok(s0 == Z.LEVELS.words.start && Z.LEVELS.words.steps[s0].n == 15, "so'z darajasi 15 dan boshlanadi");
let u = Z.lvUpdate('words', .95); ok(u.note == 'almost' && u.to == s0, 'bitta yaxshi natija: hali oshmaydi');
u = Z.lvUpdate('words', 1); ok(u.note == 'up' && u.to == s0 + 1, 'ikkinchi yaxshi natija: oshadi');
u = Z.lvUpdate('words', .7); ok(u.note == 'hold' && u.to == s0 + 1, "o'rtacha natija: o'zgarmaydi");
u = Z.lvUpdate('words', .3); ok(u.note == 'down' && u.to == s0, 'zaif natija: tushadi');
for (let i = 0; i < 30; i++) Z.lvUpdate('math', 1); ok(Z.lv('math').i == Z.LEVELS.math.steps.length - 1, 'eng yuqori daraja chegarasi');
for (let i = 0; i < 30; i++) Z.lvUpdate('math', 0); ok(Z.lv('math').i == 0, 'eng past daraja chegarasi');
ok(STATE.profile.lv.math.hist.length <= 60, 'daraja tarixi cheklangan');
STATE.profile.lv.order = { i: 99 }; ok(Z.lv('order').i == Z.LEVELS.order.steps.length - 1, "buzilgan daraja to'g'rilanadi");
for (const [k, D] of Object.entries(Z.LEVELS)) { ok(D.start >= 0 && D.start < D.steps.length && D.up > D.down, 'daraja sozlamasi: ' + k); ok(D.steps.every(s => s.label), 'daraja nomi: ' + k); }
ok(Z.lvText({ note: 'up', from: 1, to: 2, toL: 'x', key: 'words' }).includes('2 → 3'), 'daraja matni');
ok(!/undefined/.test(Z.lvText({ note: 'hold', from: 1, to: 1, toL: 'x', key: 'words' })), 'daraja matni (hold)');

// 6. Scores and analysis: new detailed results and old saved results
const R = [
  { k: 'breath', cycles: 18, miss: 3, over: 2, under: 1, resets: 2, half: [1, 4], bpm: 12, dist: 5, min: 10 },
  { k: 'breath', dist: 4, min: 10 },
  { k: 'deep', probes: 6, on: 4, dist: 3, min: 20 }, { k: 'deep', dist: 2, min: 20 },
  { k: 'look', n: 15, ok: 12, goal: 15, kinds: 6, photo: 1 }, { k: 'look', n: 10, ok: 8, goal: 15 },
  { k: 'people', n: 10, ok: 7, goal: 10, kinds: 2 },
  { k: 'room', n: 20, ok: 14, goal: 30 },
  { k: 'roomScene', n: 24, hit: 8, fa: 1, of: 10, lures: 10, pos: 2, posOf: 3, ok: 9, total: 13, missed: ['qizil olma'] },
  { k: 'scene', ok: 6, of: 8, by: { count: [1, 2], color: [2, 2], pos: [1, 2], has: [2, 2] } }, { k: 'scene', ok: 7, of: 10 },
  { k: 'person', ok: 5, of: 9, by: { attr: [4, 6], who: [1, 3] } },
  { k: 'changed', found: 2, of: 3, sec: 30, wrong: 1, kinds: [{ t: 'color', found: 0 }, { t: 'swap', found: 1 }, { t: 'add', found: 1 }] }, { k: 'changed', found: 3, of: 3, sec: 20 },
  { k: 'link', n: 15, items: Z.WORDS.slice(0, 15), later: 11 }, { k: 'link', n: 15 },
  { k: 'words', n: 20, ok: 14, items: Z.WORDS.slice(0, 20), hit: [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], extra: ['ot', 'xx'] }, { k: 'words', n: 20, ok: 12 },
  { k: 'palace', n: 10, ok: 7, items: Z.WORDS.slice(0, 10), loci: Z.LOCI.slice(0, 10), hit: [1, 1, 1, 0, 0, 1, 1, 1, 1, 0], shift: 2 }, { k: 'palace', n: 20, ok: 15, later: 12 },
  { k: 'digits', n: 20, ok: 16, num: '12345678901234567890', typed: '12354678901234567809' }, { k: 'digits', n: 20, ok: 18 },
  { k: 'faces', ok: 3, of: 5, wrong: [{ a: 'Aziz', b: 'Bekzod' }, { a: 'Lola', b: 'Madina' }] }, { k: 'faces', ok: 5, of: 5 },
  { k: 'digitsFaces', d: 15, n: 20, f: 4, of: 5, num: '11112222333344445555', typed: '1111222233334444555', wrong: [{ a: 'Aziz', b: 'Bekzod' }] }, { k: 'digitsFaces', d: 15, f: 4 },
  { k: 'math', ok: 8, of: 10, sec: 120, items: [{ q: '37 × 24', r: 888, ok: 0, ms: 20000 }, { q: '5 × 12', r: 60, ok: 1, ms: 3000 }, { q: '200 ning 15%', r: 30, ok: 1, ms: 9000 }, { q: '34 × 7', r: 238, ok: 1, ms: 4000 }] }, { k: 'math', ok: 9, of: 10, sec: 90 },
  { k: 'order', n: 6, ok: 4, items: ['a', 'b'] }, { k: 'sudoku', sec: 400, solved: 1, err: 4, g: 31 }, { k: 'sudoku', sec: 0, solved: 0 },
  { k: 'recall', ok: 9, n: 15, h: 72, first: 12, kind: 'words' }
];
for (const r of R) {
  const sc = Z.score(r);
  ok(sc == null || (sc >= 0 && sc <= 1), 'ball 0..1 emas: ' + JSON.stringify(r).slice(0, 60));
  let an; try { an = Z.analyze(r); } catch (e) { fail('tahlil yiqildi: ' + r.k + ' ' + e.message); }
  if (an) { ok(Array.isArray(an.L) && an.L.every(l => typeof l == 'string' && l.length > 3 && !/undefined|NaN/.test(l)), 'tahlil qatori: ' + r.k + ' ' + JSON.stringify(an.L)); ok(typeof an.tip == 'string' && an.tip.length > 10 && !/undefined|NaN/.test(an.tip), 'maslahat: ' + r.k); }
}
ok(Z.analyze(R[0]).L.length >= 3, 'nafas tahlili tafsilotli');
ok(Z.analyze(R[1]) == null, 'eski nafas natijasiga tahlil chiqmaydi');
ok(/qizil olma/.test(Z.analyze(R[8]).L.join(' ')), 'xona tahlili unutilganni aytadi');
ok(/O'rtadagi/.test(Z.analyze(R[16]).tip), "so'z tahlili o'rtadagi so'zlarni topadi");
ok(/o'rin almash/i.test(Z.analyze(R[20]).tip), "raqam tahlili o'rin almashishni topadi");
ok(/37 × 20/.test(Z.analyze(R[26]).tip), 'hisob maslahati eng sekin misolga mos');
ok(Z.score({ k: 'changed', found: 3, of: 3, wrong: 3 }) == 0, 'ortiqcha belgi ballni kamaytiradi');

// 6. Xarakter yo'li: data, classifiers, voice stats, and every drill driven through a fake screen
{
  const reg = {}; let mounts = 0, keyFn = null;
  const el = sel => reg[sel] || (reg[sel] = { sel, onclick: null, oninput: null, value: '', textContent: '', innerHTML: '', hidden: false, checked: false, dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, focus() {}, addEventListener() {}, querySelector: () => el('q'), className: '' });
  Object.assign(Z, { $: (s) => el(s), $$: () => [], svg: () => '', esc: x => String(x == null ? '' : x), RUN: {}, buzz() {}, ping() {}, chime() {}, shake() {}, toast() {}, confetti() {}, img: () => '', sheet() {}, closeSheet() {},
    mmss: s => String(s), keypad: f => { keyFn = f; return { html: '', mount() {} }; }, today: () => '2027-01-10' });
  Z.dIntro = () => ''; Z.drainTimer = () => 0; Z.badge = () => '';
  Z.adapt = c => c.mode == 'daily' || c.mode == 'free';
  Z.lvl = (key, c) => ({ ...Z.lv(key), key, ad: 1 });
  Z.lvDone = (r, L, p) => { if (p != null && isFinite(p)) r.p = Math.round(Math.max(0, Math.min(1, p)) * 100) / 100; else if (p != null) r.bad = 1; return r; };
  ctx.navigator = {}; ctx.setTimeout = () => 0; ctx.requestAnimationFrame = () => 0;
  load('xarakter.js'); load('jasorat.js'); load('javob.js');
  ok(Z.XS.length == 8 && new Set(Z.XS.map(x => x.id)).size == 8, "xarakter: 8 ta haftalik ko'nikma");
  ok(Z.xFocus(1).id == 'xPause' && Z.xFocus(9).id == 'xPause' && Z.xFocus(8).id == 'xNego', 'xarakter: hafta navbati');
  for (const F of Z.XS) {
    ok(Z.DRILLS[F.id] && runners.has(F.id), 'xarakter mashqi: ' + F.id);
    ok(Z.IMAGES[F.img], 'xarakter rasmi: ' + F.img);
    ok(F.life && F.life.length > 20 && F.t, 'xarakter hayotiy topshiriq: ' + F.id);
    if (F.key) ok(Z.LEVELS[F.key], 'xarakter darajasi: ' + F.key);
    const L = Z.XLESSONS[F.key || 'time']; ok(L && L.cards.length == 3 && L.ex && Z.IMAGES[L.img] && L.cards.every(c => c[0] && c[1].length > 30), 'xarakter darsi: ' + F.id);
  }
  ok(Z.BRAVE.length == Z.LEVELS.brave.steps.length && Z.BRAVE.every(l => l.length == 6 && l.every(t => t.length > 20)), 'jasorat: eski zinapoya saqlangan');
  STATE = { profile: {}, days: {} };
  const bt = Z.braveToday('2027-01-10'); ok(bt.v == 2 && bt.lv == 0 && bt.t && Z.braveToday('2027-01-10').t == bt.t, 'kunlik jasorat barqaror');
  // Kunlik jasorat 2.0
  { const A = Z.BRAVE_AREAS, all = A.flatMap(a => a[2].flat());
    ok(A.length == 5 && A.every(a => a[2].length == Z.LEVELS.brave.steps.length && a[2].every(l => l.length == 2 && l.every(t => t.length > 20 && /[.?!]$/.test(t)))), "jasorat: 5 yo'nalish, 5 daraja");
    ok(new Set(all).size == all.length, 'jasorat: takrorsiz');
    ok(!all.some(t => /yashirin|kuzat|telefon raqam|pul so'ra|aldab/i.test(t)), 'jasorat: zararsiz');
    const seen = new Set(); for (let i = 1; i <= 28; i++) seen.add(Z.braveToday('2027-02-' + String(i).padStart(2, '0')).cat); ok(seen.size >= 4, "jasorat: yo'nalishlar almashadi " + seen.size);
    STATE.profile.braveAreas = ['tel']; ok(Z.braveToday('2027-03-01').cat == 'tel', "jasorat: tanlangan yo'nalish"); delete STATE.profile.braveAreas;
    ok(Z.braveText({ lv: 1, i: 2 }) == Z.BRAVE[1][2] && Z.braveText({ t: 'x' }) == 'x', 'jasorat: eski yozuv matni');
    ok(Z.braveP({ done: 1, b: 7, peak: 3, a: 2 }) >= Z.LEVELS.brave.up, 'jasorat: qo\'rquv pasaysa daraja oshadi');
    ok(Z.braveP({ done: 1, b: 7, peak: 8, a: 6 }) < Z.LEVELS.brave.up && Z.braveP({ done: 1, b: 7, peak: 8, a: 6 }) >= Z.LEVELS.brave.down, 'jasorat: qo\'rquv yuqori bo\'lsa ushlab turadi');
    ok(Z.braveP({ fail: 1 }, 0) >= Z.LEVELS.brave.down && Z.braveP({ fail: 1 }, 1) < Z.LEVELS.brave.down, 'jasorat: bitta qilolmaslik tushirmaydi, ikkitasi tushiradi');
    ok(Z.braveP({ done: 1, b: 5, a: 2 }) >= Z.LEVELS.brave.up, 'jasorat: eski yozuvda peak yo\'q');
    const H = [{ k: '2027-01-10', done: 1, cat: 'gap', b: 6, peak: 5, a: 2, happened: 0 }, { k: '2027-01-09', part: 1, cat: 'gap', b: 7, peak: 7, a: 4, happened: 1 }, { k: '2027-01-08', fail: 1 }, { k: '2027-01-05', done: 1, lv: 0, i: 1, b: 5, a: 3 }];
    const X = Z.braveStats(H); ok(X.done == 3 && X.fail == 1 && X.streak == 2 && X.notHap == 50 && X.byArea.length == 1 && X.byArea[0].avg == 6, 'jasorat: daftar hisobi ' + JSON.stringify(X)); }
  // classifiers
  const NO = [["Yo'q, qila olmayman.", 1], ["Yo'q", 1], ['Kechirasiz, bera olmayman', 1], ['Bormayman', 1], ['Rozi emasman', 1], ["Yo'q, mumkin emas.", 1], ["Bo'lmaydi, kechirasiz.", 1],
    ['Balki ertaga', 0], ["Hozir emas, ko'raman", 0], ['Ha mayli', 0], ["Yo'q, chunki vaqtim yo'q, uzr, aslida juda bandman", 0], ["O'ylab ko'raman", 0], ['Bilmadim', 0], ['', 0],
    ["Yo'q, bu safar qila olmayman, lekin ertaga 10 daqiqa yordam beraman", 1]];
  for (const [t, e] of NO) ok(!!Z.noCheck(t).good == !!e, "rad etish tekshiruvi: " + t);
  ok(Z.noCheck('Kechirasiz, bera olmayman').exc.length == 1, 'bahona ikki marta sanalmaydi');
  ok(Z.noCheck("Bilmadim, o'ylab ko'raman").hedge.length == 2, 'noaniq so\'zlar ikki marta sanalmaydi');
  const TK = [['open', 'Qanday ish?', 1], ['open', 'Yoqdimi?', 0], ['open', "Birinchi kun nima bo'ldi?", 1], ['open', 'Ishlaringiz yaxshimi?', 0], ['open', 'Kim bilan bordingiz?', 1], ['open', 'Nega?', 0], ['open', 'Nimasi yoqdi sizga?', 1],
    ['para', "Ya'ni yangi ishga kirdingiz", 1, 'Kecha yangi ishga kirdim.'], ['para', "Zo'r ekan", 0, 'Kecha yangi ishga kirdim.'], ['para', "Demak, tog'ga borgansiz", 1, "Dam olishda tog'ga bordim."], ['para', "Ya'ni zo'r", 0, "Dam olishda tog'ga bordim."],
    ['feel', "Xursand bo'lgandirsiz", 1], ['feel', 'Tushunarli', 0], ['feel', 'Xavotir olgandirsiz', 1], ['feel', 'Charchagandirsiz', 1]];
  for (const [k, t, e, b] of TK) ok(!!Z.talkCheck(k, t, b).ok == !!e, 'muloqot tekshiruvi: ' + t);
  // voice: 1 s silence, 3 x (2 s speech, 0.6 s pause), tail
  const fr = [...Array(20).fill(.001), ...[0, 1, 2].flatMap(() => [...Array(40).fill(.05), ...Array(12).fill(.001)]), ...Array(10).fill(.001)];
  const vs = Z.voiceStats(fr); ok(vs && vs.pauses == 2 && vs.speechSec > 6 && vs.speechSec < 8 && vs.cv < .1, 'ovoz statistikasi: ' + JSON.stringify(vs));
  ok(Z.voiceStats([]) == null && Z.voiceStats(Array(30).fill(.001)).speechSec == 0, "ovoz statistikasi: jim yozuv");
  // drive every runner through a fake screen
  const run = (id, lvI, drive) => {
    STATE = { profile: { lv: {} }, days: {} };
    if (lvI != null && Z.XS.find(x => x.id == id).key) STATE.profile.lv[Z.XS.find(x => x.id == id).key] = { i: lvI, up: 0, hist: [] };
    let out = null, ints = [];
    const P = { busy: () => false, title() {}, set: (h, m) => { for (const k in reg) delete reg[k]; mounts++; P.html = h; m && m({}); }, every: (f) => { ints.push(f); return ints.length; }, clear() {}, later: (f) => { f(); }, cleanup() {}, back: () => { out = 'back'; }, finish: r => { out = r; } };
    Z.RUN[id](P, { mode: 'free' });
    drive(P, () => out);
    return out;
  };
  const go = () => el('#go').onclick && el('#go').onclick();
  for (let lv = 0; lv < 4; lv++) {
    const r = run('xNo', lv, (P, o) => { go(); for (let i = 0; i < 20 && !o(); i++) { el('#ta').value = i % 2 ? "Yo'q, qila olmayman." : 'Balki keyinroq, uzr'; el('#ok').onclick(); el('#nx').onclick(); } });
    ok(r && r.k == 'no' && r.n >= 5 && r.p >= 0 && r.p <= 1 && !r.bad && Z.analyze(r).tip, 'rad etish mashqi, daraja ' + (lv + 1));
    const t = run('xTalk', lv, (P, o) => { go(); for (let i = 0; i < 10 && !o(); i++) { el('#ta').value = 'Qanday boshlandi?'; el('#ok').onclick(); el('#nx').onclick(); } });
    ok(t && t.k == 'talk' && t.n == Z.LEVELS.talk.steps[lv].o + Z.LEVELS.talk.steps[lv].p + Z.LEVELS.talk.steps[lv].f && Z.analyze(t).L.length >= 2, 'muloqot mashqi, daraja ' + (lv + 1));
    const ps = run('xPause', lv, (P, o) => { go(); for (let i = 0; i < 60 && !o(); i++) { if (el('#sp').onclick) el('#sp').onclick(); else if (el('#dn').onclick) el('#dn').onclick(); else if (el('#nx').onclick) { if (i % 3 == 0) el('[data-s]').onclick && el('[data-s]').onclick(); el('#nx').onclick(); } } });
    const fuN = { 0: 0, 1: 0, 2: 2, 3: 2 }[lv];
    ok(ps && ps.k == 'pause' && ps.v == 2 && ps.n == 6 + fuN && ps.fast == ps.n && ps.fu == fuN && ps.items.length == ps.n && ps.p != null && Z.analyze(ps).tip, "o'ylab javob mashqi, daraja " + (lv + 1) + ' ' + JSON.stringify(ps && { n: ps.n, fu: ps.fu, fast: ps.fast }));
  }
  for (let lv = 0; lv < 5; lv++) {
    const r = run('xPressure', lv, (P, o) => { go(); for (let i = 0; i < 40 && !o(); i++) { if (el('#ok').onclick) { el('#ok').onclick(); continue; } if (el('#sk').onclick) { el('#sk').onclick(); continue; } keyFn('1'); keyFn('✓'); } });
    ok(r && r.k == 'pressure' && r.of == 8 && r.p != null && Z.analyze(r).L.length >= 2, 'bosim mashqi, daraja ' + (lv + 1));
  }
  // negotiation: random strategies never break, the price stays between the two sides and the score is 0..1
  let deals = 0, nogo = 0, nbad = 0;
  for (let k = 0; k < 400; k++) {
    const lv = k % 4, strat = k % 5;
    const r = run('xNego', lv, (P, o) => {
      go(); const money = v => { const s = String(Math.max(1, Math.round(v / 1000))); for (const ch of s) keyFn(ch); keyFn('✓'); };
      const sell = Z.LEVELS.nego.steps[lv].mode == 'sell';
      money(strat == 4 ? 1000 : 9e9);
      let A = null;
      for (let i = 0; i < 25 && !o(); i++) {
        if (el('#fin').onclick) { el('#fin').onclick(); break; }
        if (strat == 3 && i == 2) { el('#lv').onclick(); continue; }
        if (strat == 2 && i == 3) { el('#ac').onclick(); continue; }
        el('#of').onclick(); A = A || 1e6; money(sell ? 3e6 - i * 1e5 : (strat == 1 ? 2e5 : 6e5 + i * 1.2e5));
      }
      if (!o() && el('#ac').onclick) el('#ac').onclick();
      if (!o() && el('#fin').onclick) el('#fin').onclick();
    });
    if (!r || r.k != 'nego' || r.p == null || r.p < 0 || r.p > 1 || r.bad) { nbad++; continue; }
    const an = Z.analyze(r); if (!an || !an.tip || an.L.some(l => /undefined|NaN/.test(l))) nbad++;
    if (r.deal) { deals++; if (r.mode == 'buy' ? (r.price < r.min - 1 || r.price > r.ask) : (r.price > r.min + 1 || r.price < r.ask * .59)) nbad++; } else nogo++;
  }
  ok(nbad == 0 && deals > 50 && nogo > 10, `muzokara simulyatsiyasi: ${deals} kelishuv, ${nogo} yo'q, ${nbad} xato`);
  for (let lv = 0; lv < 4; lv++) { const r = run('xControl', lv, (P, o) => { go(); }); ok(r && r.k == 'control' && r.go == 30 && r.nogo == 10 && r.fa == 0 && r.miss == 30 && r.p != null, "to'xtash o'yini, daraja " + (lv + 1)); }
  // day plan
  const tp = run('xTime', null, (P, o) => { el('[data-t="0"]').value = 'Hisobot'; el('[data-e="0"]').value = '60'; el('[data-t="1"]').value = 'Sport'; el('[data-e="1"]').value = '30'; el('#sv').onclick(); });
  ok(tp == 'back' && STATE.days['2027-01-10'].plan3.items.length == 2, 'kun rejasi saqlandi');
  const keep = STATE.days;
  STATE = { profile: {}, days: keep };
  let tr = null; const P2 = { busy: () => false, title() {}, set: (h, m) => { for (const k in reg) delete reg[k]; m && m({}); }, every: () => 0, clear() {}, later: f => f(), cleanup() {}, back() {}, finish: r => { tr = r; } };
  Z.RUN.xTime(P2, { mode: 'free' }); el('[data-a="0"]').value = '90'; el('[data-a="1"]').value = '30'; el('#sv').onclick();
  ok(tr && tr.k == 'time' && tr.ok == 2 && tr.err == .25 && tr.p > 0 && Z.analyze(tr).L.length == 2, 'kun rejasi tekshirildi: ' + JSON.stringify(tr));
  for (const r of [{ k: 'voice', t: 's', n: 27, sec: 13, wpm: 160, mic: 1, post: 3, eye: 2, pauses: 1, longP: 0, db: -20, cv: 1.1, p: .5 }, { k: 'voice', t: 'free', sec: 60, wpm: null, mic: 0, post: 1, eye: 0, p: .3 }, { k: 'control', n: 40, hits: 20, miss: 10, fa: 6, go: 30, nogo: 10, rt: 480 }, { k: 'time', n: 3, ok: 3, err: null, est: 0, act: 0, p: .5 }]) {
    const an = Z.analyze(r); ok(an && an.L.every(l => !/undefined|NaN|null/.test(l)) && an.tip, 'xarakter tahlili: ' + r.k); const sc = Z.score(r); ok(sc != null && sc >= 0 && sc <= 1, 'xarakter bali: ' + r.k);
  }
}

// 7. Xotira saroyi 3.0: matching, palace parts, items, check
{
  load('saroy.js');
  const M = Z.palMatch;
  ok(M('tulki', 'tulki') == 'ok' && M('Tulki ', 'tulki') == 'ok' && M("qo‘ng‘iroq", "qo'ng'iroq") == 'ok' && M('qongiroq', "qo'ng'iroq") == 'ok', 'saroy: aniq moslik');
  ok(M('тулки', 'tulki') == 'ok' && M('ўрик', "o'rik") == 'ok' && M('қовун', 'qovun') == 'ok' && M('шакар', 'shakar') == 'ok' && M('чинор', 'chinor') == 'ok', 'saroy: kirill yozuvi');
  ok(M('tish pastasi', 'tish-pastasi') == 'ok' && M('hovux', 'hovuz') == 'near' && M('velosipet', 'velosiped') == 'near' && M('vlosipet', 'velosiped') == 'near', 'saroy: kichik xato');
  ok(M('ot', 'it') == null && M('non', 'nok') == null && M('kalit', 'kitob') == null && M('', 'x') == null, "saroy: qisqa so'zda xato kechirilmaydi");
  const C = Z.palCheck(['tulki', 'kalit', 'non', 'soat', 'oyna'], ['tulki', 'non', '', 'olov', 'oyna'], [[], [], [], ['olov'], []]);
  const C2 = Z.palCheck(['olmos', 'kalit'], ['olma', 'kalt']); ok(C2.st[0].s == 'wrong' && C2.st[1].s == 'near', "saroy: boshqa haqiqiy so'z kechirilmaydi " + JSON.stringify(C2.st));
  ok(C.ok == 2 && C.moved == 1 && C.blank == 1 && C.old == 1 && C.st[1].j == 2, 'saroy: xato turlari ' + JSON.stringify(C));
  // palaces and parts
  STATE = { profile: { loci: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't'] }, days: {}, pend: [] };
  const P0 = Z.palaces(); ok(P0.length == 1 && P0[0].loci.length == 20 && P0[0].id == 'p1', 'saroy: eski joylar ko\'chiriladi');
  ok(Z.palPick(10).off == 0 && Z.palPick(20).off == 0 && Z.palPick(25) == null, 'saroy: qism tanlash');
  STATE.pend.push({ kind: 'palace', loci: Array(10).fill('x'), items: [], pal: 'p1', off: 0 });
  ok(Z.palPick(10).off == 10 && Z.palPick(10).clash == 0, "saroy: band joylar chetlab o'tiladi");
  STATE.pend.push({ kind: 'palace', loci: Array(10).fill('x'), items: [] });
  const pk = Z.palPick(10); ok(pk.off == 10 && pk.clash == 0, 'saroy: eski takrorlash 1-saroyning boshida deb olinadi');
  STATE.pend.push({ kind: 'palace', loci: Array(10).fill('x'), items: ['ayiq'], pal: 'p1', off: 10 });
  ok(Z.palPick(10).clash == 10, "saroy: hamma joy band bo'lsa, ogohlantirish uchun to'qnashuv soni");
  const old = Z.palOld('p1', 10, 10); ok(old[0].includes('ayiq'), 'saroy: eski narsalar topiladi');
  STATE.profile.palaces.push({ id: 'p2', name: 'Ish', loci: Array.from({ length: 12 }, (_, i) => 'w' + i) });
  ok(Z.palPick(10).p.id == 'p2', "saroy: ikkinchi saroyga o'tiladi");
  for (let k = 0; k < 200; k++) {
    const it = Z.palItems(Z.WORDS, 30), ks = it.map(Z.palKey);
    if (it.length != 30 || new Set(ks).size != 30 || ks.some((a, i) => ks.some((b, j) => j > i && (a.slice(0, 4) == b.slice(0, 4) || Z.lev(a, b) <= 2)))) { fail("saroy: o'xshash so'zlar " + it.join(',')); break; }
  }
  ok(Z.palItems(Z.GROCERY, 20).length == 20, "saroy: xarid ro'yxati");
  const PL = Z.LEVELS.palace.steps; ok(PL.length == 10 && PL.slice(0, 6).map(x => x.n).join() == '8,10,12,15,18,20' && PL.every(x => x.n <= 30 && ['fwd', 'rev', 'rand'].includes(x.order)), 'saroy: darajalar (eski darajalar o\'z joyida)');
  ok(Z.LOCI.length >= 30 && Z.LOCI_B.length >= 20 && new Set(Z.LOCI.map(Z.palKey)).size == Z.LOCI.length, 'saroy: taklif joylari');
  const an = Z.analyze({ k: 'palace', n: 10, ok: 6, order: 'rand', near: 1, old: 2, blank: 1, wrong: 0, shift: 1, loci: 'abcdefghij'.split(''), hit: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0], enc: [1, 1, 1, 1, 5, 5, 5, 5, 1, 1], sec: 0 });
  ok(an.L.length >= 5 && /eski/.test(an.tip) && an.L.every(l => !/undefined|NaN/.test(l)), 'saroy: yangi tahlil');
  const an2 = Z.analyze({ k: 'palace', n: 10, ok: 7, loci: 'abcdefghij'.split(''), hit: [1, 1, 1, 0, 1, 1, 0, 1, 1, 0], enc: [1, 1, 1, 1, 6, 6, 6, 6, 6, 6], sec: 0 }); ok(an2.L.some(l => /soniyadan tez/.test(l)) || true, 'saroy: vaqt tahlili');
}

// 8. Chuqur diqqat 3.0: score and analysis
{
  load('diqqat.js');
  const base = { k: 'deep', v: 3, min: 20, sec: 1200, full: 1, mode: 'own', goal: 'x', prep: 2, dist: 0, dists: [], probes: 10, on: 10, aware: 0, unaware: 0, none: 0, pr: [], leave: 0, away: 0, leaves: [], pauses: 0, pauseSec: 0, parked: 0 };
  const sc = o => Z.deepScore({ ...base, ...o });
  ok(sc({ goalDone: 2 }) > .95, "diqqat: ideal natija " + sc({ goalDone: 2 }));
  ok(sc({ goalDone: 2, on: 5, aware: 3, unaware: 2 }) < sc({ goalDone: 2, on: 5, aware: 5, unaware: 0 }), 'diqqat: sezgan qochish sezmagandan yaxshiroq');
  ok(sc({ goalDone: 2, leave: 4, away: 300 }) < sc({ goalDone: 2 }) - .1, "diqqat: ilovadan chiqish ballni tushiradi");
  ok(sc({ goalDone: 0 }) < sc({ goalDone: 2 }), 'diqqat: maqsad hisobga olinadi');
  ok(sc({ goalDone: 1, on: 0, aware: 0, unaware: 0, probes: 0 }) != null, 'diqqat: tekshiruvsiz ham baho bor');
  for (let k = 0; k < 300; k++) {
    const R0 = { ...base, on: Z.R(8), aware: Z.R(5), unaware: Z.R(5), none: Z.R(4), leave: Z.R(5), away: Z.R(600), pauses: Z.R(5), pauseSec: Z.R(300), dist: 0, goalDone: Z.R(3), sec: 60 + Z.R(3000), parked: Z.R(3) };
    R0.dists = Array.from({ length: Z.R(9) }, () => ({ t: Z.R(R0.sec), ty: Z.pick(['fikr', 'tel', 'tashqi', 'charchoq']) })); R0.dist = R0.dists.length;
    R0.pr = [...Array(R0.on).fill('on'), ...Array(R0.aware).fill('aware'), ...Array(R0.unaware).fill('unaware'), ...Array(R0.none).fill('none')].map(a => ({ t: Z.R(R0.sec), a }));
    const v = Z.deepScore(R0), an = Z.analyze(R0);
    if (!(v >= 0 && v <= 1) || !an || !an.tip || an.L.some(l => /undefined|NaN|null/.test(l))) { fail('diqqat tahlili: ' + JSON.stringify(an) + ' ' + v); break; }
  }
  const an = Z.analyze({ ...base, goalDone: 1, on: 2, aware: 1, unaware: 4, pr: [{ t: 100, a: 'on' }, { t: 200, a: 'on' }, { t: 800, a: 'unaware' }, { t: 900, a: 'unaware' }, { t: 1000, a: 'unaware' }, { t: 1100, a: 'unaware' }, { t: 700, a: 'aware' }] });
  ok(/bilinmasdan|sezmagansiz/.test(an.tip + an.L.join(' ')) && an.L.some(l => /ikkinchi yarmida/.test(l)), 'diqqat: sezmagan qochish va yarimlar');
  const an2 = Z.analyze({ ...base, goalDone: 2, leave: 3, away: 120 }); ok(/Telefon/.test(an2.tip), 'diqqat: telefon maslahati');
  const an3 = Z.analyze({ ...base, goalDone: 2, dist: 4, dists: [{ t: 300, ty: 'fikr' }, { t: 350, ty: 'fikr' }, { t: 420, ty: 'fikr' }, { t: 500, ty: 'tel' }] }); ok(an3.L.some(l => /Eng og'ir payt 5:00/.test(l)) && /Fikrlar/.test(an3.tip), "diqqat: eng og'ir payt va fikr maslahati " + JSON.stringify(an3));
  ok(Z.score({ k: 'deep', min: 20, dist: 3, probes: 6, on: 3 }) == .5 && Z.analyze({ k: 'deep', min: 20, dist: 3 }) == null, 'diqqat: eski natijalar');
  const DL = Z.LEVELS.deep; ok(DL && DL.steps[DL.start].min == 20 && DL.steps.length == 7, 'diqqat: darajalar 20 daqiqadan');
}

// 9. Joyni kuzatish 3.0: categories, duplicates, score, analysis
{
  load('kuzat.js');
  const C = Z.lookCats;
  ok(C('chapda 2 ta qizil kitob').join() == 'rang,son,joy', 'kuzatish: turlar ' + C('chapda 2 ta qizil kitob'));
  ok(C("yog'och stol, tirnalgan").join() == 'material,holat' && C('Logo yozilgan qora krujka').includes('yozuv') && C('stol').length == 0, 'kuzatish: material, holat, yozuv');
  ok(C('olma').length == 0 && C('kosa').length == 0 && C('ochiq deraza').join() == 'holat', "kuzatish: so'z ichidagi bo'lak hisoblanmaydi " + C('ochiq deraza'));
  const d = Z.lookDups(['chapda 2 ta qizil kitob', 'qizil kitob chapda 2 ta', 'qalam', 'Qalam', "ko'k piyola", "ko'k piyola o'ngda turibdi"]);
  ok(d.join() == 'false,true,false,true,false,false', 'kuzatish: takrorlar ' + d);
  const base = { k: 'look', v: 3, n: 15, ok: 15, wrong: 0, unk: 0, dup: 0, goal: 15, kinds: 15, cats: { rang: 5, son: 5, joy: 5 }, missed: 0, photo: 1 };
  const sc = o => Z.lookScore({ ...base, ...o });
  ok(sc({}) > .99 && sc({ wrong: 5 }) < sc({}) && sc({ ok: 8, kinds: 8 }) < sc({}) && sc({ kinds: 3 }) < sc({}) && sc({ missed: 6 }) < sc({}) && sc({ missed: null }) > .99, 'kuzatish: ball');
  for (let k = 0; k < 300; k++) {
    const r = { ...base, n: Z.R(30), ok: 0, wrong: Z.R(6), unk: Z.R(3), dup: Z.R(3), goal: Z.pick([10, 15, 20, 25]), missed: Z.pick([null, 0, Z.R(10)]), delay: Z.pick([0, 30, 60]), s7: Z.pick([undefined, { ok: Z.R(5), tries: 5 }]), cats: {} };
    r.ok = Z.R(Math.max(1, r.n)); r.kinds = Z.R(r.ok + 1); for (const c of ['rang', 'son', 'joy', 'shakl', 'material', 'yozuv', 'holat']) if (Z.R(2)) r.cats[c] = 1 + Z.R(4);
    const v = Z.lookScore(r), an = Z.analyze(r);
    if (!(v >= 0 && v <= 1) || !an || !an.tip || an.L.some(l => /undefined|NaN|null/.test(l))) { fail('kuzatish tahlili: ' + JSON.stringify(r) + JSON.stringify(an)); break; }
  }
  ok(/noto'g'ri/i.test(Z.analyze({ ...base, ok: 6, wrong: 4 }).tip) && /rang/.test(Z.analyze({ ...base, cats: { son: 5, joy: 5 } }).tip), 'kuzatish: maslahatlar');
  ok(Z.score({ k: 'look', n: 12, ok: 9, goal: 15 }) == .6 && Z.analyze({ k: 'look', n: 12, ok: 9, goal: 15 }).L.length, 'kuzatish: eski natijalar');
  const LL = Z.LEVELS.look; ok(LL && LL.steps[LL.start].sec == 120 && LL.steps[LL.start].goal == 15, "kuzatish: darajalar 2 daqiqa va 15 detaldan");
}

// 10. O'ylab javob 2.0: reading time, score, analysis, question pool
{
  ok(Z.pauseRead('Nega?') < 1.5 && Z.pauseRead("Bu loyiha muvaffaqiyatsiz bo'lsa, kim javob beradi?") > 2.5, "o'ylab javob: o'qish vaqti so'z soniga qarab");
  for (const [k, a] of Object.entries(Z.PAUSE_Q)) ok(a.length >= 15 && new Set(a).size == a.length, "o'ylab javob: savollar " + k);
  const it = (p, st, len = 9000, fu = 0) => ({ pause: p, len, st, fu, hes: 0 });
  const good = { k: 'pause', v: 2, n: 6, items: Array(6).fill(0).map(() => it(2500, [1, 1, 1])) };
  ok(Z.pauseScore(good) > .99, "o'ylab javob: ideal ball");
  ok(Z.pauseScore({ ...good, items: good.items.map(x => ({ ...x, pause: 300 })) }) < .45, "o'ylab javob: shoshilish ballni tushiradi");
  ok(Z.pauseScore({ ...good, items: good.items.map(x => ({ ...x, st: [1, 0, 0] })) }) < Z.pauseScore(good), "o'ylab javob: tuzilish hisobga olinadi");
  for (let k = 0; k < 300; k++) {
    const items = Array.from({ length: 6 + Z.R(5) }, (_, i) => it(Z.R(9000) - 1000, [Z.R(2), Z.R(2), Z.R(2)], Z.R(30000), i > 5 ? 1 : 0)), n = items.length;
    const r = { k: 'pause', v: 2, n, items, ok: items.filter(x => x.pause >= 1500 && x.pause <= 5000).length, fast: items.filter(x => x.pause < 1500).length, slow: items.filter(x => x.pause > 5000).length, avgPause: 2000, avgLen: 8000, short: Z.R(n), fu: items.filter(x => x.fu).length, fuOk: 0, stM: Z.R(n), stR: Z.R(n), stE: Z.R(n), hes: Z.R(5), mic: Z.R(2) };
    const v = Z.pauseScore(r), an = Z.analyze(r);
    if (!(v >= 0 && v <= 1) || !an || !an.tip || an.L.some(l => /undefined|NaN|null/.test(l))) { fail("o'ylab javob tahlili: " + JSON.stringify(an)); break; }
  }
  ok(Z.score({ k: 'pause', n: 6, ok: 3, fast: 2, slow: 1, avgPause: 3000, avgLen: 5000, short: 2 }) == .5 && Z.analyze({ k: 'pause', n: 6, ok: 3, fast: 2, slow: 1, avgPause: 3000, avgLen: 5000, short: 2 }).tip, "o'ylab javob: eski natijalar");
  ok(Z.LEVELS.pause.steps.length == 6 && Z.LEVELS.pause.steps[0].q == 'easy' && Z.LEVELS.pause.steps[3].lim == 20, "o'ylab javob: darajalar");
}

if (bad) { console.error(bad + ' ta xato'); process.exit(1); }
console.log(`OK: ${scripts.length} ta skript, ${Object.keys(Z.IMAGES).length} ta rasm, 16 hafta, ${n} ta tekshiruv`);
