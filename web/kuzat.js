/* Ziyrak: Joyni kuzatish 3.0.
   - Joy nomi yoziladi, yaqinda kuzatilgan joy takrorlansa ogohlantiriladi.
   - Qarash 4 bo'lakka bo'lib boshqariladi: ilova qaysi bo'lakka qarashni ko'rsatib turadi.
   - Yuqori darajada qarash va yozish orasida 30-60 soniya chalg'ituvchi hisob bor, shunda xotira sinaladi.
   - Yozayotganda har detalning turi (rang, son, joy, shakl, material, yozuv, holat) ko'rinadi, takror detal belgilanadi.
   - Tekshirishda hech narsa oldindan belgilanmaydi: har detal to'g'ri, noto'g'ri yoki tekshirib bo'lmadi deb belgilanadi.
   - Yozilmay qolgan ko'zga tashlanadigan narsalar ham sanaladi. Ball miqdor, aniqlik, to'g'rilik va to'liqlikdan tuziladi. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const R = Z.RUN;
const now = () => Date.now();
const low = s => String(s || '').toLowerCase().replace(/[’ʻʼ`‘]/g, "'");
const W = a => new RegExp("(^|[^a-z'])(" + a.join('|') + ")", 'i');
const CATS = [
  ['rang', 'rang', W(['qizil', "ko'k", 'yashil', 'sariq', "oq(?![a-z'])", 'qora', 'kulrang', 'jigarrang', 'pushti', 'binafsha', 'zangori', 'moviy', "to'q(?![a-z'])", "och(?![a-z'])", 'kumush', 'oltin', 'rang', 'olovrang', 'qizg'])],
  ['son', 'son', W(['\\d', 'bir', 'ikki', 'uch(?!un|bur|qun|oq)', "to'rt(?!bur)", 'besh', 'olti(?!n)', 'yetti', 'sakkiz', "to'qqiz", "o'n(?!g)", 'yigirma', 'juft', 'dona', 'bitta', 'ikkita', 'uchta', 'bir nechta'])],
  ['joy', 'joy', W(['chap', "o'ng", 'yuqori', 'past', 'tepa', 'ust', 'ost', 'tag', "yon(?!g')", 'orqa', 'old', "o'rta", 'burchak', 'chet', 'ichida', 'tashqari', 'orasida', 'qarshi'])],
  ['shakl', 'shakl', W(['katta', 'kichik', 'uzun', 'qisqa', 'dumaloq', "to'rtburchak", 'uchburchak', 'keng', "tor(?![a-z'])", 'baland', "yo'g'on", 'ingichka', 'egri', 'yassi', 'kvadrat', 'doira', 'oval'])],
  ['material', 'material', W(["yog'och", 'temir', 'metall', 'plastik', 'shisha', "qog'oz", 'karton', 'mato', 'charm', 'tosh', 'yaltiroq', 'xira', 'silliq', "g'adir", 'yumshoq', 'qattiq', 'chinni', 'sopol'])],
  ['yozuv', 'yozuv', W(['yozuv', 'harf', 'raqam', 'belgi', 'logo', 'yorliq', 'nomi', "so'z", 'yozilgan', 'etiket'])],
  ['holat', 'holat', W(['chang', "dog'", 'tirnal', 'singan', 'ochiq', 'yopiq', 'yoqilgan', "o'chiq", "ho'l", 'quruq', 'eski', 'yangi', 'buklangan', 'yirtiq', 'soya', "yorug'", 'egilgan', 'qiyshiq', "to'la", "bo'sh"])]
];
Z.LOOK_CATS = CATS;
Z.lookCats = line => { const t = ' ' + low(line); return CATS.filter(c => c[2].test(t)).map(c => c[0]); };
const kw = s => [...new Set(low(s).replace(/[^a-z0-9' ]/g, ' ').split(' ').filter(w => w.length > 1))];
/* near-duplicate lines: the same words, or all words of a 3+ word line inside the other */
Z.lookDups = lines => lines.map((l, i) => { const a = kw(l); return a.length > 0 && lines.slice(0, i).some(m => { const b = kw(m); if (!b.length) return false; const [x, y] = a.length <= b.length ? [a, b] : [b, a]; return x.every(w => y.includes(w)) && (x.length >= 3 || x.length == y.length); }); });
/* 0..1 score of a v3 result */
Z.lookScore = r => {
  const judged = r.ok + r.wrong;
  const qty = Math.min(1, r.ok / Math.max(1, r.goal)), acc = judged ? r.ok / judged : 0, prec = r.ok ? Math.min(1, (r.kinds || 0) / r.ok / .7) : 0;
  const comp = r.missed == null ? null : r.ok / Math.max(1, r.ok + r.missed);
  const parts = [[qty, .4], [acc, .25], [prec, .2], [comp, .15]].filter(x => x[0] != null), w = parts.reduce((a, x) => a + x[1], 0);
  return Math.max(0, Math.min(1, parts.reduce((a, x) => a + x[0] * x[1], 0) / w));
};
const QN = ['chap yuqori', "o'ng yuqori", "o'ng past", 'chap past'];

function look(P, c) {
  const L = Z.lvl('look', c), { sec, goal, delay } = L.step, S = Z.S();
  const hist = (S.profile.lookPlaces || []).filter(x => x && x.p);
  let photo = null, place = '';
  P.cleanup(() => { if (photo) URL.revokeObjectURL(photo); });
  P.title(c.kick || '2-hafta, kuzatish', 'Joyni kuzatish');
  P.busy = () => false;
  const recent = [...new Set(hist.slice(-6).reverse().map(x => x.p))].slice(0, 4);
  P.set(`<div class="art-slot">${Z.img('i-kuzatish', `<div class="bigic">${svg('eye', 1.6)}</div>`)}</div>${Z.badge(L)}
  <p class="sub center">Bitta buyum yoki joy tanlang va ${sec} soniya diqqat bilan qarang. Ilova qaysi bo'lakka qarashni ko'rsatib turadi.${delay ? ` Keyin ${delay} soniya hisob bilan chalg'iysiz va shundan keyin yozasiz.` : ''} Maqsad ${goal} ta detal.</p>
  <label class="lbl">Qaysi joy?</label><input class="inp" id="pl" maxlength="40" placeholder="Masalan: oshxona tokchasi, ish stoli, deraza tashqarisi" autocomplete="off">
  ${recent.length ? `<p class="mut" style="margin-top:6px">Yaqinda: ${recent.map(esc).join(', ')}</p>` : ''}<p class="mut" id="plw" style="margin-top:6px;color:var(--honey)" hidden></p>
  <label class="chipbtn" id="phl">${svg('image', 2, 18)}<span id="pht">Tavsiya: avval joyni suratga oling, tekshirish aniqroq bo'ladi</span><input type="file" accept="image/*" capture="environment" id="phf" hidden></label><div id="phv"></div>
  <button class="chipbtn" id="alt">${svg('image', 2, 18)}Bugun ilova ichidagi rasm bilan</button>
  <button class="cta" id="go" style="margin-top:16px">${svg('play')}${sec} soniya qarashni boshlash</button>`, el => {
    const pl = $('#pl', el), plw = $('#plw', el);
    pl.oninput = () => {
      const v = low(pl.value.trim()), hit = v && hist.filter(x => low(x.p) == v).pop();
      if (hit) { const d = Math.round((Date.parse(Z.today()) - Date.parse(hit.d)) / 864e5); plw.hidden = d > 6; plw.textContent = `Bu joyni ${d ? `${d} kun oldin` : 'bugun'} kuzatgansiz. Detallarni ko'rmasdan, eslab yozib qo'yishingiz mumkin. Boshqa joy tanlash yaxshiroq.`; } else plw.hidden = true;
    };
    $('#alt', el).onclick = () => P.swap('scene');
    const f = $('#phf', el);
    f.onchange = () => { const file = f.files && f.files[0]; if (!file) return; if (photo) URL.revokeObjectURL(photo); photo = URL.createObjectURL(file);
      $('#pht', el).textContent = 'Surat tayyor. Tekshirishda u bilan solishtirasiz'; $('#phv', el).innerHTML = `<img class="phprev" src="${photo}" alt="Siz olgan surat">`; Z.buzz(15); };
    $('#go', el).onclick = () => { place = pl.value.trim().slice(0, 40); if (place.length < 2) { Z.shake(pl); return Z.toast('Joy nomini yozing'); } watch(); };
  });

  function watch() {
    const total = window.__LOOK_SEC || sec, endAt = now() + total * 1000;
    P.busy = () => true;
    P.set(`<p class="sub center" id="lt">Qarang: ranglar, sonlar, joylashuv, mayda izlar.</p>
    <div class="quad"><i></i><i></i><i></i><i></i></div><p class="qnow" id="qn">Endi: ${QN[0]}</p>
    <div class="orbwrap sm"><svg viewBox="0 0 320 320">${Z.GRADS}${Z.ring(146, 1, 'ring')}</svg><div class="orb still"></div><div class="orbtxt"><div class="disp num" id="clock">${Z.mmss(total)}</div></div></div>
    <button class="cta ghost" id="skip">Tayyor, keyingisiga</button>`, el => {
      Z.awake(true);
      const qs = $$('.quad i', el); let lastQ = -1;
      const t = P.every(() => {
        const l = Math.max(0, (endAt - now()) / 1000), q = Math.min(3, Math.floor((1 - l / total) * 4));
        $('#clock', el).textContent = Z.mmss(Math.ceil(l)); Z.setRing($('#ring', el), l / total);
        if (q != lastQ) { lastQ = q; qs.forEach((x, i) => x.classList.toggle('on', i == q)); $('#qn', el).textContent = `Endi: ${QN[q]}`; if (q) { Z.buzz(15); Z.ping(880, .05); } }
        if (l <= 0) { P.clear(t); Z.chime(); Z.buzz(80); next(Math.round(total)); }
      }, 200);
      $('#skip', el).onclick = () => { P.clear(t); next(Math.round(total - Math.max(0, (endAt - now()) / 1000))); };
    });
  }
  function next(watched) { Z.awake(false); if (delay) return distract(watched); write(watched, null); }
  /* serial sevens, so the details have to come from memory, not from a glance a second ago */
  function distract(watched) {
    const d = window.__LOOK_DELAY || delay; let cur = 100 - (Math.floor(Math.random() * 3)), typed = '', ok = 0, tries = 0; const endAt = now() + d * 1000;
    const kp = Z.keypad(k => { if (k == '⌫') typed = typed.slice(0, -1); else if (k == '✓') { if (!typed) return; tries++; const right = +typed == cur - 7; if (right) { ok++; Z.ping(990, .05); } else Z.buzz([20, 30, 20]); cur = right ? cur - 7 : cur - 7; typed = ''; } else if (typed.length < 3) typed += k; paint(); });
    P.set(`<h2 class="disp">Endi qaramang</h2><p class="sub" style="margin:6px 0 10px">${d} soniya: har safar 7 ni ayirib boring.</p>
    <div class="drain"><span class="fill" id="dr"></span><span>Hisob</span><b class="num" id="cl">${Z.msS(d)}</b></div>
    <div class="prob" id="pr"></div><div class="ans" id="an"></div>${kp.html}`, el => {
      kp.mount(el); paint();
      Z.drainTimer(P, el, d, () => write(watched, { ok, tries }));
    });
    function paint() { const pr = $('#pr'); if (!pr) return; pr.innerHTML = `${cur} <i>−</i> 7`; $('#an').textContent = typed || ' '; }
  }
  function write(watched, s7) {
    let lines = []; const t0 = now();
    P.set(`<h2 class="disp">Endi qaramasdan yozing</h2><p class="sub" style="margin:6px 0 12px">Har detal yangi qatorda. Rang, son va joyni qo'shing: «kitob» emas, «chapda 2 ta qizil kitob».</p>
    <textarea id="ta" rows="9" placeholder="Har bir detal yangi qatorda"></textarea>
    <div class="goal"><div class="tr"><i class="b" id="gb" style="width:0%"></i></div><b class="num" id="gc">0 / ${goal}</b></div>
    <div class="catbar" id="cb">${CATS.map(c => `<span data-c="${c[0]}">${c[1]} <b>0</b></span>`).join('')}</div>
    <p class="mut" id="dp" style="margin-top:6px" hidden></p>
    <button class="cta" id="ok" style="margin-top:12px">Tekshirishga o'tish</button>`, el => {
      const ta = $('#ta', el);
      ta.oninput = () => {
        lines = ta.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 60);
        const n = lines.length; $('#gc', el).textContent = `${n} / ${goal}`; $('#gb', el).style.width = Math.min(100, n / goal * 100) + '%';
        const cnt = {}; lines.forEach(l => Z.lookCats(l).forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }));
        $$('[data-c]', el).forEach(x => { const v = cnt[x.dataset.c] || 0; x.querySelector('b').textContent = v; x.classList.toggle('on', v > 0); });
        const dups = Z.lookDups(lines).filter(Boolean).length, dp = $('#dp', el); dp.hidden = !dups; dp.textContent = `${dups} ta detal takrorlanyapti. Har qatorda yangi narsa yozing.`;
        if (n == goal) { Z.bump($('#gc', el)); Z.buzz(20); }
      };
      $('#ok', el).onclick = () => { if (!lines.length) return Z.shake(ta); check(lines, watched, s7, Math.round((now() - t0) / 1000)); };
      setTimeout(() => ta.focus(), 400);
    });
  }
  function check(lines, watched, s7, writeSec) {
    const dup = Z.lookDups(lines), mark = lines.map(() => null); let missed = 0;
    const ICON = { 1: 'check', 0: 'x', 2: 'eye' }, CLS = { 1: 'ok', 0: 'no', 2: 'unk' };
    P.set(`<h2 class="disp">Endi qarab tekshiring</h2><p class="sub" style="margin:6px 0 12px">${photo ? 'Suratga qarang.' : 'Joyga qaytib qarang.'} Har detalni bosing: bir marta to'g'ri, ikki marta noto'g'ri, uch marta tekshirib bo'lmadi.</p>
    ${photo ? `<img class="phcheck" src="${photo}" alt="Siz olgan surat">` : ''}
    <div class="lines">${lines.map((l, i) => `<button class="ln" data-i="${i}"><i></i><span>${esc(l)}</span>${dup[i] ? '<em class="dup">takror</em>' : Z.lookCats(l).length ? `<em>${Z.lookCats(l).slice(0, 2).join(', ')}</em>` : ''}</button>`).join('')}</div>
    <div class="card" style="margin-top:12px"><div class="row sp"><div><b>Yozilmay qolganlar</b><div class="mut">Ko'zga tashlanadigan, lekin yozmagan narsalar soni</div></div><div class="stepper sm"><button id="mm" aria-label="Kamaytirish">−</button><b class="num" id="mv">0</b><button id="mp" aria-label="Ko'paytirish">+</button></div></div></div>
    <div class="goal"><span class="mut" id="lf">${lines.length} ta belgilanmagan</span><b class="num" id="okn">0 ✓</b></div>
    <button class="cta" id="ok" style="margin-top:6px" disabled>Saqlash</button>`, el => {
      const upd = () => { const left = mark.filter(x => x == null).length; $('#lf', el).textContent = left ? `${left} ta belgilanmagan` : 'Hammasi belgilandi'; $('#okn', el).textContent = `${mark.filter(x => x == 1).length} ✓`; $('#ok', el).disabled = left > 0; };
      $$('.ln', el).forEach(b => b.onclick = () => { const i = +b.dataset.i; mark[i] = mark[i] == null ? 1 : mark[i] == 1 ? 0 : mark[i] == 0 ? 2 : 1; b.className = 'ln ' + CLS[mark[i]]; b.querySelector('i').innerHTML = svg(ICON[mark[i]], 3, 14); Z.buzz(8); upd(); });
      const mv = $('#mv', el);
      $('#mm', el).onclick = () => { missed = Math.max(0, missed - 1); mv.textContent = missed; };
      $('#mp', el).onclick = () => { missed = Math.min(30, missed + 1); mv.textContent = missed; Z.bump(mv); };
      $('#ok', el).onclick = () => {
        if (mark.some(x => x == null)) return Z.toast('Avval hamma detalni belgilang');
        const okI = lines.map((l, i) => mark[i] == 1 && !dup[i]), cats = {};
        lines.forEach((l, i) => { if (okI[i]) Z.lookCats(l).forEach(k => { cats[k] = (cats[k] || 0) + 1; }); });
        const r = { k: 'look', v: 3, n: lines.length, ok: okI.filter(Boolean).length, wrong: mark.filter(x => x == 0).length, unk: mark.filter(x => x == 2).length, dup: dup.filter(Boolean).length,
          goal, kinds: lines.filter((l, i) => okI[i] && Z.lookCats(l).length).length, cats, missed, photo: photo ? 1 : 0, place, sec, watched, delay, s7: s7 || undefined, writeSec,
          wrongL: lines.filter((l, i) => mark[i] == 0).slice(0, 5) };
        const pr = Z.S().profile; pr.lookPlaces = [...(pr.lookPlaces || []), { p: place, d: Z.today() }].slice(-30); Z.save('profile');
        P.finish(Z.lvDone(r, L, Z.lookScore(r)));
      };
    });
  }
}
R.look = (P, c) => look(P, c);
}
