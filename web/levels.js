/* Ziyrak: moslashuvchan qiyinlik.
   Kunlik va erkin mashqlar har ko'nikmaning darajasiga qarab qiyinlashadi yoki yengillashadi.
   Yakshanba sinovlari va o'lchovlar o'zgarmaydi, chunki ular solishtirish uchun.
   Qoida: ikki marta ketma-ket yaxshi (>= up) natija -> daraja +1; bitta zaif (< down) natija -> daraja -1. */
window.Z = window.Z || {};
{
const L = Z.LEVELS = {
  words:   { name: "So'z zanjiri", up: .9, down: .6, start: 3, steps: [{ n: 8 }, { n: 10 }, { n: 12 }, { n: 15 }, { n: 18 }, { n: 20 }, { n: 25 }, { n: 30 }].map((x, i) => ({ ...x, label: `${x.n} so'z` })) },
  palace:  { name: 'Xotira saroyi', up: .9, down: .6, start: 1, steps: [
    ...[8, 10, 12, 15, 18, 20].map(n => ({ n, sec: 0, order: 'fwd', label: `${n} joy` })),
    { n: 20, sec: 10, order: 'rev', label: '20 joy, 10 s, teskari' }, { n: 20, sec: 6, order: 'rand', label: '20 joy, 6 s, aralash' },
    { n: 25, sec: 6, order: 'rand', label: '25 joy, 6 s, aralash' }, { n: 30, sec: 5, order: 'rand', label: '30 joy, 5 s, aralash' }] },
  digits:  { name: 'Raqamlar', up: .9, down: .6, start: 3, steps: [8, 12, 16, 20, 24, 28, 32, 40].map(n => ({ n, label: `${n} xona` })) },
  faces:   { name: 'Yuz va ismlar', up: .9, down: .6, start: 2, steps: [{ n: 3, sec: 45 }, { n: 4, sec: 50 }, { n: 5, sec: 60 }, { n: 6, sec: 60 }, { n: 8, sec: 75 }, { n: 10, sec: 90 }].map(x => ({ ...x, label: `${x.n} kishi` })) },
  scene:   { name: 'Rasm kuzatuvi', up: .85, down: .55, start: 1, steps: [{ n: 8, sec: 60 }, { n: 9, sec: 45 }, { n: 10, sec: 40 }, { n: 11, sec: 35 }, { n: 12, sec: 30 }, { n: 12, sec: 22 }].map(x => ({ ...x, label: `${x.n} narsa, ${x.sec} s` })) },
  room:    { name: 'Xona kuzatuvi', up: .85, down: .55, start: 1, steps: [{ n: 16, sec: 60 }, { n: 20, sec: 60 }, { n: 24, sec: 50 }, { n: 26, sec: 45 }, { n: 28, sec: 40 }, { n: 30, sec: 35 }].map(x => ({ ...x, label: `${x.n} narsa, ${x.sec} s` })) },
  person:  { name: 'Odamlarni kuzatish', up: .85, down: .55, start: 0, steps: [{ p: 1, sec: 25 }, { p: 1, sec: 15 }, { p: 2, sec: 30 }, { p: 2, sec: 22 }, { p: 3, sec: 35 }, { p: 3, sec: 25 }].map(x => ({ ...x, label: `${x.p} kishi, ${x.sec} s` })) },
  changed: { name: "Nima o'zgardi?", up: .9, down: .6, start: 1, steps: [{ n: 8, sec: 25, c: 2 }, { n: 10, sec: 20, c: 3 }, { n: 11, sec: 18, c: 3 }, { n: 12, sec: 15, c: 4 }, { n: 12, sec: 12, c: 4 }].map(x => ({ ...x, label: `${x.c} o'zgarish, ${x.sec} s` })) },
  order:   { name: 'Ketma-ketlik', up: .9, down: .6, start: 1, steps: [4, 5, 6, 7, 8, 9, 10].map(n => ({ n, label: `${n} qadam` })) },
  math:    { name: "Og'zaki hisob", up: .9, down: .7, start: 2, steps: [
    { t: '2x1', label: '2 xonali × 1 xonali' }, { t: '2x2e', label: '2 xonali × 2 xonali, oson' }, { t: '2x2', label: '2 xonali × 2 xonali' },
    { t: 'pct', label: "ko'paytirish va foizlar" }, { t: '3x2', label: '3 xonali × 2 xonali' }] },
  sudoku:  { name: 'Sudoku', up: .9, down: .5, start: 1, steps: [38, 34, 31, 28, 25].map((g, i) => ({ g, label: ['juda oson', 'oson', "o'rtacha", 'qiyin', 'juda qiyin'][i] })) },
  look:    { name: 'Joyni kuzatish', up: .8, down: .5, start: 1, steps: [{ sec: 120, goal: 10, delay: 0 }, { sec: 120, goal: 15, delay: 0 }, { sec: 90, goal: 15, delay: 0 }, { sec: 90, goal: 20, delay: 30 }, { sec: 60, goal: 20, delay: 30 }, { sec: 60, goal: 25, delay: 60 }, { sec: 45, goal: 25, delay: 60 }].map(x => ({ ...x, label: `${x.sec} s, ${x.goal} detal${x.delay ? `, ${x.delay} s kutish` : ''}` })) },
  deep:    { name: 'Chuqur diqqat', up: .8, down: .55, start: 2, steps: [10, 15, 20, 25, 30, 40, 50].map(min => ({ min, label: `${min} daqiqa` })) },
  pause:   { name: "O'ylab javob", up: .8, down: .5, start: 0, steps: [{ q: 'easy', label: 'oddiy savollar' }, { q: 'opinion', label: 'fikr savollari' }, { q: 'tough', fu: 1, label: 'noqulay savollar, qayta savol bilan' }, { q: 'tough', lim: 20, fu: 1, label: 'noqulay, 20 s javob' }, { q: 'work', lim: 30, fu: 2, label: "ish suhbati, 30 s, ko'p qayta savol" }, { q: 'mix', lim: 20, fu: 2, label: 'aralash, 20 s, ko\'p qayta savol' }] },
  no:      { name: 'Qisqa rad etish', up: .8, down: .5, start: 0, steps: [{ push: 0, label: 'oddiy so\'rovlar' }, { push: 1, label: '1 marta qayta so\'rash' }, { push: 2, label: '2 marta qayta so\'rash' }, { push: 2, lim: 30, label: 'qayta so\'rash, 30 s' }] },
  voice:   { name: 'Ovoz va qomat', up: .75, down: .45, start: 0, steps: [{ t: 's', label: 'qisqa matn' }, { t: 'm', label: "o'rtacha matn" }, { t: 'l', label: 'uzun matn' }, { t: 'free', label: '1 daqiqa erkin nutq' }] },
  brave:   { name: 'Kunlik jasorat', up: .9, down: .5, start: 0, steps: ['juda kichik', 'kichik', "o'rtacha", 'jasoratli', 'katta'].map(label => ({ label })) },
  pressure:{ name: 'Bosimda aniqlik', up: .85, down: .55, start: 0, steps: [{ t: 'add', sec: 6, label: "qo'shish, 6 s" }, { t: 'sub', sec: 5, label: "qo'shish va ayirish, 5 s" }, { t: 'mix', sec: 5, label: 'aralash, 5 s' }, { t: 'mix', sec: 3.5, label: 'aralash, 3,5 s' }, { t: 'mix', sec: 3, label: 'aralash, 3 s' }] },
  talk:    { name: 'Muloqot', up: .8, down: .5, start: 0, steps: [{ o: 5, p: 0, f: 0, label: 'ochiq savollar' }, { o: 3, p: 2, f: 0, label: '+ qaytarish' }, { o: 2, p: 2, f: 2, label: '+ hisni nomlash' }, { o: 2, p: 2, f: 2, lim: 20, label: 'hammasi, 20 s' }] },
  control: { name: "To'xtash o'yini", up: .85, down: .6, start: 0, steps: [{ ms: 900, v: 'both', label: 'sekin, aniq farq' }, { ms: 750, v: 'both', label: "o'rtacha tezlik" }, { ms: 650, v: 'color', label: 'tez, faqat rang farqi' }, { ms: 550, v: 'shape', label: 'juda tez, faqat shakl farqi' }] },
  nego:    { name: 'Muzokara', up: .75, down: .4, start: 0, steps: [{ mode: 'buy', r: [.72, .8], pat: 6, c: .35, label: 'xarid, sabrli sotuvchi' }, { mode: 'buy', r: [.8, .88], pat: 5, c: .25, label: "xarid, qattiq sotuvchi" }, { mode: 'sell', r: [.88, .96], pat: 6, c: .35, label: 'sotish, oddiy xaridor' }, { mode: 'sell', r: [.82, .9], pat: 5, c: .25, label: 'sotish, qattiq xaridor' }] }
};

Z.lv = key => {
  const pr = Z.S().profile; pr.lv = pr.lv || {};
  const st = pr.lv[key] || { i: L[key].start, up: 0, hist: [] };
  const i = Math.max(0, Math.min(L[key].steps.length - 1, st.i));
  return { i, step: L[key].steps[i], max: L[key].steps.length, st };
};

/* returns {from, to, note} ; p is a 0..1 score */
Z.lvUpdate = (key, p) => {
  const pr = Z.S().profile; pr.lv = pr.lv || {};
  const D = L[key], cur = pr.lv[key] || { i: D.start, up: 0, hist: [] };
  const from = cur.i; let to = from, note = '';
  if (p >= D.up) {
    cur.up = (cur.up || 0) + 1;
    if (cur.up >= 2 && from < D.steps.length - 1) { to = from + 1; cur.up = 0; note = 'up'; }
    else if (from < D.steps.length - 1) note = 'almost';
    else note = 'max';
  } else if (p < D.down) {
    cur.up = 0;
    if (from > 0) { to = from - 1; note = 'down'; } else note = 'min';
  } else { cur.up = 0; note = 'hold'; }
  cur.i = to;
  cur.hist = [...(cur.hist || []), { d: Z.today(), p: Math.round(p * 100) / 100, i: from }].slice(-60);
  cur.t = Date.now();
  pr.lv[key] = cur;
  Z.save('profile');
  return { from, to, note, key, name: D.name, fromL: D.steps[from].label, toL: D.steps[to].label, max: D.steps.length };
};

Z.lvText = u => {
  if (!u) return '';
  if (u.note == 'up') return `Daraja oshdi: ${u.from + 1} → ${u.to + 1}. Keyingi safar ${u.toL}.`;
  if (u.note == 'down') return `Keyingi safar biroz yengilroq: ${u.toL}. Ishonch tiklangach yana oshadi.`;
  if (u.note == 'almost') return 'Yana bitta shunday natija va daraja oshadi.';
  if (u.note == 'max') return 'Eng yuqori darajadasiz. Endi tezlik va aniqlikni ushlab turing.';
  return `Daraja ${u.to + 1}: ${u.toL}. Ikki marta ${Math.round(L[u.key].up * 100)}% dan oshsa, daraja ko'tariladi.`;
};
}
