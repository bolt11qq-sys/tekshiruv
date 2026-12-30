/* Ziyrak: moslashuvchan qiyinlik.
   Kunlik va erkin mashqlar har ko'nikmaning darajasiga qarab qiyinlashadi yoki yengillashadi.
   Yakshanba sinovlari va o'lchovlar o'zgarmaydi, chunki ular solishtirish uchun.
   Qoida: ikki marta ketma-ket yaxshi (>= up) natija -> daraja +1; bitta zaif (< down) natija -> daraja -1. */
window.Z = window.Z || {};
{
const L = Z.LEVELS = {
  words:   { name: "So'z zanjiri", up: .9, down: .6, start: 3, steps: [{ n: 8 }, { n: 10 }, { n: 12 }, { n: 15 }, { n: 18 }, { n: 20 }, { n: 25 }, { n: 30 }].map((x, i) => ({ ...x, label: `${x.n} so'z` })) },
  palace:  { name: 'Xotira saroyi', up: .9, down: .6, start: 1, steps: [8, 10, 12, 15, 18, 20].map(n => ({ n, label: `${n} joy` })) },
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
  sudoku:  { name: 'Sudoku', up: .9, down: .5, start: 1, steps: [38, 34, 31, 28, 25].map((g, i) => ({ g, label: ['juda oson', 'oson', "o'rtacha", 'qiyin', 'juda qiyin'][i] })) }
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
