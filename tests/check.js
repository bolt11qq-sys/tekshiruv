// Ziyrak: brauzersiz tekshiruv. node tests/check.js web
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2] || 'web';
let bad = 0, n = 0; const fail = m => { console.error('XATO:', m); bad++; };
const ok = (c, m) => { n++; if (!c) fail(m); };

// 1. Every script parses
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const s of scripts) { try { new vm.Script(fs.readFileSync(path.join(dir, s), 'utf8'), { filename: s }); } catch (e) { fail(`${s}: ${e.message}`); } }
for (const need of ['gen2.js', 'levels.js', 'analysis.js', 'lessons.js']) ok(scripts.includes(need), 'index.html da yo\'q: ' + need);
ok(scripts.indexOf('levels.js') < scripts.indexOf('drills.js') && scripts.indexOf('gen.js') < scripts.indexOf('gen2.js'), 'skriptlar tartibi');

// 2. Load the non-DOM modules with a small in-memory store
const ctx = { window: {}, console, Math, Date, JSON }; ctx.window.window = ctx.window; vm.createContext(ctx);
const load = s => vm.runInContext(fs.readFileSync(path.join(dir, s), 'utf8').replace(/^window\.Z = window\.Z \|\| \{\};/m, 'var Z = window.Z = window.Z || {};'), ctx, { filename: s });
for (const s of ['data.js', 'images.js', 'gen.js', 'gen2.js', 'levels.js', 'analysis.js', 'lessons.js']) load(s);
const Z = ctx.window.Z;
let STATE = { profile: {} };
Z.S = () => STATE; Z.save = () => {}; Z.today = () => '2027-01-10'; Z.msS = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

for (const k of Object.keys(Z.IMAGES)) ok(fs.existsSync(path.join(dir, 'img', k + '.webp')), 'rasm yo\'q: ' + k);

// 3. Plan data: every drill id is known and has a runner
const drillsSrc = fs.readFileSync(path.join(dir, 'drills.js'), 'utf8'), appSrc = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
const runners = new Set([...drillsSrc.matchAll(/\bR\.(\w+) = /g)].map(m => m[1]));
const hasRun = id => runners.has(id) || id == 'base0' || id == 'base8';
for (let w = 1; w <= 8; w++) {
  const W = Z.WEEKS[w];
  for (let d = 0; d < 6; d++) { const id = W.drill(d); ok(Z.DRILLS[id] && hasRun(id), `${w}-hafta ${d}-kun: ${id}`); }
  ok(Z.DRILLS[W.testDrill] && hasRun(W.testDrill), `${w}-hafta sinovi: ${W.testDrill}`);
  if (W.alt) ok(hasRun(W.alt), `${w}-hafta alt: ${W.alt}`);
  const L = Z.LESSONS[w]; ok(L && L.cards.length == 4 && L.ex && Z.IMAGES[L.img], `${w}-hafta darsi`);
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

if (bad) { console.error(bad + ' ta xato'); process.exit(1); }
console.log(`OK: ${scripts.length} ta skript, ${Object.keys(Z.IMAGES).length} ta rasm, 8 hafta, ${n} ta tekshiruv`);
