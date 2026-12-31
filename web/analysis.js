/* Ziyrak: natija tahlili. Har natijaga 2-4 qator kuzatuv va bitta aniq maslahat. */
window.Z = window.Z || {};
{
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const third = (hit) => {
  const n = hit.length, k = Math.max(1, Math.round(n / 3));
  const part = (a, b) => { const s = hit.slice(a, b); return s.length ? s.filter(Boolean).length / s.length : 1; };
  return { first: part(0, k), mid: part(k, n - k), last: part(n - k, n) };
};

const A = Z.ANALYZE = {};
const list = (a, k) => a.length > k ? `${a.slice(0, k).join(', ')} va yana ${a.length - k} ta` : a.join(', ');
const dec = x => x.toFixed(1).replace('.', ',');

A.words = r => {
  const L = [], hit = r.hit || [];
  if (!hit.length) return null;
  const t = third(hit), miss = (r.items || []).filter((_, i) => !hit[i]);
  L.push(`Boshidagi so'zlar: ${pct(t.first, 1)}%, o'rtadagilar: ${pct(t.mid, 1)}%, oxiridagilar: ${pct(t.last, 1)}%.`);
  if (miss.length) L.push(`Unutilganlar: ${list(miss, 8)}.`);
  if (r.extra && r.extra.length) L.push(`Ro'yxatda yo'q so'zlar yozildi: ${r.extra.slice(0, 5).join(', ')}. Bu xotira "to'ldirgan" joylar.`);
  let tip;
  if (t.mid < t.first - .15 && t.mid < t.last - .15) tip = "O'rtadagi so'zlar tushib qoldi. Hikoyani 3 ta sahnaga bo'ling va o'rtadagi sahnani eng g'alati qiling.";
  else if (t.last < t.first - .2) tip = "Oxirgi so'zlar zaif. Yodlab bo'lgach, hikoyani bir marta boshidan oxirigacha ichingizda takrorlang.";
  else if (r.extra && r.extra.length >= 2) tip = "Ma'nodosh so'zlarni almashtiryapsiz. Har so'zni hikoyada aynan o'z shaklida, harakat bilan tasavvur qiling.";
  else if (pct(r.ok, r.n) >= 90) tip = "Juda yaxshi. Keyingi safar so'zlarga tezroq, kamroq vaqt sarflab bog'lang.";
  else tip = "Har so'z uchun bitta harakat va bitta tuyg'u (hid, ovoz, kulgi) qo'shing. Tasvir qancha jonli bo'lsa, shuncha yaxshi eslanadi.";
  return { L, tip };
};

A.palace = r => {
  const hit = r.hit || []; if (!hit.length) return null;
  const L = [], loci = r.loci || [], miss = loci.map((l, i) => hit[i] ? null : l).filter(Boolean);
  const ord = r.order == 'rev' ? ', teskari tartibda' : r.order == 'rand' ? ', aralash tartibda' : '';
  if (r.order) L.push(`${r.ok} / ${r.n} joy esladingiz${ord}${r.near ? `, ${r.near} tasi bitta harf xatosi bilan` : ''}.`);
  if (miss.length) L.push(`Unutilgan joylar: ${list(miss, 6)}.`);
  if (r.shift) L.push(`${r.shift} ta narsa esda qoldi, lekin boshqa joyga yozildi.`);
  if (r.old) L.push(`${r.old} ta javob eski ro'yxatdan keldi: shu joylarda oldingi tasvirlar hali yashayapti.`);
  if (r.blank) L.push(`${r.blank} ta joy bo'sh qoldi${r.wrong ? `, ${r.wrong} tasiga boshqa so'z yozildi` : ''}.`);
  const t = third(hit); L.push(`Yo'lning boshi ${pct(t.first, 1)}%, o'rtasi ${pct(t.mid, 1)}%, oxiri ${pct(t.last, 1)}%.`);
  let fast = null;
  if (r.enc && r.enc.length == hit.length && !r.sec) {
    const q = r.enc.map((s, i) => [s, hit[i]]), f = q.filter(x => x[0] < 3), sl = q.filter(x => x[0] >= 3);
    const avg = r.enc.reduce((a, b) => a + b, 0) / r.enc.length; L.push(`Har joyga o'rtacha ${dec(avg)} soniya sarfladingiz.`);
    if (f.length >= 2 && sl.length >= 2) { const a = f.filter(x => x[1]).length / f.length, b = sl.filter(x => x[1]).length / sl.length; if (b - a >= .2) { fast = [Math.round(a * 100), Math.round(b * 100)]; L.push(`3 soniyadan tez o'tgan joylarda ${fast[0]}%, sekin o'tganlarda ${fast[1]}% esladingiz.`); } }
  }
  let tip;
  if (r.old >= 2) tip = "Eski tasvirlar xalaqit beryapti. Yangi tasvirni eskisidan kattaroq va g'alatiroq qiling, yoki boshqa saroyda mashq qiling.";
  else if (r.shift >= 2) tip = "Narsalar joyidan siljiyapti. Har joyda narsani o'sha joyning o'ziga bog'lang: eshik dastasiga osilgan, ko'zguda aks etgan.";
  else if (fast) tip = "Shoshilgan joylar tez unutildi. Har joyda tasvirni aniq ko'rmaguncha keyingisiga o'tmang.";
  else if (miss.length && t.mid < t.first && t.mid < t.last) tip = `Yo'lning o'rtasi zaif. ${miss[0]} kabi joylarni aniqroq tasavvur qiling: rangi, yorug'ligi, unda nima turadi.`;
  else if (r.near >= 2) tip = "So'zlar esda, lekin yozilishi chalkashyapti. Tasvirda so'zning birinchi tovushini ham eshiting.";
  else if (pct(r.ok, r.n) >= 90) tip = r.order == 'rand' ? "Aralash tartibda ham ishlayapti. Endi tezlikni oshiring." : "Saroy ishlayapti. Darajangiz oshgach, teskari va aralash tartibda eslaysiz.";
  else tip = "Har joyda 2-3 soniya to'xtang va narsani kattalashtirib, harakatda tasavvur qiling.";
  return { L, tip };
};

A.digits = r => {
  if (!r.num) return null;
  const L = [], n = r.num.length, typed = r.typed || '', err = [];
  for (let i = 0; i < n; i++) if (typed[i] != r.num[i]) err.push(i);
  let swaps = 0; for (let i = 0; i < n - 1; i++) if (typed[i] == r.num[i + 1] && typed[i + 1] == r.num[i] && r.num[i] != r.num[i + 1]) swaps++;
  const blocks = Math.ceil(n / 4), bad = [];
  for (let b = 0; b < blocks; b++) if (err.some(i => Math.floor(i / 4) == b)) bad.push(b + 1);
  if (err.length) L.push(`Xato raqamlar: ${err.length} ta. Xatoli to'rtliklar: ${bad.join(', ')}-guruh.`);
  if (swaps) L.push(`${swaps} marta ikki qo'shni raqam o'rni almashdi.`);
  if (typed.length < n) L.push(`${n - typed.length} ta raqam yozilmadi.`);
  let tip;
  if (swaps) tip = "Raqamlar o'rin almashyapti. Ikki xonani bitta sahnaga aylantiring: birinchisi bajaruvchi, ikkinchisi narsa (masalan, 4-yelkan 8-qor odamni olib ketyapti).";
  else if (bad.length && bad[0] > blocks / 2) tip = "Oxirgi guruhlar zaif. Har to'rtlikni saroyning alohida joyiga qo'ying, oxirgilarini eng yorqin joylarga.";
  else if (!err.length) tip = "Mukammal. Keyingi safar uzunroq son beriladi.";
  else tip = "Har ikki raqamni bitta shaklga birlashtiring va shakllarni saroy joylariga qo'ying.";
  return { L, tip };
};

A.faces = r => {
  if (!r.wrong) return null;
  const L = [];
  if (r.wrong.length) L.push(`Adashtirilgan: ${r.wrong.slice(0, 4).map(w => `${w.a}ni ${w.b} dedingiz`).join(', ')}.`);
  else L.push('Hamma ism to\'g\'ri.');
  const tip = r.wrong.length ? "Yuzdagi bitta yorqin belgini toping (soch, ko'zoynak, soqol) va uni ismga o'xshash so'zga bog'lang: Jasur, jingalak soch." : "Zo'r. Keyingi safar ko'proq odam bo'ladi.";
  return { L, tip };
};

const TYPE = { count: 'son', color: 'rang', pos: 'joylashuv', has: "bor/yo'q", attr: 'kiyim va belgi', who: 'kim nima qildi' };
A.quiz = r => {
  if (!r.by) return null;
  const L = [], rows = Object.entries(r.by).map(([k, v]) => [k, v[0], v[1]]);
  L.push('Savol turlari bo\'yicha: ' + rows.map(([k, a, b]) => `${TYPE[k] || k} ${a}/${b}`).join(', ') + '.');
  const weak = rows.filter(x => x[2]).sort((a, b) => a[1] / a[2] - b[1] / b[2])[0];
  const tips = {
    count: "Sonlarda xato. Rasmga qaraganda avval umumiy sonni sanang, keyin har rangdan nechtaligini.",
    color: "Ranglarda xato. Har narsani rangi bilan birga ichingizda ayting: qizil olma, ko'k kalit.",
    pos: "Joylashuvda xato. Rasmni 3 qatorga bo'lib, chapdan o'ngga 'o'qing'.",
    has: "Bor yoki yo'qligini adashtiryapsiz. Ko'rish vaqtining oxirida ko'zingizni yumib, ro'yxatni ichingizda takrorlang.",
    attr: "Kiyim va belgilarda xato. Odamga boshdan oyoqqa qarang: bosh, yuz, ust, qo'l, oyoq.",
    who: "Kim nima qilgani chalkashdi. Har odamga bitta laqab bering va belgilarini shu laqabga bog'lang."
  };
  const tip = weak && weak[1] < weak[2] ? tips[weak[0]] || tips.has : "Hamma turdagi savollarga yaxshi javob berdingiz. Keyingi safar vaqt qisqaroq bo'ladi.";
  return { L, tip };
};

A.changed = r => {
  if (!r.kinds) return null;
  const nm = { color: "rang o'zgarishi", swap: 'narsa almashishi', remove: "narsa yo'qolishi", add: "yangi narsa paydo bo'lishi" };
  const missK = r.kinds.filter(k => !k.found).map(k => nm[k.t]), cnt = {}; missK.forEach(m => cnt[m] = (cnt[m] || 0) + 1);
  const miss = Object.keys(cnt), missTxt = miss.map(m => cnt[m] > 1 ? `${m} (${cnt[m]} ta)` : m);
  const L = [`${r.found} / ${r.of} o'zgarish topildi${r.wrong ? `, ${r.wrong} ta ortiqcha belgi` : ''}, ${r.sec} soniyada.`];
  if (miss.length) L.push(`Topilmagani: ${missTxt.join(', ')}.`);
  const tip = miss.includes("rang o'zgarishi") ? "Rang o'zgarishi ko'zdan qochdi. Birinchi rasmda har narsaning rangini ham ichingizda ayting."
    : miss.includes("narsa yo'qolishi") ? "Yo'qolgan narsa ko'rinmay qoldi. Bo'sh kataklarni ham eslab qoling: qaysi joy bo'sh edi?"
    : r.wrong ? "Ortiqcha belgi qo'ydingiz. Ishonchingiz komil bo'lmagan katakni belgilamang."
    : "Zo'r ko'z. Keyingi safar ko'proq o'zgarish va kamroq vaqt.";
  return { L, tip };
};

A.math = r => {
  if (!r.items) return null;
  const L = [], slow = r.items.slice().sort((a, b) => b.ms - a.ms).slice(0, 2), wrong = r.items.filter(x => !x.ok);
  const avg = r.items.reduce((s, x) => s + x.ms, 0) / r.items.length / 1000;
  L.push(`O'rtacha ${dec(avg)} soniya bitta misolga.`);
  if (wrong.length) L.push(`Xato: ${wrong.map(x => `${x.q} = ${x.r}`).slice(0, 3).join(', ')}.`);
  L.push(`Eng sekin: ${slow.map(x => x.q).join(', ')}.`);
  const s = slow[0];
  let tip = "Ko'paytirishni bo'laklarga bo'ling: 37 × 24 = 37 × 20 + 37 × 4.";
  if (s && /×/.test(s.q)) { const [a, b] = s.q.split(' × ').map(Number);
    if (a == 5 || b == 5) tip = `5 ga ko'paytirish: 10 ga ko'paytirib, yarmini oling. ${s.q} = ${(a == 5 ? b : a) * 10} : 2.`;
    else if (a == 11 || b == 11) tip = "11 ga ko'paytirishda ikki raqamni qo'shib, o'rtaga yozing: 34 × 11 = 374.";
    else if (b >= 10) { const t = Math.floor(b / 10) * 10, u = b % 10; tip = `${s.q}: avval ${a} × ${t} = ${a * t}, keyin ${a} × ${u} = ${a * u}, ikkalasini qo'shing.`; }
    else { const t = Math.floor(a / 10) * 10, u = a % 10; tip = `${s.q}: avval ${t} × ${b} = ${t * b}, keyin ${u} × ${b} = ${u * b}, ikkalasini qo'shing.`; } }
  if (s && /%/.test(s.q)) tip = "Foizni 10% dan boshlang: 15% = 10% + uning yarmi, 25% = choragi.";
  return { L, tip };
};

A.breath = r => {
  if (r.cycles == null) return null;
  const L = [], tot = r.cycles + (r.miss || 0);
  if (!tot && !r.resets) return { L: ['Bu safar nafas belgilanmadi.'], tip: "Har nafas chiqarganda «Nafas» tugmasini bosing, 9-nafasda «9» ni. Ko'zni yarim yumib, barmoqni tugma ustida ushlab turing." };
  L.push(`${tot} ta 9 lik aylanadan ${r.cycles} tasi to'g'ri (${pct(r.cycles, tot)}%). ${r.resets} marta adashib qayta boshladingiz.`);
  if (r.over || r.under) L.push(`${r.over || 0} marta 9 ni o'tkazib yubordingiz, ${r.under || 0} marta erta bosdingiz.`);
  if (r.half && r.half[1] > r.half[0] + 1) L.push(`Ikkinchi yarmida ko'proq adashdingiz (${r.half[0]} → ${r.half[1]}). Charchoq odatiy.`);
  if (r.bpm) L.push(`Nafas tezligi: daqiqasiga ${r.bpm}.`);
  let tip;
  if ((r.over || 0) > (r.under || 0)) tip = "9 ni o'tkazib yuboryapsiz. Har nafasda raqamni ichingizda aniq ayting va 8 dan keyin to'xtab, sezib turing.";
  else if (r.under) tip = "Erta bosyapsiz. Nafasni to'liq chiqarib bo'lgach bosing, shoshilmang.";
  else if (r.half && r.half[1] > r.half[0] + 1) tip = "Oxirida chalg'iyapsiz. Har 3 daqiqada qaddingizni tiklab, yelkani bo'shating.";
  else if (pct(r.cycles, tot) >= 90) tip = "Juda barqaror diqqat. Ertaga ham shu ritmda davom eting.";
  else tip = "Xayol qochganini sezish ham mashqning o'zi. Sezgan zahoti yumshoq qaytib, 1 dan boshlang.";
  return { L, tip };
};


const mm = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
function deep3(r) {
  const L = [], ans = r.on + r.aware + r.unaware, T = Math.max(60, r.sec || 60);
  L.push(`${Math.round(T / 60)} daqiqa ishladingiz${r.full ? '' : `, ${r.min} daqiqadan`}. Maqsad: ${['bajarilmadi', 'qisman bajarildi', "to'liq bajarildi"][r.goalDone] || '-'}.`);
  if (ans) L.push(`${ans} ta tekshiruvda ${r.on} marta ishda edingiz (${pct(r.on, ans)}%).${r.aware + r.unaware ? ` Xayol ${r.aware + r.unaware} marta qochgan, ${r.unaware} tasini o'zingiz sezmagansiz.` : ''}`);
  if (r.none) L.push(`${r.none} ta tekshiruvga javob berilmadi: o'sha paytda ekranga qaramagansiz yoki uzoqda bo'lgansiz.`);
  const pr = (r.pr || []).filter(p => p.a != 'none');
  const h1 = pr.filter(p => p.t < T / 2), h2 = pr.filter(p => p.t >= T / 2), on = a => a.filter(p => p.a == 'on').length;
  let slump = null;
  if (h1.length >= 2 && h2.length >= 2) { const a = pct(on(h1), h1.length), b = pct(on(h2), h2.length); L.push(`Birinchi yarmida ${a}%, ikkinchi yarmida ${b}% ishda.`); if (a - b >= 20) slump = 1; }
  if (r.dist) {
    const by = {}; (r.dists || []).forEach(d => { by[d.ty] = (by[d.ty] || 0) + 1; });
    const nm = { fikr: 'fikr', tel: 'telefon', tashqi: 'tashqi shovqin', charchoq: 'charchoq' };
    L.push(`Chalg'ishlar: ${r.dist} ta${Object.keys(by).length ? ` (${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${nm[k] || k} ${v}`).join(', ')})` : ''}.`);
    const ts = (r.dists || []).map(d => d.t).sort((a, b) => a - b); let best = 0, at = 0;
    for (let i = 0; i < ts.length; i++) { let j = i; while (j + 1 < ts.length && ts[j + 1] - ts[i] <= 300) j++; if (j - i + 1 > best) { best = j - i + 1; at = ts[i]; } }
    if (best >= 3) L.push(`Eng og'ir payt ${mm(at)} dan keyingi 5 daqiqa: ${best} ta chalg'ish.`);
  }
  if (r.leave) L.push(`Ilovadan ${r.leave} marta chiqdingiz, jami ${mm(r.away)} tashqarida.`);
  if (r.pauses) L.push(`${r.pauses} marta pauza, jami ${mm(r.pauseSec)}.`);
  if (r.parked) L.push(`${r.parked} ta fikr «Keyinga» qutisiga yozildi.`);
  if (r.mode == 'sudoku') L.push(r.solved != null ? `Sudoku ${mm(r.solved)} da yechildi${r.sdkErr ? `, ${r.sdkErr} ta noto'g'ri raqam bilan` : ''}.` : 'Sudoku yechilmadi.');
  const by = {}; (r.dists || []).forEach(d => { by[d.ty] = (by[d.ty] || 0) + 1; });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  let tip;
  if (r.leave >= 2 || (r.dists || []).filter(d => d.ty == 'tel').length >= 2) tip = "Telefon eng katta xalaqit. Keyingi safar bildirishnomalarni o'chiring, telefonni qo'lga olmang va ilova ekranini yopmang.";
  else if (r.unaware > r.aware && r.unaware >= 2) tip = "Xayol ko'pincha bilinmasdan qochyapti. Har sahifa yoki har bosqich oxirida o'zingizga «hozir nima qilyapman?» deb savol bering.";
  else if (slump) tip = "Ikkinchi yarmida diqqat tushdi. Yarmida 1 daqiqa turib, cho'zilib oling yoki vaqtni darajaga qarab qisqartiring.";
  else if (top && top[0] == 'fikr' && top[1] >= 3) tip = "Fikrlar ko'p chalg'itdi. Boshlashdan oldin 2 daqiqa ichingizdagi hamma ishni qog'ozga yozib, «Keyinga» qutisini to'ldiring.";
  else if (top && top[0] == 'tashqi' && top[1] >= 2) tip = "Atrof shovqinli. Jimroq joy, quloqchin yoki eshikni yopish yordam beradi.";
  else if (top && top[0] == 'charchoq' && top[1] >= 2) tip = "Charchoq xalaqit berdi. Bu ishni kunning tetikroq vaqtiga qo'ying va oldin suv iching.";
  else if (ans >= 3 && r.on / ans < .6) tip = "Xayol ko'p qochdi. Ishni 5 daqiqalik kichik bosqichlarga bo'ling va har bosqich oxirida nima qilganingizni bir so'z bilan yozing.";
  else if (r.none >= 2) tip = "Tekshiruvlarning ko'piga javob berilmadi. Telefonni ko'z oldingizda, ekrani yoqiq holda qo'ying.";
  else if (r.goalDone == 0) tip = "Maqsad bajarilmadi. Keyingisini kichikroq va aniqroq qiling: «6 sahifa» o'rniga «3 sahifa va 1 ta xulosa».";
  else if (r.pauses >= 3) tip = "Pauza ko'p bo'ldi. Kerakli narsalarni oldindan yoningizga qo'ying.";
  else tip = "Yaxshi chuqur diqqat. Ertaga ham shu vaqtda boshlang, daraja oshgach vaqt uzayadi.";
  return { L, tip };
}
A.deep = r => {
  if (r.v == 3) return deep3(r);
  if (r.probes == null) return null;
  const L = [];
  L.push(`${r.probes} ta tekshiruvdan ${r.on} tasida ishda edingiz (${pct(r.on, r.probes)}%).`);
  if (r.dist != null) L.push(`Chalg'idim tugmasi ${r.dist} marta bosildi.`);
  const tip = r.probes && r.on / r.probes < .6 ? "Xayol ko'p qochdi. Boshlashdan oldin bitta aniq maqsad yozing: 'shu 3 sahifani tushunish'." : r.dist > 5 ? "Ko'p chalg'idingiz. Telefonni boshqa xonaga qo'ying va suv, qalamni oldindan tayyorlab qo'ying." : "Yaxshi chuqur diqqat. Ertaga ham shu ishni xuddi shu vaqtda boshlang.";
  return { L, tip };
};

A.room = r => {
  if (r.hit == null) return A.look(r);
  const L = [`${r.of} ta narsadan ${r.hit} tasini to'g'ri tanidingiz, ${r.fa} ta yo'q narsani "bor edi" dedingiz.`];
  if (r.posOf) L.push(`Joylashuv: ${r.pos} / ${r.posOf}.`);
  if (r.missed && r.missed.length) L.push(`Tanilmagan: ${list(r.missed, 5)}.`);
  const tip = r.fa > 2 ? "Yo'q narsalarni 'ko'rgandek' bo'lyapsiz. Faqat aniq eslagan narsaga 'bor' deng." : r.hit < r.of * .7 ? "Xonaga zonalab qarang: avval javon, keyin stol, keyin pol. Har zonada narsalarni sanang." : "Kuchli kuzatuv. Keyingi safar narsalar ko'proq bo'ladi.";
  return { L, tip };
};

A.order = r => {
  if (!r.items) return null;
  const L = [`${r.n} qadamdan ${r.ok} tasi o'z o'rnida.`];
  const tip = r.ok == r.n ? "Ketma-ketlikni to'liq esladingiz. Keyingi safar uzunroq bo'ladi." : "Har qadamni oldingisiga bog'lang: 'olma tushdi, keyin uni mushuk oldi' kabi kichik hikoya qiling.";
  return { L, tip };
};

A.digitsFaces = r => {
  if (!r.num && !r.wrong) return null;
  const d = A.digits({ num: r.num, typed: r.typed }) || { L: [], tip: '' }, f = A.faces({ wrong: r.wrong }) || { L: [], tip: '' };
  const dp = r.n ? r.d / r.n : 1, fp = r.of ? r.f / r.of : 1;
  return { L: [...d.L, ...f.L], tip: dp <= fp ? d.tip : f.tip };
};

A.recall = r => {
  const L = [`${r.h >= 24 ? Math.round(r.h / 24) + ' kundan' : r.h + ' soatdan'} keyin ${r.ok} / ${r.n} esladingiz.`];
  if (r.first != null && r.n) L.push(`Birinchi safar: ${r.first} / ${r.n}.`);
  const p = r.n ? r.ok / r.n : 0;
  const tip = p >= .8 ? "Xotira mustahkam. Keyingi takrorlash uzoqroq muddatdan keyin bo'ladi." : p >= .5 ? "Unutilganlarini hozir ko'zdan kechiring va ularning tasvirini yanada g'alati qiling." : "Ko'p narsa unutildi. Yodlayotganda har biriga harakat va tuyg'u qo'shing, keyingi safar yaxshiroq ushlanadi.";
  return { L, tip };
};

A.sudoku = r => ({ L: [r.solved ? `${Z.msS(r.sec)} da yechildi, ${r.err || 0} ta noto'g'ri raqam qo'yildi.` : 'Yechilmadi.'], tip: r.err > 3 ? "Taxmin qilib yozmang: avval faqat bitta raqam sig'adigan kataklarni toping." : "Har qator, ustun va 3×3 katakda yetishmagan raqamni qidiring, eng to'la joydan boshlang." });


const CATN = { rang: 'rang', son: 'son', joy: 'joylashuv', shakl: "shakl va o'lcham", material: 'material', yozuv: 'yozuv', holat: 'holat va izlar' };
function look3(r) {
  const L = [], judged = r.ok + r.wrong;
  L.push(`${r.n} ta detal yozdingiz, ${r.ok} tasi to'g'ri (maqsad ${r.goal})${r.photo ? ', surat bilan tekshirildi' : ''}.`);
  if (judged) L.push(`Aniqlik ${pct(r.ok, judged)}%: ${r.wrong} ta detal noto'g'ri chiqdi${r.wrongL && r.wrongL.length ? `, masalan «${r.wrongL[0]}»` : ''}.`);
  if (r.unk) L.push(`${r.unk} tasini tekshirib bo'lmadi.`);
  if (r.dup) L.push(`${r.dup} ta detal takror yozilgan, ular hisobga olinmadi.`);
  const cats = r.cats || {}, have = Object.keys(CATN).filter(k => cats[k]), miss = Object.keys(CATN).filter(k => !cats[k]);
  L.push(have.length ? `Qamrov: ${have.map(k => `${CATN[k]} ${cats[k]}`).join(', ')}.` : "Detallarda rang, son yoki joy kabi aniq belgilar yo'q.");
  if (r.missed) L.push(`${r.missed} ta ko'zga tashlanadigan narsa yozilmay qoldi.`);
  if (r.delay) L.push(`Yozishdan oldin ${r.delay} soniya hisob bilan chalg'idingiz${r.s7 ? ` (${r.s7.ok} / ${r.s7.tries} to'g'ri)` : ''}.`);
  let tip;
  if (r.wrong >= Math.max(2, judged * .25)) tip = "Noto'g'ri detallar ko'p. Faqat aniq ko'rganingizni yozing, taxmin qilsangiz, uni yozmang.";
  else if (r.ok < r.goal * .6) tip = "Detallar kam. Har bo'lakka qaraganda ichingizda 3-4 ta narsani nomlang: «qizil, ikkita, chapda».";
  else if (r.missed >= 3) tip = "Katta narsalar ham tushib qoldi. Avval umumiy ko'rinishni, keyin mayda detallarni yig'ing.";
  else if (miss.includes('rang') || miss.includes('son')) tip = `Detallarga ${miss.includes('rang') ? 'rang' : 'son'} qo'shing: «kitob» emas, «2 ta qizil kitob».`;
  else if (miss.length >= 4) tip = `Hali ${miss.slice(0, 3).map(k => CATN[k]).join(', ')} kabi tomonlarga qaramadingiz. Keyingi safar shularni ham qidiring.`;
  else if (r.dup) tip = 'Takror yozmang. Har qatorda yangi narsa yoki yangi tomon bo\'lsin.';
  else tip = 'Yaxshi kuzatish. Keyingi safar notanishroq joy tanlang.';
  return { L, tip };
}
A.look = r => r.v == 3 ? look3(r) : r.ok == null ? null : ({ L: [`${r.n} ta detal yozdingiz${r.goal ? ` (maqsad ${r.goal})` : ''}, ${r.ok} tasi to'g'ri chiqdi${r.photo ? ' (surat bilan tekshirildi)' : ''}.`, r.kinds ? `Aniq detallar (rang, son, joy): ${r.kinds} ta.` : ''].filter(Boolean),
  tip: r.goal && r.n < r.goal * .6 ? "Detallar kam yig'ildi. Qarayotganda joyni 4 bo'lakka bo'ling va har bo'lakdan 3-4 ta detal ichingizda ayting." : r.kinds != null && r.kinds < r.n / 3 ? "Detallarni aniqroq yozing: 'kitob' emas, 'chapda turgan qizil muqovali 2 ta kitob'." : r.ok < r.n * .7 ? "Bir nechtasi noto'g'ri. Faqat ko'rganingizni yozing, taxmin qilmang." : "Yaxshi. Keyingi safar boshqa, notanishroq joy tanlang." });

/* ---------- xarakter yo'li ---------- */
const sec1 = ms => dec(ms / 1000);
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function pause2(r) {
  const it = r.items || [], n = r.n || it.length;
  const L = [`O'qish vaqtidan keyingi o'rtacha to'xtash ${sec1(Math.max(0, r.avgPause))} soniya. ${r.ok} / ${n} javob 1,5-5 soniya oralig'ida boshlandi${r.mic ? ', boshlanishi ovozdan aniqlandi' : ''}.`];
  if (r.fast) L.push(`${r.fast} marta o'qib bo'lmasdan yoki darhol gapira boshladingiz.`);
  if (r.slow) L.push(`${r.slow} marta 5 soniyadan uzoq o'yladingiz.`);
  if (r.fu) L.push(`Qayta savollarda ${r.fuOk} / ${r.fu} marta o'ylab javob berdingiz.`);
  L.push(`Tuzilish: asosiy fikr ${r.stM} / ${n}, sabab ${r.stR} / ${n}, misol ${r.stE} / ${n}.`);
  L.push(`Javob o'rtacha ${sec1(r.avgLen)} soniya${r.short ? `, ${r.short} tasi 4 soniyadan qisqa` : ''}${r.mic && r.hes ? `. Javob ichida ${r.hes} marta 1,5 soniyadan uzun to'xtab qoldingiz` : ''}.`);
  const base = it.filter(x => !x.fu), fuI = it.filter(x => x.fu), fastFu = fuI.filter(x => x.pause < 1500).length;
  let tip;
  if (fastFu >= 2 && fastFu > base.filter(x => x.pause < 1500).length / 2) tip = "Qayta savolda shoshilyapsiz. Bosim kelganda ham bir marta nafas oling, keyin javob bering.";
  else if (r.fast >= r.slow && r.fast >= 2) tip = "Savolni o'qib bo'lgach, bir marta sekin nafas oling. Nafas chiqqanda gapiring.";
  else if (r.slow >= 2) tip = "Uzoq o'ylayapsiz. To'liq javobni tuzishga urinmang: avval asosiy fikrni ayting, sababni gapira turib qo'shasiz.";
  else if (r.stE < n / 2) tip = "Javoblarda misol kam. Har javobga bitta aniq holat qo'shing: «masalan, o'tgan hafta...».";
  else if (r.stR < n / 2) tip = "Sabab yetishmayapti. Asosiy fikrdan keyin «chunki...» deb davom eting.";
  else if (r.short > n / 2) tip = "Javoblar juda qisqa. Fikr, sabab va misol bilan 10-20 soniya gapiring.";
  else if (r.hes >= 3) tip = "Javob ichida ko'p to'xtab qolyapsiz. Avval 3 qismni (fikr, sabab, misol) ichingizda tartiblab oling.";
  else tip = "Yaxshi: o'ylab va tuzilishli javob beryapsiz. Endi buni haqiqiy suhbatda sinab ko'ring.";
  return { L, tip };
}
A.pause = r => {
  if (r.v == 2) return pause2(r);
  const L = [`O'rtacha to'xtash ${sec1(r.avgPause)} soniya. ${r.ok} / ${r.n} javob 2-6 soniya oralig'ida boshlandi.`];
  if (r.fast) L.push(`${r.fast} marta 2 soniyadan oldin gapira boshladingiz.`);
  if (r.slow) L.push(`${r.slow} marta 6 soniyadan uzoq o'yladingiz.`);
  if (r.avgLen) L.push(`Javob o'rtacha ${sec1(r.avgLen)} soniya davom etdi${r.short ? `, ${r.short} tasi 4 soniyadan qisqa` : ''}.`);
  const tip = r.fast >= r.slow && r.fast ? "Savolni o'qib bo'lgach, bir marta sekin nafas oling. Nafas chiqqanda gapiring." : r.slow ? "Javobni bitta gapdan boshlang: asosiy fikr, keyin bitta sabab. To'liq javobni oldindan tuzish shart emas." : r.short > r.n / 2 ? "Javobni biroz kengaytiring: fikr, sabab va bitta misol." : "To'xtash yaxshi. Endi hayotda, haqiqiy suhbatda bir marta sinab ko'ring.";
  return { L, tip };
};
A.no = r => {
  const L = [`${r.ok} / ${r.n} javob qisqa va aniq «yo'q» bo'ldi. O'rtacha ${dec(r.avgW || 0)} so'z.`];
  if (r.noMiss) L.push(`${r.noMiss} ta javobda aniq «yo'q» so'zi yo'q edi.`);
  if (r.exc) L.push(`Bahona so'zlari ${r.exc} marta (chunki, uzr, kechirasiz...).`);
  if (r.hedge) L.push(`Noaniq so'zlar ${r.hedge} marta (balki, ko'raman...). Ular «ha» bo'lishi mumkin deb o'ylatadi.`);
  if (r.self) L.push(`${r.self} ta javob bahosini o'zingiz tuzatdingiz.`);
  if (r.pushes) L.push(`Qayta so'rashlarda ${r.held} / ${r.pushes} marta «yo'q» ni ushlab turdingiz.`);
  const tip = r.noMiss ? "Javobni «Yo'q,» so'zi bilan boshlang. Shunda boshqa so'zlar uni yumshatib yubormaydi." : r.hedge ? "«Balki» va «ko'raman» o'rniga aniq ayting: «Yo'q, qila olmayman.»" : r.exc ? "Sabab aytish shart emas. Bitta gap yetarli, xohlasangiz bitta muqobil qo'shing." : r.long ? "Javobni 10 so'zdan qisqa qiling." : "Yaxshi. Bugun hayotda bitta keraksiz so'rovga shu tarzda javob bering.";
  return { L, tip };
};
A.voice = r => {
  const L = [];
  if (r.wpm != null) L.push(`Tezlik daqiqasiga ${r.wpm} so'z (yaxshi oraliq 100-140).`);
  else L.push(`${r.sec} soniya gapirdingiz.`);
  if (r.mic) {
    if (r.pauses != null) L.push(`${r.pauses} ta to'xtash sezildi${r.longP ? `, ${r.longP} tasi 2 soniyadan uzun` : ''}.`);
    if (r.cv != null) L.push(`Ovoz balandligi ${r.cv <= .6 ? 'barqaror' : r.cv <= .9 ? "o'rtacha barqaror" : "ancha o'zgaruvchan"} edi.`);
  } else L.push("Mikrofon ishlatilmadi, faqat vaqt o'lchandi.");
  L.push(`Qomat: ${r.post} / 3 belgi. Ko'zga qarash: ${['kam', "ba'zan", "ko'pincha"][r.eye] || '-'}.`);
  const tip = r.wpm != null && r.wpm > 140 ? "Tez o'qidingiz. Har nuqtada 1 soniya to'xtang, vergulda yarim soniya." : r.wpm != null && r.wpm < 100 ? "Biroz sekin bo'ldi. So'zlarni guruh-guruh qilib, ravon o'qing." : r.mic && r.cv > .9 ? "Ovoz ba'zan pasayib ketdi. Gap oxirigacha bir xil kuchda gapiring." : r.eye < 2 ? "Har gap oxirida ko'zga qarang. Boshida qarash shart emas." : r.post < 3 ? "Boshlashdan oldin yelkani orqaga tortib, iyakni to'g'rilang." : "Yaxshi. Keyingi suhbatda ham shu tezlikni ushlab turing.";
  return { L, tip };
};
A.pressure = r => {
  const L = [`Xotirjam: ${r.calm} / ${r.n} to'g'ri, o'rtacha ${sec1(r.calmMs)} s. Bosimda: ${r.ok} / ${r.of} to'g'ri, ${sec1(r.hotMs)} s.`];
  const drop = r.calm - r.ok;
  L.push(drop > 1 ? `Bosimda ${drop} ta ko'proq xato bo'ldi.` : drop <= 0 ? "Bosimda ham aniqlik tushmadi." : 'Bosimda aniqlik biroz tushdi.');
  if (r.timeouts) L.push(`${r.timeouts} marta vaqt tugadi.`);
  if (r.plan) L.push("Ertangi vaziyat uchun reja yozdingiz.");
  const tip = r.timeouts > 2 ? "Bilmasangiz, taxmin bilan javob bering. Javobsiz qolgan vaqt eng ko'p ochko oladi." : drop > 1 ? "Har misoldan oldin yelkani bo'shatib, qisqa nafas chiqaring. Tezlik emas, aniqlik muhim." : !r.plan ? "Ertangi qiyin vaziyat uchun bitta «agar ... bo'lsa, men ...» rejasini yozing." : "Yaxshi. Haqiqiy bosim oldidan shu quti nafasni 3 marta qiling.";
  return { L, tip };
};
A.talk = r => {
  const nm = { open: 'ochiq savol', para: 'qaytarish', feel: 'hisni nomlash' }, by = r.by || {};
  const L = [`Jami ${r.ok} / ${r.n} to'g'ri.`, 'Turlar bo\'yicha: ' + Object.entries(by).map(([k, [a, b]]) => `${nm[k]} ${a} / ${b}`).join(', ') + '.'];
  if (r.self) L.push(`${r.self} ta javob bahosini o'zingiz tuzatdingiz.`);
  if (r.yesNo) L.push(`${r.yesNo} ta savol «-mi» bilan yopiq bo'lib qoldi.`);
  const w = Object.entries(by).map(([k, [a, b]]) => [k, a / b]).sort((a, b) => a[1] - b[1])[0];
  const tip = r.yesNo ? "«Yoqdimi?» o'rniga «Nimasi yoqdi?» deng. Savolni «qanday» yoki «nima» bilan boshlang." : w && w[1] < 1 && w[0] == 'para' ? "«Ya'ni ...» deb boshlang va suhbatdoshning asosiy so'zini qaytaring." : w && w[1] < 1 && w[0] == 'feel' ? "His so'zini qo'shing: xursand, xavotir, charchagan. Taxmin bo'lsa ham bo'ladi." : "Yaxshi. Bugun bitta haqiqiy suhbatda 3 ta ochiq savol bering.";
  return { L, tip };
};
A.control = r => {
  const L = [`${r.hits} / ${r.go} yashil belgini bosdingiz. Qizil (bosmaslik kerak) belgilarda ${r.fa} / ${r.nogo} marta shoshib bosdingiz.`];
  if (r.rt) L.push(`O'rtacha javob vaqti ${r.rt} millisoniya.`);
  if (r.miss) L.push(`${r.miss} ta yashil belgini o'tkazib yubordingiz.`);
  const tip = r.fa > 2 ? "Bosishdan oldin rangni ko'rib oling. Biroz sekin, lekin aniq bosish yaxshiroq." : r.miss > 4 ? "Barmoqni ekran ustida tayyor tuting, yashilni ko'rishingiz bilan bosing." : "Tormoz yaxshi ishlayapti. Bugun bitta istakni 90 soniya kutib ko'ring.";
  return { L, tip };
};
A.nego = r => {
  const sell = r.mode == 'sell', L = [];
  L.push(r.deal ? `${fmt(r.price)} so'mga kelishildi. ${sell ? 'Xaridor' : 'Sotuvchi'} ${fmt(r.min)} so'mgacha ${sell ? 'berishga' : 'tushishga'} tayyor edi.` : `Kelishuv bo'lmadi. ${sell ? 'Xaridor' : 'Sotuvchi'} ${fmt(r.min)} so'mgacha ${sell ? 'berardi' : 'tushardi'}.`);
  if (r.firstPct != null) L.push(`Birinchi taklifingiz so'ralgan narxning ${r.firstPct} foizi edi.`);
  if (!sell) L.push(r.asked ? `${r.asked} ta savol berdingiz, har biri narxni biroz tushirdi.` : 'Savol bermadingiz.');
  if (r.steps && r.steps.length) L.push(`Har qadamingiz o'rtacha ${Math.round(r.steps.reduce((a, b) => a + b, 0) / r.steps.length)} foiz edi.`);
  if (r.over) L.push("Kelishilgan narx o'zingiz qo'ygan chegaradan oshdi.");
  const avgStep = r.steps && r.steps.length ? r.steps.reduce((a, b) => a + b, 0) / r.steps.length : 0;
  const tip = !sell && !r.asked ? "Taklifdan oldin 1-2 savol bering: kamchilik narxni tushirish uchun sabab bo'ladi." : !sell && r.firstPct != null && r.firstPct > 85 ? "Birinchi taklifni pastroqdan boshlang, taxminan 60-70%." : !sell && r.firstPct != null && r.firstPct < 50 ? "Juda past taklif sotuvchini xafa qiladi. 60-70% dan boshlang." : sell && r.firstPct != null && r.firstPct < 105 ? "Sotishda birinchi narxni biroz yuqoridan ayting, keyin kichik qadamlar bilan tushing." : avgStep > 10 ? "Qadamlarni kichikroq qiling. Katta qadam yana tushishingiz mumkinligini bildiradi." : r.over ? "Chegarangizni oldindan yozing va undan o'tmang. Kerak bo'lsa muloyim keting." : "Yaxshi. Bozorda yoki do'konda bitta haqiqiy chegirma so'rab ko'ring.";
  return { L, tip };
};
A.time = r => {
  const L = [`${r.ok} / ${r.n} ish bajarildi.`];
  if (r.err != null) L.push(`Vaqt taxmini o'rtacha ${Math.round(r.err * 100)}% xato. Rejada ${r.est} daqiqa edi, bajarilganlarga ${r.act} daqiqa ketdi.`);
  const tip = r.ok < r.n ? "Ertaga eng muhim ishni birinchi qiling, qolganlari keyin." : r.err != null && r.err > .4 ? "Ishlar o'ylaganingizdan uzoqroq yoki qisqaroq bo'lyapti. Taxminga yarimini qo'shib yozing." : "Yaxshi kun. Ertaga ham 3 ta ish bilan boshlang.";
  return { L, tip };
};

Z.analyze = (r) => {
  const f = { link: A.words, words: A.words, palace: A.palace, digits: A.digits, faces: A.faces, digitsFaces: A.digitsFaces, scene: A.quiz, person: A.quiz, changed: A.changed, math: A.math, breath: A.breath, deep: A.deep, room: A.room, roomScene: A.room, order: A.order, sudoku: A.sudoku, look: A.look, people: A.look, recall: A.recall, pause: A.pause, no: A.no, voice: A.voice, pressure: A.pressure, talk: A.talk, control: A.control, nego: A.nego, time: A.time }[r.k];
  try { return f ? f(r) : null; } catch (e) { return null; }
};

/* 0..1 score for any result, null when it can't be judged */
Z.score = r => {
  if (!r) return null;
  const q = (a, b) => b ? Math.max(0, Math.min(1, a / b)) : null;
  switch (r.k) {
    case 'breath': return r.cycles != null ? (r.cycles + (r.miss || 0) ? q(r.cycles, r.cycles + r.miss) : null) : null;
    case 'deep': return r.v == 3 ? (r.p != null ? r.p : Z.deepScore ? Z.deepScore(r) : null) : r.probes ? q(r.on, r.probes) : null;
    case 'look': case 'people': return r.v == 3 ? (r.p != null ? r.p : Z.lookScore ? Z.lookScore(r) : null) : r.goal ? q(r.ok, r.goal) : null;
    case 'room': return r.total ? q(r.ok, r.total) : r.goal ? q(r.ok, r.goal) : null;
    case 'roomScene': return q(r.ok, r.total);
    case 'scene': case 'person': case 'faces': case 'math': return q(r.ok, r.of);
    case 'changed': return q(Math.max(0, r.found - (r.wrong || 0)), r.of || 3);
    case 'link': return r.later != null ? q(r.later, r.n) : null;
    case 'words': case 'palace': case 'digits': case 'order': case 'recall': return q(r.ok, r.n);
    case 'digitsFaces': return r.n && r.of ? (r.d / r.n + r.f / r.of) / 2 : null;
    case 'sudoku': return r.solved ? 1 : 0;
    case 'pause': return r.v == 2 ? (r.p != null ? r.p : Z.pauseScore ? Z.pauseScore(r) : q(r.ok, r.n)) : q(r.ok, r.n);
    case 'no': case 'talk': return q(r.ok, r.n);
    case 'pressure': return q(r.ok, r.of);
    case 'control': return r.go && r.nogo ? .7 * (1 - r.fa / r.nogo) + .3 * (r.hits / r.go) : null;
    case 'voice': case 'nego': case 'time': return r.p != null ? r.p : null;
  }
  return null;
};
}
