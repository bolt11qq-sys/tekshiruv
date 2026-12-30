/* Ziyrak: mashqlar. Har biri (P, ctx) oladi: P.set ekranni almashtiradi, P.finish natijani saqlaydi.
   Kunlik va erkin mashqlar darajaga moslashadi; sinov va o'lchovlar o'zgarmaydi. Natijada tahlil uchun tafsilotlar yoziladi. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const R = Z.RUN = {};
const now = () => Date.now();
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- levels ---------- */
const adapt = c => c.mode == 'daily' || c.mode == 'free';
Z.adapt = adapt;
function lvl(key, c, fixed) {
  const D = Z.LEVELS[key];
  if (adapt(c) && !(fixed && fixed.force)) return { ...Z.lv(key), key, ad: 1 };
  if (fixed && typeof fixed == 'object') return { i: -1, step: fixed, max: D.steps.length, key, ad: 0 };
  const i = typeof fixed == 'number' ? fixed : D.start;
  return { i, step: D.steps[i], max: D.steps.length, key, ad: 0 };
}
const badge = L => !L || !L.ad ? '' : `<div class="lvb"><span class="lvn">${L.i + 1}-daraja</span><span class="lvd">${Array.from({ length: L.max }, (_, j) => `<i class="${j <= L.i ? 'on' : ''}"></i>`).join('')}</span><span class="lvl">${esc(L.step.label)}</span></div>`;
const lvDone = (r, L, p) => {
  if (p != null && isFinite(p)) r.p = Math.round(Math.max(0, Math.min(1, p)) * 100) / 100;
  if (L && L.ad && p != null && isFinite(p)) { const u = Z.lvUpdate(L.key, p); (r.lvs = r.lvs || []).push({ key: u.key, from: u.from, to: u.to, note: u.note }); }
  return r;
};
Z.lvDone = lvDone;
Z.lvl = lvl; Z.badge = badge;
const SR = [24, 72, 168];
const stagesFor = (c, first) => c.mode == 'daily' ? [...(first ? [first] : []), ...SR] : first ? [first] : [];

/* small shared pieces */
const intro = (img, ic, text, go, L, extra = '') => `<div class="art-slot">${Z.img(img, `<div class="bigic">${svg(ic, 1.6)}</div>`)}</div>${badge(L)}<p class="sub center">${text}</p>${extra}<button class="cta" id="go" style="margin-top:18px">${svg('play')}${go}</button>`;
function drainTimer(P, el, total, onEnd) {
  const endAt = now() + total * 1000, dr = $('#dr', el);
  if (dr) requestAnimationFrame(() => dr.style.transform = 'scaleX(1)');
  const t = P.every(() => { const l = Math.max(0, (endAt - now()) / 1000); const cl = $('#cl', el); if (cl) cl.textContent = Z.msS(Math.ceil(l)); if (dr) dr.style.transform = `scaleX(${l / total})`; if (l <= 0) { P.clear(t); onEnd(); } }, 200);
  return t;
}
const drain = (label, sec) => `<div class="drain"><span class="fill" id="dr"></span><span>${label}</span><b class="num" id="cl">${Z.msS(sec)}</b></div>`;

Z.dIntro = intro; Z.drain = drain; Z.drainTimer = drainTimer;

/* ---------- timer drills: breath counting (tap), describing, deep focus (probes) ---------- */
function timerDrill(P, o) {
  const total = o.min * 60;
  let left = total, run = false, endAt = 0, dist = 0, started = false, tick = null;
  const prev = Z.lastOf(o.kind);
  const B = { k: 0, cycles: 0, over: 0, under: 0, resets: 0, half: [0, 0], taps: 0 };
  const Q = { probes: 0, on: 0, none: 0, next: 0, open: false };
  const probeGap = () => window.__PROBE_SEC ? window.__PROBE_SEC : rnd(120, 240);
  Q.next = probeGap();
  P.busy = () => started && left > 0;
  const prevTap = prev && prev.cycles != null ? `${prev.cycles}` : '-';
  const tapUI = `<div class="bct"><div class="counts"><div><span class="mut">To'g'ri aylana</span><b class="num" id="cyc" style="color:var(--iris)">0</b></div><div><span class="mut">Oldingi safar</span><b class="num">${prevTap}</b></div></div>
    <div class="bcbtns"><button class="bcn" id="bn" disabled>Nafas<small>1 dan 8 gacha</small></button><button class="bc9" id="b9" disabled>9<small>to'qqizinchi</small></button></div>
    <button class="linkbtn bclost" id="bl" disabled>Adashdim, 1 dan boshlayman</button></div>`;
  const distUI = `<div class="counts"><div><span class="mut">Chalg'ishlar</span><b class="num" id="dist" style="color:#FF9FB4">0</b></div><div><span class="mut">Oldingi safar</span><b class="num">${prev && prev.dist != null ? prev.dist : '-'}</b></div></div>
    <button class="dist" id="distbtn" disabled>Chalg'idim<small>${o.distHint || 'hisob 1 dan qayta boshlanadi'}</small></button>`;
  P.set(`<p class="sub center">${o.hint}</p>
  <div class="orbwrap ${o.kind}"><svg viewBox="0 0 320 320">${Z.GRADS}${Z.ring(146, 1, 'ring', o.grad || 'rg')}</svg>
  <div class="orb ${o.orb || ''}"></div><div class="orbtxt"><div class="disp num" id="clock">${Z.mmss(left)}</div></div></div>
  <div class="phase2" id="phase">Tayyor bo'lsangiz, boshlang</div>
  ${o.tap ? tapUI : o.dist ? distUI : '<div style="height:16px"></div>'}
  ${o.sudoku ? `<button class="chipbtn" id="sdk">${svg('grid', 2, 18)}Ilovadagi qiyin Sudoku bilan ishlash</button><div id="sdkbox"></div>` : ''}
  <div class="pair"><button class="cta" id="runbtn">${svg('play')}Boshlash</button><button class="cta ghost" id="endbtn">Tugatish</button></div>
  <div class="probe" id="probe" hidden><div class="pbody"><div class="kick">Tekshiruv</div><h2 class="disp">Hozir xayolingiz ishdamidi?</h2><p class="mut">Halol javob bering, hech kim baholamaydi.</p><div class="pair"><button class="cta" id="py">Ha, ishda edim</button><button class="cta ghost" id="pn">Yo'q, qochgan edi</button></div></div></div>`, el => {
    const clock = $('#clock', el), ring = $('#ring', el), ph = $('#phase', el), rb = $('#runbtn', el);
    const orb = $('.orb', el); orb.style.animationPlayState = 'paused';
    const tapBtns = ['#bn', '#b9', '#bl', '#distbtn'].map(s => $(s, el)).filter(Boolean);
    const paint = () => { clock.textContent = Z.mmss(Math.ceil(left)); Z.setRing(ring, left / total); };
    let warnT = 0;
    const say = (txt, cls) => { ph.textContent = txt; ph.className = 'phase2 ' + (cls || ''); clearTimeout(warnT); if (cls) warnT = setTimeout(() => { ph.className = 'phase2'; ph.textContent = run ? (o.runText || 'Davom eting') : 'Pauza'; }, 2200); };
    const toggle = () => {
      run = !run; started = true;
      tapBtns.forEach(b => b.disabled = !run);
      rb.className = run ? 'cta ghost' : 'cta'; rb.innerHTML = svg(run ? 'pause' : 'play') + (run ? 'Pauza' : 'Davom etish');
      say(run ? (o.runText || 'Davom eting') : 'Pauza');
      orb.style.animationPlayState = run ? 'running' : 'paused';
      Z.awake(run);
      if (run) { endAt = now() + left * 1000; tick = P.every(() => { left = Math.max(0, (endAt - now()) / 1000); paint(); if (o.probes && !Q.open && total - left >= Q.next && left > 20) openProbe(); if (left <= 0) done(); }, 250); }
      else { P.clear(tick); }
    };
    let ended = false;
    const done = () => {
      if (ended) return; ended = true;
      P.clear(tick); run = false; Z.awake(false); Z.chime(); Z.buzz([60, 60, 120]);
      const used = Math.round(total - left), r = { k: o.kind, min: o.min, sec: used, full: left <= 0 ? 1 : 0 };
      if (o.tap) Object.assign(r, { cycles: B.cycles, miss: B.over + B.under, over: B.over, under: B.under, resets: B.resets, half: B.half, bpm: used > 30 && B.taps ? Math.round(B.taps / (used / 60)) : null, dist: B.over + B.under + B.resets });
      if (o.dist) r.dist = dist;
      if (o.probes) Object.assign(r, { probes: Q.probes, on: Q.on });
      o.then(r);
    };
    rb.onclick = toggle;
    $('#endbtn', el).onclick = () => {
      if (!started) return P.back();
      if (run) toggle();
      Z.confirm('Hozir tugatasizmi?', `${Math.round((total - left) / 60)} daqiqa bajarildi. Natija shunday saqlanadi.`, 'Ha, tugatish', 'Davom etish', done);
    };
    const ripple = (btn, e) => {
      const r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, rp = document.createElement('span');
      rp.className = 'rip'; rp.style.cssText = `width:${d}px;height:${d}px;left:${(e.clientX || r.left + r.width / 2) - r.left - d / 2}px;top:${(e.clientY || r.top + r.height / 2) - r.top - d / 2}px`;
      btn.appendChild(rp); setTimeout(() => rp.remove(), 700);
    };
    const half = () => { B.half[total - left < total / 2 ? 0 : 1]++; };
    const pulse = c => orb.animate([{ filter: 'brightness(1)' }, { filter: `brightness(1.35) hue-rotate(${c}deg)` }, { filter: 'brightness(1)' }], { duration: 500 });
    if (o.tap) {
      $('#bn', el).onclick = e => { if (!run) return; B.taps++; B.k++; ripple(e.currentTarget, e); Z.buzz(10); pulse(0);
        if (B.k > 8) { B.over++; half(); B.k = 0; Z.buzz([40, 50, 40]); say("9-nafasni o'tkazib yubordingiz. 1 dan boshlang", 'warn'); } };
      $('#b9', el).onclick = e => { if (!run) return; B.taps++; ripple(e.currentTarget, e);
        if (B.k == 8) { B.cycles++; const c = $('#cyc', el); c.textContent = B.cycles; Z.bump(c); Z.ping(880, .08); Z.buzz(18); pulse(60); say("To'g'ri. Yana 1 dan", 'good'); }
        else { B.under++; half(); Z.buzz([40, 50, 40]); say('Erta bosildi. 1 dan boshlang', 'warn'); }
        B.k = 0; };
      $('#bl', el).onclick = () => { if (!run) return; B.resets++; half(); B.k = 0; Z.ping(330, .08, 'triangle', .04); say('Yaxshi, sezdingiz. 1 dan boshlang', 'good'); };
    }
    const db = $('#distbtn', el);
    if (db) db.onclick = e => {
      if (!run) return;
      dist++; Z.buzz(30); Z.ping(330, .08, 'triangle', .04); ripple(db, e);
      const n = $('#dist', el); n.textContent = dist; Z.bump(n);
      orb.animate([{ filter: 'hue-rotate(0)' }, { filter: 'hue-rotate(130deg) brightness(1.2)' }, { filter: 'hue-rotate(0)' }], { duration: 700 });
    };
    const pr = $('#probe', el);
    function openProbe() {
      Q.open = true; pr.hidden = false; Z.ping(660, .12, 'sine', .05); Z.buzz([30, 60, 30]);
      if (!Z.RM) pr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      let closed = false;
      const close = ans => { if (closed) return; closed = true; clearTimeout(auto); pr.hidden = true; Q.open = false; if (ans != null) { Q.probes++; if (ans) Q.on++; } else Q.none++; Q.next = (total - left) + probeGap(); };
      const auto = setTimeout(() => close(null), 25000);
      $('#py', pr).onclick = () => { close(1); Z.toast("Yaxshi. Davom eting"); };
      $('#pn', pr).onclick = () => { close(0); Z.toast("Sezganingiz yaxshi. Ishga qayting"); };
    }
    const sb = $('#sdk', el);
    if (sb) sb.onclick = () => { sb.remove(); Z.sudokuBoard($('#sdkbox', el), 28, () => Z.toast("Sudoku yechildi. Taymer davom etadi.")); };
  });
}

function breathOpts(min, then) {
  return { min, kind: 'breath', tap: true, then, runText: "Har nafas chiqarganda bosing",
    hint: "Ko'zingizni yarim yuming. Har nafas chiqarganda «Nafas» tugmasini bosing: 1, 2... 8 marta. To'qqizinchi nafasda «9» ni bosing va yana boshidan. Hisobni yo'qotsangiz, «Adashdim» ni bosing." };
}
const fin0 = P => r => P.finish(lvDone(r, null, Z.score(r)));
R.breath10 = (P, c) => { P.title(c.kick || 'Diqqat', 'Nafas sanash'); timerDrill(P, breathOpts(10, fin0(P))); };
R.breath15 = (P, c) => { P.title(c.kick || '1-hafta sinovi', 'Nafas sanash, 15 daqiqa'); timerDrill(P, breathOpts(15, fin0(P))); };
R.breathDescribe = (P, c) => {
  P.title(c.kick || '1-hafta, diqqat', 'Nafas sanash');
  timerDrill(P, breathOpts(10, r1 => {
    P.title('2-qism', 'Buyumni tasvirlash');
    timerDrill(P, { min: 5, kind: 'describe', orb: 'lil', grad: 'rgL', runText: "Shakli, rangi, chiziqlari, soyasi...",
      hint: "Yoningizdagi bitta buyumni tanlang. Unga qarab, ovoz chiqarmay ichingizda batafsil tasvirlang: shakli, rangi, yuzasi, kichik izlari.",
      then: r2 => P.finish(lvDone({ ...r1, k: 'breath', describe: r2.sec }, null, Z.score(r1))) });
  }));
};
function deepOpts(min, then) {
  return { min, kind: 'deep', dist: true, probes: true, then, sudoku: true, orb: 'hon', grad: 'rgH', runText: 'Faqat shu ish', distHint: "belgi qo'ying va ishga qayting",
    hint: "Telefonni bildirishnomasiz qo'ying va bitta qiyin ish tanlang: og'ir matn yoki qiyin Sudoku. Chalg'isangiz, tugmani bosib qayting. Har 2-4 daqiqada ilova ohista so'raydi: xayolingiz ishdamidi?" };
}
R.deep20 = (P, c) => { P.title(c.kick || 'Chuqur diqqat', '20 daqiqa bitta ish'); timerDrill(P, deepOpts(20, fin0(P))); };
R.deep25 = (P, c) => { P.title(c.kick || '6-hafta sinovi', '25 daqiqa uzluksiz'); timerDrill(P, deepOpts(25, fin0(P))); };
R.baseBreath = (P, c) => { P.title(c.kick, 'Diqqat, 10 daqiqa'); timerDrill(P, breathOpts(10, fin0(P))); };

/* ---------- observe a real place or a silent video, checked line by line ---------- */
const PRECISE = new RegExp("(^|[\\s,.;:(])(" + ["\\d", "bir", "ikki", "ikkita", "uch", "to'rt", "besh", "olti", "yetti", "sakkiz", "to'qqiz", "o'n",
  "qizil", "ko'k", "yashil", "sariq", "oq", "qora", "kulrang", "jigarrang", "pushti", "binafsha", "zangori", "to'q", "och", "kumush", "oltin", "rangli",
  "chap", "o'ng", "yuqori", "past", "tepa", "ust", "ost", "yon", "orqa", "old", "o'rta", "burchak", "ichida", "tashqari"].join('|') + ")", 'i');
const isPrecise = line => PRECISE.test(line.toLowerCase().replace(/[’ʻʼ`‘]/g, "'"));
Z.isPrecise = isPrecise;
function observeReal(P, o) {
  let lines = [], photo = null;
  P.cleanup(() => { if (photo) URL.revokeObjectURL(photo); });
  P.set(`<div class="art-slot">${Z.img(o.img, `<div class="bigic">${svg(o.ic, 1.6)}</div>`)}</div>
  <p class="sub center">${o.intro}</p>
  ${o.photo ? `<label class="chipbtn" id="phl">${svg('image', 2, 18)}<span id="pht">Ixtiyoriy: avval joyni suratga oling</span><input type="file" accept="image/*" capture="environment" id="phf" hidden></label><div id="phv"></div>` : ''}
  ${o.alt ? `<button class="chipbtn" id="alt">${svg('image', 2, 18)}${o.altText}</button>` : ''}
  <button class="cta" id="go" style="margin-top:18px">${svg('play')}${o.goText}</button>`, el => {
    $('#go', el).onclick = look;
    const a = $('#alt', el); if (a) a.onclick = () => P.swap(o.alt);
    const f = $('#phf', el);
    if (f) f.onchange = () => { const file = f.files && f.files[0]; if (!file) return; if (photo) URL.revokeObjectURL(photo); photo = URL.createObjectURL(file);
      $('#pht', el).textContent = "Surat tayyor. Tekshirishda u bilan solishtirasiz"; $('#phv', el).innerHTML = `<img class="phprev" src="${photo}" alt="Siz olgan surat">`; Z.buzz(15); };
  });
  P.busy = () => false;
  function look() {
    const total = o.sec; let endAt = now() + total * 1000;
    P.busy = () => true;
    P.set(`<p class="sub center">${o.lookText}</p><div class="orbwrap sm"><svg viewBox="0 0 320 320">${Z.GRADS}${Z.ring(146, 1, 'ring')}</svg><div class="orb still"></div><div class="orbtxt"><div class="disp num" id="clock">${Z.mmss(total)}</div></div></div>
    <button class="cta ghost" id="skip">Tayyor, yozishga o'tish</button>`, el => {
      Z.awake(true);
      const t = P.every(() => { const l = Math.max(0, (endAt - now()) / 1000); $('#clock', el).textContent = Z.mmss(Math.ceil(l)); Z.setRing($('#ring', el), l / total); if (l <= 0) { P.clear(t); Z.chime(); Z.buzz(80); write(); } }, 250);
      $('#skip', el).onclick = () => { P.clear(t); write(); };
    });
  }
  function write() {
    Z.awake(false);
    P.set(`<h2 class="disp">Endi qaramasdan yozing</h2><p class="sub" style="margin:6px 0 12px">${o.writeText}</p>
    <textarea id="ta" rows="10" placeholder="Har bir detal yangi qatorda. Masalan: chapda 2 ta qizil kitob"></textarea>
    <div class="goal"><div class="tr"><i class="b" id="gb" style="width:0%"></i></div><b class="num" id="gc">0 / ${o.goal}</b></div>
    <p class="mut" id="pc" style="margin-top:6px">Aniq detallar (rang, son, joy): 0</p>
    <button class="cta" id="ok">Tekshirishga o'tish</button>`, el => {
      const ta = $('#ta', el);
      ta.oninput = () => { lines = ta.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 60); const n = lines.length; $('#gc', el).textContent = `${n} / ${o.goal}`; $('#gb', el).style.width = Math.min(100, n / o.goal * 100) + '%'; $('#pc', el).textContent = `Aniq detallar (rang, son, joy): ${lines.filter(isPrecise).length}`; if (n == o.goal) { Z.bump($('#gc', el)); Z.buzz(20); } };
      $('#ok', el).onclick = () => { if (!lines.length) return Z.shake(ta); check(); };
      setTimeout(() => ta.focus(), 400);
    });
  }
  function check() {
    const mark = lines.map(() => 1);
    P.set(`<h2 class="disp">${o.checkTitle}</h2><p class="sub" style="margin:6px 0 12px">${photo ? "Suratga qarang. Noto'g'ri chiqqan detallarni bosing." : o.checkText}</p>
    ${photo ? `<img class="phcheck" src="${photo}" alt="Siz olgan surat">` : ''}
    <div class="lines">${lines.map((l, i) => `<button class="ln ok" data-i="${i}"><i>${svg('check', 3, 14)}</i><span>${esc(l)}</span>${isPrecise(l) ? '<em>aniq</em>' : ''}</button>`).join('')}</div>
    <div class="goal"><span class="mut">To'g'ri</span><b class="num" id="okn">${lines.length} / ${lines.length}</b></div>
    <button class="cta" id="ok" style="margin-top:14px">Saqlash</button>`, el => {
      $$('.ln', el).forEach(b => b.onclick = () => { const i = +b.dataset.i; mark[i] = mark[i] ? 0 : 1; b.className = 'ln ' + (mark[i] ? 'ok' : 'no'); b.querySelector('i').innerHTML = svg(mark[i] ? 'check' : 'x', 3, 14); Z.buzz(10); const n = mark.filter(Boolean).length; $('#okn', el).textContent = `${n} / ${lines.length}`; });
      $('#ok', el).onclick = () => {
        const ok = mark.filter(Boolean).length, kinds = lines.filter((l, i) => mark[i] && isPrecise(l)).length;
        const r = { k: o.kind, n: lines.length, ok, goal: o.goal, kinds, photo: photo ? 1 : 0 };
        P.finish(lvDone(r, null, Z.score(r)));
      };
    });
  }
}
R.look = (P, c) => { P.title(c.kick || '2-hafta, kuzatish', 'Joyni kuzatish'); observeReal(P, { kind: 'look', ic: 'eye', img: 'i-kuzatish', sec: 120, goal: 15, photo: true, alt: 'scene', altText: 'Bugun ilova ichidagi rasm bilan',
  intro: "Bitta buyum yoki joy tanlang: stol, javon, deraza tashqarisi. Har kuni boshqa joy bo'lsin. 2 daqiqa diqqat bilan qarang.", goText: '2 daqiqa qarashni boshlash',
  lookText: "Qarang: ranglar, sonlar, joylashuv, mayda izlar.", writeText: "Ko'rgan detallaringizni yozing. Maqsad 15 ta. Rang, son va joyni qo'shing.", checkTitle: 'Endi qarab tekshiring', checkText: "Joyga qaytib qarang. Noto'g'ri chiqqan detallarni bosing." }); };
R.people = (P, c) => { P.title(c.kick || '5-hafta, odamlar', 'Odamni kuzatish'); observeReal(P, { kind: 'people', ic: 'user', img: 'i-odam', sec: 120, goal: 10, alt: 'person', altText: 'Bugun ilova ichidagi rasm bilan',
  intro: "Intervyu videosi yoki kino sahnasini oching va ovozini o'chiring. 2 daqiqa odamni kuzating: kiyim, qo'llar, poyabzal, o'tirishi, atrofidagi narsalar.", goText: '2 daqiqa kuzatishni boshlash',
  lookText: "Faqat ko'ring, hali taxmin qilmang.", writeText: "Ko'rgan 10 ta detalni yozing. Faqat ko'rganingizni, taxminsiz.", checkTitle: "Videoni qayta ko'ring", checkText: "Videoni qayta ko'ring. Taxmin bo'lib chiqqan yoki noto'g'ri detallarni bosing." }); };

/* ---------- quiz from a picture ---------- */
function quizDrill(P, c, o) {
  const L = o.L, data = o.make(L.step), qs = o.questions(data, L.step), sec = L.step.sec;
  P.busy = () => false;
  P.set(intro(o.img, o.ic, o.intro(L.step), 'Rasmni ochish', L), el => $('#go', el).onclick = show);
  function show() {
    P.busy = () => true;
    P.set(`${drain('Eslab qoling', sec)}<div class="pic reveal">${o.draw(data)}</div><button class="cta ghost" id="sk">Yodladim</button>`, el => {
      const t = drainTimer(P, el, sec, quiz);
      $('#sk', el).onclick = () => { P.clear(t); quiz(); };
    });
  }
  let i = 0, ok = 0, started = false; const by = {};
  function quiz() {
    started = true;
    if (i >= qs.length) { const r = { k: o.kind, ok, of: qs.length, by, n: L.step.n || L.step.p, sec }; return P.finish(lvDone(r, L, ok / qs.length)); }
    const q = qs[i], t = q.t || 'has';
    P.set(`<div class="qdots">${qs.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div>
    <div class="qnum">${i + 1}-savol, ${qs.length} tadan</div><h2 class="disp q">${esc(q.q)}</h2>
    <div class="opts">${q.opts.map((x, j) => `<button class="opt" data-j="${j}" style="animation-delay:${j * 60}ms">${esc(x)}</button>`).join('')}</div>`, el => {
      $$('.opt', el).forEach(b => b.onclick = () => {
        if (el.dataset.done) return; el.dataset.done = 1;
        const right = q.opts[b.dataset.j] == q.a;
        by[t] = by[t] || [0, 0]; by[t][1]++;
        if (right) { ok++; by[t][0]++; b.classList.add('right'); Z.ping(990, .12); Z.buzz(15); }
        else { b.classList.add('wrong'); Z.shake(b); Z.buzz([30, 40, 30]); $$('.opt', el).find(x => q.opts[x.dataset.j] == q.a).classList.add('right'); }
        setTimeout(() => { i++; quiz(); }, right ? 650 : 1200);
      });
    });
  }
}
const sceneQuiz = (P, c, L, count) => quizDrill(P, c, { kind: 'scene', ic: 'image', img: 'i-rasm', L, make: s => Z.makeScene(s.n), questions: d => Z.sceneQuestions(d, count), draw: d => Z.sceneSvg(d),
  intro: s => `${s.sec} soniya rasmga qarang: narsalar, ranglar, qaysi katakda turgani. Keyin ${count} ta savol beriladi.` });
R.scene = (P, c) => { P.title(c.kick || 'Kuzatish', 'Rasm kuzatuvi'); sceneQuiz(P, c, lvl('scene', c), 8); };
R.sceneTest = (P, c) => { P.title(c.kick || '2-hafta sinovi', 'Rasm kuzatuvi'); sceneQuiz(P, c, lvl('scene', c, { n: 10 + Z.R(2), sec: 30, label: '', force: 1 }), 10); };
R.person = (P, c) => {
  const L = lvl('person', c);
  P.title(c.kick || 'Odamlar', L.step.p > 1 ? 'Odamlar rasmi' : 'Odam rasmi');
  quizDrill(P, c, { kind: 'person', ic: 'user', img: 'i-odam', L, make: s => Z.makePeople(s.p), questions: (d, s) => Z.peopleQuestions(d, s.p > 1 ? 9 : 8), draw: d => Z.peopleSvg(d),
    intro: s => s.p > 1 ? `${s.p} kishi, ${s.sec} soniya. Har birining kiyimi, qo'lidagi narsasi va belgilarini eslab qoling. Kim qayerda turgani ham so'raladi.` : `${s.sec} soniya odamga qarang: kiyimi, rangi, qo'lidagi narsa, ko'zoynak, sumka. Keyin 8 ta savol.` });
};

/* ---------- what changed ---------- */
R.changed = (P, c) => {
  const L = lvl('changed', c), { n, sec, c: want } = L.step;
  P.title(c.kick || (adapt(c) ? 'Kuzatish' : '5-hafta sinovi'), "Nima o'zgardi?");
  const sc = Z.makeScene(n), ch = Z.changeScene(sc, want), cnt = ch.changed.length, look = 60;
  P.busy = () => false;
  P.set(intro('i-ozgardi', 'swap', `${sec} soniya rasmga qarang. Keyin rasmda ${cnt} ta narsa o'zgaradi: rangi, o'zi, yo'qoladi yoki yangisi paydo bo'ladi. 1 daqiqada o'zgargan kataklarni bosing.`, 'Boshlash', L), el => $('#go', el).onclick = s1);
  function s1() {
    P.busy = () => true;
    P.set(`${drain('Eslab qoling', sec)}<div class="pic reveal">${Z.sceneSvg(sc)}</div>`, el => drainTimer(P, el, sec, s2));
  }
  function s2() {
    P.set(`<div class="blinkwrap">${Z.eye([0, 0, 0], true)}<h2 class="disp center">Ko'zingizni yuming...</h2></div>`, () => {});
    P.later(s3, 1600);
  }
  function s3() {
    const t0 = now(), picked = new Set();
    P.set(`<div class="drain"><span class="fill" id="dr" style="transform:scaleX(1)"></span><span>${cnt} ta o'zgarishni toping</span><b class="num" id="cl">1:00</b></div>
    <div class="pic reveal">${Z.sceneSvg(ch.next, { pick: 1 })}</div><div class="picks" id="pk">${Array.from({ length: cnt }, () => '<i></i>').join('')}</div><button class="cta" id="ok">Tekshirish</button>`, el => {
      const dr = $('#dr', el);
      const t = P.every(() => { const l = Math.max(0, look - (now() - t0) / 1000); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / look})`; if (l <= 0) { P.clear(t); reveal(); } }, 200);
      $$('.cell', el).forEach(g => g.addEventListener('click', () => {
        if (el.dataset.done) return;
        const cc = +g.dataset.cell;
        if (picked.has(cc)) { picked.delete(cc); g.classList.remove('sel'); } else if (picked.size < cnt) { picked.add(cc); g.classList.add('sel'); Z.buzz(12); Z.ping(700, .06); }
        $$('#pk i', el).forEach((x, j) => x.classList.toggle('on', j < picked.size));
      }));
      $('#ok', el).onclick = () => { P.clear(t); reveal(); };
      function reveal() {
        if (el.dataset.done) return; el.dataset.done = 1;
        const took = Math.round((now() - t0) / 1000); let found = 0, wrong = 0;
        $$('.cell', el).forEach(g => { const cc = +g.dataset.cell, isC = ch.changed.includes(cc); if (picked.has(cc)) { g.classList.add(isC ? 'hit' : 'miss'); if (isC) found++; else wrong++; } else if (isC) g.classList.add('missed'); });
        const kinds = ch.kinds.map(k => ({ t: k.t, found: picked.has(k.cell) ? 1 : 0 }));
        $('#ok', el).outerHTML = `<p class="sub center" style="margin:10px 0">Yashil: topdingiz. Qizil: o'zgarmagan edi. Chiziqli: topilmagan o'zgarish.</p><button class="cta" id="fin">Natijani ko'rish</button>`;
        $('#fin', el).onclick = () => { const r = { k: 'changed', found, of: cnt, sec: took, wrong, kinds }; P.finish(lvDone(r, L, Math.max(0, found - wrong) / cnt)); };
        if (found == cnt) Z.confetti($('.pic', el));
      }
    });
  }
};

/* ---------- room scene with recognition ---------- */
function roomDrill(P, c, L) {
  const { n, sec } = L.step, items = Z.makeRoom(n), lvlI = L.i < 0 ? 1 : L.i, test = Z.roomTest(items, lvlI);
  P.busy = () => false;
  P.set(intro('i-kuzatish', 'eye', `${sec} soniya xonaga qarang: javonlar, stol, pol, deraza. Keyin 20 ta narsadan qaysilari xonada bo'lganini tanlaysiz va ba'zilarining joyini aytasiz.`, 'Xonaga kirish', L), el => $('#go', el).onclick = show);
  function show() {
    P.busy = () => true;
    P.set(`${drain(`${items.length} ta narsa`, sec)}<div class="pic reveal roomp">${Z.roomSvg(items)}</div><button class="cta ghost" id="sk">Yodladim</button>`, el => {
      const t = drainTimer(P, el, sec, pickStage);
      $('#sk', el).onclick = () => { P.clear(t); pickStage(); };
    });
  }
  function pickStage() {
    const sel = new Set(); let res = null;
    P.set(`<h2 class="disp">Qaysilari xonada bor edi?</h2><p class="sub" style="margin:6px 0 12px">Rangi ham muhim. Faqat aniq eslaganingizni belgilang: yo'q narsani belgilash ball kamaytiradi.</p>
    <div class="rgrid">${test.grid.map((o, i) => `<button class="rt" data-i="${i}" style="animation-delay:${i * 25}ms">${Z.tileSvg(o)}<span>${esc(Z.itemName(o))}</span></button>`).join('')}</div>
    <div class="goal"><span class="mut">Belgilandi</span><b class="num" id="sn">0</b></div><button class="cta" id="ok" style="margin-top:12px">Tekshirish</button>`, el => {
      $$('.rt', el).forEach(b => b.onclick = () => { if (res) return; const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('sel', sel.has(i)); Z.buzz(8); $('#sn', el).textContent = sel.size; });
      $('#ok', el).onclick = () => {
        if (res) return zones(res);
        let hit = 0, fa = 0; const missed = [];
        test.grid.forEach((o, i) => { const b = $(`.rt[data-i="${i}"]`, el); if (sel.has(i)) { if (o.lure) { fa++; b.classList.add('fa'); } else { hit++; b.classList.add('hitt'); } } else if (!o.lure) { missed.push(Z.itemName(o)); b.classList.add('missed'); } });
        res = { hit, fa, missed, of: test.grid.filter(o => !o.lure).length, lures: test.grid.filter(o => o.lure).length };
        $('#ok', el).insertAdjacentHTML('beforebegin', `<p class="sub center" style="margin:10px 0">Yashil: to'g'ri. Qizil: xonada yo'q edi. Chiziqli: bor edi, belgilanmadi.</p>`);
        $('#ok', el).textContent = "Joylarga o'tish";
      };
    });
  }
  function zones(res) {
    let i = 0, pos = 0; const qs = test.zoneQ;
    const step = () => {
      if (i >= qs.length) {
        const ok = Math.max(0, res.hit - res.fa) + pos, total = res.of + qs.length;
        const r = { k: 'roomScene', n: items.length, sec, hit: res.hit, fa: res.fa, of: res.of, lures: res.lures, pos, posOf: qs.length, ok, total, missed: res.missed.slice(0, 8) };
        return P.finish(lvDone(r, L, ok / total));
      }
      const q = qs[i];
      P.set(`<div class="qdots">${qs.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div><div class="qnum">Joylashuv, ${i + 1} / ${qs.length}</div><h2 class="disp q">${esc(q.q)}</h2>
      <div class="opts">${q.opts.map((x, j) => `<button class="opt" data-j="${j}">${esc(x)}</button>`).join('')}</div>`, el => {
        $$('.opt', el).forEach(b => b.onclick = () => {
          if (el.dataset.done) return; el.dataset.done = 1;
          const right = q.opts[b.dataset.j] == q.a;
          if (right) { pos++; b.classList.add('right'); Z.ping(990, .12); } else { b.classList.add('wrong'); Z.shake(b); $$('.opt', el).find(x => q.opts[x.dataset.j] == q.a).classList.add('right'); }
          setTimeout(() => { i++; step(); }, right ? 650 : 1200);
        });
      });
    };
    step();
  }
}
R.roomScene = (P, c) => { P.title(c.kick || 'Kuzatish', 'Xona kuzatuvi'); roomDrill(P, c, lvl('room', c)); };
R.roomBase = (P, c) => { P.title(c.kick, 'Xona kuzatuvi'); roomDrill(P, c, lvl('room', c, { n: 24, sec: 60, label: '', force: 1 })); };
R.room = R.roomBase;

/* ---------- order of events ---------- */
R.order = (P, c) => {
  const L = lvl('order', c), n = L.step.n, seq = Z.makeOrder(n);
  P.title(c.kick || 'Xotira', 'Ketma-ketlik');
  P.busy = () => false;
  P.set(intro('i-taymer', 'link', `Ekranda ${n} ta narsa birin-ketin paydo bo'ladi. Ularning tartibini eslab qoling, keyin xuddi shu tartibda bosasiz. Har bir narsani oldingisiga hikoya bilan bog'lang.`, "Ko'rsatishni boshlash", L), el => $('#go', el).onclick = play);
  function play() {
    P.busy = () => true;
    P.set(`<div class="qnum center" id="sq">Diqqat...</div><div class="ogrid">${[...Array(9)].map((_, i) => `<div class="oc" data-c="${i}"></div>`).join('')}</div>`, el => {
      let j = -1;
      const clear = () => $$('.oc', el).forEach(x => x.innerHTML = '');
      const next = () => {
        clear();
        j++; if (j >= n) return P.later(recall, 500);
        const o = seq[j], cell = $(`.oc[data-c="${o.cell}"]`, el);
        cell.innerHTML = Z.tileSvg(o); $('#sq', el).textContent = `${j + 1} / ${n}`;
        if (!Z.RM) cell.firstChild.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1 }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        Z.ping(520 + j * 40, .06);
        P.later(() => { clear(); P.later(next, 280); }, window.__ORDER_MS || 1250);
      };
      P.later(next, 700);
    });
  }
  function recall() {
    const opts = Z.shuffle(seq.map((o, i) => ({ ...o, i }))), picked = [];
    let checked = false, okN = 0;
    P.set(`<h2 class="disp">Qaysi tartibda chiqdi?</h2><p class="sub" style="margin:6px 0 12px">Birinchisidan boshlab bosing. Xato bossangiz, orqaga qaytaring.</p>
    <div class="rgrid ord">${opts.map((o, k) => `<button class="rt" data-k="${k}">${Z.tileSvg(o)}<b class="onum"></b></button>`).join('')}</div>
    <p class="sub center" id="om" style="margin:10px 0" hidden></p>
    <div class="pair" style="margin-top:12px"><button class="cta ghost" id="un">Orqaga</button><button class="cta" id="ok" disabled>Tekshirish</button></div>`, el => {
      const paint = () => { $$('.rt', el).forEach(b => { const p = picked.indexOf(+b.dataset.k); b.classList.toggle('sel', p >= 0); b.querySelector('.onum').textContent = p >= 0 ? p + 1 : ''; }); $('#ok', el).disabled = picked.length < n; };
      $$('.rt', el).forEach(b => b.onclick = () => { if (checked) return; const k = +b.dataset.k; if (picked.includes(k)) return; picked.push(k); Z.buzz(8); paint(); });
      $('#un', el).onclick = () => { if (checked) return; picked.pop(); paint(); };
      $('#ok', el).onclick = () => {
        if (checked) { const r = { k: 'order', n, ok: okN, items: seq.map(Z.itemName) }; return P.finish(lvDone(r, L, okN / n)); }
        checked = true;
        picked.forEach((k, pos) => { const b = $(`.rt[data-k="${k}"]`, el), right = opts[k].i == pos; if (right) okN++; b.classList.add(right ? 'hitt' : 'fa'); if (!right) b.insertAdjacentHTML('beforeend', `<small class="orr">${opts[k].i + 1}</small>`); });
        $('#un', el).remove(); $('#ok', el).parentElement.style.display = 'block';
        const om = $('#om', el); om.hidden = false; om.textContent = `${okN} / ${n} o'z o'rnida.${okN < n ? " Qizil kartadagi kichik raqam: aslida nechanchi edi." : ''}`;
        $('#ok', el).textContent = 'Davom etish';
        if (okN == n) Z.confetti($('.rgrid', el));
      };
    });
  }
};

/* ---------- words ---------- */
function wordStudy(P, o) {
  const items = o.items;
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-zanjir', `<div class="bigic">${svg('link', 1.6)}</div>`)}</div>${badge(o.L)}<p class="sub center">${o.intro}</p>${o.tip ? `<div class="tip">${svg('spark', 2, 18)}<span>${o.tip}</span></div>` : ''}<button class="cta" id="go" style="margin-top:18px">${svg('play')}So'zlarni ko'rsatish</button>`, el => $('#go', el).onclick = study);
  function study() {
    const t0 = now(), lim = o.limit; P.busy = () => true;
    P.set(`<div class="drain"><span class="fill" id="dr"></span><span>${items.length} ta so'zni yodlang</span><b class="num" id="cl">${lim ? Z.msS(lim) : '0:00'}</b></div>
    <div class="tiles">${items.map((w, i) => `<div class="tile" style="animation-delay:${i * 45}ms"><span>${i + 1}</span>${esc(w)}</div>`).join('')}</div>
    <button class="cta lil" id="ok">Yodladim</button>`, el => {
      const dr = $('#dr', el); if (lim) requestAnimationFrame(() => dr.style.transform = 'scaleX(1)'); else dr.style.transform = 'scaleX(0)';
      const t = P.every(() => { const e = (now() - t0) / 1000; if (lim) { const l = Math.max(0, lim - e); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / lim})`; if (l <= 0) { P.clear(t); o.then(Math.round(e)); } } else { $('#cl', el).textContent = Z.msS(e); } }, 250);
      $('#ok', el).onclick = () => { P.clear(t); o.then(Math.round((now() - t0) / 1000)); };
    });
  }
}
Z.recallWords = (P, items, title, then) => {
  P.busy = () => true;
  P.set(`<h2 class="disp">${title}</h2><p class="sub" style="margin:6px 0 12px">Esingizdagi so'zlarni yozing: bo'sh joy yoki vergul bilan. Tartib muhim emas.</p>
  <textarea id="ta" rows="7" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="masalan: choynak daryo qalam"></textarea>
  <div class="goal"><span class="mut">Yozildi</span><b class="num" id="gc">0 / ${items.length}</b></div><button class="cta lil" id="ok">Tekshirish</button>`, el => {
    const ta = $('#ta', el), uniq = () => [...new Set(Z.splitWords(ta.value))];
    ta.oninput = () => { $('#gc', el).textContent = `${uniq().length} / ${items.length}`; };
    setTimeout(() => ta.focus(), 400);
    $('#ok', el).onclick = () => {
      const typed = uniq(), norm = items.map(Z.norm), hit = norm.map(w => typed.includes(w) ? 1 : 0);
      const ok = hit.filter(Boolean).length, extra = typed.filter(w => !norm.includes(w));
      P.set(`<h2 class="disp">${ok} / ${items.length} so'z</h2><p class="sub" style="margin:6px 0 10px">Yashil kartalar: esladingiz.${extra.length ? ` Ro'yxatda yo'q so'zlar: ${esc(extra.slice(0, 6).join(', '))}.` : ''}</p>
      <div class="tiles">${items.map((w, i) => `<div class="tile ${hit[i] ? 'hitt' : 'miss'}" style="animation-delay:${i * 35}ms"><span>${i + 1}</span>${esc(w)}</div>`).join('')}</div><button class="cta" id="fin">Davom etish</button>`, el2 => {
        if (ok >= items.length * .75) Z.confetti($('.tiles', el2));
        $('#fin', el2).onclick = () => then(ok, { hit, extra: extra.slice(0, 8) });
      });
    };
  });
};
R.link15 = (P, c) => {
  const L = lvl('words', c), n = L.step.n;
  P.title(c.kick || '3-hafta, xotira', "So'z zanjiri");
  const items = Z.sample(Z.WORDS, n), st = stagesFor(c, 1);
  wordStudy(P, { items, L, intro: `${n} ta so'zni bitta g'alati, kulgili hikoyaga bog'lang. 1 soatdan keyin yodingizdan yozasiz${st.length > 1 ? ', keyin yana 1, 3 va 7 kundan keyin' : ''}.`, tip: "3 sahnaga bo'ling. Masalan: choynak velosiped minib olmani quvlayapti. Qancha g'alati bo'lsa, shuncha yaxshi eslanadi.",
    then: sec => { const id = Z.addPend({ kind: 'words', items, label: `So'z zanjiri: ${n} so'z`, stages: st, src: c, lv: L.ad ? 'words' : null }); P.finish({ k: 'link', n, items, studySec: sec, pend: id }); } });
};
R.words20 = (P, c) => {
  P.title(c.kick || '3-hafta sinovi', "So'z xotirasi");
  const items = Z.sample(Z.WORDS, 20);
  wordStudy(P, { items, limit: 180, intro: "20 ta so'z, 3 daqiqa yodlash. Keyin darhol yozasiz, ertaga yana bir bor tekshiriladi.", tip: "Hikoya usulidan foydalaning: so'zlarni bitta voqeaga bog'lang.",
    then: () => Z.recallWords(P, items, 'Endi yozing', (ok, det) => { const id = Z.addPend({ kind: 'words', items, label: "3-hafta sinovi: ertangi tekshiruv", stages: [24], src: c }); const r = { k: 'words', n: 20, ok, items, ...det, pend: id }; P.finish(lvDone(r, null, ok / 20)); }) });
};
R.baseWords = (P, c) => {
  P.title(c.kick, "So'z xotirasi");
  const items = Z.sample(Z.WORDS, 20);
  wordStudy(P, { items, limit: 120, intro: "20 ta tasodifiy so'zni 2 daqiqa o'qing, keyin yodingizdan yozasiz. Hech qanday usul shart emas, odatdagidek eslang.",
    then: () => Z.recallWords(P, items, 'Endi yozing', (ok, det) => P.finish(lvDone({ k: 'words', n: 20, ok, items, ...det }, null, ok / 20))) });
};

/* ---------- memory palace ---------- */
function palace(P, c, fixedN, test) {
  const S = Z.S(), L = !test && adapt(c) ? lvl('palace', c) : lvl('palace', c, { n: fixedN, label: '', force: 1 });
  const n = L.step.n;
  P.title(c.kick || (test ? '4-hafta sinovi' : 'Xotira saroyi'), test ? "Xarid ro'yxati" : `Xotira saroyi: ${n} joy`);
  const need = () => (S.profile.loci || []).filter(Boolean).length < n;
  if (need()) return setup();
  start();
  function setup() {
    P.busy = () => false;
    const have = (S.profile.loci || []).filter(Boolean), sug = Z.LOCI.filter(l => !have.includes(l));
    const list = [...have, ...sug].slice(0, Math.max(n, have.length));
    P.set(`<div class="art-slot">${Z.img('i-saroy', `<div class="bigic">${svg('home', 1.6)}</div>`)}</div><h2 class="disp center">Saroyingizni quring</h2><p class="sub center" style="margin:6px 0 14px">Uyingizda eshikdan boshlab yuradigan yo'lingizdagi ${n} ta aniq joyni tartib bilan yozing. Ilova taklif qilgan joylarni o'zingiznikiga almashtiring.</p>
    <div class="loci">${list.map((l, i) => `<label><span>${i + 1}</span><input value="${esc(l)}" data-i="${i}"></label>`).join('')}</div><button class="cta" id="ok">Saroyni saqlash</button>`, el => {
      $('#ok', el).onclick = () => { S.profile.loci = $$('input', el).map(x => x.value.trim()).filter(Boolean).slice(0, 20); Z.save('profile'); if (need()) return Z.toast(`Kamida ${n} ta joy kerak`); start(); };
    });
  }
  function start() {
    const loci = S.profile.loci.slice(0, n), items = Z.sample(test ? Z.GROCERY : Z.WORDS, n);
    P.busy = () => false;
    P.set(`<div class="art-slot">${Z.img(test ? 'i-xarid' : 'i-saroy', `<div class="bigic">${svg('home', 1.6)}</div>`)}</div>${badge(L)}<p class="sub center">${test ? "20 ta xarid ro'yxati. Har narsani saroyingizdagi joyga g'alati holatda joylang. Darhol va 24 soatdan keyin yozasiz." : `Har bir narsani saroyingizdagi joyga g'alati, kulgili holatda tasavvur qiling. Keyin yo'l bo'ylab "yurib" eslaysiz.`}</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Joylashni boshlash</button>`, el => $('#go', el).onclick = () => study(loci, items));
  }
  function study(loci, items) {
    const t0 = now(); P.busy = () => true;
    P.set(`<div class="drain"><span class="fill" id="dr" style="transform:scaleX(0)"></span><span>Joylang</span><b class="num" id="cl">0:00</b></div>
    <div class="path">${loci.map((l, i) => `<div class="stop" style="animation-delay:${i * 50}ms"><i>${i + 1}</i><span class="lo">${esc(l)}</span><b>${esc(items[i])}</b></div>`).join('')}</div><button class="cta lil" id="ok">Yodladim</button>`, el => {
      const t = P.every(() => { $('#cl', el).textContent = Z.msS((now() - t0) / 1000); }, 500);
      $('#ok', el).onclick = () => { P.clear(t); const studySec = Math.round((now() - t0) / 1000); Z.recallPalace(P, loci, items, "Yo'l bo'ylab yuring", (ok, det) => {
        const st = test ? [24] : stagesFor(c);
        const id = st.length ? Z.addPend({ kind: 'palace', items, loci, label: test ? "4-hafta sinovi: 24 soatdan keyin" : `Xotira saroyi: ${n} joy`, stages: st, src: c }) : undefined;
        const r = { k: 'palace', n, ok, items, loci, ...det, studySec, test: test ? 1 : undefined, pend: id };
        P.finish(lvDone(r, test ? null : L, ok / n));
      }); };
    });
  }
}
Z.recallPalace = (P, loci, items, title, then) => {
  P.busy = () => true;
  P.set(`<h2 class="disp">${title}</h2><p class="sub" style="margin:6px 0 12px">Har joyda nima turganini yozing.</p>
  <div class="loci rec">${loci.map((l, i) => `<label><span>${i + 1}</span><em>${esc(l)}</em><input data-i="${i}" autocapitalize="none" autocomplete="off" spellcheck="false"></label>`).join('')}</div><button class="cta lil" id="ok">Tekshirish</button>`, el => {
    $('#ok', el).onclick = () => {
      const vals = $$('input', el).map(x => Z.norm(x.value)), N = items.map(Z.norm); let ok = 0, shift = 0; const hit = [];
      $$('label', el).forEach((lb, i) => { const r = vals[i] && vals[i] == N[i]; hit.push(r ? 1 : 0); if (r) ok++; else if (vals[i] && (vals[i] == N[i - 1] || vals[i] == N[i + 1])) shift++; lb.classList.add(r ? 'hitt' : 'miss'); if (!r) lb.insertAdjacentHTML('beforeend', `<small>${esc(items[i])}</small>`); });
      $('#ok', el).outerHTML = `<p class="sub center" style="margin:10px 0">${ok} / ${items.length} to'g'ri.</p><button class="cta" id="fin">Davom etish</button>`;
      if (ok >= items.length * .75) Z.confetti($('.loci', el));
      $('#fin', el).onclick = () => then(ok, { hit, shift });
    };
  });
};
R.palace10 = (P, c) => palace(P, c, 10);
R.palace15 = (P, c) => palace(P, c, 15);
R.palace20 = (P, c) => palace(P, c, 20);
R.palaceTest = (P, c) => palace(P, c, 20, true);

/* ---------- digits ---------- */
function keypad(onKey) {
  return { html: `<div class="kpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(k => `<button data-k="${k}" class="${k == '✓' ? 'okk' : k == '⌫' ? 'del' : ''}" aria-label="${k == '⌫' ? "O'chirish" : k == '✓' ? 'Tayyor' : k}">${k}</button>`).join('')}</div>`,
    mount: el => $$('.kpad button', el).forEach(b => b.onclick = () => { Z.buzz(8); b.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 160 }); onKey(String(b.dataset.k)); }) };
}
Z.keypad = keypad;
Z.recallDigits = (P, num, title, then) => {
  const n = num.length; let typed = '', done = false;
  P.busy = () => true;
  const kp = keypad(k => {
    if (done) return;
    if (k == '⌫') typed = typed.slice(0, -1); else if (k == '✓') return check(); else if (typed.length < n) typed += k;
    draw();
  });
  P.set(`<h2 class="disp">${title}</h2><p class="sub" style="margin:6px 0 12px">Bilmagan joyingizni taxmin qilib to'ldiring.</p><div class="slots" id="sl"></div>${kp.html}`, el => { kp.mount(el); draw(); });
  function draw() { const el = $('#sl'); if (!el) return; el.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < typed.length ? 'f' : ''} ${i == typed.length ? 'cur' : ''}">${typed[i] || ''}</i>`).join(''); }
  function check() {
    done = true;
    const ok = num.split('').filter((d, i) => typed[i] == d).length;
    P.set(`<h2 class="disp">${ok} / ${n} raqam</h2><p class="sub" style="margin:6px 0 12px">Yuqorida sizniki, pastda to'g'risi.</p>
    <div class="slots res">${num.split('').map((d, i) => `<i class="${typed[i] == d ? 'ok' : 'no'}"><u>${typed[i] || '·'}</u>${d}</i>`).join('')}</div><button class="cta" id="fin" style="margin-top:18px">Davom etish</button>`, el => {
      if (ok >= n * .8) Z.confetti($('.slots', el));
      $('#fin', el).onclick = () => then(ok, typed);
    });
  }
};
function digits(P, c, L, limit, then) {
  const n = L.step.n, num = Z.digits(n), S = Z.S();
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-raqam', `<div class="bigic">${svg('hash', 1.6)}</div>`)}</div>${badge(L)}<p class="sub center">${n} xonali sonni yodlaysiz. Har ikki raqamni bitta sahnaga aylantiring va sahnalarni xotira saroyingiz joylariga qo'ying.</p>
  <details class="shapes"><summary>Raqam shakllari</summary><div>${S.profile.shapes.map((s, i) => `<span><b>${i}</b>${esc(s.replace(/\s*\(\d\)$/, ''))}</span>`).join('')}</div></details>
  <button class="cta" id="go" style="margin-top:18px">${svg('play')}Sonni ko'rsatish</button>`, el => $('#go', el).onclick = study);
  function study() {
    const t0 = now(); P.busy = () => true;
    const groups = num.match(/.{1,2}/g);
    P.set(`<div class="drain"><span class="fill" id="dr"></span><span>Yodlang</span><b class="num" id="cl">${limit ? Z.msS(limit) : '0:00'}</b></div>
    <div class="dgrid">${groups.map((g, i) => `<div class="dg" style="animation-delay:${i * 60}ms"><b>${g}</b><small>${g.split('').map(d => esc((S.profile.shapes[d] || d).replace(/\s*\(\d\)$/, ''))).join(' + ')}</small></div>`).join('')}</div>
    <button class="cta lil" id="ok">Yodladim</button>`, el => {
      const dr = $('#dr', el); if (limit) requestAnimationFrame(() => dr.style.transform = 'scaleX(1)'); else dr.style.transform = 'scaleX(0)';
      const t = P.every(() => { const e = (now() - t0) / 1000; if (limit) { const l = Math.max(0, limit - e); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / limit})`; if (l <= 0) { P.clear(t); recall(); } } else $('#cl', el).textContent = Z.msS(e); }, 250);
      $('#ok', el).onclick = () => { P.clear(t); recall(); };
    });
  }
  const recall = () => Z.recallDigits(P, num, 'Sonni yozing', (ok, typed) => then(ok, { num, typed }));
}
const digitPend = (c, num) => { const st = stagesFor(c); return st.length ? Z.addPend({ kind: 'digits', items: num, label: `Raqamlar: ${num.length} xonali son`, stages: st, src: c }) : undefined; };
R.digits20 = (P, c) => { const L = lvl('digits', c); P.title(c.kick || '7-hafta, raqamlar', 'Raqam xotirasi'); digits(P, c, L, 0, (ok, d) => P.finish(lvDone({ k: 'digits', n: L.step.n, ok, ...d, pend: digitPend(c, d.num) }, L, ok / L.step.n))); };
R.digits30 = (P, c) => { const L = lvl('digits', c, { n: 30, label: '', force: 1 }); P.title(c.kick || '7-hafta sinovi', '30 xonali son'); digits(P, c, L, 300, (ok, d) => P.finish(lvDone({ k: 'digits', n: 30, ok, ...d }, null, ok / 30))); };

/* ---------- faces and names ---------- */
Z.quizFaces = (P, F, then) => {
  const order = Z.shuffle(F); let i = 0, ok = 0; const wrong = [];
  P.busy = () => true;
  const step = () => {
    if (i >= order.length) return then(ok, wrong);
    const f = order[i], opts = Z.shuffle(F.map(x => x.name));
    P.set(`<div class="qdots">${order.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div><div class="fbig">${Z.faceSvg(f)}</div><h2 class="disp q center">Bu kim?</h2>
    <div class="opts ${opts.length > 6 ? 'two' : ''}">${opts.map((x, j) => `<button class="opt" data-n="${esc(x)}" style="animation-delay:${j * 40}ms">${esc(x)}</button>`).join('')}</div>`, el => {
      $$('.opt', el).forEach(b => b.onclick = () => {
        if (el.dataset.done) return; el.dataset.done = 1;
        const right = b.dataset.n == f.name;
        if (right) { ok++; b.classList.add('right'); Z.ping(990, .12); } else { wrong.push({ a: f.name, b: b.dataset.n }); b.classList.add('wrong'); Z.shake(b); $$('.opt', el).find(x => x.dataset.n == f.name).classList.add('right'); }
        setTimeout(() => { i++; step(); }, right ? 650 : 1200);
      });
    });
  };
  step();
};
function faces(P, c, L, then) {
  const { n, sec } = L.step, F = Z.makeFaces(n);
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-yuz', `<div class="bigic">${svg('user', 1.6)}</div>`)}</div>${badge(L)}<p class="sub center">${n} ta notanish odamning yuzi va ismi. ${sec} soniya eslab qoling: yuzdagi bitta belgini ismga bog'lang (masalan, jingalak soch, Jasur).</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Tanishish</button>`, el => $('#go', el).onclick = study);
  function study() {
    P.busy = () => true;
    P.set(`${drain('Tanishing', sec)}<div class="faces ${n > 6 ? 'many' : ''}">${F.map((f, i) => `<div class="fc" style="animation-delay:${i * 90}ms">${Z.faceSvg(f)}<b>${esc(f.name)}</b></div>`).join('')}</div><button class="cta lil" id="ok">Yodladim</button>`, el => {
      const t = drainTimer(P, el, sec, quiz);
      $('#ok', el).onclick = () => { P.clear(t); quiz(); };
    });
  }
  let asked = false;
  const quiz = () => { if (asked) return; asked = true; Z.quizFaces(P, F, (ok, wrong) => then(ok, { wrong, F })); };
}
const facePend = (c, F) => { const st = stagesFor(c); return st.length ? Z.addPend({ kind: 'faces', items: F, label: `Yuz va ismlar: ${F.length} kishi`, stages: st, src: c }) : undefined; };
R.faces5 = (P, c) => { const L = lvl('faces', c); P.title(c.kick || '7-hafta, yuzlar', 'Yuz va ismlar'); faces(P, c, L, (ok, d) => P.finish(lvDone({ k: 'faces', ok, of: L.step.n, wrong: d.wrong, pend: facePend(c, d.F) }, L, ok / L.step.n))); };
R.digitsFaces = (P, c) => {
  const Ld = lvl('digits', c), Lf = lvl('faces', c);
  P.title(c.kick || '7-hafta', `1-qism: ${Ld.step.n} xonali son`);
  digits(P, c, Ld, 0, (d, dd) => {
    const r = lvDone({ k: 'digitsFaces', d, n: Ld.step.n, num: dd.num, typed: dd.typed }, Ld, d / Ld.step.n), pd = digitPend(c, dd.num);
    P.title('2-qism', 'Yuz va ismlar');
    faces(P, c, Lf, (f, fd) => { const pf = facePend(c, fd.F); P.finish(lvDone({ ...r, f, of: Lf.step.n, wrong: fd.wrong, pend: pd, pend2: pf }, Lf, f / Lf.step.n)); });
  });
};

/* ---------- mental math ---------- */
R.math10 = (P, c) => {
  const L = lvl('math', c), set = Z.mathLevel(L.step.t, 10);
  P.title(c.kick || 'Hisob', "Og'zaki hisob");
  P.busy = () => false;
  P.set(intro('i-hisob', 'hash', `10 ta misol: ${esc(L.step.label)}. Qog'ozsiz, miyada hisoblang. Har misolning vaqti o'lchanadi.`, 'Boshlash', L), el => $('#go', el).onclick = go);
  function go() {
    const t0 = now(); let i = 0, ok = 0, typed = '', q0 = now(), busy = false; const items = []; P.busy = () => true;
    const kp = keypad(k => {
      if (busy) return;
      if (k == '⌫') typed = typed.slice(0, -1); else if (k == '✓') { if (!typed) return; const right = +typed == set[i].r; if (right) ok++; items.push({ q: set[i].q, r: set[i].r, a: +typed, ok: right ? 1 : 0, ms: now() - q0 }); flash(right); return; } else if (typed.length < 6) typed += k;
      draw();
    });
    P.set(`<div class="row sp"><span class="mut" id="qn">1 / 10</span><b class="num" id="cl">0:00</b></div><div class="prob" id="pr"></div><div class="ans" id="an"></div>${kp.html}`, el => {
      kp.mount(el); draw();
      P.every(() => { const c2 = $('#cl'); if (c2) c2.textContent = Z.msS((now() - t0) / 1000); }, 500);
    });
    function draw() { const p = $('#pr'); if (!p) return; p.innerHTML = esc(set[i].q).replace('×', '<i>×</i>'); $('#an').textContent = typed || ' '; $('#qn').textContent = `${i + 1} / 10`; }
    function flash(right) {
      busy = true;
      const an = $('#an'); an.classList.add(right ? 'okk' : 'bad'); if (!right) { an.textContent = `${typed} → ${set[i].r}`; Z.shake(an); } else Z.ping(990, .1);
      Z.buzz(right ? 12 : [30, 40, 30]);
      P.later(() => { busy = false; an.classList.remove('okk', 'bad'); typed = ''; i++; q0 = now(); if (i >= 10) { const r = { k: 'math', ok, of: 10, sec: Math.round((now() - t0) / 1000), t: L.step.t, items }; return P.finish(lvDone(r, L, ok / 10)); } const p = $('#pr'); p.animate([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' }); draw(); }, right ? 350 : 1100);
    }
  }
};

/* ---------- sudoku ---------- */
Z.sudokuBoard = (box, givens, onSolve) => {
  const { puzzle, sol } = Z.sudoku(givens), cur = puzzle.slice(); let sel = -1, err = 0;
  box.innerHTML = `<div class="sdk">${cur.map((v, i) => `<button class="sc ${puzzle[i] ? 'gv' : ''} ${(Math.floor(i / 9) % 3 == 2 && Math.floor(i / 9) < 8) ? 'bb' : ''} ${(i % 9) % 3 == 2 && i % 9 < 8 ? 'br' : ''}" data-i="${i}">${v || ''}</button>`).join('')}</div>
  <div class="spad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="0" class="del" aria-label="O'chirish">${Z.svg('undo', 2.2, 20)}</button></div>`;
  const cells = $$('.sc', box);
  const paint = () => cells.forEach((c, i) => {
    c.textContent = cur[i] || ''; const r = Math.floor(i / 9), cc = i % 9, sr = Math.floor(sel / 9), scc = sel % 9;
    const peer = sel >= 0 && (r == sr || cc == scc || (Math.floor(r / 3) == Math.floor(sr / 3) && Math.floor(cc / 3) == Math.floor(scc / 3)));
    const same = sel >= 0 && cur[sel] && cur[i] == cur[sel];
    c.classList.toggle('sel', i == sel); c.classList.toggle('peer', peer && i != sel); c.classList.toggle('same', !!same && i != sel);
    c.classList.toggle('err', !!cur[i] && !puzzle[i] && conflict(i));
  });
  const conflict = i => { const v = cur[i], r = Math.floor(i / 9), c = i % 9; for (let k = 0; k < 9; k++) { const a = r * 9 + k, b = k * 9 + c, q = (r - r % 3 + Math.floor(k / 3)) * 9 + c - c % 3 + k % 3; if ((a != i && cur[a] == v) || (b != i && cur[b] == v) || (q != i && cur[q] == v)) return true; } return false; };
  cells.forEach(c => c.onclick = () => { sel = +c.dataset.i; paint(); });
  let solved = false;
  $$('.spad button', box).forEach(b => b.onclick = () => {
    if (solved) return;
    if (sel < 0 || puzzle[sel]) return Z.shake($('.sdk', box));
    const v = +b.dataset.k; if (v && v != sol[sel] && v != cur[sel]) err++;
    cur[sel] = v; Z.buzz(8); const c = cells[sel]; c.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'cubic-bezier(.34,1.56,.64,1)' }); paint();
    if (cur.every((v, i) => v == sol[i])) { solved = true; Z.chime(); Z.confetti($('.sdk', box), 40); onSolve(err); }
  });
  paint();
  return { err: () => err, _sol: sol, _cells: cells };
};
function sudokuDrill(P, c, L) {
  const g = L.step.g;
  P.busy = () => false;
  P.set(intro('i-sudoku', 'grid', `Har qator, ustun va 3×3 katakda 1 dan 9 gacha raqam bir martadan. Katakni tanlang, keyin raqamni bosing. Vaqt va noto'g'ri raqamlar o'lchanadi.`, 'Boshlash', L), el => $('#go', el).onclick = go);
  function go() {
    const t0 = now(); P.busy = () => true;
    P.set(`<div class="row sp" style="margin-bottom:10px"><span class="mut">Sudoku, ${esc(L.step.label)}</span><b class="num" id="cl">0:00</b></div><div id="bx"></div><button class="cta ghost" id="gv" style="margin-top:14px">Taslim bo'lish</button>`, el => {
      const t = P.every(() => { const x = $('#cl'); if (x) x.textContent = Z.msS((now() - t0) / 1000); }, 500);
      const sec = () => Math.round((now() - t0) / 1000);
      let ended = false;
      const fin = (solved, err) => { if (ended) return; ended = true; const r = { k: 'sudoku', sec: sec(), solved, err, g }; P.finish(lvDone(r, L, solved ? (err <= 2 ? .95 : err <= 6 ? .75 : .6) : 0)); };
      const b = Z.sudokuBoard($('#bx', el), g, err => { P.clear(t); P.later(() => fin(1, err), 900); });
      $('#gv', el).onclick = () => Z.confirm('Taslim bo\'lasizmi?', "Natija \"yechilmadi\" deb saqlanadi.", 'Ha', 'Davom etish', () => fin(0, b.err()));
    });
  }
}
R.sudoku = (P, c) => { P.title(c.kick || 'Mantiq', 'Sudoku'); sudokuDrill(P, c, lvl('sudoku', c, { g: 34, label: "o'rtacha" })); };
R.sudokuHard = (P, c) => { P.title(c.kick || 'Mantiq', 'Sudoku, qiyin'); sudokuDrill(P, c, lvl('sudoku', c, { g: 27, label: 'qiyin', force: 1 })); };
}
