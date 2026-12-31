/* Sinovlar uchun umumiy qism: alohida, vaqtinchalik profil bilan yashirin Chrome ochadi. Shaxsiy Chrome'ga tegmaydi. */
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = pathToFileURL(['ilova', 'web'].map(d => path.join(ROOT, d, 'index.html')).find(f => fs.existsSync(f))).href; // GitHub'da papka nomi web
const E = process.env, CHROME = [E.CHROME, ...[E.PROGRAMFILES, E['PROGRAMFILES(X86)'], E.LOCALAPPDATA].filter(Boolean).flatMap(d => [d + '/Google/Chrome/Application/chrome.exe', d + '/Microsoft/Edge/Application/msedge.exe']), '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.log("FAIL Chrome topilmadi. CHROME o'zgaruvchisida yo'lini bering."); process.exit(1); }
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ziyrak-sinov-'));
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--window-size=420,900', 'about:blank'], { stdio: 'ignore' });
export const sl = ms => new Promise(r => setTimeout(r, ms));
let tg;
for (let i = 0; i < 80 && !tg; i++) { try { const port = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; tg = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type == 'page'); } catch {} if (!tg) await sl(250); }
if (!tg) { console.log('FAIL Chrome ishga tushmadi'); ch.kill(); process.exit(1); }
const ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0, last, fails = 0; const wait = {}, errs = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data), p = m.params;
  if (m.id) return wait[m.id]?.(m);
  if (m.method == 'Runtime.exceptionThrown') errs.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 300));
  else if (m.method == 'Log.entryAdded' && p.entry.level == 'error' && p.entry.source != 'intervention') errs.push(p.entry.text.slice(0, 300));
};
export const c = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = m => r(m.result || m); ws.send(JSON.stringify({ id: i, method, params })); });
export const ev = async x => { const r = await c('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? 'EXC ' + r.exceptionDetails.exception?.description?.slice(0, 300) : r.result.value; };
await c('Page.enable'); await c('Runtime.enable'); await c('Log.enable');
export const load = async (pre, state) => {
  if (last) await c('Page.removeScriptToEvaluateOnNewDocument', { identifier: last });
  const s = `window.__NOWELCOME=1;window.__NOLESSON=1;window.__NOMIC=1;${pre};${state ? `if(!sessionStorage.s){sessionStorage.s=1;localStorage.setItem('ziyrak.v1',${JSON.stringify(JSON.stringify(state))})}` : ''}`;
  last = (await c('Page.addScriptToEvaluateOnNewDocument', { source: s })).identifier; await c('Page.navigate', { url: APP }); await sl(1300);
};
export const reset = () => ev(`localStorage.clear();sessionStorage.clear()`);
export const shot = async f => fs.writeFileSync(f, Buffer.from((await c('Page.captureScreenshot')).data, 'base64'));
export const P = { start: '2027-01-04', loci: [], shapes: [...'abcdefghij'] };
export const T = "window.__TODAY='2027-01-05'";
export const ok = (k, v) => { if (v !== true) fails++; console.log(v === true ? 'OK  ' : 'FAIL', k, v === true ? '' : JSON.stringify(v)); };
export const end = async () => {
  ok('sahifada JS xatosi yo\'q', errs.length ? errs : true);
  await Promise.race([c('Browser.close'), sl(1500)]); ch.kill(); await sl(300);
  try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); } catch {}
  process.exit(fails ? 1 : 0);
};
