// Ziyrak: brauzersiz tekshiruv. node tests/check.js web
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2] || 'web';
let bad = 0; const fail = m => { console.error('XATO:', m); bad++; };

// 1. Every script parses
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const s of scripts) { try { new vm.Script(fs.readFileSync(path.join(dir, s), 'utf8'), { filename: s }); } catch (e) { fail(`${s}: ${e.message}`); } }

// 2. Every image listed in images.js exists
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const s of ['data.js', 'images.js', 'gen.js']) vm.runInContext(fs.readFileSync(path.join(dir, s), 'utf8').replace(/^window\.Z = window\.Z \|\| \{\};/m, 'var Z = window.Z = window.Z || {};'), ctx);
const Z = ctx.window.Z;
for (const n of Object.keys(Z.IMAGES)) if (!fs.existsSync(path.join(dir, 'img', n + '.webp'))) fail('rasm yo\'q: ' + n);

// 3. Plan data: 8 weeks, each drill known
for (let w = 1; w <= 8; w++) { const W = Z.WEEKS[w]; for (let d = 0; d < 6; d++) if (!Z.DRILLS[W.drill(d)]) fail(`${w}-hafta ${d}-kun: ${W.drill(d)}`); if (!Z.DRILLS[W.testDrill]) fail(`${w}-hafta sinovi`); }

// 4. Generators give valid questions
for (let i = 0; i < 200; i++) {
  const sc = Z.makeScene(9 + Z.R(3));
  for (const q of Z.sceneQuestions(sc, 10)) if (!q.opts.includes(q.a)) fail('rasm savoli: ' + q.q);
  if (Z.changeScene(sc).changed.length != 3) fail("o'zgarish soni");
  for (const q of Z.personQuestions(Z.makePerson(), 8)) if (!q.opts.includes(q.a)) fail('odam savoli: ' + q.q);
}
const sd = Z.sudoku(30); if (sd.puzzle.filter(Boolean).length < 30 || sd.sol.includes(0)) fail('sudoku');

if (bad) { console.error(bad + ' ta xato'); process.exit(1); }
console.log(`OK: ${scripts.length} ta skript, ${Object.keys(Z.IMAGES).length} ta rasm, 8 hafta`);
