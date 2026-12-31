/* Ziyrak: Chuqur diqqat 3.0.
   - Boshlashdan oldin bitta aniq maqsad, oxirida maqsad bajarildimi.
   - Tekshiruvlar tez-tez va kutilmagan paytda: "ishda edim", "qochgan edi, sezgandim", "qochgan edi, sezmagandim". Javobsiz qolgani ham yoziladi.
   - Chalg'ish turi bilan belgilanadi (fikr, telefon, tashqi, charchoq); fikrni "Keyinga" qutisiga yozib qo'yish mumkin.
   - Ilovadan chiqish va qancha vaqt tashqarida bo'lganingiz, pauzalar soni va uzunligi yoziladi.
   - Davomiylik darajaga qarab 10 dan 50 daqiqagacha o'sadi. Natijada vaqt chizig'i va diqqat qayerda tushgani ko'rinadi. */
window.Z = window.Z || {};
{
const { $, $$, svg, esc } = Z;
const R = Z.RUN;
const now = () => Date.now();
const rnd = (a, b) => a + Math.random() * (b - a);
const DT = { fikr: ['Fikr', 'pen'], tel: ['Telefon', 'bell'], tashqi: ['Tashqi', 'eye'], charchoq: ['Charchoq', 'wind'] };
Z.DEEP_DT = DT;

/* 0..1 focus score from a v3 result */
Z.deepScore = r => {
  const ans = (r.on || 0) + (r.aware || 0) + (r.unaware || 0);
  const probe = ans >= 2 ? (r.on + .5 * (r.aware || 0)) / ans : null;
  const goal = r.goalDone == null ? null : r.goalDone / 2;
  const mins = Math.max(1, (r.sec || 60) / 60);
  const disc = Math.max(0, 1 - ((r.leave || 0) * 1.5 + (r.none || 0) + Math.max(0, (r.pauses || 0) - 1)) / Math.max(4, mins / 3) - (r.away || 0) / (r.sec || 600));
  const parts = [[probe, .55], [goal, .25], [disc, .2]].filter(x => x[0] != null);
  const w = parts.reduce((a, x) => a + x[1], 0);
  const part = r.full || !r.min ? 1 : Math.min(1, (r.sec || 0) / (r.min * 60)); // stopping early counts only for the time worked
  return w ? Math.max(0, Math.min(1, parts.reduce((a, x) => a + x[0] * x[1], 0) / w)) * part : null;
};

function deep(P, c, fixedMin, test) {
  const L = !test && Z.adapt(c) ? Z.lvl('deep', c) : Z.lvl('deep', c, { min: fixedMin, label: '', force: 1 });
  const min = L.step.min, total = window.__DEEP_TOTAL || min * 60;
  const prev = Z.lastOf('deep');
  P.title(c.kick || (test ? '6-hafta sinovi' : 'Chuqur diqqat'), `${min} daqiqa bitta ish`);
  P.busy = () => false;
  let mode = 'own';
  const prevGoal = prev && prev.goal && !prev.goalDone ? prev.goal : '';
  P.set(`<div class="art-slot">${Z.img('i-diqqat', `<div class="bigic">${svg('target', 1.6)}</div>`)}</div>${Z.badge(L)}
  <p class="sub center">${min} daqiqa faqat bitta ish. Ilova kutilmagan paytlarda «xayolingiz ishdamidi?» deb so'raydi, ilovadan chiqqaningizni va pauzalarni ham yozadi.</p>
  <label class="lbl">Nima ustida ishlaysiz?</label>
  <div class="opts two dmode"><button class="opt on" data-m="own">O'z ishim<small>kitob, daftar, kompyuter</small></button><button class="opt" data-m="sudoku">Qiyin Sudoku<small>shu ilovada</small></button></div>
  <label class="lbl">Shu ${min} daqiqada nimani tugatasiz?</label>
  <input class="inp" id="gl" maxlength="90" placeholder="Masalan: 2-bobning 6 sahifasini o'qib, 3 ta asosiy fikrni yozish" value="${esc(prevGoal)}">
  ${prevGoal ? `<p class="mut" style="margin-top:6px">O'tgan safargi tugallanmagan maqsad. Xohlasangiz, o'zgartiring.</p>` : ''}
  <div class="card prep"><div class="kick">Tayyorgarlik</div>${[['n', 'Bildirishnomalar o\'chirilgan'], ['w', 'Suv va kerakli narsalar yonimda'], ['p', 'Telefon shu ekranda, ko\'z oldimda turadi']].map(([k, t]) => `<label class="chk"><input type="checkbox" data-p="${k}"><span>${t}</span></label>`).join('')}</div>
  <button class="cta" id="go" style="margin-top:16px">${svg('play')}Boshlash</button>`, el => {
    $$('[data-m]', el).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('[data-m]', el).forEach(x => x.classList.toggle('on', x == b)); if (mode == 'sudoku' && !$('#gl', el).value.trim()) $('#gl', el).value = 'Qiyin Sudokuni xatosiz yechish'; Z.buzz(8); });
    $('#go', el).onclick = () => {
      const goal = $('#gl', el).value.trim().slice(0, 90);
      if (goal.length < 3) { Z.shake($('#gl', el)); return Z.toast('Bitta aniq maqsad yozing'); }
      run(goal, $$('[data-p]', el).filter(x => x.checked).length);
    };
  });

  function run(goal, prep) {
    const st = { left: total, run: false, started: false, endAt: 0, ended: false };
    const D = { dists: [], pr: [], leaves: [], pauses: [], parked: [], none: 0, solved: null, sdkErr: 0 };
    let tick = null, pauseAt = 0, hidAt = 0, nextProbe = gap(), probeOpen = false, board = null;
    function gap() { return window.__PROBE_SEC || rnd(70, 160); }
    const el0 = () => total - st.left;
    P.busy = () => st.started && !st.ended;
    P.set(`<div class="dgoal"><span class="mut">Maqsad</span><b>${esc(goal)}</b></div>
    <div class="orbwrap deep sm"><svg viewBox="0 0 320 320">${Z.GRADS}${Z.ring(146, 1, 'ring', 'rgH')}</svg><div class="orb hon"></div><div class="orbtxt"><div class="disp num" id="clock">${Z.mmss(total)}</div></div></div>
    <div class="phase2" id="phase">Tayyor bo'lsangiz, boshlang</div>
    <div class="dstats"><div><b class="num" id="sd">0</b><span>chalg'ish</span></div><div><b class="num" id="sp">0</b><span>tekshiruv</span></div><div><b class="num" id="sl">0</b><span>ilovadan chiqish</span></div></div>
    <button class="dist" id="distbtn" disabled>Chalg'idim<small>turini belgilang va ishga qayting</small></button>
    <div class="dtypes" id="dtypes" hidden>${Object.entries(DT).map(([k, [t, ic]]) => `<button class="chipbtn" data-t="${k}">${svg(ic, 2, 15)}${t}</button>`).join('')}</div>
    <div class="dpark" id="dpark" hidden><input class="inp" id="pk" maxlength="80" placeholder="Fikrni yozib qo'ying, keyin qaytasiz"><button class="cta sm" id="pks">Keyinga</button></div>
    ${mode == 'sudoku' ? '<div id="sdkbox" style="margin-top:14px"></div>' : ''}
    <div class="pair" style="margin-top:14px"><button class="cta" id="runbtn">${svg('play')}Boshlash</button><button class="cta ghost" id="endbtn">Tugatish</button></div>
    <div class="probe" id="probe" hidden><div class="pbody"><div class="kick">Tekshiruv</div><h2 class="disp">Hozir xayolingiz ishdamidi?</h2><p class="mut">Shu soniyadan oldingi holatingizni halol belgilang.</p>
      <div class="col" style="margin-top:14px"><button class="cta" data-a="on">Ha, ishda edim</button><button class="cta ghost" data-a="aware">Qochgan edi, o'zim sezgandim</button><button class="cta ghost" data-a="unaware">Qochgan edi, hozir sezdim</button></div></div></div>`, el => {
      const clock = $('#clock', el), ring = $('#ring', el), ph = $('#phase', el), rb = $('#runbtn', el), db = $('#distbtn', el), orb = $('.orb', el), pr = $('#probe', el);
      orb.style.animationPlayState = 'paused';
      if (mode == 'sudoku') board = Z.sudokuBoard($('#sdkbox', el), (Z.LEVELS.sudoku.steps[Math.min(4, Z.lv('sudoku').i + 1)] || { g: 28 }).g, () => { D.solved = Math.round(el0()); Z.toast('Sudoku yechildi. Taymer davom etadi.'); });
      let warnT = 0;
      const say = (t, cls) => { ph.textContent = t; ph.className = 'phase2 ' + (cls || ''); clearTimeout(warnT); if (cls) warnT = setTimeout(() => { ph.className = 'phase2'; ph.textContent = st.run ? 'Faqat shu ish' : 'Pauza'; }, 2400); };
      const paint = () => { clock.textContent = Z.mmss(Math.ceil(st.left)); Z.setRing(ring, st.left / total); };
      const num = (id, v) => { const x = $('#' + id, el); x.textContent = v; Z.bump(x); };
      const toggle = () => {
        if (st.ended) return;
        st.run = !st.run;
        if (!st.started) st.started = true;
        else if (!st.run) pauseAt = now();
        else if (pauseAt) { D.pauses.push({ t: Math.round(el0()), s: Math.round((now() - pauseAt) / 1000) }); pauseAt = 0; }
        db.disabled = !st.run;
        rb.className = st.run ? 'cta ghost' : 'cta'; rb.innerHTML = svg(st.run ? 'pause' : 'play', 2.2) + (st.run ? 'Pauza' : 'Davom etish');
        say(st.run ? 'Faqat shu ish' : 'Pauza'); orb.style.animationPlayState = st.run ? 'running' : 'paused'; Z.awake(st.run);
        if (st.run) { st.endAt = now() + st.left * 1000; tick = P.every(step, 250); } else P.clear(tick);
      };
      function step() {
        st.left = Math.max(0, (st.endAt - now()) / 1000); paint();
        if (!probeOpen && !document.hidden && el0() >= nextProbe && st.left > 15) openProbe();
        if (st.left <= 0) finish();
      }
      rb.onclick = toggle;
      $('#endbtn', el).onclick = () => {
        if (!st.started) return P.back();
        const was = st.run; if (was) toggle();
        Z.confirm('Hozir tugatasizmi?', `${Math.round(el0() / 60)} daqiqa bajarildi. Natija shunday saqlanadi.`, 'Ha, tugatish', 'Davom etish', () => { if (was) pauseAt = 0; finish(); }, false, () => { if (was && !st.run && !st.ended) { pauseAt = 0; toggle(); } }); // this question is not a pause
      };
      // distraction: pick a kind, a thought can be parked
      const dt = $('#dtypes', el), dp = $('#dpark', el);
      let dAt = 0;
      db.onclick = () => { if (!st.run) return; dAt = Math.round(el0()); Z.buzz(30); dt.hidden = false; dp.hidden = true; say('Nima chalg\'itdi?'); };
      $$('[data-t]', el).forEach(b => b.onclick = () => {
        const ty = b.dataset.t; D.dists.push({ t: dAt, ty }); num('sd', D.dists.length); dt.hidden = true; Z.ping(330, .08, 'triangle', .04);
        orb.animate([{ filter: 'hue-rotate(0)' }, { filter: 'hue-rotate(130deg) brightness(1.2)' }, { filter: 'hue-rotate(0)' }], { duration: 700 });
        if (ty == 'fikr') { dp.hidden = false; const pk = $('#pk', el); pk.value = ''; pk.focus(); } else say('Yaxshi, sezdingiz. Ishga qayting', 'good');
      });
      const park = () => { const v = $('#pk', el).value.trim(); if (v) { D.parked.push(v.slice(0, 80)); Z.toast('Keyinga yozildi'); } dp.hidden = true; $('#pk', el).blur(); say('Fikr qutida. Ishga qayting', 'good'); };
      $('#pks', el).onclick = park;
      $('#pk', el).onkeydown = e => { if (e.key == 'Enter') { e.preventDefault(); park(); } };
      // probes
      function openProbe() {
        probeOpen = true; pr.hidden = false; Z.ping(660, .12, 'sine', .05); Z.buzz([30, 60, 30]);
        if (!Z.RM) pr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
        const t = Math.round(el0()); let closed = false;
        const close = a => {
          if (closed) return; closed = true; P.clear(auto); pr.hidden = true; probeOpen = false; nextProbe = el0() + gap();
          if (a) { D.pr.push({ t, a }); num('sp', D.pr.length); Z.toast(a == 'on' ? 'Yaxshi. Davom eting' : 'Sezganingiz yaxshi. Ishga qayting'); } else { D.none++; D.pr.push({ t, a: 'none' }); }
        };
        const auto = P.later(() => close(null), window.__PROBE_WAIT || 20000);
        $$('[data-a]', pr).forEach(b => b.onclick = () => close(b.dataset.a));
      }
      // leaving the app while the timer runs
      const vis = () => {
        if (st.ended || !st.run) { hidAt = 0; return; }
        if (document.hidden) hidAt = now();
        else if (hidAt) { const s = Math.round((now() - hidAt) / 1000); hidAt = 0; if (s >= 2) { D.leaves.push({ t: Math.round(el0()), s }); num('sl', D.leaves.length); say(`Ilovadan chiqdingiz: ${s} soniya`, 'warn'); } }
      };
      document.addEventListener('visibilitychange', vis);
      P.cleanup(() => document.removeEventListener('visibilitychange', vis));
      function finish() {
        if (st.ended) return; st.ended = true;
        if (tick) P.clear(tick); if (st.run) { st.run = false; } if (pauseAt) { D.pauses.push({ t: Math.round(el0()), s: Math.round((now() - pauseAt) / 1000) }); pauseAt = 0; }
        if (hidAt) { const s = Math.round((now() - hidAt) / 1000); if (s >= 2) D.leaves.push({ t: Math.round(el0()), s }); hidAt = 0; }
        document.removeEventListener('visibilitychange', vis);
        pr.hidden = true; Z.awake(false); Z.chime(); Z.buzz([60, 60, 120]);
        if (board && board.err) D.sdkErr = board.err();
        outro(goal, prep, D, Math.round(el0()));
      }
    });
  }
  function outro(goal, prep, D, sec) {
    P.busy = () => true;
    P.set(`<h2 class="disp">Maqsad bajarildimi?</h2><div class="dgoal" style="margin-top:10px"><span class="mut">Maqsad</span><b>${esc(goal)}</b></div>
    <div class="opts" style="margin-top:12px">${[['2', "Ha, to'liq"], ['1', 'Qisman'], ['0', "Yo'q"]].map(([v, t]) => `<button class="opt" data-g="${v}">${t}</button>`).join('')}</div>
    ${D.parked.length ? `<div class="card"><div class="kick">Keyinga yozilgan fikrlar</div>${D.parked.map(x => `<p>• ${esc(x)}</p>`).join('')}<p class="mut" style="margin-top:6px">Endi ularni bajarish yoki rejaga qo'shish mumkin.</p></div>` : ''}`, el => {
      $$('[data-g]', el).forEach(b => b.onclick = () => {
        const g = +b.dataset.g, cnt = a => D.pr.filter(x => x.a == a).length;
        const r = { k: 'deep', v: 3, min, sec, full: sec >= total - 1 ? 1 : 0, mode, goal, goalDone: g, prep,
          dist: D.dists.length, dists: D.dists, probes: cnt('on') + cnt('aware') + cnt('unaware'), on: cnt('on'), aware: cnt('aware'), unaware: cnt('unaware'), none: D.none, pr: D.pr,
          leave: D.leaves.length, away: D.leaves.reduce((a, x) => a + x.s, 0), leaves: D.leaves, pauses: D.pauses.length, pauseSec: D.pauses.reduce((a, x) => a + x.s, 0), parked: D.parked.length,
          solved: D.solved, sdkErr: mode == 'sudoku' ? D.sdkErr : undefined, test: test ? 1 : undefined };
        P.finish(Z.lvDone(r, test ? null : L, Z.deepScore(r)));
      });
    });
  }
}
R.deep20 = (P, c) => deep(P, c, 20);
R.deep25 = (P, c) => deep(P, c, 25, true);

/* a strip for the result screen: probe answers, distractions and leaves over the session */
Z.deepStrip = r => {
  if (!r || r.k != 'deep' || r.v != 3 || !r.sec) return '';
  const T = Math.max(1, r.sec), x = t => Math.max(0, Math.min(100, t / T * 100)).toFixed(1);
  const col = { on: 'var(--iris)', aware: 'var(--honey)', unaware: 'var(--rose)', none: 'var(--mut)' };
  const marks = (r.pr || []).map(p => `<i class="dpr" style="left:${x(p.t)}%;background:${col[p.a]}"></i>`).join('') + (r.dists || []).map(d => `<i class="dds" style="left:${x(d.t)}%"></i>`).join('') + (r.leaves || []).map(l => `<i class="dlv" style="left:${x(l.t)}%;width:${Math.max(1.5, l.s / T * 100).toFixed(1)}%"></i>`).join('');
  return `<div class="card dstrip"><div class="kick">Vaqt chizig'i</div><div class="dline">${marks}</div><div class="row sp mut" style="font-size:12px;margin-top:4px"><span>0:00</span><span>${Z.msS(T)}</span></div>
  <div class="dleg"><span><i style="background:var(--iris)"></i>ishda</span><span><i style="background:var(--honey)"></i>qochgan, sezgan</span><span><i style="background:var(--rose)"></i>qochgan, sezmagan</span><span><i class="dds"></i>chalg'ish</span><span><i class="dlv"></i>ilovadan chiqish</span></div></div>`;
};
}
