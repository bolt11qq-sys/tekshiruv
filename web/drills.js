/* Ziyrak: mashqlar. Har biri (P, ctx) oladi: P.set ekranni almashtiradi, P.finish natijani saqlaydi. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const R = Z.RUN = {};
const now = () => Date.now();

/* ---------- timer drills: breathing, describing, deep focus ---------- */
function timerDrill(P, o) {
  // o: {min, kind, label, kick, hint, color, dist:true, then(fnResult)}
  const total = o.min * 60;
  let left = total, run = false, endAt = 0, dist = 0, started = false, tick = null;
  const prev = Z.lastOf(o.kind);
  P.busy = () => started && left > 0;
  P.set(`<p class="sub center">${o.hint}</p>
  <div class="orbwrap ${o.kind}"><svg viewBox="0 0 320 320">${Z.GRADS}${Z.ring(146, 1, 'ring', o.grad || 'rg')}</svg>
  <div class="orb ${o.orb || ''}"></div><div class="orbtxt"><div class="disp num" id="clock">${Z.mmss(left)}</div></div></div>
  <div class="phase2" id="phase">Tayyor bo'lsangiz, boshlang</div>
  ${o.dist ? `<div class="counts"><div><span class="mut">Chalg'ishlar</span><b class="num" id="dist" style="color:#FF9FB4">0</b></div><div><span class="mut">Oldingi safar</span><b class="num">${prev && prev.dist != null ? prev.dist : '-'}</b></div></div>
  <button class="dist" id="distbtn" disabled>Chalg'idim<small>${o.distHint || 'hisob 1 dan qayta boshlanadi'}</small></button>` : '<div style="height:16px"></div>'}
  ${o.sudoku ? `<button class="chipbtn" id="sdk">${svg('grid', 2, 18)}Ilovadagi qiyin Sudoku bilan ishlash</button><div id="sdkbox"></div>` : ''}
  <div class="pair"><button class="cta" id="runbtn">${svg('play')}Boshlash</button><button class="cta ghost" id="endbtn">Tugatish</button></div>`, el => {
    const clock = $('#clock', el), ring = $('#ring', el), ph = $('#phase', el), rb = $('#runbtn', el), db = $('#distbtn', el);
    const orb = $('.orb', el); orb.style.animationPlayState = 'paused';
    const paint = () => { clock.textContent = Z.mmss(Math.ceil(left)); Z.setRing(ring, left / total); };
    const toggle = () => {
      run = !run; started = true;
      if (db) db.disabled = false;
      rb.className = run ? 'cta ghost' : 'cta'; rb.innerHTML = svg(run ? 'pause' : 'play') + (run ? 'Pauza' : 'Davom etish');
      ph.textContent = run ? (o.runText || 'Davom eting') : 'Pauza';
      orb.style.animationPlayState = run ? 'running' : 'paused';
      Z.awake(run);
      if (run) { endAt = now() + left * 1000; tick = P.every(() => { left = Math.max(0, (endAt - now()) / 1000); paint(); if (left <= 0) done(); }, 250); }
      else { P.clear(tick); }
    };
    const done = () => {
      P.clear(tick); run = false; Z.awake(false); Z.chime(); Z.buzz([60, 60, 120]);
      const used = Math.round(total - left);
      o.then({ k: o.kind, min: o.min, dist, sec: used, full: left <= 0 });
    };
    rb.onclick = toggle;
    $('#endbtn', el).onclick = () => {
      if (!started) return P.back();
      if (run) toggle();
      Z.confirm('Hozir tugatasizmi?', `${Math.round((total - left) / 60)} daqiqa bajarildi. Natija shunday saqlanadi.`, 'Ha, tugatish', 'Davom etish', done);
    };
    if (db) db.onclick = e => {
      if (!started) return;
      dist++; Z.buzz(30); Z.ping(330, .08, 'triangle', .04);
      const r = db.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, rp = document.createElement('span');
      rp.className = 'rip'; rp.style.cssText = `width:${d}px;height:${d}px;left:${(e.clientX || r.left + r.width / 2) - r.left - d / 2}px;top:${(e.clientY || r.top + r.height / 2) - r.top - d / 2}px`;
      db.appendChild(rp); setTimeout(() => rp.remove(), 700);
      const n = $('#dist', el); n.textContent = dist; Z.bump(n);
      orb.animate([{ filter: 'hue-rotate(0)' }, { filter: 'hue-rotate(130deg) brightness(1.2)' }, { filter: 'hue-rotate(0)' }], { duration: 700 });
    };
    const sb = $('#sdk', el);
    if (sb) sb.onclick = () => { sb.remove(); Z.sudokuBoard($('#sdkbox', el), 28, () => Z.toast("Sudoku yechildi. Taymer davom etadi.")); };
  });
}

R.breath10 = (P, c) => { P.title(c.kick || 'Diqqat', 'Nafas sanash'); timerDrill(P, breathOpts(10, r => P.finish(r))); };
R.breath15 = (P, c) => { P.title(c.kick || '1-hafta sinovi', 'Nafas sanash, 15 daqiqa'); timerDrill(P, breathOpts(15, r => P.finish(r))); };
function breathOpts(min, then) {
  return { min, kind: 'breath', dist: true, then, runText: 'Sanang: 1 dan 10 gacha',
    hint: "Har nafas chiqarganda ichingizda sanang, 1 dan 10 gacha. Adashsangiz, pastdagi tugmani bosing va yana 1 dan boshlang." };
}
R.breathDescribe = (P, c) => {
  P.title(c.kick || '1-hafta, diqqat', 'Nafas sanash');
  timerDrill(P, breathOpts(10, r1 => {
    P.title('2-qism', 'Buyumni tasvirlash');
    timerDrill(P, { min: 5, kind: 'describe', orb: 'lil', grad: 'rgL', runText: "Shakli, rangi, chiziqlari, soyasi...",
      hint: "Yoningizdagi bitta buyumni tanlang. Unga qarab, ovoz chiqarmay ichingizda batafsil tasvirlang: shakli, rangi, yuzasi, kichik izlari.",
      then: r2 => P.finish({ ...r1, k: 'breath', describe: r2.sec }) });
  }));
};
R.deep20 = (P, c) => { P.title(c.kick || 'Chuqur diqqat', '20 daqiqa bitta ish'); timerDrill(P, deepOpts(20, r => P.finish(r))); };
R.deep25 = (P, c) => { P.title(c.kick || '6-hafta sinovi', '25 daqiqa uzluksiz'); timerDrill(P, deepOpts(25, r => P.finish(r))); };
function deepOpts(min, then) {
  return { min, kind: 'deep', dist: true, then, sudoku: true, orb: 'hon', grad: 'rgH', runText: 'Faqat shu ish', distHint: 'chiziq qo\'ying va ishga qayting',
    hint: "Telefonni bildirishnomasiz qo'ying va bitta qiyin ish tanlang: og'ir matn yoki qiyin Sudoku. Har chalg'iganingizda tugmani bosib, ishga qayting." };
}

/* ---------- observe a real place or a silent video ---------- */
function observeReal(P, o) {
  let n = 0;
  P.set(`<div class="art-slot">${Z.img(o.img, `<div class="bigic">${svg(o.ic, 1.6)}</div>`)}</div>
  <p class="sub center">${o.intro}</p>
  ${o.alt ? `<button class="chipbtn" id="alt">${svg('image', 2, 18)}${o.altText}</button>` : ''}
  <button class="cta" id="go" style="margin-top:18px">${svg('play')}${o.goText}</button>`, el => {
    $('#go', el).onclick = look;
    const a = $('#alt', el); if (a) a.onclick = () => P.swap(o.alt);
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
    <textarea id="ta" rows="10" placeholder="Har bir detal yangi qatorda"></textarea>
    <div class="goal"><div class="tr"><i class="b" id="gb" style="width:0%"></i></div><b class="num" id="gc">0 / ${o.goal}</b></div>
    <button class="cta" id="ok">Tayyor</button>`, el => {
      const ta = $('#ta', el);
      ta.oninput = () => { n = ta.value.split('\n').map(s => s.trim()).filter(Boolean).length; $('#gc', el).textContent = `${n} / ${o.goal}`; $('#gb', el).style.width = Math.min(100, n / o.goal * 100) + '%'; if (n == o.goal) { Z.bump($('#gc', el)); Z.buzz(20); } };
      $('#ok', el).onclick = () => { if (!n) return Z.shake(ta); check(); };
      setTimeout(() => ta.focus(), 400);
    });
  }
  function check() {
    let ok = n;
    P.set(`<h2 class="disp">${o.checkTitle}</h2><p class="sub" style="margin:6px 0 18px">${o.checkText}</p>
    <div class="stepper"><button id="m" aria-label="Kamaytirish">−</button><b class="disp num" id="v">${ok}</b><button id="p" aria-label="Ko'paytirish">+</button></div>
    <p class="mut center">${n} ta yozdingiz</p><button class="cta" id="ok" style="margin-top:18px">Saqlash</button>`, el => {
      const v = $('#v', el);
      $('#m', el).onclick = () => { ok = Math.max(0, ok - 1); v.textContent = ok; Z.bump(v); };
      $('#p', el).onclick = () => { ok = Math.min(n, ok + 1); v.textContent = ok; Z.bump(v); };
      $('#ok', el).onclick = () => P.finish({ k: o.kind, n, ok, goal: o.goal });
    });
  }
}
R.look = (P, c) => { P.title(c.kick || '2-hafta, kuzatish', 'Joyni kuzatish'); observeReal(P, { kind: 'look', ic: 'eye', img: 'i-kuzatish', sec: 120, goal: 15, alt: 'scene', altText: 'Bugun ilova ichidagi rasm bilan',
  intro: "Bitta buyum yoki joy tanlang: stol, javon, deraza tashqarisi. Har kuni boshqa joy bo'lsin. 2 daqiqa diqqat bilan qarang.", goText: '2 daqiqa qarashni boshlash',
  lookText: "Qarang: ranglar, sonlar, joylashuv, mayda izlar.", writeText: "Ko'rgan detallaringizni yozing. Maqsad 15 ta.", checkTitle: 'Endi qarab tekshiring', checkText: "Joyga qaytib qarang. Yozganlaringizdan nechtasi to'g'ri chiqdi?" }); };
R.people = (P, c) => { P.title(c.kick || '5-hafta, odamlar', 'Odamni kuzatish'); observeReal(P, { kind: 'people', ic: 'user', img: 'i-odam', sec: 120, goal: 10, alt: 'person', altText: 'Bugun ilova ichidagi rasm bilan',
  intro: "Intervyu videosi yoki kino sahnasini oching va ovozini o'chiring. 2 daqiqa odamni kuzating: kiyim, qo'llar, poyabzal, o'tirishi, atrofidagi narsalar.", goText: '2 daqiqa kuzatishni boshlash',
  lookText: "Faqat ko'ring, hali taxmin qilmang.", writeText: "Ko'rgan 10 ta detalni yozing. Faqat ko'rganingizni, taxminsiz.", checkTitle: 'Videoni qayta ko\'ring', checkText: "Nechtasi aniq ko'rilgan narsa chiqdi (taxmin emas)?" }); };

/* ---------- quiz from a picture ---------- */
function quizDrill(P, o) {
  const data = o.make(), qs = o.questions(data);
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img(o.img, `<div class="bigic">${svg(o.ic, 1.6)}</div>`)}</div><p class="sub center">${o.intro}</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Rasmni ochish</button>`, el => $('#go', el).onclick = show);
  function show() {
    const total = o.sec; const endAt = now() + total * 1000; P.busy = () => true;
    P.set(`<div class="drain"><span class="fill" id="dr"></span><span>Eslab qoling</span><b class="num" id="cl">${Z.msS(total)}</b></div>
    <div class="pic reveal">${o.draw(data)}</div><button class="cta ghost" id="sk">Yodladim</button>`, el => {
      const dr = $('#dr', el); requestAnimationFrame(() => dr.style.transform = 'scaleX(1)');
      const t = P.every(() => { const l = Math.max(0, (endAt - now()) / 1000); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / total})`; if (l <= 0) { P.clear(t); quiz(); } }, 200);
      $('#sk', el).onclick = () => { P.clear(t); quiz(); };
    });
  }
  let i = 0, ok = 0;
  function quiz() {
    if (i >= qs.length) return P.finish({ k: o.kind, ok, of: qs.length });
    const q = qs[i];
    P.set(`<div class="qdots">${qs.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div>
    <div class="qnum">${i + 1}-savol, ${qs.length} tadan</div><h2 class="disp q">${esc(q.q)}</h2>
    <div class="opts">${q.opts.map((x, j) => `<button class="opt" data-j="${j}" style="animation-delay:${j * 60}ms">${esc(x)}</button>`).join('')}</div>`, el => {
      $$('.opt', el).forEach(b => b.onclick = () => {
        if (el.dataset.done) return; el.dataset.done = 1;
        const right = q.opts[b.dataset.j] == q.a;
        if (right) { ok++; b.classList.add('right'); Z.ping(990, .12); Z.buzz(15); }
        else { b.classList.add('wrong'); Z.shake(b); Z.buzz([30, 40, 30]); $$('.opt', el).find(x => q.opts[x.dataset.j] == q.a).classList.add('right'); }
        setTimeout(() => { i++; quiz(); }, right ? 650 : 1200);
      });
    });
  }
}
R.scene = (P, c) => { P.title(c.kick || 'Kuzatish', 'Rasm kuzatuvi'); quizDrill(P, { kind: 'scene', ic: 'image', img: 'i-rasm', sec: 45, make: () => Z.makeScene(9 + Z.R(2)), questions: d => Z.sceneQuestions(d, 8), draw: d => Z.sceneSvg(d), intro: "45 soniya rasmga qarang: narsalar, ranglar, qaysi katakda turgani. Keyin 8 ta savol beriladi." }); };
R.sceneTest = (P, c) => { P.title(c.kick || '2-hafta sinovi', 'Rasm kuzatuvi'); quizDrill(P, { kind: 'scene', ic: 'image', img: 'i-rasm', sec: 30, make: () => Z.makeScene(10 + Z.R(2)), questions: d => Z.sceneQuestions(d, 10), draw: d => Z.sceneSvg(d), intro: "Notanish rasmni 30 soniya ko'rasiz. Keyin u haqida 10 ta savol." }); };
R.person = (P, c) => { P.title(c.kick || 'Odamlar', 'Odam rasmi'); quizDrill(P, { kind: 'person', ic: 'user', img: 'i-odam', sec: 20, make: Z.makePerson, questions: d => Z.personQuestions(d, 8), draw: d => `<div class="pbox">${Z.personSvg(d)}</div>`, intro: "20 soniya odamga qarang: kiyimi, rangi, qo'lidagi narsa, ko'zoynak, sumka. Keyin 8 ta savol." }); };

/* ---------- what changed ---------- */
R.changed = (P, c) => {
  P.title(c.kick || '5-hafta sinovi', "Nima o'zgardi?");
  const sc = Z.makeScene(10), ch = Z.changeScene(sc);
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-ozgardi', `<div class="bigic">${svg('swap', 1.6)}</div>`)}</div><p class="sub center">20 soniya rasmga qarang. Keyin rasmda 3 ta narsa o'zgaradi: rangi, o'zi yoki joyi. 1 daqiqada o'zgargan kataklarni bosing.</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Boshlash</button>`, el => $('#go', el).onclick = s1);
  function s1() {
    const endAt = now() + 20000; P.busy = () => true;
    P.set(`<div class="drain"><span class="fill" id="dr"></span><span>Eslab qoling</span><b class="num" id="cl">0:20</b></div><div class="pic reveal">${Z.sceneSvg(sc)}</div>`, el => {
      const dr = $('#dr', el); requestAnimationFrame(() => dr.style.transform = 'scaleX(1)');
      const t = P.every(() => { const l = Math.max(0, (endAt - now()) / 1000); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / 20})`; if (l <= 0) { P.clear(t); s2(); } }, 200);
    });
  }
  function s2() {
    P.set(`<div class="blinkwrap">${Z.eye([0, 0, 0], true)}<h2 class="disp center">Ko'zingizni yuming...</h2></div>`, () => {});
    setTimeout(s3, 1600);
  }
  function s3() {
    const t0 = now(), picked = new Set();
    P.set(`<div class="drain"><span class="fill" id="dr" style="transform:scaleX(1)"></span><span>3 ta o'zgarishni toping</span><b class="num" id="cl">1:00</b></div>
    <div class="pic reveal">${Z.sceneSvg(ch.next, { pick: 1 })}</div><div class="picks" id="pk">${[0, 1, 2].map(() => '<i></i>').join('')}</div><button class="cta" id="ok">Tekshirish</button>`, el => {
      const dr = $('#dr', el);
      const t = P.every(() => { const l = Math.max(0, 60 - (now() - t0) / 1000); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / 60})`; if (l <= 0) { P.clear(t); reveal(); } }, 200);
      $$('.cell', el).forEach(g => g.addEventListener('click', () => {
        const cc = +g.dataset.cell;
        if (picked.has(cc)) { picked.delete(cc); g.classList.remove('sel'); } else if (picked.size < 3) { picked.add(cc); g.classList.add('sel'); Z.buzz(12); Z.ping(700, .06); }
        $$('#pk i', el).forEach((x, j) => x.classList.toggle('on', j < picked.size));
      }));
      $('#ok', el).onclick = () => { P.clear(t); reveal(); };
      function reveal() {
        const sec = Math.round((now() - t0) / 1000); let found = 0;
        $$('.cell', el).forEach(g => { const cc = +g.dataset.cell, isC = ch.changed.includes(cc); if (picked.has(cc)) { g.classList.add(isC ? 'hit' : 'miss'); if (isC) found++; } else if (isC) g.classList.add('missed'); });
        $('#ok', el).outerHTML = `<p class="sub center" style="margin:10px 0">Yashil: topdingiz. Qizil: o'zgarmagan edi. Chiziqli: topilmagan o'zgarish.</p><button class="cta" id="fin">Natijani ko'rish</button>`;
        $('#fin', el).onclick = () => P.finish({ k: 'changed', found, of: 3, sec });
        if (found == 3) Z.confetti($('.pic', el));
      }
    });
  }
};

/* ---------- words ---------- */
function wordStudy(P, o) {
  const items = o.items;
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-zanjir', `<div class="bigic">${svg('link', 1.6)}</div>`)}</div><p class="sub center">${o.intro}</p>${o.tip ? `<div class="tip">${svg('spark', 2, 18)}<span>${o.tip}</span></div>` : ''}<button class="cta" id="go" style="margin-top:18px">${svg('play')}So'zlarni ko'rsatish</button>`, el => $('#go', el).onclick = study);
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
      const typed = uniq(), norm = items.map(Z.norm), hit = norm.map(w => typed.includes(w));
      const ok = hit.filter(Boolean).length, extra = typed.filter(w => !norm.includes(w));
      P.set(`<h2 class="disp">${ok} / ${items.length} so'z</h2><p class="sub" style="margin:6px 0 10px">Yashil kartalar: esladingiz.${extra.length ? ` Ro'yxatda yo'q so'zlar: ${esc(extra.slice(0, 6).join(', '))}.` : ''}</p>
      <div class="tiles">${items.map((w, i) => `<div class="tile ${hit[i] ? 'hitt' : 'miss'}" style="animation-delay:${i * 35}ms"><span>${i + 1}</span>${esc(w)}</div>`).join('')}</div><button class="cta" id="fin">Davom etish</button>`, el2 => {
        if (ok >= items.length * .75) Z.confetti($('.tiles', el2));
        $('#fin', el2).onclick = () => then(ok);
      });
    };
  });
};
R.link15 = (P, c) => {
  P.title(c.kick || '3-hafta, xotira', "So'z zanjiri");
  const items = Z.sample(Z.WORDS, 15);
  wordStudy(P, { items, intro: "15 ta so'zni bitta g'alati, kulgili hikoyaga bog'lang. 1 soatdan keyin yodingizdan yozasiz.", tip: "Masalan: choynak velosiped minib olmani quvlayapti. Qancha g'alati bo'lsa, shuncha yaxshi eslanadi.",
    then: sec => { const id = Z.addPend({ kind: 'words', items, label: "So'z zanjiri: 15 so'z", hours: 1, src: c }); P.finish({ k: 'link', n: 15, studySec: sec, pend: id }); } });
};
R.words20 = (P, c) => {
  P.title(c.kick || '3-hafta sinovi', "So'z xotirasi");
  const items = Z.sample(Z.WORDS, 20);
  wordStudy(P, { items, limit: 180, intro: "20 ta so'z, 3 daqiqa yodlash. Keyin darhol yozasiz, ertaga yana bir bor tekshiriladi.", tip: "Hikoya usulidan foydalaning: so'zlarni bitta voqeaga bog'lang.",
    then: () => Z.recallWords(P, items, 'Endi yozing', ok => { const id = Z.addPend({ kind: 'words', items, label: "3-hafta sinovi: ertangi tekshiruv", hours: 24, src: c }); P.finish({ k: 'words', n: 20, ok, pend: id }); }) });
};
R.baseWords = (P, c) => {
  P.title(c.kick, "So'z xotirasi");
  const items = Z.sample(Z.WORDS, 20);
  wordStudy(P, { items, limit: 120, intro: "20 ta tasodifiy so'zni 2 daqiqa o'qing, keyin yodingizdan yozasiz. Hech qanday usul shart emas, odatdagidek eslang.",
    then: () => Z.recallWords(P, items, 'Endi yozing', ok => P.finish({ k: 'words', n: 20, ok })) });
};

/* ---------- memory palace ---------- */
function palace(P, c, n, test) {
  const S = Z.S();
  const need = () => (S.profile.loci || []).filter(Boolean).length < n;
  if (need()) return setup();
  start();
  function setup() {
    P.busy = () => false;
    const have = (S.profile.loci || []).filter(Boolean), sug = Z.LOCI.filter(l => !have.includes(l));
    const list = [...have, ...sug].slice(0, Math.max(n, have.length));
    P.set(`<div class="art-slot">${Z.img('i-saroy', `<div class="bigic">${svg('home', 1.6)}</div>`)}</div><h2 class="disp center">Saroyingizni quring</h2><p class="sub center" style="margin:6px 0 14px">Uyingizda eshikdan boshlab yuradigan yo'lingizdagi ${n} ta aniq joyni tartib bilan yozing. Ilova taklif qilgan joylarni o'zingiznikiga almashtiring.</p>
    <div class="loci">${list.map((l, i) => `<label><span>${i + 1}</span><input value="${esc(l)}" data-i="${i}"></label>`).join('')}</div><button class="cta" id="ok">Saroyni saqlash</button>`, el => {
      $('#ok', el).onclick = () => { S.profile.loci = $$('input', el).map(x => x.value.trim()).filter(Boolean); Z.save('profile'); if (need()) return Z.toast(`Kamida ${n} ta joy kerak`); start(); };
    });
  }
  function start() {
    const loci = S.profile.loci.slice(0, n), items = Z.sample(test ? Z.GROCERY : Z.WORDS, n);
    P.busy = () => false;
    P.set(`<div class="art-slot">${Z.img(test ? 'i-xarid' : 'i-saroy', `<div class="bigic">${svg('home', 1.6)}</div>`)}</div><p class="sub center">${test ? "20 ta xarid ro'yxati. Har narsani saroyingizdagi joyga g'alati holatda joylang. Darhol va 24 soatdan keyin yozasiz." : `Har bir narsani saroyingizdagi joyga g'alati, kulgili holatda tasavvur qiling. Keyin yo'l bo'ylab "yurib" eslaysiz.`}</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Joylashni boshlash</button>`, el => $('#go', el).onclick = () => study(loci, items));
  }
  function study(loci, items) {
    const t0 = now(); P.busy = () => true;
    P.set(`<div class="drain"><span class="fill" id="dr" style="transform:scaleX(0)"></span><span>Joylang</span><b class="num" id="cl">0:00</b></div>
    <div class="path">${loci.map((l, i) => `<div class="stop" style="animation-delay:${i * 50}ms"><i>${i + 1}</i><span class="lo">${esc(l)}</span><b>${esc(items[i])}</b></div>`).join('')}</div><button class="cta lil" id="ok">Yodladim</button>`, el => {
      const t = P.every(() => { $('#cl', el).textContent = Z.msS((now() - t0) / 1000); }, 500);
      $('#ok', el).onclick = () => { P.clear(t); Z.recallPalace(P, loci, items, "Yo'l bo'ylab yuring", ok => {
        if (test) { const id = Z.addPend({ kind: 'palace', items, loci, label: "4-hafta sinovi: 24 soatdan keyin", hours: 24, src: c }); P.finish({ k: 'palace', n, ok, test: 1, pend: id }); }
        else P.finish({ k: 'palace', n, ok });
      }); };
    });
  }
}
Z.recallPalace = (P, loci, items, title, then) => {
  P.busy = () => true;
  P.set(`<h2 class="disp">${title}</h2><p class="sub" style="margin:6px 0 12px">Har joyda nima turganini yozing.</p>
  <div class="loci rec">${loci.map((l, i) => `<label><span>${i + 1}</span><em>${esc(l)}</em><input data-i="${i}" autocapitalize="none" autocomplete="off" spellcheck="false"></label>`).join('')}</div><button class="cta lil" id="ok">Tekshirish</button>`, el => {
    $('#ok', el).onclick = () => {
      const vals = $$('input', el).map(x => Z.norm(x.value)); let ok = 0;
      $$('label', el).forEach((lb, i) => { const r = vals[i] && vals[i] == Z.norm(items[i]); if (r) ok++; lb.classList.add(r ? 'hitt' : 'miss'); if (!r) lb.insertAdjacentHTML('beforeend', `<small>${esc(items[i])}</small>`); });
      $('#ok', el).outerHTML = `<p class="sub center" style="margin:10px 0">${ok} / ${items.length} to'g'ri.</p><button class="cta" id="fin">Davom etish</button>`;
      if (ok >= items.length * .75) Z.confetti($('.loci', el));
      $('#fin', el).onclick = () => then(ok);
    };
  });
};
R.palace10 = (P, c) => { P.title(c.kick || '4-hafta, xotira saroyi', 'Xotira saroyi: 10 joy'); palace(P, c, 10); };
R.palace15 = (P, c) => { P.title(c.kick || '4-hafta, xotira saroyi', 'Xotira saroyi: 15 joy'); palace(P, c, 15); };
R.palace20 = (P, c) => { P.title(c.kick || 'Xotira saroyi', 'Xotira saroyi: 20 joy'); palace(P, c, 20); };
R.palaceTest = (P, c) => { P.title(c.kick || '4-hafta sinovi', "Xarid ro'yxati"); palace(P, c, 20, true); };

/* ---------- digits ---------- */
function keypad(onKey) {
  return { html: `<div class="kpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(k => `<button data-k="${k}" class="${k == '✓' ? 'okk' : k == '⌫' ? 'del' : ''}">${k}</button>`).join('')}</div>`,
    mount: el => $$('.kpad button', el).forEach(b => b.onclick = () => { Z.buzz(8); b.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 160 }); onKey(String(b.dataset.k)); }) };
}
function digits(P, c, n, limit, then) {
  const num = Z.digits(n), S = Z.S();
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-raqam', `<div class="bigic">${svg('hash', 1.6)}</div>`)}</div><p class="sub center">${n} xonali sonni yodlaysiz. Har raqamni shaklga aylantiring va shakllarni xotira saroyingiz joylariga qo'ying.</p>
  <details class="shapes"><summary>Raqam shakllari</summary><div>${S.profile.shapes.map((s, i) => `<span><b>${i}</b>${esc(s.replace(/\s*\(\d\)$/, ''))}</span>`).join('')}</div></details>
  <button class="cta" id="go" style="margin-top:18px">${svg('play')}Sonni ko'rsatish</button>`, el => $('#go', el).onclick = study);
  function study() {
    const t0 = now(); P.busy = () => true;
    const groups = num.match(/.{1,2}/g);
    P.set(`<div class="drain"><span class="fill" id="dr"></span><span>Yodlang</span><b class="num" id="cl">${limit ? Z.msS(limit) : '0:00'}</b></div>
    <div class="dgrid">${groups.map((g, i) => `<div class="dg" style="animation-delay:${i * 60}ms"><b>${g}</b><small>${g.split('').map(d => esc(S.profile.shapes[d].replace(/\s*\(\d\)$/, ''))).join(' + ')}</small></div>`).join('')}</div>
    <button class="cta lil" id="ok">Yodladim</button>`, el => {
      const dr = $('#dr', el); if (limit) requestAnimationFrame(() => dr.style.transform = 'scaleX(1)'); else dr.style.transform = 'scaleX(0)';
      const t = P.every(() => { const e = (now() - t0) / 1000; if (limit) { const l = Math.max(0, limit - e); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / limit})`; if (l <= 0) { P.clear(t); recall(); } } else $('#cl', el).textContent = Z.msS(e); }, 250);
      $('#ok', el).onclick = () => { P.clear(t); recall(); };
    });
  }
  function recall() {
    let typed = '';
    const kp = keypad(k => {
      if (k == '⌫') typed = typed.slice(0, -1); else if (k == '✓') return check(); else if (typed.length < n) typed += k;
      draw();
    });
    P.set(`<h2 class="disp">Sonni yozing</h2><p class="sub" style="margin:6px 0 12px">Bilmagan joyingizni taxmin qilib to'ldiring.</p><div class="slots" id="sl"></div>${kp.html}`, el => { kp.mount(el); draw(); });
    function draw() { const el = $('#sl'); if (!el) return; el.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < typed.length ? 'f' : ''} ${i == typed.length ? 'cur' : ''}">${typed[i] || ''}</i>`).join(''); }
    function check() {
      const ok = num.split('').filter((d, i) => typed[i] == d).length;
      P.set(`<h2 class="disp">${ok} / ${n} raqam</h2><p class="sub" style="margin:6px 0 12px">Yuqorida sizniki, pastda to'g'risi.</p>
      <div class="slots res">${num.split('').map((d, i) => `<i class="${typed[i] == d ? 'ok' : 'no'}"><u>${typed[i] || '·'}</u>${d}</i>`).join('')}</div><button class="cta" id="fin" style="margin-top:18px">Davom etish</button>`, el => {
        if (ok >= n * .8) Z.confetti($('.slots', el));
        $('#fin', el).onclick = () => then(ok);
      });
    }
  }
}
R.digits20 = (P, c) => { P.title(c.kick || '7-hafta, raqamlar', 'Raqam xotirasi'); digits(P, c, 20, 0, ok => P.finish({ k: 'digits', n: 20, ok })); };
R.digits30 = (P, c) => { P.title(c.kick || '7-hafta sinovi', '30 xonali son'); digits(P, c, 30, 300, ok => P.finish({ k: 'digits', n: 30, ok })); };

/* ---------- faces and names ---------- */
function faces(P, c, then) {
  const F = Z.makeFaces(5);
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-yuz', `<div class="bigic">${svg('user', 1.6)}</div>`)}</div><p class="sub center">5 ta notanish odamning yuzi va ismi. 1 daqiqa eslab qoling: yuzdagi bitta belgini ismga bog'lang (masalan, jingalak soch, Jasur).</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Tanishish</button>`, el => $('#go', el).onclick = study);
  function study() {
    const endAt = now() + 60000; P.busy = () => true;
    P.set(`<div class="drain"><span class="fill" id="dr"></span><span>Tanishing</span><b class="num" id="cl">1:00</b></div>
    <div class="faces">${F.map((f, i) => `<div class="fc" style="animation-delay:${i * 90}ms">${Z.faceSvg(f)}<b>${esc(f.name)}</b></div>`).join('')}</div><button class="cta lil" id="ok">Yodladim</button>`, el => {
      const dr = $('#dr', el); requestAnimationFrame(() => dr.style.transform = 'scaleX(1)');
      const t = P.every(() => { const l = Math.max(0, (endAt - now()) / 1000); $('#cl', el).textContent = Z.msS(Math.ceil(l)); dr.style.transform = `scaleX(${l / 60})`; if (l <= 0) { P.clear(t); quiz(); } }, 200);
      $('#ok', el).onclick = () => { P.clear(t); quiz(); };
    });
  }
  const order = Z.shuffle(F); let i = 0, ok = 0;
  function quiz() {
    if (i >= order.length) return then(ok);
    const f = order[i], opts = Z.shuffle(F.map(x => x.name));
    P.set(`<div class="qdots">${order.map((_, j) => `<i class="${j < i ? 'd' : j == i ? 'c' : ''}"></i>`).join('')}</div><div class="fbig">${Z.faceSvg(f)}</div><h2 class="disp q center">Bu kim?</h2>
    <div class="opts">${opts.map((x, j) => `<button class="opt" data-n="${esc(x)}" style="animation-delay:${j * 60}ms">${esc(x)}</button>`).join('')}</div>`, el => {
      $$('.opt', el).forEach(b => b.onclick = () => {
        if (el.dataset.done) return; el.dataset.done = 1;
        const right = b.dataset.n == f.name;
        if (right) { ok++; b.classList.add('right'); Z.ping(990, .12); } else { b.classList.add('wrong'); Z.shake(b); $$('.opt', el).find(x => x.dataset.n == f.name).classList.add('right'); }
        setTimeout(() => { i++; quiz(); }, right ? 650 : 1200);
      });
    });
  }
}
R.faces5 = (P, c) => { P.title(c.kick || '7-hafta, yuzlar', 'Yuz va ismlar'); faces(P, c, ok => P.finish({ k: 'faces', ok, of: 5 })); };
R.digitsFaces = (P, c) => {
  P.title(c.kick || '7-hafta', '1-qism: 20 xonali son');
  digits(P, c, 20, 0, d => { P.title('2-qism', 'Yuz va ismlar'); faces(P, c, f => P.finish({ k: 'digitsFaces', d, n: 20, f, of: 5 })); });
};

/* ---------- mental math ---------- */
R.math10 = (P, c) => {
  P.title(c.kick || 'Hisob', "Og'zaki hisob");
  const set = Z.mathSet(10);
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-hisob', `<div class="bigic">${svg('hash', 1.6)}</div>`)}</div><p class="sub center">10 ta ikki xonali ko'paytirish. Qog'ozsiz, miyada hisoblang. Vaqt o'lchanadi.</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Boshlash</button>`, el => $('#go', el).onclick = go);
  function go() {
    const t0 = now(); let i = 0, ok = 0, typed = ''; P.busy = () => true;
    const kp = keypad(k => {
      if (k == '⌫') typed = typed.slice(0, -1); else if (k == '✓') { if (!typed) return; const right = +typed == set[i].r; if (right) ok++; flash(right); return; } else if (typed.length < 5) typed += k;
      draw();
    });
    P.set(`<div class="row sp"><span class="mut" id="qn">1 / 10</span><b class="num" id="cl">0:00</b></div><div class="prob" id="pr"></div><div class="ans" id="an"></div>${kp.html}`, el => {
      kp.mount(el); draw();
      P.every(() => { const c2 = $('#cl'); if (c2) c2.textContent = Z.msS((now() - t0) / 1000); }, 500);
    });
    function draw() { const p = $('#pr'); if (!p) return; p.innerHTML = `${set[i].a} <i>×</i> ${set[i].b}`; $('#an').textContent = typed || ' '; $('#qn').textContent = `${i + 1} / 10`; }
    function flash(right) {
      const an = $('#an'); an.classList.add(right ? 'okk' : 'bad'); if (!right) { an.textContent = `${typed} → ${set[i].r}`; Z.shake(an); } else Z.ping(990, .1);
      Z.buzz(right ? 12 : [30, 40, 30]);
      setTimeout(() => { an.classList.remove('okk', 'bad'); typed = ''; i++; if (i >= 10) return P.finish({ k: 'math', ok, of: 10, sec: Math.round((now() - t0) / 1000) }); const p = $('#pr'); p.animate([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' }); draw(); }, right ? 350 : 1100);
    }
  }
};

/* ---------- sudoku ---------- */
Z.sudokuBoard = (box, givens, onSolve) => {
  const { puzzle, sol } = Z.sudoku(givens), cur = puzzle.slice(); let sel = -1;
  box.innerHTML = `<div class="sdk">${cur.map((v, i) => `<button class="sc ${puzzle[i] ? 'gv' : ''} ${(Math.floor(i / 9) % 3 == 2 && Math.floor(i / 9) < 8) ? 'bb' : ''} ${(i % 9) % 3 == 2 && i % 9 < 8 ? 'br' : ''}" data-i="${i}">${v || ''}</button>`).join('')}</div>
  <div class="spad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="0" class="del">${Z.svg('undo', 2.2, 20)}</button></div>`;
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
  $$('.spad button', box).forEach(b => b.onclick = () => {
    if (sel < 0 || puzzle[sel]) return Z.shake($('.sdk', box));
    cur[sel] = +b.dataset.k; Z.buzz(8); const c = cells[sel]; c.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'cubic-bezier(.34,1.56,.64,1)' }); paint();
    if (cur.every((v, i) => v == sol[i])) { Z.chime(); Z.confetti($('.sdk', box), 40); onSolve(); }
  });
  paint();
};
function sudokuDrill(P, c, givens) {
  P.busy = () => false;
  P.set(`<div class="art-slot">${Z.img('i-sudoku', `<div class="bigic">${svg('grid', 1.6)}</div>`)}</div><p class="sub center">Har qator, ustun va 3×3 katakda 1 dan 9 gacha raqam bir martadan. Katakni tanlang, keyin raqamni bosing. Vaqt o'lchanadi.</p><button class="cta" id="go" style="margin-top:18px">${svg('play')}Boshlash</button>`, el => $('#go', el).onclick = go);
  function go() {
    const t0 = now(); P.busy = () => true;
    P.set(`<div class="row sp" style="margin-bottom:10px"><span class="mut">Sudoku</span><b class="num" id="cl">0:00</b></div><div id="bx"></div><button class="cta ghost" id="gv" style="margin-top:14px">Taslim bo'lish</button>`, el => {
      const t = P.every(() => { const x = $('#cl'); if (x) x.textContent = Z.msS((now() - t0) / 1000); }, 500);
      Z.sudokuBoard($('#bx', el), givens, () => { P.clear(t); setTimeout(() => P.finish({ k: 'sudoku', sec: Math.round((now() - t0) / 1000), solved: 1 }), 900); });
      $('#gv', el).onclick = () => Z.confirm('Taslim bo\'lasizmi?', "Natija \"yechilmadi\" deb saqlanadi.", 'Ha', 'Davom etish', () => P.finish({ k: 'sudoku', sec: Math.round((now() - t0) / 1000), solved: 0 }));
    });
  }
}
R.sudoku = (P, c) => { P.title(c.kick || 'Mantiq', "Sudoku, o'rtacha"); sudokuDrill(P, c, 34); };
R.sudokuHard = (P, c) => { P.title(c.kick || 'Mantiq', 'Sudoku, qiyin'); sudokuDrill(P, c, 27); };

/* ---------- room observation (baseline) ---------- */
R.room = (P, c) => {
  P.title(c.kick, 'Xona kuzatuvi');
  observeReal(P, { kind: 'room', ic: 'eye', img: 'i-kuzatish', sec: 60, goal: 30,
    intro: "Notanishroq xonaga kiring (masalan, kamroq kiradigan xona). 1 daqiqa atrofga qarang, keyin xonadan chiqib, ko'rgan narsalaringizni yozasiz.", goText: '1 daqiqa qarashni boshlash',
    lookText: "Qarang: narsalar, ranglar, joylashuv.", writeText: "Xonadan chiqing va ko'rgan narsalaringizni yozing, har birini yangi qatorga.", checkTitle: 'Xonaga qaytib tekshiring', checkText: "Yozganlaringizdan nechtasi haqiqatan xonada bor?" });
};
R.baseBreath = (P, c) => { P.title(c.kick, 'Diqqat, 10 daqiqa'); timerDrill(P, breathOpts(10, r => P.finish(r))); };
}
