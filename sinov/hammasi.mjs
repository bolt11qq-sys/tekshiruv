/* Hamma sinovni birga yuritadi: node sinov/hammasi.mjs */
import { spawn, spawnSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), app = ['ilova', 'web'].map(d => path.join(dir, '..', d)).find(d => fs.existsSync(d)), t0 = Date.now(); let bad = 0;
for (const f of fs.readdirSync(app).filter(f => f.endsWith('.js'))) { const r = spawnSync(process.execPath, ['--check', path.join(app, f)], { encoding: 'utf8' }); if (r.status) { bad++; console.log('FAIL sintaksis', f, r.stderr.slice(0, 300)); } }
const run = f => new Promise(res => { let o = ''; const p = spawn(process.execPath, [path.join(dir, f)]), t = setTimeout(() => { o += '\nFAIL vaqt tugadi'; p.kill(); }, 60000); p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', code => { clearTimeout(t); const L = o.split('\n').filter(Boolean), F = L.filter(x => !x.startsWith('OK')); if (code || F.length) bad++; console.log(`${code || F.length ? 'XATO' : 'OK  '} ${f}: ${L.length - F.length} ta o'tdi`); F.forEach(x => console.log('   ', x)); res(); }); });
const list = fs.readdirSync(dir).filter(f => f.endsWith('.test.mjs')), next = async () => { while (list.length) await run(list.shift()); };
await Promise.all([next(), next(), next()]);
console.log(bad ? `\n${bad} joyda xato bor` : '\nHammasi joyida', `(${Math.round((Date.now() - t0) / 1000)} soniya)`); process.exit(bad ? 1 : 0);
