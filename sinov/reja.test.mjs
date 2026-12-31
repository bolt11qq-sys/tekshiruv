import { sl, c, ev, load, reset, P, T, ok, end } from './lib.mjs';
// every week for more than three stages: home, drills, tests, growth, week screen, daily and Sunday drill
await load(T); await reset(); await load(T);
const D = (w, d) => new Date(Date.UTC(2027, 0, 4 + (w - 1) * 7 + d)).toISOString().slice(0, 10);
for (let wk = 1; wk <= 26; wk++) {
  const bad = [];
  for (const d of [1, 2, 6]) {
    const v = await ev(`window.__TODAY='${D(wk, d)}';const q=s=>document.querySelector('#view .scr:last-child '+s),w=ms=>new Promise(r=>setTimeout(r,ms));Z.home();await w(20);
      const txt=q('.weekname').innerText;if(!txt.includes('${wk}-hafta'))return txt;const m=q('[data-mis]');if(!m)return 'missiya yoq';
      q('[data-start]').click();await w(40);if(!q('#ph')?.children.length&&!q('.steps'))return 'mashq ochilmadi';if(${wk}>8&&/[1-8]-hafta/.test((q('#kk')?.textContent||'').replace(/\\d\\d-hafta/,'').replace('${wk}-hafta','')))return q('#kk').textContent;Z.home();await w(20);
      q('[data-busy]').click();await w(20);q('[data-start]').click();await w(40);if(!q('#ph')?.children.length)return 'qisqa mashq ochilmadi';Z.home();await w(20);q('[data-busy]').click();
      for(const t of ['drills','tests','grow']){Z.home(t);await w(20);if(/undefined|NaN|\\$\\{/.test(q('*').parentElement.innerHTML))return t+' undefined'}
      Z.go('week',${wk});await w(20);if(/undefined|NaN|\\$\\{/.test(q('*').parentElement.innerHTML))return 'week undefined';Z.go('report',${wk});await w(20);if(/undefined|NaN|\\$\\{/.test(q('*').parentElement.innerHTML))return 'report undefined';return true`);
    if (v !== true) bad.push([d, v]);
  }
  if (bad.length) ok(`${wk}-hafta`, bad);
}
ok('26 hafta ochiladi', true);
ok('dars va topshiriqlar 1-16', await ev(`for(let i=1;i<=16;i++)if(!Z.LESSONS[i]||Z.MISSIONS[i]?.length!=3)return i;return true`));
ok('har 8-yakshanba olchov', await ev(`return [8,16,24].every(n=>Z.weekOf(n).testDrill=='base'+n)&&![17,23,25].some(n=>/^base/.test(Z.weekOf(n).testDrill))`));
const day = (k, r) => [k, { c: { m: true }, res: r, ts: 1 }];
await reset(); await load(`window.__TODAY='${D(18, 1)}'`, { profile: P, tests: { b0: { ts: 1, parts: { words: { k: 'words', ok: 8, n: 20, ts: 1 } } }, b8: { ts: 1, parts: { words: { k: 'words', ok: 12, n: 20, ts: 2 } } }, b16: { ts: 1, parts: { words: { k: 'words', ok: 17, n: 20, ts: 3 } } } }, pend: [], srs: { cards: [] },
  days: Object.fromEntries([day(D(17, 1), [{ k: 'digits', ok: 2, n: 20, ts: 5, d: 'digits20' }, { k: 'scene', ok: 8, of: 8, n: 9, ts: 6, d: 'scene' }]), day(D(17, 2), [{ k: 'faces', ok: 1, of: 5, ts: 7, d: 'faces5' }])]) });
ok('shaxsiy reja eng sustini tanlaydi', await ev(`const r=[0,1,2].map(d=>Z.personal(d));return r[0]=='digits20'&&r[1]=='faces5'&&!r.includes('scene')||r`));
ok('osish oxirgi olchov bilan solishtiradi', await ev(`Z.home('grow');const t=document.querySelector('#view .scr:last-child').innerText;return /16 haftada nima o'zgardi/i.test(t)&&t.includes('8 / 20 → 17 / 20')&&/17-24-hafta/.test(t)&&!t.includes('$'+'{')&&t.includes('16-hafta')||t.slice(0,400)`));
await end();
