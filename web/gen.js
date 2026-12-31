/* Ziyrak: tasodifiy mashq materiallari (rasm, odam, yuz, sudoku, hisob) */
window.Z = window.Z || {};
{
const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
Z.R = R; Z.pick = pick; Z.shuffle = shuffle; Z.sample = sample;

Z.COLORS = [
  { n: 'qizil', c: '#FF5A6E' }, { n: "ko'k", c: '#4D9BFF' }, { n: 'yashil', c: '#3FCF7A' },
  { n: 'sariq', c: '#FFD23F' }, { n: 'binafsha', c: '#A57CFF' }, { n: "to'q sariq", c: '#FF9640' }
];
const OL = '#140C38';
/* each object drawn in a 64x64 box; f = fill colour */
const OBJ = {
  olma: f => `<path d="M32 18c-4-4-13-4-17 3-5 9-1 24 8 28 3 1 6 0 9-1 3 1 6 2 9 1 9-4 13-19 8-28-4-7-13-7-17-3z" fill="${f}"/><path d="M32 18c0-5 2-9 6-11" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 13c5-4 11-3 13 0-4 4-9 4-13 0z" fill="#3FCF7A"/>`,
  kitob: f => `<rect x="12" y="10" width="38" height="44" rx="5" fill="${f}"/><rect x="12" y="10" width="8" height="44" rx="3" fill="${OL}" opacity=".35"/><rect x="25" y="20" width="18" height="4" rx="2" fill="#fff" opacity=".7"/>`,
  kalit: f => `<circle cx="20" cy="32" r="11" fill="${f}"/><circle cx="20" cy="32" r="4.5" fill="${OL}" opacity=".5"/><rect x="29" y="28" width="26" height="8" rx="3" fill="${f}"/><rect x="44" y="34" width="5" height="9" rx="2" fill="${f}"/><rect x="51" y="34" width="4" height="7" rx="2" fill="${f}"/>`,
  soat: f => `<circle cx="32" cy="32" r="21" fill="${f}"/><circle cx="32" cy="32" r="15" fill="#fff"/><path d="M32 32V22M32 32l7 4" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`,
  chiroq: f => `<path d="M32 9c-10 0-17 7-17 16 0 7 5 11 8 15v5h18v-5c3-4 8-8 8-15 0-9-7-16-17-16z" fill="${f}"/><rect x="23" y="47" width="18" height="8" rx="3" fill="#8A84A8"/><path d="M27 30l5 6 5-6" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>`,
  shar: f => `<circle cx="32" cy="32" r="21" fill="${f}"/><path d="M14 26c10 4 26 4 36 0M14 38c10-4 26-4 36 0" stroke="#fff" stroke-width="3" fill="none" opacity=".75"/>`,
  yulduz: f => `<path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="${f}" stroke-linejoin="round"/>`,
  baliq: f => `<ellipse cx="28" cy="32" rx="18" ry="12" fill="${f}"/><path d="M44 32l14-10v20z" fill="${f}"/><circle cx="20" cy="29" r="2.8" fill="${OL}"/>`,
  barg: f => `<path d="M12 50C12 26 28 12 52 12c0 24-14 40-40 38z" fill="${f}"/><path d="M14 48L44 20" stroke="#fff" stroke-width="2.5" opacity=".7"/>`,
  soyabon: f => `<path d="M8 32a24 22 0 0 1 48 0z" fill="${f}"/><path d="M32 32v17a5 5 0 0 1-10 0" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  shlyapa: f => `<ellipse cx="32" cy="44" rx="25" ry="7" fill="${f}"/><path d="M18 44V26c0-6 6-10 14-10s14 4 14 10v18z" fill="${f}"/><rect x="18" y="34" width="28" height="5" fill="${OL}" opacity=".35"/>`,
  piyola: f => `<path d="M12 24h40l-5 22a6 6 0 0 1-6 5H23a6 6 0 0 1-6-5z" fill="${f}"/><ellipse cx="32" cy="54" rx="20" ry="4" fill="#8A84A8"/><path d="M18 30h28" stroke="#fff" stroke-width="2.5" opacity=".7"/>`,
  yurak: f => `<path d="M32 52S10 38 10 24c0-7 5-12 11-12 5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 5 11 12 0 14-22 28-22 28z" fill="${f}"/>`,
  "qo'ng'iroq": f => `<path d="M32 10c-10 0-15 8-15 17v11l-5 7h40l-5-7V27c0-9-5-17-15-17z" fill="${f}"/><circle cx="32" cy="50" r="5" fill="${OL}" opacity=".6"/>`,
  sham: f => `<rect x="24" y="26" width="16" height="28" rx="4" fill="${f}"/><path d="M32 8c5 6 6 10 3 14-2 2-5 2-6 0-3-4-1-8 3-14z" fill="#FFB13B"/><path d="M32 22v4" stroke="${OL}" stroke-width="2"/>`,
  uy: f => `<path d="M10 30L32 12l22 18z" fill="${OL}" opacity=".55"/><rect x="15" y="29" width="34" height="25" rx="3" fill="${f}"/><rect x="28" y="39" width="9" height="15" rx="2" fill="${OL}" opacity=".5"/>`
};
Z.OBJ_NAMES = Object.keys(OBJ);
Z.objSvg = (k, c, extra = '') => `<g ${extra}>${OBJ[k](c)}</g>`;

/* Scene: 4 columns x 3 rows */
Z.makeScene = (n) => {
  const cells = sample([...Array(12).keys()], n), types = sample(Z.ALL_OBJ || Z.OBJ_NAMES, n);
  return cells.map((cell, i) => ({ cell, k: types[i], col: R(Z.COLORS.length), rot: R(30) - 15 }));
};
Z.sceneSvg = (sc, opts = {}) => {
  let s = `<svg viewBox="0 0 360 270" class="board">`;
  for (let c = 0; c < 12; c++) {
    const x = (c % 4) * 90, y = Math.floor(c / 4) * 90, o = sc.find(q => q.cell == c);
    s += `<g class="cell${opts.pick ? ' pk' : ''}" data-cell="${c}"><rect x="${x + 4}" y="${y + 4}" width="82" height="82" rx="16" class="cbg"/>`;
    if (o) s += `<g transform="translate(${x + 13} ${y + 13}) rotate(${o.rot} 32 32)">${Z.drawObj ? Z.drawObj(o.k, Z.COLORS[o.col].c) : OBJ[o.k](Z.COLORS[o.col].c)}</g>`;
    s += `</g>`;
  }
  return s + '</svg>';
};
const ROWN = ['yuqori', "o'rta", 'pastki'];
const CORN = [[0, 'chap yuqori'], [3, "o'ng yuqori"], [8, 'chap pastki'], [11, "o'ng pastki"]];
Z.sceneQuestions = (sc, count) => {
  const Q = [], present = sc.map(o => o.k), absent = (Z.ALL_OBJ || Z.OBJ_NAMES).filter(k => !present.includes(k));
  const opt4 = (a, pool) => shuffle([a, ...sample(pool.filter(x => x != a), 3)]);
  const nums = (a) => shuffle([...new Set([a, a - 1, a + 1, a + 2, a - 2].filter(v => v >= 0))].slice(0, 4));
  Q.push({ q: 'Rasmda nechta narsa bor edi?', opts: nums(sc.length).map(String), a: String(sc.length), t: 'count' });
  sample(sc, 3).forEach(o => Q.push({ q: `${cap(o.k)} qanday rangda edi?`, opts: opt4(Z.COLORS[o.col].n, Z.COLORS.map(c => c.n)), a: Z.COLORS[o.col].n, obj: o.k, t: 'color' }));
  if (absent.length >= 3) { const a = pick(present); Q.push({ q: 'Bulardan qaysi biri rasmda bor edi?', opts: shuffle([a, ...sample(absent, 3)]).map(cap), a: cap(a), t: 'has' }); }
  if (absent.length >= 1 && present.length >= 3) { const a = pick(absent); Q.push({ q: "Bulardan qaysi biri rasmda yo'q edi?", opts: shuffle([a, ...sample(present, 3)]).map(cap), a: cap(a), t: 'has' }); }
  const ci = pick(Z.COLORS.map((c, i) => i)), cnt = sc.filter(o => o.col == ci).length;
  Q.push({ q: `Nechta ${Z.COLORS[ci].n} narsa bor edi?`, opts: nums(cnt).map(String), a: String(cnt), t: 'count' });
  sample(CORN, 2).forEach(([cell, nm]) => { const o = sc.find(q => q.cell == cell), a = o ? cap(o.k) : "Bo'sh edi"; Q.push({ q: `${cap(nm)} katakda nima bor edi?`, opts: shuffle([a, ...sample([...present.map(cap), "Bo'sh edi"].filter(x => x != a), 3)]), a, t: 'pos' }); });
  sample(sc, 2).forEach(o => Q.push({ q: `${cap(o.k)} qaysi qatorda edi?`, opts: ROWN.map(cap), a: cap(ROWN[Math.floor(o.cell / 4)]), keep: 1, t: 'pos' }));
  const nc = Z.COLORS.filter((c, i) => !sc.some(o => o.col == i));
  if (nc.length) { const a = pick(nc).n, have = [...new Set(sc.map(o => Z.COLORS[o.col].n))]; if (have.length >= 3) Q.push({ q: "Qaysi rangdagi narsa umuman yo'q edi?", opts: shuffle([a, ...sample(have, 3)]), a, t: 'color' }); }
  const first = Q.shift();
  return [first, ...shuffle(Q)].slice(0, count);
};
const cap = s => s[0].toUpperCase() + s.slice(1);
Z.cap = cap;

/* "Nima o'zgardi?": 3 changes */
Z.changeScene = (sc, want = 3) => {
  const next = sc.map(o => ({ ...o })), changed = new Set(), used = new Set(sc.map(o => o.k)), kinds = [], POOL = Z.ALL_OBJ || Z.OBJ_NAMES;
  const order = shuffle(['color', 'swap', 'remove', 'add', 'color', 'swap', 'add', 'remove', 'color', 'swap']);
  for (let pass = 0; pass < 3 && changed.size < want; pass++) for (const kd of order) {
    if (changed.size >= want) break;
    if (kd == 'color' || kd == 'swap' || kd == 'remove') {
      const cand = next.filter(o => !changed.has(o.cell)); if (!cand.length) continue;
      const o = pick(cand);
      if (kd == 'color') { let c; do c = R(Z.COLORS.length); while (c == o.col); o.col = c; }
      if (kd == 'swap') { const free = POOL.filter(k => !used.has(k)); if (!free.length) continue; o.k = pick(free); used.add(o.k); }
      if (kd == 'remove') { if (next.length <= 6) continue; next.splice(next.indexOf(o), 1); }
      changed.add(o.cell); kinds.push({ cell: o.cell, t: kd });
    } else {
      const empty = [...Array(12).keys()].filter(c => !next.some(o => o.cell == c) && !changed.has(c)); const free = POOL.filter(k => !used.has(k));
      if (!empty.length || !free.length) continue;
      const c = pick(empty), k = pick(free); used.add(k); next.push({ cell: c, k, col: R(Z.COLORS.length), rot: R(30) - 15 }); changed.add(c); kinds.push({ cell: c, t: 'add' });
    }
  }
  return { next, changed: [...changed], kinds };
};

/* Person figure */
const SKIN = ['#F6D3B3', '#E8B48C', '#C98E64', '#9A6544'];
const HAIRC = [{ n: 'qora', c: '#231A2E' }, { n: 'jigarrang', c: '#7A4B2A' }, { n: 'sariq', c: '#E9C46A' }, { n: 'oq', c: '#E4E1EC' }];
const PANTS = [{ n: 'qora', c: '#2B2540' }, { n: "ko'k", c: '#3E6FD8' }, { n: 'jigarrang', c: '#8A5A36' }, { n: 'kulrang', c: '#8E8AA3' }];
Z.makePerson = () => ({
  skin: R(4), hair: R(4), style: pick(['qisqa', 'uzun', 'jingalak']), hat: pick(["yo'q", 'kepka', "do'ppi"]),
  glasses: pick(["yo'q", 'dumaloq', "to'rtburchak"]), shirt: R(6), pat: pick(['oddiy', "yo'l-yo'l", 'nuqtali']),
  pants: R(4), shoes: R(6), bag: pick(["yo'q", 'bor']), watch: pick(["yo'q", 'bor']), hold: pick(['hech narsa', 'kitob', 'telefon', 'gul', 'soyabon'])
});
let patN = 0;
Z.personSvg = p => {
  const pid = 'pp' + (++patN); // unique per figure: several people share one page
  const sk = SKIN[p.skin], hc = HAIRC[p.hair].c, sh = Z.COLORS[p.shirt].c, pc = PANTS[p.pants].c, so = Z.COLORS[p.shoes].c;
  let s = `<svg viewBox="0 0 200 300" class="person"><defs><pattern id="${pid}" width="12" height="12" patternUnits="userSpaceOnUse">${p.pat == "yo'l-yo'l" ? `<rect width="12" height="5" fill="#fff" opacity=".55"/>` : p.pat == 'nuqtali' ? `<circle cx="6" cy="6" r="2.4" fill="#fff" opacity=".7"/>` : ''}</pattern></defs>`;
  s += `<ellipse cx="100" cy="290" rx="60" ry="7" fill="#000" opacity=".25"/>`;
  s += `<rect x="72" y="190" width="24" height="86" rx="10" fill="${pc}"/><rect x="104" y="190" width="24" height="86" rx="10" fill="${pc}"/>`;
  s += `<rect x="62" y="270" width="36" height="16" rx="8" fill="${so}"/><rect x="102" y="270" width="36" height="16" rx="8" fill="${so}"/>`;
  if (p.bag == 'bor') s += `<path d="M70 104L134 190" stroke="#5A3A22" stroke-width="5"/><rect x="124" y="176" width="34" height="28" rx="7" fill="#8A5A36"/>`;
  s += `<rect x="64" y="100" width="72" height="100" rx="22" fill="${sh}"/><rect x="64" y="100" width="72" height="100" rx="22" fill="url(#${pid})"/>`;
  s += `<rect x="40" y="108" width="22" height="80" rx="11" fill="${sh}"/><rect x="138" y="108" width="22" height="80" rx="11" fill="${sh}"/>`;
  s += `<circle cx="51" cy="192" r="11" fill="${sk}"/><circle cx="149" cy="192" r="11" fill="${sk}"/>`;
  if (p.watch == 'bor') s += `<rect x="40" y="176" width="22" height="9" rx="3" fill="#FFC447"/>`;
  const hx = 149, hy = 196;
  if (p.hold == 'kitob') s += `<rect x="${hx - 6}" y="${hy - 26}" width="30" height="38" rx="4" fill="#B9A2FF"/><rect x="${hx - 6}" y="${hy - 26}" width="6" height="38" fill="#7D63E0"/>`;
  if (p.hold == 'telefon') s += `<rect x="${hx - 4}" y="${hy - 30}" width="18" height="32" rx="4" fill="#1B1530"/><rect x="${hx - 1}" y="${hy - 26}" width="12" height="22" rx="2" fill="#6CC7FF"/>`;
  if (p.hold == 'gul') s += `<path d="M${hx} ${hy}V${hy - 44}" stroke="#3FCF7A" stroke-width="4"/><circle cx="${hx}" cy="${hy - 50}" r="11" fill="#FF6F8E"/><circle cx="${hx}" cy="${hy - 50}" r="4" fill="#FFD23F"/>`;
  if (p.hold == 'soyabon') s += `<path d="M${hx} ${hy + 8}V${hy - 70}" stroke="#2B2540" stroke-width="4"/><path d="M${hx - 30} ${hy - 70}a30 22 0 0 1 60 0z" fill="#4D9BFF"/>`;
  s += `<rect x="88" y="84" width="24" height="22" rx="8" fill="${sk}"/>`;
  if (p.style == 'uzun') s += `<rect x="64" y="40" width="72" height="80" rx="30" fill="${hc}"/>`;
  s += `<circle cx="100" cy="58" r="32" fill="${sk}"/>`;
  if (p.style == 'qisqa') s += `<path d="M68 56c0-22 14-32 32-32s32 10 32 32c-8-10-20-14-32-14s-24 4-32 14z" fill="${hc}"/>`;
  if (p.style == 'uzun') s += `<path d="M68 58c0-22 14-34 32-34s32 12 32 34c-6-12-18-18-32-18s-26 6-32 18z" fill="${hc}"/>`;
  if (p.style == 'jingalak') for (let i = 0; i < 9; i++) s += `<circle cx="${70 + i * 7.5}" cy="${34 + Math.abs(4 - i) * 2.2}" r="9" fill="${hc}"/>`;
  s += `<circle cx="89" cy="60" r="3.4" fill="#231A2E"/><circle cx="111" cy="60" r="3.4" fill="#231A2E"/><path d="M90 74q10 7 20 0" stroke="#231A2E" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (p.glasses == 'dumaloq') s += `<g fill="none" stroke="#231A2E" stroke-width="3"><circle cx="89" cy="60" r="9"/><circle cx="111" cy="60" r="9"/><path d="M98 60h4"/></g>`;
  if (p.glasses == "to'rtburchak") s += `<g fill="none" stroke="#231A2E" stroke-width="3"><rect x="79" y="53" width="19" height="14" rx="3"/><rect x="102" y="53" width="19" height="14" rx="3"/><path d="M98 60h4"/></g>`;
  if (p.hat == 'kepka') s += `<path d="M68 44c0-16 14-24 32-24s32 8 32 24z" fill="#FF6F8E"/><rect x="96" y="40" width="48" height="8" rx="4" fill="#E0486A"/>`;
  if (p.hat == "do'ppi") s += `<path d="M72 40h56l-4-14c-8-6-40-6-48 0z" fill="#231A2E"/><path d="M80 34l8-6 8 6 8-6 8 6 8-6" stroke="#fff" stroke-width="2.5" fill="none"/>`;
  return s + '</svg>';
};
Z.personQuestions = (p, count) => {
  const C = Z.COLORS.map(c => c.n), o4 = (a, pool) => shuffle([a, ...sample(pool.filter(x => x != a), Math.min(3, pool.length - 1))]);
  const Q = [
    { q: "Ko'ylagi qanday rangda edi?", opts: o4(Z.COLORS[p.shirt].n, C), a: Z.COLORS[p.shirt].n },
    { q: "Ko'ylagida qanday naqsh bor edi?", opts: ['oddiy', "yo'l-yo'l", 'nuqtali'], a: p.pat },
    { q: "Ko'zoynagi qanday edi?", opts: ["yo'q", 'dumaloq', "to'rtburchak"], a: p.glasses },
    { q: 'Boshida nima bor edi?', opts: ["yo'q", 'kepka', "do'ppi"], a: p.hat },
    { q: 'Sochi qanday rangda edi?', opts: HAIRC.map(h => h.n), a: HAIRC[p.hair].n },
    { q: "Qo'lida nima bor edi?", opts: o4(p.hold, ['hech narsa', 'kitob', 'telefon', 'gul', 'soyabon']), a: p.hold },
    { q: 'Yelkasida sumka bormidi?', opts: ['bor', "yo'q"], a: p.bag },
    { q: 'Poyabzali qanday rangda edi?', opts: o4(Z.COLORS[p.shoes].n, C), a: Z.COLORS[p.shoes].n },
    { q: 'Shimi qanday rangda edi?', opts: PANTS.map(x => x.n), a: PANTS[p.pants].n },
    { q: "Bilagida soat bormidi?", opts: ['bor', "yo'q"], a: p.watch }
  ];
  return shuffle(Q).slice(0, count).map(q => ({ ...q, opts: q.opts.map(cap), a: cap(q.a) }));
};

/* Faces for names */
const BGF = ['#3DE8C3', '#FFC447', '#B9A2FF', '#FF6F8E', '#6CC7FF', '#9AE07A'];
Z.makeFaces = n => {
  const out = [], seen = new Set();
  const names = sample(Z.NAMES, n);
  while (out.length < n) {
    const name = names[out.length], woman = Z.NAMES.indexOf(name) >= Z.NAMES.indexOf('Aziza');
    const f = { skin: R(4), hair: R(4), style: R(5), glasses: R(3), beard: woman ? 0 : R(3), bg: out.length % BGF.length, brow: R(2) };
    const key = [f.hair, f.style, f.glasses, f.beard].join();
    if (seen.has(key)) continue; seen.add(key); f.name = name; out.push(f);
  }
  return out;
};
Z.faceSvg = f => {
  const sk = SKIN[f.skin], hc = HAIRC[f.hair].c;
  let s = `<svg viewBox="0 0 120 120" class="face"><circle cx="60" cy="60" r="58" fill="${BGF[f.bg]}" opacity=".35"/>`;
  if (f.style == 1) s += `<rect x="26" y="26" width="68" height="78" rx="30" fill="${hc}"/>`;
  s += `<rect x="50" y="86" width="20" height="16" fill="${sk}"/><path d="M22 120c4-20 20-26 38-26s34 6 38 26z" fill="#2A1D63"/>`;
  s += `<ellipse cx="60" cy="60" rx="28" ry="32" fill="${sk}"/>`;
  if (f.style == 0) s += `<path d="M32 52c0-20 12-28 28-28s28 8 28 28c-8-9-18-12-28-12s-20 3-28 12z" fill="${hc}"/>`;
  if (f.style == 1) s += `<path d="M32 54c0-20 12-30 28-30s28 10 28 30c-6-10-16-15-28-15s-22 5-28 15z" fill="${hc}"/>`;
  if (f.style == 2) for (let i = 0; i < 8; i++) s += `<circle cx="${35 + i * 7}" cy="${31 + Math.abs(3.5 - i) * 2}" r="8" fill="${hc}"/>`;
  if (f.style == 3) s += `<path d="M34 44c4-14 14-18 26-18s22 4 26 18c-6-4-14-6-26-6s-20 2-26 6z" fill="${hc}"/>`;
  if (f.style == 4) s += `<path d="M36 40c6-12 14-14 24-14 10 0 18 2 24 14-10-2-16 2-24 2s-14-4-24-2z" fill="${hc}" opacity=".9"/><circle cx="60" cy="22" r="9" fill="${hc}"/>`;
  s += f.brow ? `<path d="M42 50h10M68 50h10" stroke="${hc}" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M42 51q5-4 10 0M68 51q5-4 10 0" stroke="${hc}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="47" cy="60" r="3.4" fill="#231A2E"/><circle cx="73" cy="60" r="3.4" fill="#231A2E"/><path d="M52 76q8 5 16 0" stroke="#231A2E" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (f.glasses == 1) s += `<g fill="none" stroke="#231A2E" stroke-width="2.6"><circle cx="47" cy="60" r="8"/><circle cx="73" cy="60" r="8"/><path d="M55 60h10"/></g>`;
  if (f.glasses == 2) s += `<g fill="none" stroke="#231A2E" stroke-width="2.6"><rect x="38" y="54" width="18" height="12" rx="3"/><rect x="64" y="54" width="18" height="12" rx="3"/><path d="M56 60h8"/></g>`;
  if (f.beard == 1) s += `<path d="M38 70c2 18 12 24 22 24s20-6 22-24c-6 8-14 10-22 10s-16-2-22-10z" fill="${hc}"/><path d="M52 76q8 5 16 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>`;
  if (f.beard == 2) s += `<path d="M48 72q12-6 24 0q-12 4-24 0z" fill="${hc}"/>`;
  return s + '</svg>';
};

/* Sudoku */
Z.sudoku = (givens) => {
  const g = Array(81).fill(0);
  const ok = (b, i, v) => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++) { if (b[r * 9 + k] == v || b[k * 9 + c] == v || b[(br + Math.floor(k / 3)) * 9 + bc + k % 3] == v) return false; } return true; };
  const fill = (b, i = 0) => { if (i == 81) return true; for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (ok(b, i, v)) { b[i] = v; if (fill(b, i + 1)) return true; b[i] = 0; } return false; };
  fill(g); const sol = g.slice(), p = g.slice();
  // solution counter: picks the empty cell with the fewest candidates first (fast even with few givens)
  const cand = (b, i) => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3; let m = 0; for (let k = 0; k < 9; k++) { m |= 1 << b[r * 9 + k]; m |= 1 << b[k * 9 + c]; m |= 1 << b[(br + Math.floor(k / 3)) * 9 + bc + k % 3]; } return ~m & 0x3FE; };
  const count = (b, lim) => {
    let best = -1, bm = 0, bc = 10;
    for (let i = 0; i < 81; i++) if (!b[i]) { const m = cand(b, i); let c = 0; for (let x = m; x; x &= x - 1) c++; if (c < bc) { bc = c; best = i; bm = m; if (c < 2) break; } }
    if (best < 0) return 1; if (!bc) return 0;
    let n = 0; for (let v = 1; v <= 9 && n < lim; v++) if (bm & (1 << v)) { b[best] = v; n += count(b, lim - n); b[best] = 0; }
    return n;
  };
  let filled = 81;
  for (const i of shuffle([...Array(81).keys()])) {
    if (filled <= givens) break;
    const v = p[i]; p[i] = 0;
    if (count(p.slice(), 2) != 1) p[i] = v; else filled--;
  }
  return { puzzle: p, sol };
};

/* Math */
Z.mathSet = n => Array.from({ length: n }, () => { let a, b; do { a = 12 + R(87); b = 12 + R(87); } while (a % 10 == 0 || b % 10 == 0); return { a, b, r: a * b }; });
Z.digits = n => Array.from({ length: n }, (_, i) => i == 0 ? 1 + R(9) : R(10)).join('');

/* text helpers */
Z.norm = s => s.toLowerCase().replace(/[ʻʼ‘’`´]/g, "'").replace(/[^a-z0-9'\- ]/g, '').trim();
Z.splitWords = s => s.split(/[\s,.;]+/).map(Z.norm).filter(Boolean);
}
