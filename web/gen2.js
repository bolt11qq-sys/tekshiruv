/* Ziyrak: boyroq rasmlar. Xona, bir necha odam, ketma-ketlik, moslashuvchan hisob. */
window.Z = window.Z || {};
{
const { R, pick, shuffle, sample, cap } = Z;
const OL = '#140C38';
/* extra objects, same 64x64 box */
const X = {
  qalam: f => `<rect x="28" y="6" width="9" height="42" rx="2" fill="${f}" transform="rotate(30 32 32)"/><path d="M41 47l-6 11-1-12z" fill="#F6D3B3" transform="rotate(30 32 32)"/>`,
  qaychi: f => `<circle cx="20" cy="46" r="8" fill="none" stroke="${f}" stroke-width="5"/><circle cx="44" cy="46" r="8" fill="none" stroke="${f}" stroke-width="5"/><path d="M24 40L44 8M40 40L20 8" stroke="#B9B3CF" stroke-width="5" stroke-linecap="round"/>`,
  choynak: f => `<ellipse cx="30" cy="38" rx="18" ry="15" fill="${f}"/><path d="M46 34l12-8-2 10z" fill="${f}"/><path d="M13 32c-8 0-8 12 0 12" stroke="${f}" stroke-width="4" fill="none"/><rect x="24" y="18" width="12" height="6" rx="3" fill="${OL}" opacity=".5"/>`,
  tuvak: f => `<path d="M18 38h28l-4 18H22z" fill="${f}"/><path d="M32 38V20" stroke="#3FCF7A" stroke-width="4"/><ellipse cx="24" cy="22" rx="8" ry="5" fill="#3FCF7A"/><ellipse cx="40" cy="16" rx="8" ry="5" fill="#3FCF7A"/>`,
  kubik: f => `<path d="M32 8l20 10v24L32 54 12 42V18z" fill="${f}"/><path d="M32 8l20 10-20 10-20-10z" fill="#fff" opacity=".35"/><path d="M32 28v26" stroke="${OL}" stroke-width="2" opacity=".3"/>`,
  mushuk: f => `<path d="M14 22l6-14 8 10h8l8-10 6 14v18c0 9-9 16-18 16s-18-7-18-16z" fill="${f}"/><circle cx="25" cy="32" r="3" fill="${OL}"/><circle cx="39" cy="32" r="3" fill="${OL}"/><path d="M29 40l3 3 3-3" stroke="${OL}" stroke-width="2" fill="none"/>`,
  banan: f => `<path d="M12 22c4 22 24 34 42 24-16 2-30-8-34-26z" fill="${f}"/><path d="M12 22l-2-6 5 2z" fill="#6B4A2A"/>`,
  nok: f => `<path d="M32 12c-6 0-8 8-8 14-6 4-10 10-10 16 0 9 8 14 18 14s18-5 18-14c0-6-4-12-10-16 0-6-2-14-8-14z" fill="${f}"/><path d="M32 12V5" stroke="#6B4A2A" stroke-width="3"/>`,
  qoshiq: f => `<ellipse cx="32" cy="18" rx="10" ry="13" fill="${f}"/><rect x="29" y="28" width="6" height="30" rx="3" fill="${f}"/>`,
  stakan: f => `<path d="M16 10h32l-5 44H21z" fill="${f}" opacity=".85"/><path d="M19 26h26" stroke="#fff" stroke-width="3" opacity=".6"/>`,
  "qo'ziqorin": f => `<path d="M8 32a24 18 0 0 1 48 0z" fill="${f}"/><rect x="25" y="30" width="14" height="22" rx="5" fill="#F3E7CF"/><circle cx="22" cy="24" r="3" fill="#fff"/><circle cx="38" cy="20" r="3.5" fill="#fff"/>`,
  tarvuz: f => `<path d="M8 26h48a24 24 0 0 1-48 0z" fill="#3FCF7A"/><path d="M12 26h40a20 20 0 0 1-40 0z" fill="${f}"/><circle cx="26" cy="34" r="2" fill="${OL}"/><circle cx="38" cy="34" r="2" fill="${OL}"/><circle cx="32" cy="40" r="2" fill="${OL}"/>`
};
/* register extra objects into the base set; keep names stable for old saves */
Z.EXTRA_OBJ = X;
const allDraw = (k, c) => X[k] ? X[k](c) : Z.objSvg(k, c);
Z.drawObj = allDraw;
Z.ALL_OBJ = [...Z.OBJ_NAMES, ...Object.keys(X)];

/* ---------- room ---------- */
// slots: [x, y, zone]
const SLOTS = [];
for (let i = 0; i < 6; i++) SLOTS.push([18 + i * 54, 88, 'yuqori javon']);
for (let i = 0; i < 6; i++) SLOTS.push([18 + i * 54, 160, 'pastki javon']);
for (let i = 0; i < 6; i++) SLOTS.push([18 + i * 54, 248, 'stol']);
for (let i = 0; i < 6; i++) SLOTS.push([18 + i * 54, 352, 'pol']);
for (let i = 0; i < 3; i++) SLOTS.push([228 + i * 44, 20, 'deraza tokchasi']);
for (let i = 0; i < 3; i++) SLOTS.push([24 + i * 56, 20, 'devor']);
Z.ROOM_SLOTS = SLOTS;
Z.makeRoom = n => {
  const cells = sample([...SLOTS.keys()], Math.min(n, SLOTS.length)), used = new Set(), items = [];
  for (const c of cells) {
    let k, col, key, tries = 0;
    do { k = pick(Z.ALL_OBJ); col = R(Z.COLORS.length); key = k + col; tries++; } while ((used.has(key) || items.filter(x => x.k == k).length >= 2) && tries < 200);
    used.add(key); items.push({ cell: c, k, col });
  }
  return items;
};
const itemName = o => `${Z.COLORS[o.col].n} ${o.k}`;
Z.itemName = itemName;
Z.roomSvg = items => {
  let s = `<svg viewBox="0 0 360 420" class="board room"><defs><pattern id="wp" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.6" fill="#2E2272"/></pattern><linearGradient id="lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".22"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></linearGradient></defs>
  <rect width="360" height="420" rx="18" fill="#22175A"/><rect width="360" height="300" rx="18" fill="url(#wp)"/>
  <path d="M150 4h60l40 286H110z" fill="url(#lt)"/>
  <rect x="0" y="300" width="360" height="120" fill="#1A1142"/>${[330, 352, 378, 404].map(y => `<path d="M0 ${y}H360" stroke="#231858" stroke-width="2"/>`).join('')}
  <ellipse cx="180" cy="390" rx="160" ry="26" fill="#3A1F5E"/><ellipse cx="180" cy="390" rx="132" ry="18" fill="none" stroke="#5B3487" stroke-width="3" stroke-dasharray="6 6"/>
  <rect x="220" y="4" width="132" height="64" rx="8" fill="#16305A"/><path d="M286 4v64M220 36h132" stroke="#2A1D63" stroke-width="4"/>
  <rect x="10" y="132" width="340" height="8" rx="3" fill="#7A5638"/><rect x="10" y="204" width="340" height="8" rx="3" fill="#7A5638"/>
  <rect x="8" y="290" width="344" height="10" rx="4" fill="#8A5A36"/><rect x="24" y="300" width="10" height="40" fill="#6B4528"/><rect x="326" y="300" width="10" height="40" fill="#6B4528"/>`;
  for (const o of items) { const [x, y] = SLOTS[o.cell]; s += `<g transform="translate(${x} ${y}) scale(.66)">${allDraw(o.k, Z.COLORS[o.col].c)}</g>`; }
  return s + '</svg>';
};
/* recognition test: 10 present + 10 lures (absent types, or a present type in another colour at higher levels) */
Z.roomTest = (items, lvl) => {
  const pres = sample(items, Math.min(10, items.length));
  const lures = [], have = new Set(items.map(o => o.k + o.col));
  const colourLures = lvl >= 3 ? 3 : lvl >= 1 ? 1 : 0;
  for (const o of sample(items, colourLures)) { let c; do c = R(Z.COLORS.length); while (have.has(o.k + c)); lures.push({ k: o.k, col: c, lure: 1 }); have.add(o.k + c); }
  const absent = Z.ALL_OBJ.filter(k => !items.some(o => o.k == k));
  for (const k of sample(absent, Math.min(absent.length, pres.length - lures.length))) { const c = R(Z.COLORS.length); lures.push({ k, col: c, lure: 1 }); have.add(k + c); }
  while (lures.length < pres.length) { const k = pick(Z.ALL_OBJ), c = R(Z.COLORS.length); if (!have.has(k + c)) { have.add(k + c); lures.push({ k, col: c, lure: 1 }); } }
  const zoneQ = sample(items, 3).map(o => { const z = SLOTS[o.cell][2], zones = [...new Set(SLOTS.map(s => s[2]))]; return { q: `${cap(itemName(o))} qayerda edi?`, opts: shuffle([z, ...sample(zones.filter(x => x != z), 3)]).map(cap), a: cap(z), t: 'pos' }; });
  return { grid: shuffle([...pres.map(o => ({ ...o, lure: 0 })), ...lures]), zoneQ };
};
Z.tileSvg = o => `<svg viewBox="0 0 64 64" class="tsvg">${allDraw(o.k, Z.COLORS[o.col].c)}</svg>`;

/* ---------- several people ---------- */
const POSN = { 1: ['o\'rtadagi'], 2: ['chapdagi', "o'ngdagi"], 3: ['chapdagi', "o'rtadagi", "o'ngdagi"] };
Z.makePeople = p => { const a = []; while (a.length < p) { const x = Z.makePerson(); if (!a.some(y => y.shirt == x.shirt && y.hold == x.hold)) a.push(x); } return a; };
Z.peopleSvg = ps => {
  if (ps.length == 1) return `<div class="pbox">${Z.personSvg(ps[0])}</div>`;
  return `<div class="pbox multi" style="--n:${ps.length}">${ps.map(p => `<div>${Z.personSvg(p)}</div>`).join('')}</div>`;
};
Z.peopleQuestions = (ps, count) => {
  if (ps.length == 1) return Z.personQuestions(ps[0], count).map(q => ({ ...q, t: 'attr' }));
  const pos = POSN[ps.length], Q = [];
  ps.forEach((p, i) => Z.personQuestions(p, 4).forEach(q => Q.push({ ...q, q: `${cap(pos[i])} odam: ${q.q[0].toLowerCase() + q.q.slice(1)}`, t: 'attr' })));
  const who = [
    ['Kim ko\'zoynak taqqan edi?', p => p.glasses != "yo'q"], ['Kimning boshida kepka bor edi?', p => p.hat == 'kepka'], ["Kimning boshida do'ppi bor edi?", p => p.hat == "do'ppi"],
    ['Kimning yelkasida sumka bor edi?', p => p.bag == 'bor'], ['Kimning qo\'lida kitob bor edi?', p => p.hold == 'kitob'], ['Kimning qo\'lida telefon bor edi?', p => p.hold == 'telefon'],
    ['Kimning qo\'lida gul bor edi?', p => p.hold == 'gul'], ['Kimning ko\'ylagi yo\'l-yo\'l edi?', p => p.pat == "yo'l-yo'l"]
  ];
  for (const [q, f] of shuffle(who)) { const m = ps.map(f); if (m.filter(Boolean).length == 1) Q.push({ q, opts: pos.map(cap), a: cap(pos[m.indexOf(true)]), t: 'who', keep: 1 }); }
  const w = Q.filter(q => q.t == 'who').slice(0, Math.ceil(count / 3)), at = shuffle(Q.filter(q => q.t == 'attr'));
  return shuffle([...w, ...at.slice(0, count - w.length)]);
};

/* ---------- order of events ---------- */
Z.makeOrder = n => { const cells = sample([...Array(9).keys()], Math.min(9, n)); const types = sample(Z.ALL_OBJ, n); return types.map((k, i) => ({ k, col: R(Z.COLORS.length), cell: cells[i % cells.length] })); };

/* ---------- math by level ---------- */
Z.mathLevel = (t, n = 10) => Array.from({ length: n }, () => {
  let a, b;
  if (t == '2x1') { a = 12 + R(87); b = 3 + R(7); return { q: `${a} × ${b}`, r: a * b }; }
  if (t == '2x2e') { do { a = 11 + R(39); b = 11 + R(19); } while (a % 10 == 0 || b % 10 == 0); return { q: `${a} × ${b}`, r: a * b }; }
  if (t == 'pct' && R(2)) { const p = pick([10, 15, 20, 25, 30, 40, 50, 75]), v = pick([40, 60, 80, 120, 160, 200, 240, 360, 400, 480, 600, 800]); return { q: `${v} ning ${p}%`, r: v * p / 100 }; }
  if (t == '3x2') { do { a = 101 + R(399); b = 11 + R(39); } while (a % 10 == 0 || b % 10 == 0); return { q: `${a} × ${b}`, r: a * b }; }
  do { a = 12 + R(87); b = 12 + R(87); } while (a % 10 == 0 || b % 10 == 0);
  return { q: `${a} × ${b}`, r: a * b };
});
}
