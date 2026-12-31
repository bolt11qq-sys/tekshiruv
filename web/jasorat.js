/* Ziyrak: Kunlik jasorat 2.0. Qo'rquv zinapoyasi (bosqichma-bosqich, zararsiz, hurmatli jasoratlar).
   - 5 yo'nalish: suhbat boshlash, iltimos, fikr bildirish, chegara, qo'ng'iroq. Har birida 5 daraja. O'zingiz ham jasorat qo'shasiz.
   - Oldin: qo'rquv (0-10), nima bo'lishidan qo'rqasiz va qanchalik ehtimol (bashorat), qaysi "xavfsizlik odati"dan voz kechasiz.
   - Keyin: qanchalik bajarildi, eng yuqori qo'rquv, keyingi qo'rquv, qo'rqqan narsa bo'ldimi, nimani o'rgandingiz.
   - Daraja qo'rquv pasayganda oshadi; bir marta qila olmaslik darajani tushirmaydi, ikki marta ketma-ket bo'lsa yengillashadi.
   - Kuniga bitta almashtirish; "mos emas" deb almashtirish qochish hisoblanmaydi. Jasorat daftari va yo'nalishlar bo'yicha o'sish. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const now = () => Date.now();
const AREAS = [
  ['gap', 'Suhbat boshlash', [
    ["Kassir yoki sotuvchiga ko'zga qarab salom bering va kuni qanday o'tayotganini so'rang.", "Qo'shningiz bilan tabassum qilib salomlashing va bitta gap qo'shing."],
    ["Navbatda turgan odamga bitta oddiy gap ayting: ob-havo yoki navbat haqida.", "Hamkasb yoki guruhdoshingizdan dam olish kuni qanday o'tganini so'rang."],
    ["Notanish odam bilan 1 daqiqa suhbatlashing: yo'l yoki joy haqida so'rang.", "Kafeda yoningizdagi odamdan taom haqida fikrini so'rang."],
    ["Tadbir yoki majlisda o'zingiz tanimagan bitta odam bilan tanishing.", "Bir kishiga samimiy maqtov ayting va sababini qo'shing."],
    ["Bitta tadbirda 3 ta yangi odam bilan tanishing.", "Uzoq vaqt gaplashmagan tanishingizga qo'ng'iroq qilib, holini so'rang."]]],
  ['sorov', 'Iltimos va savol', [
    ["Do'konda bir mahsulot qayerdaligini so'rang.", "Notanish odamdan vaqtni yoki yo'lni so'rang."],
    ["Sotuvchidan mahsulot haqida 2 ta savol bering.", "Kimdandir kichik yordam so'rang: eshikni ushlab turish yoki narsa uzatish."],
    ["Kafeda buyurtmani o'zingizga qulay qilib o'zgartirishni so'rang.", "Ishda yoki o'qishda tushunmagan narsani qayta tushuntirishni so'rang."],
    ["Do'konda muloyim chegirma so'rang.", "Rahbar yoki ustozingizdan ishingiz haqida fikr so'rang."],
    ["Ishda yoki o'qishda yangi vazifa so'rang.", "Xizmat ko'rsatishdagi muammoni aniq va xotirjam tushuntirib, yechim so'rang."]]],
  ['fikr', 'Fikr bildirish', [
    ["Guruh chatida birinchi bo'lib fikr yozing.", "Do'stingizga bugun o'rgangan narsangizni qisqa aytib bering."],
    ["Majlis yoki darsda bitta savol bering.", "Oilaviy suhbatda o'z fikringizni oxirigacha ayting."],
    ["Majlis yoki darsda bitta fikr bildiring.", "Kimdir boshqacha o'ylasa, muloyim qilib o'z fikringizni ayting."],
    ["Guruhda birinchi bo'lib gapiring yoki taklif bering.", "Rahbar yoki ustozingizga bitta yaxshilash taklifini ayting."],
    ["5 va undan ko'p kishi oldida 1 daqiqa gapiring.", "Kichik guruhga biror mavzuni 3 daqiqa tushuntiring."]]],
  ['chegara', "Yo'q deyish va chegara", [
    ["Keraksiz taklifga muloyim «yo'q, rahmat» deng.", "Xohlamagan narsangizni bahonasiz, muloyim rad eting."],
    ["Do'konda bir narsani ko'rib, olmasdan muloyim qaytaring.", "Sizga to'g'ri kelmagan vaqtni muloyim boshqasiga almashtiring."],
    ["Kerak bo'lmagan iltimosga qisqa «yo'q» deng.", "Noto'g'ri kelgan buyurtmani muloyim almashtirishni so'rang."],
    ["Kimdir gapingizni bo'lsa, xotirjam «gapimni tugatay» deng.", "Ortiqcha ishni muloyim rad eting va nima qila olishingizni ayting."],
    ["Yaqin odamingizga sizni xafa qilgan narsa haqida xotirjam gapiring.", "Kimnidir xafa qilgan bo'lsangiz, to'g'ridan-to'g'ri uzr so'rang."]]],
  ['tel', "Qo'ng'iroq", [
    ["Yaqiningizga qo'ng'iroq qilib, bitta narsa uchun minnatdorlik bildiring.", "Bir do'stingizga yozma xabar o'rniga ovozli xabar yuboring."],
    ["Bir joyga qo'ng'iroq qilib, ish vaqtini so'rang.", "Taksi yoki xizmatni ilova o'rniga qo'ng'iroq bilan chaqiring."],
    ["Qo'ng'iroq qilib, biror xizmat narxi va shartini so'rang.", "Uzoq vaqt javob bermagan xabaringizga qo'ng'iroq bilan javob bering."],
    ["Qo'ng'iroq qilib, uchrashuv yoki navbatni o'zingiz belgilang.", "Notanish tashkilotga qo'ng'iroq qilib, kerakli ma'lumotni so'rang."],
    ["Qo'ng'iroq qilib, muammo bo'yicha iltimosingizni oxirigacha tushuntiring.", "Video qo'ng'iroqda bir guruhga o'zingizni tanishtiring."]]]
];
Z.BRAVE_AREAS = AREAS;
const PRED = ['Rad etishadi', "G'alati qarashadi", 'Gapim chiqmaydi', 'Uyalib qolaman', 'Noqulay jimlik'];
const SAFE = [['eye', "Ko'zni olib qochmayman"], ['slow', 'Shoshilmayman'], ['script', 'Oldindan yod olmayman'], ['phone', 'Telefonga qaramayman']];
const S = () => Z.S();
const prof = () => S().profile;
const areasOn = () => { const a = prof().braveAreas; return Array.isArray(a) && a.length ? a : AREAS.map(x => x[0]); };
const hash = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const actOf = (cat, lv, j) => { const A = AREAS.find(x => x[0] == cat) || AREAS[0]; const L = A[2][Math.max(0, Math.min(4, lv))]; return L[j % L.length]; };
/* text of any brave record, old (lv, i) or new (t) */
Z.braveText = b => b ? (b.t || (Z.BRAVE && Z.BRAVE[b.lv] ? Z.BRAVE[b.lv][b.i] : '')) : '';
Z.braveCat = b => { const A = b && AREAS.find(x => x[0] == b.cat); return A ? A[1] : ''; };
const fresh = (k, lv, n = 0) => {
  const on = areasOn(), h = hash(k) + n * 7, cat = on[h % on.length], j = Math.floor(h / on.length) % 2;
  return { v: 2, lv, cat, j, t: actOf(cat, lv, j), swaps: 0 };
};
/* another act, never the same one again */
const other = (k, lv, n, t) => { let x; for (let i = 0; i < 12; i++) { x = fresh(k, lv, n + i); if (x.t != t) break; } return x; };
Z.braveToday = k => {
  const d = S().days[k], b = d && d.x && d.x.br; if (b) return b;
  return fresh(k, Z.lv('brave').i);
};
const dayX = k => { const d = S().days[k] || (S().days[k] = { c: {}, res: [] }); d.x = d.x || {}; return d; };
const save = (k, d) => { d.ts = now(); Z.save('day', k); };
const slider = (id, v, l, r) => `<div class="fear"><input type="range" min="0" max="10" step="1" value="${v}" id="${id}"><div class="row sp mut"><span>${l || '0 xotirjam'}</span><b class="num" id="${id}v">${v}</b><span>${r || "10 juda qo'rqinchli"}</span></div></div>`;
const bind = s => $$('input[type=range]', s).forEach(x => x.oninput = () => { const o = $('#' + x.id + 'v', s); if (o) o.textContent = x.id == 'lk' ? x.value + '%' : x.value; });
/* past brave records, newest first */
const hist = () => Object.entries(S().days).filter(([, d]) => d.x && d.x.br && (d.x.br.done || d.x.br.fail || d.x.br.part)).map(([k, d]) => ({ k, ...d.x.br })).sort((a, b) => a.k < b.k ? 1 : -1);
Z.braveHist = hist;
/* p for the level: fear coming down moves it up, one miss holds, two in a row lower it */
Z.braveP = (b, prevFail) => {
  if (b.fail) return prevFail ? .3 : .55;
  const peak = b.peak != null ? b.peak : b.a;
  if (b.part) return .6;
  return peak <= 4 ? .95 : peak <= 6 ? .8 : .65;
};

Z.braveSheet = (k, onDone) => {
  const d = dayX(k), b = { ...Z.braveToday(k) };
  if (b.v != 2 && !(b.done || b.fail)) Object.assign(b, fresh(k, b.lv != null ? b.lv : Z.lv('brave').i));
  if (b.done || b.fail || b.part) return summary();
  if (b.plan) return after();
  plan();
  function plan() {
    const custom = (prof().braveCustom || []).filter(x => x && x.t);
    Z.sheet(`<div class="shhead">${Z.img('i-yulduz', `<div class="ic">${svg('spark', 2)}</div>`, 'shimg')}<div><div class="kick">${b.custom ? "O'zingizniki" : `${esc(Z.braveCat(b))}, ${b.lv + 1}-daraja`}</div><h2 class="disp" id="bt">${esc(b.t)}</h2></div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${b.swaps < 1 ? `<button class="chipbtn" id="sw">Boshqasi</button>` : ''}<button class="chipbtn" id="nf">Menga mos emas</button>${custom.length ? `<button class="chipbtn" id="cu">O'zimning ro'yxatimdan</button>` : ''}<button class="chipbtn" id="st">${svg('gear', 2, 15)}Yo'nalishlar</button></div>
    <label class="lbl">Hozir qanchalik qo'rqinchli? (0-10)</label>${slider('fb', b.b != null ? b.b : 5)}
    <label class="lbl">Nima bo'lishidan qo'rqasiz?</label><div class="bpred">${PRED.map(p => `<button class="chipbtn ${b.pred == p ? 'on' : ''}" data-p="${esc(p)}">${p}</button>`).join('')}</div>
    <input class="inp" id="pd" maxlength="80" placeholder="Yoki o'zingiz yozing" value="${esc(b.pred && !PRED.includes(b.pred) ? b.pred : '')}">
    <label class="lbl">Bu qanchalik ehtimol deb o'ylaysiz?</label>${slider('lk', b.like != null ? b.like / 10 : 5, '0% bo\'lmaydi', '100% albatta')}
    <label class="lbl">Qachon va qayerda qilasiz? (ixtiyoriy)</label><input class="inp" id="wh" maxlength="60" placeholder="Masalan: tushlikda, ish joyidagi kafeda" value="${esc(b.when || '')}">
    <label class="lbl">Qaysi odatdan voz kechasiz? (ixtiyoriy)</label>${SAFE.map(([k2, t]) => `<label class="chk"><input type="checkbox" data-s="${k2}" ${(b.safe || []).includes(k2) ? 'checked' : ''}><span>${t}</span></label>`).join('')}
    <button class="cta" id="ok" style="margin-top:14px">Rejani saqlash</button>
    <p class="mut" style="margin-top:10px">Faqat o'zingizga va boshqalarga zararsiz, hurmatli jasoratlar. Noqulay yoki o'rinsiz tuyulsa, «Menga mos emas» ni bosing.</p>`, s => {
      bind(s); $('#lkv', s).textContent = ((b.like != null ? b.like : 50)) + '%';
      $$('[data-p]', s).forEach(x => x.onclick = () => { $$('[data-p]', s).forEach(y => y.classList.toggle('on', y == x)); $('#pd', s).value = ''; b.pred = x.dataset.p; Z.buzz(8); });
      const keep = () => { b.b = +$('#fb', s).value; b.like = +$('#lk', s).value * 10; const pd = $('#pd', s).value.trim(); if (pd) b.pred = pd.slice(0, 80); b.when = $('#wh', s).value.trim().slice(0, 60) || undefined; b.safe = $$('[data-s]', s).filter(x => x.checked).map(x => x.dataset.s); };
      const sw = $('#sw', s); if (sw) sw.onclick = () => { keep(); const nb = other(k, b.lv, 1 + (b.swaps || 0) + (b.nf || 0), b.t); Object.assign(b, { cat: nb.cat, j: nb.j, t: nb.t, custom: 0, swaps: (b.swaps || 0) + 1 }); plan(); };
      $('#nf', s).onclick = () => { keep(); b.nf = (b.nf || 0) + 1; const nb = other(k, b.lv, 3 + b.nf + (b.swaps || 0), b.t); Object.assign(b, { cat: nb.cat, j: nb.j, t: nb.t, custom: 0 }); plan(); };
      const cu = $('#cu', s); if (cu) cu.onclick = () => { keep(); customPick(); };
      $('#st', s).onclick = () => { keep(); areas(() => { const nb = fresh(k, b.lv, (b.swaps || 0) + (b.nf || 0)); Object.assign(b, { cat: nb.cat, j: nb.j, t: nb.t, custom: 0 }); plan(); }); };
      $('#ok', s).onclick = () => { keep(); if (!b.pred) return Z.toast("Nimadan qo'rqishingizni belgilang"); b.plan = now(); d.x.br = { ...b }; save(k, d); Z.closeSheet(); Z.toast('Reja saqlandi. Qilgach, natijani belgilang'); onDone && onDone(); };
    });
  }
  function customPick() {
    const L = (prof().braveCustom || []).filter(x => x && x.t).sort((a, c) => a.fear - c.fear);
    Z.sheet(`<h2 class="disp">O'zimning ro'yxatim</h2><p class="sub" style="margin:6px 0 12px">Qo'rquvi hozirgi darajangizga yaqin jasoratni tanlang.</p>
    <div class="lines">${L.map((x, i) => `<button class="ln" data-c="${i}"><i class="num">${x.fear}</i><span>${esc(x.t)}</span></button>`).join('')}</div><button class="linkbtn" id="bk">Orqaga</button>`, s => {
      $$('[data-c]', s).forEach(x => x.onclick = () => { const c = L[+x.dataset.c]; Object.assign(b, { t: c.t, cat: 'own', custom: 1, b: c.fear }); plan(); });
      $('#bk', s).onclick = plan;
    });
  }
  function areas(then) {
    const on = new Set(areasOn()), custom = (prof().braveCustom || []).slice();
    const draw = s => {
      s.innerHTML = `<div class="grab"></div><h2 class="disp">Yo'nalishlar</h2><p class="sub" style="margin:6px 0 10px">Sizga qiyin bo'lgan yo'nalishlarni qoldiring. Jasorat shulardan tanlanadi.</p>
      ${AREAS.map(([c, n]) => `<label class="chk"><input type="checkbox" data-a="${c}" ${on.has(c) ? 'checked' : ''}><span>${n}</span></label>`).join('')}
      <div class="row sp" style="margin-top:16px"><b>O'zimning jasoratlarim</b><span class="mut">${custom.length} / 15</span></div>
      <div class="lines" style="margin-top:6px">${custom.map((x, i) => `<div class="ln"><i class="num">${x.fear}</i><span>${esc(x.t)}</span><button class="pmb del" data-r="${i}" aria-label="O'chirish">${svg('x', 2.4, 14)}</button></div>`).join('')}</div>
      ${custom.length < 15 ? `<input class="inp" id="ct" maxlength="90" placeholder="Masalan: majlisda birinchi bo'lib savol berish"><label class="lbl">Qanchalik qo'rqinchli?</label>${slider('cf', 5)}<button class="cta ghost sm" id="ca">Qo'shish</button>` : ''}
      <button class="cta" id="ok" style="margin-top:14px">Saqlash</button>`;
      bind(s);
      $$('[data-a]', s).forEach(x => x.onchange = () => { x.checked ? on.add(x.dataset.a) : on.delete(x.dataset.a); });
      $$('[data-r]', s).forEach(x => x.onclick = () => { custom.splice(+x.dataset.r, 1); draw(s); });
      const ca = $('#ca', s); if (ca) ca.onclick = () => { const t = $('#ct', s).value.trim(); if (t.length < 5) return Z.shake($('#ct', s)); custom.push({ t: t.slice(0, 90), fear: +$('#cf', s).value }); draw(s); };
      $('#ok', s).onclick = () => { if (!on.size) return Z.toast("Kamida bitta yo'nalish qoldiring"); prof().braveAreas = AREAS.map(x => x[0]).filter(x => on.has(x)); prof().braveCustom = custom; Z.save('profile'); then(); };
    };
    const s = Z.sheet('', () => {}); draw(s);
  }
  function after() {
    Z.sheet(`<div class="shhead">${Z.img('i-yulduz', `<div class="ic">${svg('spark', 2)}</div>`, 'shimg')}<div><div class="kick">Bugungi jasorat</div><h2 class="disp">${esc(b.t)}</h2></div></div>
    <div class="bplan"><span>Oldin: <b>${b.b} / 10</b></span><span>Qo'rquv: <b>${esc(b.pred || '-')}</b>, ${b.like}%</span>${b.when ? `<span>Reja: <b>${esc(b.when)}</b></span>` : ''}</div>
    <label class="lbl">Qanday bo'ldi?</label><div class="opts three bres">${[['done', "Qildim"], ['part', 'Qisman'], ['fail', 'Qila olmadim']].map(([v, t]) => `<button class="opt" data-r="${v}">${t}</button>`).join('')}</div>
    <div id="more" hidden><label class="lbl">Eng qo'rqinchli payt qanchalik edi?</label>${slider('pk', Math.max(b.b, 5))}
    <label class="lbl">Hozir-chi?</label>${slider('fa', 3)}
    <label class="lbl">Qo'rqqan narsangiz bo'ldimi?</label><div class="opts three bhap">${[['0', "Yo'q"], ['1', 'Qisman'], ['2', 'Ha']].map(([v, t]) => `<button class="opt" data-h="${v}">${t}</button>`).join('')}</div></div>
    <label class="lbl">Nimani o'rgandingiz? (ixtiyoriy)</label><textarea class="inp" id="ln" rows="2" maxlength="200" placeholder="Masalan: sotuvchi xursand bo'lib javob berdi">${esc(b.learn || '')}</textarea>
    <div class="col" style="margin-top:14px"><button class="cta" id="ok">Saqlash</button><button class="linkbtn" id="rp">Rejani o'zgartirish</button></div>`, s => {
      bind(s); let res = null, hap = null;
      $$('[data-r]', s).forEach(x => x.onclick = () => { res = x.dataset.r; $$('[data-r]', s).forEach(y => y.classList.toggle('on', y == x)); $('#more', s).hidden = res == 'fail'; Z.buzz(8); });
      $$('[data-h]', s).forEach(x => x.onclick = () => { hap = +x.dataset.h; $$('[data-h]', s).forEach(y => y.classList.toggle('on', y == x)); Z.buzz(8); });
      $('#rp', s).onclick = () => { b.plan = 0; plan(); };
      $('#ok', s).onclick = () => {
        if (!res) return Z.toast('Qanday bo\'lganini belgilang');
        if (res != 'fail' && hap == null) return Z.toast("Qo'rqqan narsa bo'ldimi, belgilang");
        b.done = res == 'done' ? 1 : 0; b.part = res == 'part' ? 1 : 0; b.fail = res == 'fail' ? 1 : 0;
        if (res != 'fail') { b.peak = +$('#pk', s).value; b.a = +$('#fa', s).value; b.happened = hap; }
        b.learn = $('#ln', s).value.trim().slice(0, 200) || undefined; b.note = b.learn;
        const prev = hist().find(x => x.k < k), first = !d.x.br || !d.x.br.graded;
        if (first) { b.graded = 1; const u = Z.lvUpdate('brave', Z.braveP(b, prev && prev.fail)); b.lvNote = u.note; b.lvTo = u.to; }
        d.x.br = { ...b }; save(k, d); Z.closeSheet();
        Z.toast(b.fail ? "Mayli. Ertaga yana urinasiz" : b.b - b.a > 0 ? `Qo'rquv ${b.b} dan ${b.a} ga tushdi` : 'Jasorat belgilandi');
        if (b.done) Z.chime(); onDone && onDone();
      };
    });
  }
  function summary() {
    const H = hist(), n = H.length, X = Z.braveStats(H);
    Z.sheet(`<div class="shhead">${Z.img('i-yulduz', `<div class="ic">${svg('spark', 2)}</div>`, 'shimg')}<div><div class="kick">${b.fail ? 'Bugun qilinmadi' : b.part ? 'Qisman bajarildi' : 'Bajarildi'}</div><h2 class="disp">${esc(Z.braveText(b))}</h2></div></div>
    ${b.fail ? '' : `<div class="bplan"><span>Qo'rquv: <b>${b.b} → ${b.peak != null ? b.peak + ' → ' : ''}${b.a}</b></span>${b.happened != null ? `<span>Qo'rqqan narsa: <b>${['bo\'lmadi', 'qisman bo\'ldi', 'bo\'ldi'][b.happened]}</b></span>` : ''}</div>`}
    ${b.learn ? `<p style="margin-top:10px">«${esc(b.learn)}»</p>` : ''}
    <div class="card"><h2 class="disp">Jasorat daftari</h2>
    <div class="xstats"><div><b class="num">${X.done}</b><span>bajarilgan</span></div><div><b class="num">${X.streak}</b><span>kun ketma-ket</span></div><div><b class="num">${X.notHap != null ? X.notHap + '%' : '-'}</b><span>qo'rqqani bo'lmadi</span></div><div><b class="num">${Z.lv('brave').i + 1}</b><span>daraja</span></div></div>
    ${X.byArea.length ? `<div style="margin-top:12px">${X.byArea.map(a => `<div class="wk"><span class="mut">${esc(a.n)}</span><div class="tr"><i class="b" style="width:${Math.max(6, 100 - a.avg * 10)}%"></i></div><b>${a.avg.toFixed(1).replace('.', ',')}</b></div>`).join('')}<p class="mut" style="margin-top:4px">Yo'nalish bo'yicha o'rtacha eng yuqori qo'rquv, kam bo'lsa yaxshi.</p></div>` : ''}
    ${H.slice(0, 6).map(x => `<div class="bh"><span class="mut">${esc(Z.nice ? Z.nice(x.k) : x.k)}</span><span>${esc(Z.braveText(x))}</span><b>${x.fail ? 'qilinmadi' : `${x.b} → ${x.a}`}</b></div>`).join('')}</div>
    <button class="cta" id="ok" style="margin-top:12px">Yopish</button>`, s => { $('#ok', s).onclick = () => Z.closeSheet(); });
  }
};
/* stats for the notebook and the report */
Z.braveStats = H => {
  const done = H.filter(x => x.done || x.part), withHap = done.filter(x => x.happened != null);
  const keys = new Set(H.filter(x => !x.fail).map(x => x.k)); let streak = 0; const t = Z.today();
  for (let i = 0; i < 400; i++) { const dt = new Date(Date.parse(t) - i * 864e5).toISOString().slice(0, 10); if (keys.has(dt)) streak++; else if (i) break; }
  const byArea = AREAS.map(([c, n]) => { const xs = done.filter(x => x.cat == c && (x.peak != null || x.a != null)); return xs.length ? { c, n, cnt: xs.length, avg: xs.reduce((a, x) => a + (x.peak != null ? x.peak : x.a), 0) / xs.length } : null; }).filter(Boolean);
  return { done: done.length, fail: H.filter(x => x.fail).length, streak, notHap: withHap.length ? Math.round(withHap.filter(x => x.happened == 0).length / withHap.length * 100) : null, byArea };
};
}
