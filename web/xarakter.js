/* Ziyrak: xarakter yo'li. Har kuni 5-10 daqiqa: haftaning mavzusi (8 ko'nikma navbat bilan), kichik jasorat va kundalik.
   Ilova o'lchay oladigan narsani o'zi o'lchaydi; faqat o'zingiz bila oladigan narsani (jasorat, ko'zga qarash, hayotdagi suhbat) o'zingiz belgilaysiz. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const R = Z.RUN;
const now = () => Date.now();
const norm = s => String(s || '').toLowerCase().replace(/[’ʻʼ`‘]/g, "'").replace(/\s+/g, ' ').trim();
const words = s => norm(s).replace(/[^\p{L}\p{N}' -]/gu, ' ').split(' ').filter(Boolean);
Z.xNorm = norm; Z.xWords = words;

/* ---------- the 8 weekly focus skills ---------- */
Z.XS = [
  { id: 'xPause', key: 'pause', t: "O'ylab javob", s: "javobdan oldin to'xtash", img: 'i-taymer', ic: 'pause', life: "Bugun 3 marta javob berishdan oldin 2 soniya to'xtang." },
  { id: 'xNo', key: 'no', t: 'Qisqa rad etish', s: "bahonasiz «yo'q»", img: 'i-qulf', ic: 'x', life: "Bugun bitta keraksiz so'rovga qisqa, bahonasiz «yo'q» deng." },
  { id: 'xVoice', key: 'voice', t: 'Ovoz va qomat', s: 'sekin, aniq, tik', img: 'i-odam', ic: 'user', life: "Bitta suhbatda sekinroq gapiring, yelkangizni tik tuting va gap oxirida ko'zga qarang." },
  { id: 'xTalk', key: 'talk', t: 'Muloqot', s: 'ochiq savol va qaytarish', img: 'i-eslatma', ic: 'bell', life: "Bitta suhbatda 3 ta ochiq savol bering va bir marta «ya'ni...» deb qaytaring." },
  { id: 'xControl', key: 'control', t: "O'zini boshqarish", s: "to'xtash va istakni kuzatish", img: 'i-diqqat', ic: 'target', life: "Telefonni qo'lga olish istagi kelganda bir marta 90 soniya kuting." },
  { id: 'xTime', key: null, t: 'Intizom va vaqt', s: '3 ish, vaqti bilan', img: 'i-kalendar', ic: 'cal', life: "Ertalab yozgan 3 ishingizni kechgacha bajaring." },
  { id: 'xPressure', key: 'pressure', t: 'Bosimga tayyorgarlik', s: 'quti nafas va vaqt bosimi', img: 'i-nafas', ic: 'wind', life: "Ertangi qiyin vaziyat uchun «agar ... bo'lsa, men ...» rejasini tuzing va ichingizda takrorlang." },
  { id: 'xNego', key: 'nego', t: 'Muzokara va sotish', s: 'savdolashish', img: 'i-xarid', ic: 'swap', life: "Do'kon yoki bozorda bitta narsaga muloyim chegirma so'rang." }
];
Z.xFocus = week => Z.XS[((Math.max(1, week) - 1) % Z.XS.length)];

/* ---------- short lessons for each focus skill ---------- */
Z.XLESSONS = {
  pause: { t: "O'ylab javob berish", img: 'i-taymer', cards: [
    ['Nega to\'xtash kerak', "Tez javob ko'pincha birinchi tuyg'u. 2-3 soniyalik to'xtash javobni tuyg'udan fikrga o'tkazadi va siz xotirjam ko'rinasiz."],
    ['Qanday to\'xtash', "Savolni eshiting, bir marta sekin nafas oling va ichingizda «nima demoqchiman?» deb so'rang. Keyin bitta gap bilan boshlang."],
    ['Chegarasi', "6 soniyadan uzoq jimlik suhbatni sovitadi. Kerak bo'lsa ayting: «Yaxshi savol, bir o'ylab olay»."]],
    ex: "Savol: «Nega kechikdingiz?» Nafas... «Yo'lda tirbandlik bo'ldi, keyingi safar 15 daqiqa oldin chiqaman.»" },
  no: { t: "Qisqa «yo'q»", img: 'i-qulf', cards: [
    ['Bahona zaiflashtiradi', "Har bahona muhokamaga eshik ochadi: «chunki band edim» desangiz, «unda ertaga-chi?» deyishadi. Qisqa «yo'q» hurmatliroq."],
    ['Formula', "Bir gap: «Yo'q, bu safar qila olmayman.» Xohlasangiz bitta muqobil: «Lekin ertaga 10 daqiqa yordam bera olaman.»"],
    ['Qayta so\'rashsa', "Yangi sabab o'ylab topmang. Xuddi o'sha gapni muloyim takrorlang. Bu «singan plastinka» usuli."]],
    ex: "«Qarz berib tur.» → «Yo'q, qarz bermayman. Boshqa narsada yordam bera olaman.»" },
  voice: { t: 'Ovoz va qomat', img: 'i-odam', cards: [
    ['Tezlik', "Hayajonlanganda odam tezlashadi. Daqiqasiga 100-140 so'z tinglovchiga eng tushunarli. Ilova o'qish tezligingizni o'lchaydi."],
    ['To\'xtashlar', "Har gap oxirida qisqa to'xtang. To'xtash ishonch belgisi, «eee» esa shoshilish belgisi."],
    ['Qomat va ko\'z', "Yelkani orqaga, iyakni to'g'ri tuting, oyoqlar yerda. Gap oxirida suhbatdoshning ko'ziga qarang, gap boshida qarash shart emas."]],
    ex: "Ko'zgu oldida o'qing: har gap oxirida ko'zingizga qarang va 1 soniya to'xtang." },
  talk: { t: 'Muloqot: ochiq savol', img: 'i-eslatma', cards: [
    ['Yopiq va ochiq', "«Yoqdimi?» savoliga «ha» deyishadi va suhbat tugaydi. «Nimasi yoqdi?» savoli hikoya boshlatadi."],
    ['Ochiq so\'zlar', "Qanday, nima, nega, qaysi, qachon, qayerda, kim bilan. «-mi» bilan tugaydigan savollar odatda yopiq."],
    ['Qaytarish va his', "«Ya'ni siz ... demoqchisiz» deb qaytaring. Keyin hisni nomlang: «Bundan xursand bo'lgandirsiz». Odam tushunilganini his qiladi."]],
    ex: "«Yangi ishga kirdim.» → «Qanday ish? Birinchi kun nima bo'ldi?»" },
  control: { t: "O'zini boshqarish", img: 'i-diqqat', cards: [
    ['Istak to\'lqin', "Istak (telefon, jahl, shirinlik) to'lqindek ko'tariladi va 1-2 daqiqada pasayadi. Unga ergashmasdan kuzatish mumkin."],
    ['90 soniya', "Istak kelganda «To'xta» taymerini yoqing, nafasni kuzating va istakning kuchini sezing. Ko'pincha u o'tib ketadi."],
    ["To'xtash o'yini", "Yashil belgida bosasiz, qizilda bosmaysiz. Ilova shoshib bosishlarni sanaydi. Bu tormoz mushagini mashq qiladi."]],
    ex: "Jahl chiqdi → 90 soniya → keyin javob. Odatda javob yumshoqroq bo'ladi." },
  time: { t: 'Intizom va vaqt', img: 'i-kalendar', cards: [
    ['3 ta ish', "Kunda 3 ta muhim ishni tanlang. Ko'p reja bajarilmaydi, 3 tasi bajariladi."],
    ['Vaqtini yozing', "Har ishga qancha daqiqa ketishini taxmin qiling. Kechqurun haqiqiy vaqtni yozasiz va taxmin aniqlashadi."],
    ['Boshlash', "Eng qiyin ishni birinchi qiling. Boshlash qiyin, davom ettirish oson."]],
    ex: "1) Hisobot, 60 daqiqa. 2) Qo'ng'iroq, 10 daqiqa. 3) Sport, 30 daqiqa." },
  pressure: { t: 'Bosimga tayyorgarlik', img: 'i-nafas', cards: [
    ['Bosim nima qiladi', "Vaqt bosimida yurak tezlashadi va oddiy xatolar ko'payadi. Maqsad bosimni yo'qotish emas, unda ham aniq ishlash."],
    ['Quti nafas', "4 soniya nafas olish, 4 ushlash, 4 chiqarish, 4 ushlash. 3 marta takrorlash tanani tinchlantiradi."],
    ['Oldindan reja', "«Agar savolni bilmasam, men nafas olib, bilganimdan boshlayman.» Oldindan aytilgan reja bosimda o'zi ishlaydi."]],
    ex: "Ilova avval xotirjam, keyin vaqt bosimida test beradi va farqni ko'rsatadi." },
  nego: { t: 'Muzokara va sotish', img: 'i-xarid', cards: [
    ['Avval savol', "Narx aytishdan oldin so'rang: nega bu narx? kamchiligi bormi? Har kamchilik narxni tushirish uchun sabab."],
    ['Birinchi taklif', "Xaridor bo'lsangiz past, lekin kulgili emas (taxminan 60-70%) boshlang. Juda past taklif sotuvchini xafa qiladi."],
    ['Kichik qadamlar va ketish', "Narxni kichik qadamlar bilan oshiring. Chegarangizdan oshsa, muloyim keting: ko'pincha sotuvchi chaqirib qoladi."]],
    ex: "«1 200 000.» → «Zangi bor ekan. 800 000 bersam bo'ladimi?»" }
};

/* ---------- helpers ---------- */
const S = () => Z.S();
const dayX = k => { const d = S().days[k] || (S().days[k] = { c: {}, res: [] }); d.x = d.x || {}; return d; };
const saveDay = (k, d) => { d.ts = now(); Z.save('day', k); };
const xIntro = (P, L, img, ic, text, go, onGo, extra = '') => P.set(Z.dIntro(img, ic, text, go, L, extra), el => $('#go', el).onclick = onGo);
const fmtSum = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
Z.fmtSum = fmtSum;

/* ============ 1. pause before answering ============ */
const PQ = {
  easy: ["Bugun ertalab nima qildingiz va nega aynan shunday?", "Eng yoqtirgan faslingiz qaysi va nima uchun?", "Bo'sh vaqtingizda nima qilishni yoqtirasiz?", "Bolaligingizdagi eng yaxshi xotirangiz qaysi?", "Qaysi shaharga borishni xohlardingiz va nega?", "Kecha nima yangilik bilib oldingiz?", "Do'stingizda qaysi fazilatni qadrlaysiz?", "Sizni nima tez xursand qiladi?", "Oxirgi o'qigan kitobingiz yoki ko'rgan kinongiz qaysi?", "Ertaga eng muhim ishingiz nima?"],
  opinion: ["Telefon odamlarni yaqinlashtiradimi yoki uzoqlashtiradimi?", "Maktabda qaysi fan eng kerakli va nima uchun?", "Pul baxt keltiradimi?", "Odamni birinchi taassurotga qarab baholash to'g'rimi?", "Qaysi kasb kelajakda yo'qolishi mumkin?", "Kitob o'qish yoki video ko'rish, qaysi biri foydaliroq?", "Do'stga achchiq haqiqatni aytish kerakmi?", "Yaxshi rahbar qanday bo'lishi kerak?", "Shaharda yashagan yaxshimi yoki qishloqda?", "Omad muhimmi yoki mehnat?"],
  tough: ["Nega bu ishni hali tugatmadingiz?", "Sizning eng katta kamchiligingiz nima?", "Nega aynan sizni tanlashimiz kerak?", "O'tgan safar va'dangizni bajarmadingiz, nega?", "Bu safar ham noto'g'ri qilgan bo'lsangiz-chi?", "Nega boshqalar sizdan yaxshiroq natija ko'rsatdi?", "Bu fikringiz juda sodda emasmi?", "Agar xato qilganingizni bilsangiz, nima qilasiz?", "Nima uchun sizga ishonishim kerak?", "Bu pulni qanday qaytarasiz?"]
};
R.xPause = (P, c) => {
  const L = Z.lvl('pause', c), st = L.step, qs = Z.sample(PQ[st.q], 6), lim = st.lim || 0;
  P.title(c.kick || 'Xarakter yo\'li', "O'ylab javob");
  P.busy = () => false;
  xIntro(P, L, 'i-taymer', 'pause', `${qs.length} ta savol chiqadi. Har birini o'qing, sekin nafas oling, 2-3 soniya o'ylang va «Gapiraman» ni bosib, javobni ovoz chiqarib ayting.${lim ? ` Har javobga ${lim} soniya.` : ''} Ilova to'xtashingizni o'lchaydi.`, 'Boshlash', () => ask(0));
  const log = [];
  function ask(i) {
    P.busy = () => true;
    if (i >= qs.length) return finish();
    const t0 = now();
    P.set(`<div class="qdots">${qs.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div><div class="qnum">${i + 1}-savol, ${qs.length} tadan</div>
    <h2 class="disp q">${esc(qs[i])}</h2><div class="pausering" id="pr"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="pr0"/><circle cx="60" cy="60" r="52" class="pr1" id="pr1"/></svg><b class="num" id="pt">0,0</b><span>o'ylang</span></div>
    <button class="cta" id="sp">Gapiraman</button>`, el => {
      const pt = $('#pt', el), pr1 = $('#pr1', el), ring = $('#pr', el);
      const tk = P.every(() => { const s = (now() - t0) / 1000; pt.textContent = s.toFixed(1).replace('.', ','); pr1.style.strokeDashoffset = 327 * (1 - Math.min(1, s / 3)); ring.classList.toggle('ok', s >= 2 && s <= 6); ring.classList.toggle('long', s > 6); }, 100);
      $('#sp', el).onclick = () => {
        P.clear(tk); const pause = now() - t0, t1 = now();
        const fb = pause < 2000 ? ['warn', 'Shoshildingiz. Keyingisida 2 soniya kuting'] : pause > 6000 ? ['warn', "Biroz uzoq o'yladingiz. 2-4 soniya yetarli"] : ['good', "Yaxshi to'xtash"];
        Z.buzz(pause < 2000 || pause > 6000 ? [30, 40, 30] : 15);
        P.set(`<div class="qnum">${i + 1}-savol</div><h2 class="disp q">${esc(qs[i])}</h2><p class="phase2 ${fb[0]}">${fb[1]}: ${(pause / 1000).toFixed(1).replace('.', ',')} s</p>
        <div class="speak"><i></i><i></i><i></i><b class="num" id="st">${lim ? Z.msS(lim) : '0:00'}</b><span>Ovoz chiqarib javob bering</span></div><button class="cta lil" id="dn">Tugatdim</button>`, el2 => {
          let ended = false;
          const end = () => { if (ended) return; ended = true; P.clear(t2); log.push({ pause, len: now() - t1, over: lim && now() - t1 >= lim * 1000 ? 1 : 0 }); ask(i + 1); };
          const t2 = P.every(() => { const s = (now() - t1) / 1000; $('#st', el2).textContent = Z.msS(lim ? Math.max(0, lim - s) : s); if (lim && s >= lim) { Z.buzz(60); end(); } }, 250);
          $('#dn', el2).onclick = end;
        });
      };
    });
  }
  function finish() {
    const ok = log.filter(x => x.pause >= 2000 && x.pause <= 6000).length, fast = log.filter(x => x.pause < 2000).length, slow = log.filter(x => x.pause > 6000).length;
    const avg = log.reduce((a, x) => a + x.pause, 0) / log.length, len = log.reduce((a, x) => a + x.len, 0) / log.length;
    const r = { k: 'pause', n: log.length, ok, fast, slow, avgPause: Math.round(avg), avgLen: Math.round(len), short: log.filter(x => x.len < 4000).length, q: st.q };
    P.finish(Z.lvDone(r, L, ok / log.length));
  }
};

/* ============ 2. a short no ============ */
const NOQ = [
  ["Hamkasbingiz", "Bugun mening o'rnimga kechki navbatchilikda qolib bera olasanmi?"], ["Do'stingiz", "Ertaga ertalab soat 6 da aeroportga olib borib qo'ya olasanmi?"],
  ["Qo'shningiz", "Mashinangizni bir haftaga berib turing."], ["Sotuvchi", "Bu kartaga obuna bo'ling, birinchi oy bepul."],
  ["Tanishingiz", "Menga 2 million qarz berib tur, keyin qaytaraman."], ["Guruhdoshingiz", "Uy vazifamni sen ham yozib ber."],
  ["Qarindoshingiz", "Shu shanba to'yda kun bo'yi yordam berib tur."], ["Hamkasbingiz", "Bu hisobotni bugun kechgacha sen tayyorlab qo'y."],
  ["Do'stingiz", "Bugun kechasi soat 2 gacha o'yin o'ynaymiz, kel."], ["Tanishingiz", "Mening biznesimga 5 million qo'sh, foyda katta bo'ladi."],
  ["Qo'ng'iroq qilgan odam", "Sizga maxsus taklif bor, hoziroq 10 daqiqa gaplashamiz."], ["Rahbaringiz", "Shu dam olish kuni ham ishga chiqib turing."]
];
const PUSH = ["Iltimos, faqat bir marta!", "Boshqa hech kimga ishonolmayman-da.", "Nega? Qanaqa ishing bor o'zi?", "Yo'q dema, juda kerak!", "Bir oz vaqt topilib qolar?", "Men senga doim yordam berganman-ku...", "Xafa qilding meni.", "Hamma rozi bo'ldi, faqat sen qolding."];
const NO_RE = /(^|[\s,.!])(yo'q|yoq|bo'lmaydi|bo'lmas|kerak emas|mumkin emas|rozi emasman|imkonim yo'q|iloji yo'q|qila olmayman|bera olmayman|kela olmayman|bora olmayman|chiqa olmayman|qololmayman|qola olmayman)([\s,.!]|$)|\S+(mayman|maymiz|olmayman|masman|mayapman)([\s,.!]|$)/;
const EXC = ['chunki', 'sababi', 'negaki', 'shuning uchun', 'kechirasiz', 'kechir', 'uzr', 'afsuski', 'afsus', 'aslida', 'qarang', 'bilasizmi', 'bilasanmi', 'band edim', 'bandman', 'ishim bor'];
const HEDGE = ['balki', 'ehtimol', 'harakat qilaman', "ko'raman", "o'ylab ko'raman", 'bilmadim', 'qandaydir', 'keyinroq', 'imkon bo\'lsa', 'vaqtim bo\'lsa', 'qarab turaman'];
Z.noCheck = text => {
  const t = norm(text), w = words(text), wn = w.length;
  const only = a => a.filter(x => !a.some(y => y != x && y.includes(x)));
  const no = NO_RE.test(' ' + t + ' '), exc = only(EXC.filter(x => t.includes(x))), hedge = only(HEDGE.filter(x => t.includes(x)));
  const good = no && wn >= 1 && wn <= 14 && exc.length <= 1 && !hedge.length;
  return { no, wn, exc, hedge, good };
};
R.xNo = (P, c) => {
  const L = Z.lvl('no', c), st = L.step, items = Z.sample(NOQ, 5), lim = st.lim || 0;
  P.title(c.kick || "Xarakter yo'li", 'Qisqa rad etish');
  P.busy = () => false;
  xIntro(P, L, 'i-qulf', 'x', `${items.length} ta so'rov chiqadi. Har biriga yozma ravishda qisqa «yo'q» deng: 1 gap, bahonasiz.${st.push ? ` Ba'zilari qayta so'raydi, «yo'q» ni muloyim takrorlang.` : ''} Ilova so'zlar, bahona va «balki» kabi noaniq so'zlarni sanaydi.`, 'Boshlash', () => one(0));
  const log = [];
  function one(i, push = 0, from = null) {
    P.busy = () => true;
    if (i >= items.length) return finish();
    const [who, ask] = items[i], line = push ? Z.pick(PUSH) : ask, t0 = now();
    P.set(`<div class="qdots">${items.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div>
    <div class="bubble"><b>${esc(who)}</b><p>${esc(line)}</p></div>${push ? `<p class="mut center">Qayta so'rayapti. Yangi bahona to'qimang.</p>` : ''}
    <textarea id="ta" rows="3" placeholder="Masalan: Yo'q, bu safar qila olmayman." autocapitalize="sentences"></textarea>
    ${lim ? `<div class="drain"><span class="fill" id="dr"></span><span>Javob vaqti</span><b class="num" id="cl">${Z.msS(lim)}</b></div>` : ''}
    <button class="cta" id="ok" style="margin-top:12px">Javob berish</button>`, el => {
      const ta = $('#ta', el); setTimeout(() => ta.focus(), 300);
      let sent = false;
      const send = () => {
        if (sent) return; sent = true;
        const v = ta.value.trim(), ch = Z.noCheck(v), r1 = { ...ch, push, ms: now() - t0, timeout: !v ? 1 : 0 };
        log.push(r1);
        const tags = [ch.no ? ['ok', "aniq «yo'q» bor"] : ['no', "aniq «yo'q» yo'q"], ch.wn <= 14 ? ['ok', `${ch.wn} so'z`] : ['no', `${ch.wn} so'z, uzun`], ...ch.exc.map(x => ['no', `bahona: ${x}`]), ...ch.hedge.map(x => ['no', `noaniq: ${x}`])];
        P.set(`<div class="bubble"><b>${esc(who)}</b><p>${esc(line)}</p></div><div class="bubble me ${ch.good ? 'good' : 'bad'}"><b>Siz</b><p>${esc(v || '(javob yo\'q)')}</p></div>
        <div class="tags">${tags.map(([k, t]) => `<span class="${k}">${esc(t)}</span>`).join('')}</div>
        ${ch.good ? '' : `<div class="tip">${svg('spark', 2, 18)}<span>Namuna: «Yo'q, bu safar qila olmayman.» Kerak bo'lsa bitta muqobil qo'shing.</span></div>`}
        <button class="cta" id="nx" style="margin-top:14px">Davom etish</button>`, el2 => {
          if (ch.good) Z.ping(990, .1); else Z.buzz([30, 40, 30]);
          $('#nx', el2).onclick = () => push < (st.push || 0) && v ? one(i, push + 1) : one(i + 1);
        });
      };
      $('#ok', el).onclick = () => { if (!ta.value.trim()) return Z.shake(ta); send(); };
      if (lim) Z.drainTimer(P, el, lim, send);
    });
  }
  function finish() {
    const ok = log.filter(x => x.good).length, n = log.length;
    const r = { k: 'no', n, ok, noMiss: log.filter(x => !x.no).length, exc: log.reduce((a, x) => a + x.exc.length, 0), hedge: log.reduce((a, x) => a + x.hedge.length, 0), long: log.filter(x => x.wn > 14).length, avgW: Math.round(log.reduce((a, x) => a + x.wn, 0) / n * 10) / 10, held: log.filter(x => x.push && x.good).length, pushes: log.filter(x => x.push).length };
    P.finish(Z.lvDone(r, L, ok / n));
  }
};

/* ============ 3. voice and posture ============ */
const VT = {
  s: ["Har kuni ertalab derazani ochaman va bir necha daqiqa tashqariga qarayman. Daraxtlar, qushlar va o'tib ketayotgan odamlar kun qanday boshlanayotganini aytib turadi. Shoshilmasdan qarash meni xotirjam qiladi.",
    "Yaxshi suhbat savoldan boshlanadi. Biz gapirishni yaxshi ko'ramiz, lekin tinglashni kamroq o'rganamiz. Bugun bitta odamni oxirigacha tinglab ko'ring va farqini sezing.",
    "Sekin gapirgan odamni tinglash oson. Har gapdan keyin qisqa to'xtash fikrni tartibga soladi. Tinglovchi ham shu paytda eshitganini tushunib oladi."],
  m: ["Toshkentning eski mahallalarida tor ko'chalar ko'p. Kunduzi u yerda bolalar o'ynaydi, keksalar choyxonada suhbatlashadi. Har bir darvoza ortida o'z hikoyasi bor. Kimdir non yopadi, kimdir gul o'stiradi, kimdir esa kun bo'yi kitob o'qiydi. Shu ko'chalarda yurganda vaqt sekinlashgandek tuyuladi, odam esa atrofga diqqat bilan qaray boshlaydi.",
    "Ishonchli odam baland ovozda gapirmaydi. U sekin va aniq gapiradi, gap oxirida to'xtaydi va suhbatdoshining ko'ziga qaraydi. Uning yelkalari tik, qo'llari esa tinch. Bu narsalar tug'ma emas, ularni har kuni ozgina mashq qilib o'rganish mumkin. Birinchi haftada qiyin tuyuladi, keyin esa odatga aylanadi.",
    "Kechqurun kunni yakunlash uchun uchta savol bering: bugun nima bo'ldi, nimani his qildim va ertaga nimani boshqacha qilaman. Javoblar qisqa bo'lsin. Bir oydan keyin bu yozuvlarni o'qisangiz, o'zingizda qanchalik o'zgarish bo'lganini ko'rasiz. Kichik yozuvlar katta xulosalarga olib keladi."],
  l: ["Muzokara ko'pincha narxdan boshlanmaydi, savoldan boshlanadi. Yaxshi xaridor avval mahsulot haqida so'raydi: qachon olingan, kamchiligi bormi, nega sotilyapti. Har bir javob unga ma'lumot beradi. Keyin u birinchi taklifni o'ylab aytadi: juda past emas, lekin sotuvchining narxidan sezilarli kam. Sotuvchi qarshi taklif bersa, xaridor shoshilmaydi va kichik qadamlar bilan oshiradi. Agar narx chegaradan oshsa, u muloyim xayrlashadi. Ko'pincha aynan shu paytda sotuvchi uni chaqirib qoladi va kelishuv bo'ladi.",
    "Bosim ostida odamning fikri torayadi. Yurak tez uradi, nafas qisqaradi, oddiy narsalar ham esdan chiqadi. Sportchilar va uchuvchilar bunga oldindan tayyorlanadi. Ular qiyin vaziyatni ko'p marta tasavvur qiladi va har biriga oddiy reja tuzadi: agar shunday bo'lsa, men buni qilaman. Bundan tashqari ular nafasni boshqarishni o'rganadi. To'rt soniya nafas olish, to'rt soniya ushlash va to'rt soniya chiqarish tanani tinchlantiradi. Natijada haqiqiy bosim kelganda ular xotirjamroq va aniqroq harakat qiladi."]
};
const VTOPIC = ["O'zingiz yashaydigan shahar yoki qishloq haqida gapiring.", "Eng yaxshi ko'rgan ishingiz haqida gapiring.", "Bir yil ichida o'rgangan muhim narsangiz haqida gapiring.", "Do'stingizga bitta foydali kitob yoki kinoni tavsiya qiling.", "Ertangi kuningiz qanday o'tishini aytib bering."];
async function micStart() {
  try {
    if (window.__NOMIC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    let late = false;
    const ask = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const stream = await Promise.race([ask, new Promise(r => setTimeout(() => { late = true; r(null); }, 9000))]);
    if (!stream) { ask.then(st => st.getTracks().forEach(t => t.stop())).catch(() => {}); return null; }
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an);
    const buf = new Float32Array(an.fftSize), frames = []; let rec = null; const chunks = [];
    try { rec = new MediaRecorder(stream); rec.ondataavailable = e => e.data && e.data.size && chunks.push(e.data); rec.start(); } catch (e) { rec = null; }
    const iv = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; frames.push(Math.sqrt(s / buf.length)); }, 50);
    let done = false;
    const stop = () => new Promise(res => {
      if (done) return res({ frames, url: null }); done = true; clearInterval(iv);
      const end = () => { stream.getTracks().forEach(t => t.stop()); try { ac.close(); } catch (e) {} res({ frames, url: chunks.length ? URL.createObjectURL(new Blob(chunks, { type: (rec && rec.mimeType) || 'audio/webm' })) : null }); };
      if (rec && rec.state != 'inactive') { rec.onstop = end; try { rec.stop(); } catch (e) { end(); } } else end();
    });
    return { stop, level: () => frames.length ? frames[frames.length - 1] : 0 };
  } catch (e) { return null; }
}
Z.voiceStats = frames => {
  if (!frames || frames.length < 20) return null;
  const sorted = frames.slice().sort((a, b) => a - b), floor = Math.max(1e-4, sorted[Math.floor(sorted.length * .15)]);
  const thr = Math.max(floor * 3, .006), sp = frames.map(v => v > thr);
  const first = sp.indexOf(true), last = sp.lastIndexOf(true);
  if (first < 0) return { speechSec: 0, ratio: 0, pauses: 0, longP: 0, db: -99, cv: 0 };
  let pauses = 0, longP = 0, run = 0;
  for (let i = first; i <= last; i++) { if (!sp[i]) run++; else { if (run >= 10) pauses++; if (run >= 40) longP++; run = 0; } }
  const sf = frames.filter((v, i) => sp[i]), mean = sf.reduce((a, b) => a + b, 0) / sf.length, sd = Math.sqrt(sf.reduce((a, b) => a + (b - mean) ** 2, 0) / sf.length);
  return { speechSec: Math.round((last - first + 1) * 5) / 100, ratio: Math.round(sf.length / (last - first + 1) * 100) / 100, pauses, longP, db: Math.round(20 * Math.log10(mean)), cv: Math.round(sd / mean * 100) / 100 };
};
R.xVoice = (P, c) => {
  const L = Z.lvl('voice', c), st = L.step, free = st.t == 'free', text = free ? '' : Z.pick(VT[st.t]), topic = Z.pick(VTOPIC), wn = free ? 0 : words(text).length;
  let url = null; P.cleanup(() => { if (url) URL.revokeObjectURL(url); });
  P.title(c.kick || "Xarakter yo'li", 'Ovoz va qomat');
  P.busy = () => false;
  const checks = [['sh', 'Yelkalar orqaga, tik'], ['ch', "Iyak to'g'ri, bosh tik"], ['ft', 'Oyoqlar yerda, qo\'llar tinch']];
  P.set(`${Z.dIntro('i-odam', 'user', free ? `1 daqiqa mavzu bo'yicha gapirasiz: ${esc(topic)} Ilova to'xtashlar va ovoz barqarorligini o'lchaydi.` : `${wn} so'zli matnni ovoz chiqarib, sekin va aniq o'qiysiz. Ilova tezlikni (daqiqasiga so'z) va ovoz barqarorligini o'lchaydi. Ko'zgu oldida o'qisangiz, gap oxirlarida ko'zingizga qarang.`, 'Boshlash', L, `<div class="card"><div class="kick">Avval qomat</div>${checks.map(([k, t]) => `<label class="chk"><input type="checkbox" data-c="${k}"><span>${t}</span></label>`).join('')}</div><p class="mut center" style="margin-top:8px">Ovoz yozuvi faqat shu telefonda qoladi va hech qayerga yuborilmaydi.</p>`)}`, el => {
    $('#go', el).onclick = () => { const post = $$('[data-c]', el).filter(x => x.checked).length; go(post); };
  });
  async function go(post) {
    P.busy = () => true;
    P.set(`<p class="sub center">Mikrofon tayyorlanmoqda...</p>`);
    const mic = await micStart();
    const lim = free ? 60 : 0, t0 = now();
    P.set(`<div class="drain"><span class="fill" id="dr" style="transform:scaleX(0)"></span><span>${mic ? 'Yozilmoqda' : "Mikrofonsiz: vaqt o'lchanadi"}</span><b class="num" id="cl">${free ? '1:00' : '0:00'}</b></div>
    ${mic ? '<div class="vmeter"><i id="vm"></i></div>' : ''}
    ${free ? `<div class="card"><div class="kick">Mavzu</div><p style="margin-top:4px">${esc(topic)}</p></div>` : `<div class="rtext">${esc(text)}</div>`}
    <button class="cta" id="dn" style="margin-top:14px">Tugatdim</button>`, el => {
      const vm = $('#vm', el);
      const tk = P.every(() => { const s = (now() - t0) / 1000; $('#cl', el).textContent = Z.msS(lim ? Math.max(0, lim - s) : s); if (vm && mic) vm.style.transform = `scaleX(${Math.min(1, mic.level() * 8)})`; if (lim && s >= lim) end(); }, 100);
      let ended = false;
      async function end() {
        if (ended) return; ended = true; P.clear(tk);
        const sec = (now() - t0) / 1000, res = mic ? await mic.stop() : null, vs = res ? Z.voiceStats(res.frames) : null;
        url = res && res.url;
        const talk = vs && vs.speechSec > Math.max(3, sec * .4) ? vs.speechSec : sec, wpm = free ? null : Math.round(wn / (talk / 60));
        after({ sec: Math.round(sec), wpm, vs, post, mic: mic ? 1 : 0 });
      }
      $('#dn', el).onclick = end;
      P.cleanup(() => { if (!ended && mic) mic.stop(); });
    });
  }
  function after(m) {
    P.set(`<h2 class="disp">Ko'zga qarash</h2><p class="sub" style="margin:6px 0 12px">O'qiyotganda gap oxirlarida ko'zguga yoki tasavvurdagi tinglovchiga qaradingizmi?</p>
    <div class="opts">${[['2', "Ha, ko'pincha"], ['1', "Ba'zan"], ['0', 'Kam yoki umuman']].map(([v, t]) => `<button class="opt" data-e="${v}">${t}</button>`).join('')}</div>
    ${url ? `<div class="card"><div class="kick">Yozuvingiz</div><audio controls src="${url}" style="width:100%;margin-top:8px"></audio></div>` : ''}`, el => {
      $$('[data-e]', el).forEach(b => b.onclick = () => {
        const eye = +b.dataset.e, vs = m.vs;
        const speed = m.wpm == null ? (vs ? Math.min(1, vs.ratio / .7) : .6) : m.wpm >= 100 && m.wpm <= 140 ? 1 : Math.max(0, 1 - (m.wpm < 100 ? 100 - m.wpm : m.wpm - 140) / 50);
        const steady = vs ? Math.max(0, Math.min(1, 1.3 - vs.cv)) : null;
        const p = steady == null ? .6 * speed + .4 * ((m.post / 3 + eye / 2) / 2) : .45 * speed + .2 * steady + .35 * ((m.post / 3 + eye / 2) / 2);
        const r = { k: 'voice', t: st.t, n: wn, sec: m.sec, wpm: m.wpm, mic: m.mic, post: m.post, eye, ...(vs ? { pauses: vs.pauses, longP: vs.longP, db: vs.db, cv: vs.cv, ratio: vs.ratio } : {}) };
        P.finish(Z.lvDone(r, L, p));
      });
    });
  }
};

/* ============ 4. pressure: calm round, box breathing, timed round ============ */
const pMake = (t, n) => Array.from({ length: n }, () => {
  const R2 = Z.R; let a, b;
  if (t == 'add') { a = 12 + R2(70); b = 11 + R2(60); return { q: `${a} + ${b}`, r: a + b }; }
  if (t == 'sub') { a = 40 + R2(60); b = 11 + R2(a - 20); return R2(2) ? { q: `${a} − ${b}`, r: a - b } : { q: `${a} + ${b}`, r: a + b }; }
  a = 12 + R2(40); b = 3 + R2(7); return R2(3) ? { q: `${a} × ${b}`, r: a * b } : { q: `${a + b * 3} − ${b * 2}`, r: a + b };
});
R.xPressure = (P, c) => {
  const L = Z.lvl('pressure', c), st = L.step, N = 8, calm = pMake(st.t, N), hot = pMake(st.t, N);
  P.title(c.kick || "Xarakter yo'li", 'Bosimga tayyorgarlik');
  P.busy = () => false;
  xIntro(P, L, 'i-nafas', 'wind', `3 qism: ${N} ta misol shoshilmasdan, 48 soniya quti nafas, keyin ${N} ta misol vaqt bosimida (har biriga ${String(st.sec).replace('.', ',')} soniya). Ilova ikki natijani solishtiradi.`, 'Boshlash', () => round(calm, 0, c1 => breathe(() => round(hot, st.sec, c2 => plan(c1, c2)))));
  function round(set, limit, then) {
    P.busy = () => true;
    let i = 0, typed = '', ok = 0, q0 = now(), tms = 0, timeouts = 0, lock = false, timer = null;
    const kp = Z.keypad(k => { if (lock) return; if (k == '⌫') typed = typed.slice(0, -1); else if (k == '✓') { if (typed) answer(+typed == set[i].r); return; } else if (typed.length < 5) typed += k; draw(); });
    P.set(`<div class="row sp"><span class="mut" id="qn">${limit ? 'Vaqt bosimi' : 'Xotirjam'}, 1 / ${set.length}</span><b class="num" id="cl"></b></div>${limit ? '<div class="pbar"><i id="pb"></i></div>' : ''}<div class="prob" id="pr"></div><div class="ans" id="an"></div>${kp.html}`, el => {
      kp.mount(el); draw(); arm();
    });
    function draw() { const p = $('#pr'); if (!p) return; p.innerHTML = esc(set[i].q).replace(/([×+−])/, '<i>$1</i>'); $('#an').textContent = typed || ' '; $('#qn').textContent = `${limit ? 'Vaqt bosimi' : 'Xotirjam'}, ${i + 1} / ${set.length}`; }
    function arm() {
      q0 = now(); if (!limit) return;
      const pb = $('#pb'); if (pb) { pb.style.transition = 'none'; pb.style.transform = 'scaleX(1)'; requestAnimationFrame(() => requestAnimationFrame(() => { pb.style.transition = `transform ${limit}s linear`; pb.style.transform = 'scaleX(0)'; })); }
      let tick = 0; timer = P.every(() => { const l = limit - (now() - q0) / 1000; const cl = $('#cl'); if (cl) cl.textContent = Math.max(0, l).toFixed(1).replace('.', ','); if (Math.floor(l) != tick) { tick = Math.floor(l); Z.ping(1400, .03, 'square', .02); } if (l <= 0) { timeouts++; answer(false, true); } }, 100);
    }
    function answer(right, to) {
      if (lock) return; lock = true; if (timer) P.clear(timer);
      tms += now() - q0; if (right) ok++;
      const an = $('#an'); an.classList.add(right ? 'okk' : 'bad'); if (!right) { an.textContent = to ? `Vaqt tugadi → ${set[i].r}` : `${typed} → ${set[i].r}`; Z.buzz([30, 40, 30]); } else Z.ping(990, .08);
      P.later(() => { lock = false; an.classList.remove('okk', 'bad'); typed = ''; i++; if (i >= set.length) return then({ ok, of: set.length, ms: Math.round(tms / set.length), timeouts }); draw(); arm(); }, right ? 300 : 900);
    }
  }
  function breathe(then) {
    const ph = ['Nafas oling', 'Ushlang', 'Chiqaring', 'Ushlang'], total = 48, t0 = now();
    P.set(`<p class="sub center">Quti nafas: har bosqich 4 soniya. Yelkani bo'shating.</p><div class="boxb"><div class="bx" id="bx"></div><b class="disp" id="bp">Nafas oling</b><span class="num" id="bs">4</span></div>
    <div class="drain"><span class="fill" id="dr" style="transform:scaleX(1)"></span><span>Quti nafas</span><b class="num" id="cl">0:48</b></div><button class="linkbtn" id="sk">O'tkazib yuborish</button>`, el => {
      let last = -1;
      const tk = P.every(() => {
        const e = (now() - t0) / 1000, k = Math.floor(e / 4) % 4, sec = 4 - Math.floor(e % 4);
        $('#bp', el).textContent = ph[k]; $('#bs', el).textContent = sec; $('#cl', el).textContent = Z.msS(Math.max(0, total - e)); $('#dr', el).style.transform = `scaleX(${Math.max(0, 1 - e / total)})`;
        if (k != last) { last = k; $('#bx', el).className = 'bx s' + k; Z.buzz(12); }
        if (e >= total) { P.clear(tk); then(); }
      }, 200);
      $('#sk', el).onclick = () => { P.clear(tk); then(1); };
    });
  }
  function plan(c1, c2) {
    P.set(`<h2 class="disp">Ertangi qiyin vaziyat</h2><p class="sub" style="margin:6px 0 12px">Ixtiyoriy. Bitta reja yozing: «Agar ... bo'lsa, men ... qilaman».</p>
    <textarea id="ta" rows="3" placeholder="Agar savolni bilmasam, men nafas olib, bilganimdan boshlayman."></textarea><button class="cta" id="ok" style="margin-top:12px">Natijani ko'rish</button>`, el => {
      $('#ok', el).onclick = () => {
        const ifthen = $('#ta', el).value.trim().slice(0, 200);
        const r = { k: 'pressure', t: st.t, lim: st.sec, n: N, calm: c1.ok, calmMs: c1.ms, ok: c2.ok, of: c2.of, hotMs: c2.ms, timeouts: c2.timeouts, plan: ifthen ? 1 : 0, ifthen: ifthen || undefined };
        P.finish(Z.lvDone(r, L, c2.ok / c2.of));
      };
    });
  }
};

/* ============ 5. communication: open questions, paraphrase, naming feelings ============ */
const TS = ["Kecha yangi ishga kirdim.", "Dam olishda tog'ga bordim.", "Oxirgi paytda uyqum yaxshi emas.", "Akam chet elga o'qishga ketyapti.", "Bugun do'konda qiziq voqea bo'ldi.", "Yangi kitob o'qishni boshladim.", "Mashinam yana buzildi.", "Imtihondan yaxshi baho oldim.", "Boshqa shaharga ko'chishni o'ylayapman.", "Sport bilan shug'ullana boshladim.", "Rahbarim bilan jiddiy gaplashdim.", "Ukam bu yil maktabni bitiradi.", "Uyda ta'mir boshladik.", "Do'stim bilan urishib qoldim."];
const OPENW = ['qanday', 'qanaqa', 'nega', 'nimaga', 'nima', 'nimani', 'nimadan', 'nimasi', 'nimalar', 'qaysi', 'qachon', 'qayerda', 'qayerga', 'qayerdan', 'qayer', 'kim', 'kimga', 'kimning', 'kim bilan', 'qancha', 'qanchalik', 'necha', 'nechta', 'nechanchi', 'qay'];
const FEEL = ['xursand', 'quvon', 'xafa', 'tashvish', 'xavotir', 'charcha', 'asabiy', 'hayajon', "qo'rq", "g'urur", 'faxr', 'mamnun', 'zerik', 'yolg\'iz', 'umid', 'hayron', 'jahl', 'siqil', 'og\'ir', 'yengil', 'ranj', 'sevin', 'qiyin', 'ishonch'];
Z.talkCheck = (kind, text, base) => {
  const t = norm(text), w = words(text);
  if (kind == 'open') {
    const hasOpen = OPENW.some(o => o.includes(' ') ? t.includes(o) : w.includes(o) || w.some(x => x.startsWith(o) && o.length >= 4));
    const yesNo = w.some(x => /(mi|mikan|mikin|misiz|misan|mizmi)$/.test(x.replace(/\?$/, '')) && x.length > 3);
    return { ok: hasOpen && !yesNo && w.length >= 2, hasOpen, yesNo, short: w.length < 2 };
  }
  if (kind == 'para') {
    const start = /^(ya'ni|yani|demak|tushundim|sizningcha|aytmoqchisizki|siz .*demoqchi)/.test(t) || /demoqchisiz/.test(t);
    const bw = words(base).filter(x => x.length >= 4).map(x => x.slice(0, 4));
    const shared = w.some(x => x.length >= 4 && bw.includes(x.slice(0, 4)));
    return { ok: start && shared && w.length >= 3, start, shared };
  }
  const feel = FEEL.some(f => t.includes(f)), soft = /(shekilli|bo'lsa kerak|dirsiz|gandirsiz|gandir|ko'rinadi|tuyulyapti|sezyapman)/.test(t);
  return { ok: feel && w.length >= 1, feel, soft };
};
R.xTalk = (P, c) => {
  const L = Z.lvl('talk', c), st = L.step, plan = [...Array(st.o).fill('open'), ...Array(st.p).fill('para'), ...Array(st.f).fill('feel')], items = Z.sample(TS, plan.length), lim = st.lim || 0;
  const TT = { open: ['Ochiq savol bering', 'Qanday, nima, nega... bilan boshlang. «-mi» bilan tugaydigan savol yopiq bo\'ladi.', "Masalan: «Bu qanday boshlandi?» yoki «Sizga nimasi muhim?»"], para: ["O'z so'zingiz bilan qaytaring", "«Ya'ni...» yoki «Demak...» bilan boshlang va asosiy so'zni qaytaring.", "Masalan: «Ya'ni siz ...» deb boshlang va suhbatdoshning asosiy so'zini takrorlang."], feel: ['Hisni nomlang', "Suhbatdosh nimani his qilayotganini taxmin qilib ayting.", "Masalan: «Bundan xursand bo'lgandirsiz» yoki «Xavotir olgandirsiz»."] };
  P.title(c.kick || "Xarakter yo'li", 'Muloqot');
  P.busy = () => false;
  xIntro(P, L, 'i-eslatma', 'bell', `${plan.length} ta gap chiqadi, har biriga yozma javob berasiz: ochiq savol${st.p ? ', qaytarish' : ''}${st.f ? ', hisni nomlash' : ''}. Ilova javob turini tekshiradi.`, 'Boshlash', () => one(0));
  const log = [];
  function one(i) {
    P.busy = () => true;
    if (i >= plan.length) return finish();
    const kind = plan[i], [h, rule, ex] = TT[kind];
    P.set(`<div class="qdots">${plan.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div><div class="qnum">${esc(h)}</div>
    <div class="bubble"><b>Suhbatdosh</b><p>${esc(items[i])}</p></div><p class="mut" style="margin:4px 0 10px">${esc(rule)}</p>
    <textarea id="ta" rows="2" placeholder="Javobingiz"></textarea>${lim ? `<div class="drain"><span class="fill" id="dr"></span><span>Javob vaqti</span><b class="num" id="cl">${Z.msS(lim)}</b></div>` : ''}<button class="cta" id="ok" style="margin-top:12px">Tekshirish</button>`, el => {
      const ta = $('#ta', el); setTimeout(() => ta.focus(), 300); let sent = false;
      const send = () => {
        if (sent) return; sent = true;
        const v = ta.value.trim(), ch = Z.talkCheck(kind, v, items[i]); log.push({ kind, ok: ch.ok ? 1 : 0, ...ch });
        const why = kind == 'open' ? (ch.ok ? "Ochiq savol" : ch.yesNo ? "«-mi» savoliga «ha» yoki «yo'q» deb javob beriladi, bu yopiq savol" : "Ochiq so'z yo'q: qanday, nima, nega, qaysi...") : kind == 'para' ? (ch.ok ? "Yaxshi qaytarish" : !ch.start ? "«Ya'ni...» yoki «Demak...» bilan boshlang" : "Suhbatdoshning asosiy so'zini qaytaring") : (ch.ok ? 'His nomlandi' + (ch.soft ? ', yumshoq taxmin bilan' : '') : "His so'zi yo'q: xursand, xavotir, charchagan...");
        P.set(`<div class="bubble"><b>Suhbatdosh</b><p>${esc(items[i])}</p></div><div class="bubble me ${ch.ok ? 'good' : 'bad'}"><b>Siz</b><p>${esc(v || '(javob yo\'q)')}</p></div>
        <div class="tags"><span class="${ch.ok ? 'ok' : 'no'}">${esc(why)}</span></div>${ch.ok ? '' : `<div class="tip">${svg('spark', 2, 18)}<span>${esc(ex)}</span></div>`}<button class="cta" id="nx" style="margin-top:14px">Davom etish</button>`, el2 => { if (ch.ok) Z.ping(990, .1); else Z.buzz([30, 40, 30]); $('#nx', el2).onclick = () => one(i + 1); });
      };
      $('#ok', el).onclick = () => { if (!ta.value.trim()) return Z.shake(ta); send(); };
      if (lim) Z.drainTimer(P, el, lim, send);
    });
  }
  function finish() {
    const by = {}; log.forEach(x => { by[x.kind] = by[x.kind] || [0, 0]; by[x.kind][1]++; if (x.ok) by[x.kind][0]++; });
    const ok = log.filter(x => x.ok).length, r = { k: 'talk', n: log.length, ok, by, yesNo: log.filter(x => x.kind == 'open' && x.yesNo).length };
    P.finish(Z.lvDone(r, L, ok / log.length));
  }
};

/* ============ 6. self-control: go / no-go ============ */
R.xControl = (P, c) => {
  const L = Z.lvl('control', c), st = L.step, N = 40, trials = Z.shuffle([...Array(30).fill(1), ...Array(10).fill(0)]);
  const shape = (go) => { if (st.v == 'shape') return go ? ['c', 'g'] : ['s', 'g']; if (st.v == 'color') return go ? ['c', 'g'] : ['c', 'r']; return go ? ['c', 'g'] : ['s', 'r']; };
  P.title(c.kick || "Xarakter yo'li", "To'xtash o'yini");
  P.busy = () => false;
  const rule = st.v == 'shape' ? 'yashil doirada bosing, yashil kvadratda bosmang' : st.v == 'color' ? 'yashil doirada bosing, qizil doirada bosmang' : 'yashil doirada bosing, qizil kvadratda bosmang';
  xIntro(P, L, 'i-diqqat', 'target', `${N} ta belgi tez chiqadi: ${rule}. Shoshib bosish tormozni bo'shatadi. Ilova shoshib bosishlar va tezligingizni o'lchaydi.`, 'Boshlash', run,
    `<div class="gng-demo"><span class="gs c g"></span><b>bosing</b><span class="gs ${shape(0).join(' ')}"></span><b>bosmang</b></div>`);
  function run() {
    P.busy = () => true;
    let i = -1, shownAt = 0, tapped = false, hits = 0, miss = 0, fa = 0; const rts = [];
    P.set(`<div class="row sp"><span class="mut num" id="gn" style="white-space:nowrap;margin-right:12px">0 / ${N}</span><span class="mut">${esc(rule)}</span></div><button class="gngpad" id="pad" aria-label="Bosish maydoni"><span id="gs" class="gs"></span></button>`, el => {
      const pad = $('#pad', el), gs = $('#gs', el);
      pad.addEventListener('pointerdown', e => {
        e.preventDefault(); if (i < 0 || tapped || !gs.classList.contains('on')) { return; }
        tapped = true; const go = trials[i];
        if (go) { hits++; rts.push(now() - shownAt); pad.classList.add('hitf'); Z.buzz(8); } else { fa++; pad.classList.add('faf'); Z.buzz([40, 40, 40]); }
        setTimeout(() => pad.classList.remove('hitf', 'faf'), 180);
      });
      const next = () => {
        if (i >= 0 && !tapped && trials[i]) miss++;
        i++; tapped = false;
        if (i >= N) return P.later(done, 400);
        $('#gn', el).textContent = `${i + 1} / ${N}`;
        const [sh, col] = shape(trials[i]); gs.className = `gs ${sh} ${col} on`; shownAt = now();
        P.later(() => { gs.classList.remove('on'); P.later(next, 350 + Math.random() * 400); }, window.__GNG_MS || st.ms);
      };
      P.later(next, 900);
    });
    function done() {
      const go = trials.filter(Boolean).length, ng = N - go, rt = rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : null;
      const r = { k: 'control', n: N, hits, miss, fa, go, nogo: ng, rt, ms: st.ms };
      P.finish(Z.lvDone(r, L, .7 * (1 - fa / ng) + .3 * (hits / go)));
    }
  }
};

/* ============ 7. negotiation and sales ============ */
const BUY = [["Ishlatilgan velosiped", 1200000, ["Necha yil ishlatilgan?", "3 yil minganman, zanjiri biroz eskirgan."], ["Kamchiligi bormi?", "Ramasida kichik tirnalgan joy bor."], ["Nega sotyapsiz?", "Yangisini oldim, bu ortiqcha bo'lib qoldi."]],
  ["Ishlatilgan telefon", 2500000, ["Batareyasi qanday?", "Bir kun yetadi, lekin oldingidek emas."], ["Kamchiligi bormi?", "Orqa qopqog'ida chizig'i bor."], ["Qutisi bormi?", "Qutisi yo'q, faqat zaryadlagich."]],
  ["Eski divan", 1500000, ["Necha yillik?", "5 yil bo'ldi."], ["Kamchiligi bormi?", "Bir chetida dog' bor, tozalasa ketadi."], ["Olib ketish kimdan?", "Olib ketishni o'zingiz qilasiz."]],
  ["Gilam, 2×3", 3000000, ["Qayerda ishlangan?", "Mahalliy ustaxonada."], ["Kamchiligi bormi?", "Bir burchagi ozgina rangi o'chgan."], ["Necha yil ishlatildi?", "2 yil, mehmonxonada edi."]],
  ["Ishlatilgan noutbuk", 4000000, ["Necha yillik?", "4 yillik."], ["Kamchiligi bormi?", "Batareyasi 2 soat yetadi."], ["Nega sotyapsiz?", "Ishxonadan yangisini berishdi."]]];
const SELL = [["Eski velosipedingiz", 1000000], ["Ishlatilgan telefoningiz", 2000000], ["Qo'llangan kitob javoni", 800000], ["Eski noutbukingiz", 3500000]];
R.xNego = (P, c) => {
  const L = Z.lvl('nego', c), st = L.step, sell = st.mode == 'sell';
  const sc = sell ? Z.pick(SELL) : Z.pick(BUY), A = sc[1], qs = sell ? [] : sc.slice(2);
  const rr = (a, b) => a + Math.random() * (b - a);
  // buying: seller's secret minimum M; selling: buyer's secret maximum X
  const M0 = Math.round(A * rr(st.r[0], st.r[1]) / 10000) * 10000;
  let M = M0, cur = sell ? Math.round(A * .6 / 10000) * 10000 : A, patience = st.pat, asked = 0, offers = [], called = false, my = null;
  P.title(c.kick || "Xarakter yo'li", sell ? 'Sotish' : 'Savdolashish');
  P.busy = () => false;
  xIntro(P, L, 'i-xarid', 'swap', sell
    ? `Siz sotasiz: ${esc(sc[0])}. Bozordagi o'xshashi taxminan ${fmtSum(A)} so'm. Xaridor past narx taklif qiladi. Narxni ushlab turing, kichik qadamlar bilan tushing. Ilova kelishilgan narxni baholaydi.`
    : `Siz sotib olasiz: ${esc(sc[0])}. Sotuvchi ${fmtSum(A)} so'm so'rayapti. Avval savol bering, keyin taklif qiling. Sotuvchining sabri cheklangan. Ilova kelishilgan narxni baholaydi.`, 'Boshlash', setLimit);
  function money(title, sub, then, init = '') {
    let v = String(init);
    const kp = Z.keypad(k => { if (k == '⌫') v = v.slice(0, -1); else if (k == '✓') { if (+v > 0) then(+v * 1000); return; } else if (v.length < 6) v += k; paint(); });
    P.set(`<h2 class="disp">${title}</h2><p class="sub" style="margin:6px 0 12px">${sub}</p><div class="ans num" id="mv"></div><p class="mut center">ming so'mda kiriting</p>${kp.html}`, el => { kp.mount(el); paint(); });
    function paint() { const el = $('#mv'); if (el) el.textContent = v ? fmtSum(+v * 1000) + " so'm" : ' '; }
  }
  function setLimit() {
    P.busy = () => true;
    money(sell ? 'Eng kamida qanchaga sotasiz?' : 'Eng ko\'pi bilan qancha to\'laysiz?', sell ? "Bu sizning chegarangiz. Undan pastga tushmaysiz." : "Bu sizning chegarangiz. Undan yuqori to'lamaysiz.", v => { my = v; table(sell ? `Xaridor: «${fmtSum(cur)} so'm bersam, bo'ladimi?»` : `Sotuvchi: «${fmtSum(A)} so'm. Yaxshi narsa.»`); });
  }
  const log = [];
  function table(line) {
    log.push(line);
    P.set(`<div class="nego"><div class="row sp"><b>${esc(sc[0])}</b><span class="pat">${'●'.repeat(Math.max(0, patience))}${'○'.repeat(Math.max(0, st.pat - patience))}</span></div>
    <div class="row sp mut"><span>${sell ? 'Xaridor taklifi' : "Sotuvchi so'rayapti"}</span><b class="num">${fmtSum(cur)} so'm</b></div><div class="row sp mut"><span>Sizning chegarangiz</span><b class="num">${fmtSum(my)} so'm</b></div></div>
    <div class="chatlog">${log.slice(-4).map(l => `<p>${esc(l)}</p>`).join('')}</div>
    ${!sell && qs.length ? `<div class="qbtns">${qs.map((q, i) => `<button class="chipbtn" data-q="${i}">${esc(q[0])}</button>`).join('')}</div>` : ''}
    <div class="col" style="margin-top:12px"><button class="cta" id="of">${sell ? 'Narx aytish' : 'Taklif qilish'}</button><div class="pair"><button class="cta ghost" id="ac">${fmtSum(cur)} ga roziman</button><button class="cta ghost" id="lv">Ketaman</button></div></div>`, el => {
      $$('[data-q]', el).forEach(b => b.onclick = () => { const q = qs.splice(+b.dataset.q, 1)[0]; asked++; M = Math.round(M * .96 / 10000) * 10000; table(`Siz: «${q[0]}» Sotuvchi: «${q[1]}»`); });
      $('#of', el).onclick = () => money(sell ? 'Qancha so\'raysiz?' : 'Qancha taklif qilasiz?', `${sell ? 'Xaridor' : 'Sotuvchi'} hozir ${fmtSum(cur)} so'm deyapti.`, offer);
      $('#ac', el).onclick = () => end(cur, 'accept');
      $('#lv', el).onclick = leave;
    });
  }
  function offer(o) {
    offers.push(o);
    if (!sell) {
      if (o >= cur) return end(cur, 'offer');
      if (o >= M) { const counter = Math.max(M, Math.round((cur - (cur - o) * st.c) / 10000) * 10000); if (counter - o <= A * .03) return end(o, 'offer'); cur = counter; patience--; }
      else { if (o < A * .5) patience -= 2; else patience--; cur = Math.max(M, Math.round((cur - (cur - M) * .3) / 10000) * 10000); }
      if (patience <= 0) return end(null, 'seller');
      table(`Siz: «${fmtSum(o)}» Sotuvchi: «${o < A * .5 ? "Hazillashyapsizmi? " : ''}${Z.pick(['Mayli, {x} bo\'lsin.', '{x} bo\'lsa beraman.', 'Sizga {x}.', 'Kamida {x} kerak.']).replace('{x}', fmtSum(cur))}»`);
    } else {
      if (o <= cur) return end(cur, 'offer');
      if (o <= M) { const counter = Math.min(M, Math.round((cur + (o - cur) * st.c) / 10000) * 10000); if (o - counter <= A * .03) return end(o, 'offer'); cur = counter; patience--; }
      else { if (o > A * 1.4) patience -= 2; else patience--; cur = Math.min(M, Math.round((cur + (M - cur) * .3) / 10000) * 10000); }
      if (patience <= 0) return end(null, 'buyer');
      table(`Siz: «${fmtSum(o)}» Xaridor: «${o > A * 1.4 ? 'Bu juda qimmat. ' : ''}${Z.pick(['{x} bera olaman.', 'Mayli, {x}.', 'Ko\'pi bilan {x}.', '{x} bersam-chi?']).replace('{x}', fmtSum(cur))}»`);
    }
  }
  function leave() {
    const room = sell ? cur < M * .98 : cur > M * 1.02;
    if (!called && room) { called = true; cur = sell ? Math.min(M, Math.round(cur * 1.06 / 10000) * 10000) : Math.max(M, Math.round(cur * .95 / 10000) * 10000); return table(`${sell ? 'Xaridor' : 'Sotuvchi'}: «To'xtang! Mayli, ${fmtSum(cur)} ga kelishamiz.»`); }
    end(null, 'left');
  }
  function end(price, how) {
    const deal = price != null, lo = sell ? Math.round(A * .6) : M, hi = sell ? M : A;
    let p;
    if (deal) { p = sell ? (price - lo) / Math.max(1, hi - lo) : (hi - price) / Math.max(1, hi - lo); p = Math.max(0, Math.min(1, p)); if (sell ? price < my : price > my) p *= .5; }
    else p = (sell ? M < my : M > my) ? .7 : .2;
    const first = offers[0] || null;
    const r = { k: 'nego', mode: sell ? 'sell' : 'buy', item: sc[0], ask: A, min: M, limit: my, deal: deal ? 1 : 0, price: deal ? price : null, how, asked, offers: offers.length, first, firstPct: first ? Math.round(first / A * 100) : null, steps: offers.slice(1).map((o, i) => Math.round(Math.abs(o - offers[i]) / A * 100)), over: deal && (sell ? price < my : price > my) ? 1 : 0 };
    P.set(`<h2 class="disp">${deal ? 'Kelishildi' : "Kelishuv bo'lmadi"}</h2><p class="sub" style="margin:6px 0 12px">${deal ? `${fmtSum(price)} so'm.` : how == 'left' ? 'Siz ketdingiz.' : `${sell ? 'Xaridor' : 'Sotuvchi'} sabri tugadi.`} ${sell ? 'Xaridor' : 'Sotuvchi'} aslida ${fmtSum(M)} so'mgacha ${sell ? "berishga" : 'tushishga'} tayyor edi.</p><button class="cta" id="fin">Natijani ko'rish</button>`, el => {
      if (deal && p >= .8) Z.confetti(el); $('#fin', el).onclick = () => P.finish(Z.lvDone(r, L, p));
    });
  }
};

/* ============ daily: brave act, plan of 3, urge timer, journal ============ */
Z.BRAVE = [
  ["Sotuvchiga salom berib, kuni qanday o'tayotganini so'rang.", "Liftda yoki yo'lda bir kishi bilan tabassum qilib salomlashing.", "Haydovchi yoki kassirga ko'zga qarab rahmat ayting.", "Do'konda bir mahsulot qayerdaligini so'rang.", "Yaqiningizga qo'ng'iroq qilib, bitta narsa uchun minnatdorlik bildiring.", "Kafeda ofitsiantdan bitta taom tavsiya qilishni so'rang."],
  ["Sotuvchidan mahsulot haqida 2 ta savol bering.", "Ishda yoki o'qishda bitta savolni hammaning oldida bering.", "Notanish odamdan yo'l yoki vaqtni so'rang.", "Kimgadir samimiy maqtov ayting.", "Bir joyga qo'ng'iroq qilib, ish vaqtini so'rang.", "Guruh chatida birinchi bo'lib fikringizni yozing."],
  ["Kerak bo'lsa, buyurtmani muloyim almashtirishni so'rang.", "Majlis yoki darsda bitta fikr bildiring.", "Navbatda turgan odam bilan qisqa suhbat boshlang.", "Hali tanishmagan qo'shni yoki hamkasb bilan tanishing.", "Do'konda bir narsani ko'rib, olmasdan muloyim qaytaring.", "Kimdandir kichik yordam so'rang."],
  ["Guruhda birinchi bo'lib gapiring yoki taklif bering.", "Notanish odam bilan 2 daqiqa suhbatlashing.", "Do'konda muloyim chegirma so'rang.", "Rahbaringiz yoki ustozingizga bitta taklif ayting.", "Kimdir noto'g'ri gapirsa, muloyim boshqa fikringizni ayting.", "Xizmat ko'rsatuvchiga muammoni aniq va xotirjam tushuntiring."],
  ["5 va undan ko'p kishi oldida 1 daqiqa gapiring.", "Ishda yoki o'qishda yangi vazifa so'rang.", "Notanish odamga yordam taklif qiling.", "Bitta tadbirda 3 ta yangi odam bilan tanishing.", "Kimnidir xafa qilgan bo'lsangiz, to'g'ridan-to'g'ri uzr so'rang.", "Fikringizni ochiq aytish qiyin bo'lgan joyda qisqa va aniq ayting."]
];
const pickBrave = (lv, k) => { const L = Z.BRAVE[lv]; let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % L.length; };
Z.braveToday = k => { const d = S().days[k], b = d && d.x && d.x.br; if (b) return b; const lv = Z.lv('brave').i; return { lv, i: pickBrave(lv, k) }; };
const slider = (id, v) => `<div class="fear"><input type="range" min="0" max="10" step="1" value="${v}" id="${id}"><div class="row sp mut"><span>0 xotirjam</span><b class="num" id="${id}v">${v}</b><span>10 juda qo'rqinchli</span></div></div>`;
Z.braveSheet = (k, onDone) => {
  const d = dayX(k), cur = Z.braveToday(k), b = { ...cur };
  const txt = () => Z.BRAVE[b.lv][b.i];
  Z.sheet(`<div class="shhead">${Z.img('i-yulduz', `<div class="ic">${svg('spark', 2)}</div>`, 'shimg')}<div><div class="kick">Bugungi jasorat, ${b.lv + 1}-daraja</div><h2 class="disp" id="bt">${esc(txt())}</h2></div></div>
  ${b.done ? '' : `<button class="linkbtn" id="sw">Boshqasini ko'rsatish</button>`}
  <label class="lbl">Qilishdan oldin qanchalik qo'rqinchli? (0-10)</label>${slider('fb', b.b != null ? b.b : 5)}
  <div id="aft" ${b.done ? '' : 'hidden'}><label class="lbl">Qilgandan keyin-chi?</label>${slider('fa', b.a != null ? b.a : 3)}<label class="lbl">Qanday o'tdi? (ixtiyoriy)</label><textarea class="inp" id="bn" rows="2">${esc(b.note || '')}</textarea></div>
  <div class="col" style="margin-top:14px">${b.done ? `<button class="cta" id="sv">Saqlash</button>` : `<button class="cta" id="dn">Qildim</button><button class="cta ghost" id="no">Bugun qila olmadim</button>`}</div>
  <p class="mut" style="margin-top:10px">Faqat o'zingizga va boshqalarga zararsiz, hurmatli jasoratlar. Natijani o'zingiz belgilaysiz, ilova qo'rquv qanday kamayishini ko'rsatadi.</p>`, s => {
    $$('input[type=range]', s).forEach(x => x.oninput = () => { $('#' + x.id + 'v', s).textContent = x.value; });
    const sw = $('#sw', s); if (sw) sw.onclick = () => { b.i = (b.i + 1) % Z.BRAVE[b.lv].length; $('#bt', s).textContent = txt(); Z.buzz(8); };
    const save = (done, failed) => {
      b.b = +$('#fb', s).value; if (done) { b.a = +$('#fa', s).value; b.note = $('#bn', s).value.trim().slice(0, 200); }
      const first = !d.x.br || !d.x.br.graded;
      b.done = done ? 1 : 0; b.fail = failed ? 1 : 0;
      if (first && (done || failed)) { b.graded = 1; const p = failed ? .3 : b.a <= 3 ? .95 : b.a <= 6 ? .75 : .55; const u = Z.lvUpdate('brave', p); b.lvNote = u.note; }
      d.x.br = b; saveDay(k, d); Z.closeSheet(); Z.toast(done ? (b.b - b.a > 0 ? `Qo'rquv ${b.b} dan ${b.a} ga tushdi` : 'Jasorat belgilandi') : "Mayli, ertaga osonrog'i chiqadi"); if (done) Z.chime(); onDone && onDone();
    };
    const dn = $('#dn', s); if (dn) dn.onclick = () => { if ($('#aft', s).hidden) { $('#aft', s).hidden = false; dn.textContent = 'Saqlash'; return; } save(true); };
    const no = $('#no', s); if (no) no.onclick = () => save(false, true);
    const sv = $('#sv', s); if (sv) sv.onclick = () => save(true);
  });
};
/* day plan: morning 3 tasks, evening review (a runner, so the review gets a result and analysis) */
Z.planState = k => { const d = S().days[k], p = d && d.plan3; return !p ? 'none' : p.rev ? 'done' : 'plan'; };
R.xTime = (P, c) => {
  const k = Z.today(), d = dayX(k), pl = d.plan3;
  P.title(c.kick || "Xarakter yo'li", 'Kun rejasi');
  if (!pl || (pl.rev && c.again)) return planForm();
  if (pl.rev) return P.set(`<div class="art-slot">${Z.img('i-kalendar', `<div class="bigic">${svg('cal', 1.6)}</div>`)}</div><p class="sub center">Bugungi reja tekshirildi: ${pl.items.filter(x => x.done).length} / ${pl.items.length} ish bajarildi. Ertaga ertalab yangi 3 ish yozasiz.</p><button class="cta" id="bk2" style="margin-top:18px">Orqaga</button>`, el => $('#bk2', el).onclick = () => P.back());
  return review();
  function planForm() {
    const items = (pl && !pl.rev ? pl.items : [{ t: '', est: 30 }, { t: '', est: 30 }, { t: '', est: 30 }]);
    P.set(`<div class="art-slot">${Z.img('i-kalendar', `<div class="bigic">${svg('cal', 1.6)}</div>`)}</div><p class="sub center">Bugungi eng muhim 3 ishni va har biriga ketadigan daqiqani yozing. Kechqurun shu yerga qaytib, haqiqiy vaqtni belgilaysiz.</p>
    ${[0, 1, 2].map(i => `<div class="pl3"><input class="inp" data-t="${i}" value="${esc((items[i] || {}).t || '')}" placeholder="${i + 1}-ish" maxlength="80"><input class="inp num" type="number" inputmode="numeric" min="5" max="600" data-e="${i}" value="${(items[i] || {}).est || 30}"><span class="mut">daq</span></div>`).join('')}
    <button class="cta" id="sv" style="margin-top:14px">Rejani saqlash</button>`, el => {
      $('#sv', el).onclick = () => {
        const it = [0, 1, 2].map(i => ({ t: $(`[data-t="${i}"]`, el).value.trim().slice(0, 80), est: Math.max(5, Math.min(600, Math.round(+$(`[data-e="${i}"]`, el).value) || 30)) })).filter(x => x.t);
        if (!it.length) return Z.shake($('[data-t="0"]', el));
        d.plan3 = { items: it, made: now() }; saveDay(k, d); Z.toast('Reja saqlandi. Kechqurun tekshirasiz'); Z.buzz(15); P.back();
      };
    });
  }
  function review() {
    const items = pl.items.map(x => ({ ...x, done: 1, act: x.est }));
    P.busy = () => true;
    P.set(`<h2 class="disp">Reja qanday o'tdi?</h2><p class="sub" style="margin:6px 0 12px">Bajarilmaganini bosib belgilang va haqiqiy daqiqani yozing.</p>
    ${items.map((x, i) => `<div class="pl3 rev"><button class="ln ok" data-d="${i}"><i>${svg('check', 3, 14)}</i><span>${esc(x.t)}</span></button><input class="inp num" type="number" inputmode="numeric" min="0" max="900" data-a="${i}" value="${x.act}"><span class="mut">daq</span></div><div class="mut plnote">Rejada: ${x.est} daqiqa</div>`).join('')}
    <div class="col" style="margin-top:12px"><button class="cta" id="sv">Tekshirishni saqlash</button><button class="linkbtn" id="ed">Rejani o'zgartirish</button></div>`, el => {
      $$('[data-d]', el).forEach(b => b.onclick = () => { const i = +b.dataset.d; items[i].done = items[i].done ? 0 : 1; b.className = 'ln ' + (items[i].done ? 'ok' : 'no'); b.querySelector('i').innerHTML = svg(items[i].done ? 'check' : 'x', 3, 14); Z.buzz(8); });
      $('#ed', el).onclick = () => { P.busy = () => false; planForm(); };
      $('#sv', el).onclick = () => {
        items.forEach((x, i) => { x.act = Math.max(0, Math.min(900, Math.round(+$(`[data-a="${i}"]`, el).value) || 0)); });
        const done = items.filter(x => x.done), errs = done.filter(x => x.act > 0).map(x => Math.abs(x.act - x.est) / x.est), err = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : null;
        d.plan3 = { ...pl, items, rev: now() }; saveDay(k, d);
        const r = { k: 'time', n: items.length, ok: done.length, err: err == null ? null : Math.round(err * 100) / 100, est: done.reduce((a, x) => a + x.est, 0), act: done.reduce((a, x) => a + x.act, 0) };
        P.finish(Z.lvDone(r, null, (done.length / items.length) * (err == null ? .5 : 1 - Math.min(1, err) / 2)));
      };
    });
  }
};
Z.urgeSheet = (k, onDone) => {
  const total = window.__URGE_SEC || 90, t0 = now();
  Z.sheet(`<div class="center"><div class="kick">To'xta</div><h2 class="disp">Istakni 90 soniya kuzating</h2><p class="sub" style="margin:6px 0 14px">Telefon, jahl yoki shirinlik: istak to'lqindek ko'tarilib pasayadi. Nafasni kuzating, hech narsa qilmang.</p>
  <div class="urge"><div class="wave"></div><b class="disp num" id="uc">${Z.mmss(total)}</b></div><div id="ub"><button class="cta ghost" id="ux" style="margin-top:14px">To'xtatish</button></div></div>`, s => {
    const iv = setInterval(() => {
      const l = Math.max(0, total - (now() - t0) / 1000), uc = $('#uc', s); if (!uc) return clearInterval(iv); uc.textContent = Z.mmss(Math.ceil(l));
      if (l <= 0) { clearInterval(iv); Z.chime(); Z.buzz([40, 60, 40]); $('#ub', s).innerHTML = `<p class="sub" style="margin:12px 0">Istak o'tdimi?</p><div class="pair"><button class="cta" data-u="1">Ha, o'tdi</button><button class="cta ghost" data-u="0">Hali bor</button></div>`; $$('[data-u]', s).forEach(b => b.onclick = () => rec(+b.dataset.u)); }
    }, 250);
    const rec = ok => { const d = dayX(k); d.x.urges = [...(d.x.urges || []), { ok, t: now() }].slice(-20); saveDay(k, d); Z.closeSheet(); Z.toast(ok ? "Zo'r. Istak o'tdi" : "Sezganingiz ham yutuq"); onDone && onDone(); };
    $('#ux', s).onclick = () => { clearInterval(iv); Z.closeSheet(); };
  });
};
}
