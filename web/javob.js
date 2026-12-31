/* Ziyrak: O'ylab javob 2.0.
   - To'xtash savolni o'qish vaqtidan keyin o'lchanadi (har so'zga 0,3 soniya), shunda uzun savol "yaxshi to'xtash" bo'lib qolmaydi.
   - Mikrofon bo'lsa, javob boshlanishi ovozdan aniqlanadi, javob davomi va ichidagi uzun to'xtalishlar ham o'lchanadi. Mikrofon bo'lmasa, tugmalar bilan.
   - Har javobdan keyin uning tuzilishi belgilanadi: asosiy fikr, sabab, misol.
   - Noqulay darajalarda suhbatdosh qayta so'raydi: "Nega?", "Misol keltiring", "Aniqroq ayting". Qayta savolga ham o'ylab javob berish kerak.
   - Savollar bazasi katta, yaqinda berilganlari qaytarilmaydi. Yozuv saqlanmaydi. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const R = Z.RUN;
const now = () => Date.now();
const Q = {
  easy: ["Bugun ertalab nima qildingiz va nega aynan shunday?", "Eng yoqtirgan faslingiz qaysi va nima uchun?", "Bo'sh vaqtingizda nima qilishni yoqtirasiz?", "Bolaligingizdagi eng yaxshi xotirangiz qaysi?", "Qaysi shaharga borishni xohlardingiz va nega?", "Kecha nima yangilik bilib oldingiz?", "Do'stingizda qaysi fazilatni qadrlaysiz?", "Sizni nima tez xursand qiladi?", "Oxirgi o'qigan kitobingiz yoki ko'rgan kinongiz qaysi?", "Ertaga eng muhim ishingiz nima?", "Qaysi taomni o'zingiz pishira olasiz?", "Hafta oxirini qanday o'tkazishni yoqtirasiz?", "Qaysi odatingizdan faxrlanasiz?", "Bir kun dam olsangiz, nima qilardingiz?", "Qaysi fan sizga maktabda yoqardi?", "Eng ko'p qaysi ilovadan foydalanasiz va nima uchun?", "Bu yil o'rgangan bitta foydali narsa nima?", "Sizga qaysi joyda ishlash qulay?", "Do'stlaringiz sizni qanday odam deyishadi?", "Qaysi sport turi sizga yoqadi?"],
  opinion: ["Telefon odamlarni yaqinlashtiradimi yoki uzoqlashtiradimi?", "Maktabda qaysi fan eng kerakli va nima uchun?", "Pul baxt keltiradimi?", "Odamni birinchi taassurotga qarab baholash to'g'rimi?", "Qaysi kasb kelajakda yo'qolishi mumkin?", "Kitob o'qish yoki video ko'rish, qaysi biri foydaliroq?", "Do'stga achchiq haqiqatni aytish kerakmi?", "Yaxshi rahbar qanday bo'lishi kerak?", "Shaharda yashagan yaxshimi yoki qishloqda?", "Omad muhimmi yoki mehnat?", "Bolalarga telefonni necha yoshdan berish kerak?", "Uydan ishlash yaxshimi yoki ofisda?", "Xato qilgan odamga ikkinchi imkoniyat berish kerakmi?", "Reklama odamlarga foyda keltiradimi?", "Sun'iy intellekt ishimizni osonlashtiradimi yoki qiyinlashtiradimi?", "Muvaffaqiyat uchun oliy ta'lim shartmi?", "Ko'p do'st yaxshimi yoki bir nechta yaqin do'st?", "Sayohat odamni o'zgartiradimi?", "Kechki ovqatni oila bilan birga yeyish muhimmi?", "Pulni yig'ish kerakmi yoki tajribaga sarflash kerakmi?"],
  tough: ["Nega bu ishni hali tugatmadingiz?", "Sizning eng katta kamchiligingiz nima?", "Nega aynan sizni tanlashimiz kerak?", "O'tgan safar va'dangizni bajarmadingiz, nega?", "Bu safar ham noto'g'ri qilgan bo'lsangiz-chi?", "Nega boshqalar sizdan yaxshiroq natija ko'rsatdi?", "Bu fikringiz juda sodda emasmi?", "Agar xato qilganingizni bilsangiz, nima qilasiz?", "Nima uchun sizga ishonishim kerak?", "Bu pulni qanday qaytarasiz?", "Nega yig'ilishga kechikdingiz?", "Siz bu ishga tayyor emasdek ko'rinasiz, nima deysiz?", "Nega oldingi ishingizni tashlab ketdingiz?", "Bu loyiha muvaffaqiyatsiz bo'lsa, kim javob beradi?", "Nega mening xabarimga javob bermadingiz?", "Siz doim shunday qilasizmi?", "Narxingiz juda qimmat, nega?", "Bu taklifingizdan qanday foyda bor?", "Nega rejangiz o'zgardi?", "Siz bu masalada mutaxassis emassiz-ku?"],
  work: ["O'zingiz haqingizda qisqacha gapirib bering.", "5 yildan keyin o'zingizni qayerda ko'rasiz?", "Eng qiyin vaziyatni qanday hal qilgansiz?", "Nega bizning kompaniyada ishlamoqchisiz?", "Jamoada kelishmovchilik bo'lsa, nima qilasiz?", "Qanday maosh kutyapsiz?", "Bosim ostida qanday ishlaysiz?", "Eng katta yutug'ingiz nima?", "Rahbaringiz bilan rozi bo'lmasangiz, nima qilasiz?", "Bir vaqtda uchta shoshilinch ish bo'lsa, qaysi biridan boshlaysiz?", "Muvaffaqiyatsizlikdan nimani o'rgandingiz?", "Sizni boshqa nomzodlardan nima ajratib turadi?", "Biz haqimizda nimani bilasiz?", "Qaysi ish sizga yoqmaydi?", "Mijoz qo'pol gapirsa, nima qilasiz?"]
};
Z.PAUSE_Q = Q;
const FU = ["Nega bunday deb o'ylaysiz?", 'Bitta misol keltira olasizmi?', 'Aniqroq ayting: nimani nazarda tutyapsiz?', "Agar aksincha bo'lsa-chi?", 'Bunga ishonchingiz komilmi?', 'Qisqasini aytsangiz, asosiy fikr nima?'];
const readSec = q => Math.min(6, .6 + q.split(/\s+/).length * .3);
Z.pauseRead = readSec;
const pick = (pool, n) => {
  const pr = Z.S().profile, seen = new Set(pr.pauseSeen || []), fresh = pool.filter(x => !seen.has(x));
  const out = Z.sample(fresh.length >= n ? fresh : pool, n);
  pr.pauseSeen = [...(pr.pauseSeen || []), ...out].slice(-60);
  return out;
};
/* 0..1 score of a v2 result: pause window, structure, answers that were real */
Z.pauseScore = r => {
  const it = r.items || [], n = it.length || 1;
  const win = it.filter(x => x.pause >= 1500 && x.pause <= 5000).length / n;
  const st = it.reduce((a, x) => a + (x.st || []).filter(Boolean).length / 3, 0) / n;
  const real = it.filter(x => x.len >= 4000).length / n;
  return Math.max(0, Math.min(1, .6 * win + .25 * st + .15 * real));
};
R.xPause = (P, c) => {
  const L = Z.lvl('pause', c), st = L.step, lim = st.lim || 0, fuN = st.fu || 0;
  const pool = st.q == 'mix' ? [...Q.tough, ...Q.work, ...Q.opinion] : Q[st.q] || Q.easy, qs = pick(pool, 6);
  const fuAt = new Set(fuN ? Z.sample([0, 1, 2, 3, 4, 5], fuN == 2 ? 4 : 2) : []);
  let mic = null, gone = false; P.cleanup(() => { gone = true; if (mic) mic.stop(); });
  P.title(c.kick || "Xarakter yo'li", "O'ylab javob");
  P.busy = () => false;
  P.set(Z.dIntro('i-taymer', 'pause', `${qs.length} ta savol. Har birini o'qing, keyin 2-4 soniya o'ylab, ovoz chiqarib javob bering.${fuN ? ' Ba\'zi javoblaringizga suhbatdosh qayta savol beradi.' : ''}${lim ? ` Har javobga ${lim} soniya.` : ''} Mikrofon yoqilsa, ilova javob qachon boshlanganini ovozingizdan aniqlaydi.`, 'Boshlash', L,
    `<div class="card"><div class="kick">Javob tuzilishi</div><p style="margin-top:4px">1 gap asosiy fikr, 1 gap sabab, 1 ta misol. Har javobdan keyin shularni belgilaysiz.</p></div>
    <label class="chk" style="margin-top:8px"><input type="checkbox" id="mc" ${window.__NOMIC ? '' : 'checked'}><span>Mikrofon bilan (ovoz yozilmaydi, faqat balandligi o'lchanadi)</span></label>`), el => {
    $('#go', el).onclick = async () => {
      P.busy = () => true;
      const mcb = $('#mc', el);
      if (mcb && mcb.checked && Z.micStart) { P.set('<p class="sub center">Mikrofon tayyorlanmoqda...</p>'); mic = await Z.micStart(); if (gone) { if (mic) mic.stop(); return; } if (!mic) Z.toast("Mikrofon ochilmadi, tugmalar bilan davom etamiz"); }
      ask(0, null);
    };
  });
  const log = [];
  function ask(i, fu) {
    if (i >= qs.length) return finish();
    const q = fu || qs[i], rd = fu ? readSec(fu) : readSec(q), t0 = now();
    let floor = [], started = false, timer = null, loud = 0;
    P.set(`<div class="qdots">${qs.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div><div class="qnum">${fu ? 'Qayta savol' : `${i + 1}-savol, ${qs.length} tadan`}</div>
    ${fu ? `<div class="bubble"><b>Suhbatdosh</b><p>${esc(fu)}</p></div>` : `<h2 class="disp q">${esc(q)}</h2>`}
    <div class="pausering" id="pr"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="pr0"/><circle cx="60" cy="60" r="52" class="pr1" id="pr1"/></svg><b class="num" id="pt">o'qing</b><span id="ps">${mic ? 'gapirsangiz, o\'zi sezadi' : "o'qib, o'ylang"}</span></div>
    <button class="cta" id="sp">${mic ? 'Gapira boshladim' : 'Gapiraman'}</button>`, el => {
      const pt = $('#pt', el), ps = $('#ps', el), pr1 = $('#pr1', el), ring = $('#pr', el);
      timer = P.every(() => {
        const e = (now() - t0) / 1000, th = e - rd;
        if (th < 0) { pt.textContent = "o'qing"; pr1.style.strokeDashoffset = 327; } else { pt.textContent = th.toFixed(1).replace('.', ','); pr1.style.strokeDashoffset = 327 * (1 - Math.min(1, th / 3)); ring.classList.toggle('ok', th >= 1.5 && th <= 5); ring.classList.toggle('long', th > 5); ps.textContent = 'o\'ylang'; }
        if (mic) {
          const v = mic.level();
          if (e < Math.min(rd, 1.2)) floor.push(v);
          else if (!started) { const f = floor.length ? floor.slice().sort((a, b) => a - b)[Math.floor(floor.length / 2)] : 0, thr = Math.max(f * 3.5, .012); loud = v > thr ? loud + 1 : 0; if (loud >= 3) begin(true); }
        }
      }, 50);
      $('#sp', el).onclick = () => begin(false);
      function begin(auto) { if (started) return; started = true; P.clear(timer); answer(i, q, fu, rd, now() - t0 - (auto ? 150 : 0), auto); }
    });
  }
  function answer(i, q, fu, rd, raw, auto) {
    const pause = Math.round(raw - rd * 1000), t1 = now();
    const fb = pause < 1500 ? ['warn', "Shoshildingiz. O'qib bo'lgach, 2 soniya o'ylang"] : pause > 5000 ? ['warn', "Uzoq o'yladingiz. 2-4 soniya yetarli"] : ['good', "Yaxshi to'xtash"];
    Z.buzz(pause < 1500 || pause > 5000 ? [30, 40, 30] : 15);
    let lastLoud = now(), spoke = 0, hes = 0, quiet = 0;
    P.set(`<div class="qnum">${fu ? 'Qayta savol' : `${i + 1}-savol`}</div>${fu ? `<div class="bubble"><b>Suhbatdosh</b><p>${esc(fu)}</p></div>` : `<h2 class="disp q">${esc(q)}</h2>`}
    <p class="phase2 ${fb[0]}">${fb[1]}: ${(Math.max(0, pause) / 1000).toFixed(1).replace('.', ',')} s${auto ? ', ovozdan' : ''}</p>
    <div class="speak" id="sk"><i></i><i></i><i></i><b class="num" id="st">${lim ? Z.msS(lim) : '0:00'}</b><span>Ovoz chiqarib javob bering</span></div><button class="cta lil" id="dn">Tugatdim</button>`, el => {
      const sk = $('#sk', el); let ended = false;
      const end = () => { if (ended) return; ended = true; P.clear(t2); const len = now() - t1; structure(i, q, fu, { pause, read: Math.round(rd * 1000), len, over: lim && len >= lim * 1000 ? 1 : 0, mic: mic ? 1 : 0, auto: auto ? 1 : 0, hes, spoke: mic ? Math.round(spoke / 20) : null }); };
      const t2 = P.every(() => {
        const s = (now() - t1) / 1000; $('#st', el).textContent = Z.msS(lim ? Math.max(0, lim - s) : s);
        if (mic) {
          const v = mic.level(), on = v > .012; sk.classList.toggle('quiet', !on);
          if (on) { if (quiet >= 30) hes++; quiet = 0; spoke++; lastLoud = now(); } else quiet++;
          if (s > 4 && now() - lastLoud > 3500) end();
        }
        if (lim && s >= lim) { Z.buzz(60); end(); }
      }, 50);
      $('#dn', el).onclick = end;
    });
  }
  function structure(i, q, fu, m) {
    const sel = [0, 0, 0];
    P.set(`<h2 class="disp">Javobingizda nima bor edi?</h2><p class="sub" style="margin:6px 0 12px">Halol belgilang.</p>
    <div class="stbtns">${[['Asosiy fikr', '1 gapda'], ['Sabab', 'nega shunday'], ['Misol', 'aniq holat']].map(([t, s], k) => `<button class="opt" data-s="${k}">${t}<small>${s}</small></button>`).join('')}</div>
    <button class="cta" id="nx" style="margin-top:14px">Davom etish</button>`, el => {
      $$('[data-s]', el).forEach(b => b.onclick = () => { const k = +b.dataset.s; sel[k] = sel[k] ? 0 : 1; b.classList.toggle('on', !!sel[k]); Z.buzz(8); });
      $('#nx', el).onclick = () => {
        log.push({ q: (fu || q).slice(0, 80), fu: fu ? 1 : 0, ...m, st: sel });
        if (!fu && fuAt.has(i)) return ask(i, Z.pick(FU));
        ask(i + 1, null);
      };
    });
  }
  function finish() {
    if (mic) { mic.stop(); mic = null; }
    const n = log.length, ok = log.filter(x => x.pause >= 1500 && x.pause <= 5000).length, fast = log.filter(x => x.pause < 1500).length, slow = log.filter(x => x.pause > 5000).length;
    const r = { k: 'pause', v: 2, n, ok, fast, slow, avgPause: Math.round(log.reduce((a, x) => a + x.pause, 0) / n), avgLen: Math.round(log.reduce((a, x) => a + x.len, 0) / n), short: log.filter(x => x.len < 4000).length,
      q: st.q, lim, fu: log.filter(x => x.fu).length, fuOk: log.filter(x => x.fu && x.pause >= 1500 && x.pause <= 5000).length,
      stM: log.filter(x => x.st[0]).length, stR: log.filter(x => x.st[1]).length, stE: log.filter(x => x.st[2]).length, hes: log.reduce((a, x) => a + (x.hes || 0), 0), mic: log.some(x => x.mic) ? 1 : 0,
      items: log.map(x => ({ pause: x.pause, len: Math.round(x.len), fu: x.fu, st: x.st, hes: x.hes || 0, auto: x.auto })) };
    P.finish(Z.lvDone(r, L, Z.pauseScore(r)));
  }
};
}
