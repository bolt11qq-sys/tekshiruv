/* Ziyrak: umumiy UI yordamchilari */
window.Z = window.Z || {};
{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
Z.$ = $; Z.$$ = $$;
Z.RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
Z.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
Z.buzz = ms => { try { if (window.Android && Android.vibrate) { Android.vibrate(Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms); return; } navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
let actx = null;
Z.ping = (f = 880, d = .12, type = 'sine', vol = .06) => {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(vol, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + d);
  } catch (e) {}
};
Z.chime = () => { Z.ping(660, .18); setTimeout(() => Z.ping(880, .18), 130); setTimeout(() => Z.ping(1320, .3), 260); };

const P = {
  back: '<path d="m15 18-6-6 6-6"/>', chev: '<path d="m9 18 6-6-6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  pen: '<path d="M4 20l4.5-1 10-10-3.5-3.5-10 10z"/><path d="m13.5 6.5 3.5 3.5"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12.5 10 17 19 7.5"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  pause: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7M14 8.5v7"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4-4-10 10"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  hash: '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
};
Z.IC = P;
Z.svg = (name, w = 2.2, size) => `<svg viewBox="0 0 24 24" ${size ? `width="${size}" height="${size}"` : ''} fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
Z.TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="tick" d="M5 12.5 10 17 19 7.5"/></svg>';

/* 3D images: drop files into img/ and list them in images.js; until then the line icon shows */
Z.IMAGES = Z.IMAGES || {};
Z.img = (name, fallback, cls = '') => Z.IMAGES[name] ? `<img class="art ${cls}${name.startsWith('x-') ? ' scene' : ''}" src="img/${name}.webp" alt="" draggable="false">` : fallback;
Z.has = n => !!Z.IMAGES[n];
Z.DIMG = { breath3: 'i-nafas', breathDescribe: 'i-nafas', breath10: 'i-nafas', breath15: 'i-nafas', baseBreath: 'i-nafas', look: 'i-kuzatish', room: 'i-kuzatish', scene: 'i-rasm', sceneTest: 'i-rasm', link15: 'i-zanjir', words20: 'i-zanjir', baseWords: 'i-zanjir', palace10: 'i-saroy', palace15: 'i-saroy', palace20: 'i-saroy', palaceTest: 'i-xarid', people: 'i-odam', person: 'i-odam', changed: 'i-ozgardi', deep20: 'i-diqqat', deep25: 'i-diqqat', digitsFaces: 'i-raqam', digits20: 'i-raqam', digits30: 'i-raqam', faces5: 'i-yuz', sudoku: 'i-sudoku', sudokuHard: 'i-sudoku', math10: 'i-hisob', base0: 'i-olchov', base8: 'i-olchov', roomScene: 'i-kuzatish', roomBase: 'i-kuzatish', order: 'i-taymer', xPause: 'i-taymer', xNo: 'i-qulf', xVoice: 'i-odam', xTalk: 'i-eslatma', xControl: 'i-diqqat', xTime: 'i-kalendar', xPressure: 'i-nafas', xNego: 'i-xarid' };

Z.flame = (big) => Z.has('i-olov') ? `<img class="art flimg ${big ? 'bigflame' : ''}" src="img/i-olov.webp" alt="">` : `<svg viewBox="0 0 40 48" class="${big ? 'bigflame' : ''}"><defs><linearGradient id="fg${big ? 1 : 0}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF6F2C"/><stop offset=".6" stop-color="#FFB13B"/><stop offset="1" stop-color="#FFE07A"/></linearGradient></defs>
<path class="fl1" d="M20 46c-10 0-16-7-16-15 0-9 7-13 9-21 1 5 4 7 6 8 0-6 3-11 8-15-1 7 9 13 9 26 0 10-7 17-16 17z" fill="url(#fg${big ? 1 : 0})"/>
<path class="fl2" d="M20 46c-5 0-8-3.5-8-8 0-5 4-7 5-11 2 3 4 4 5 4 1-2 1-4 0-6 4 2 6 7 6 12 0 5-3.5 9-8 9z" fill="#FFF1B5"/></svg>`;

Z.eye = (done, closed) => {
  const C = 2 * Math.PI * 138, L = C * (108 / 360), cols = ['#3DE8C3', '#FFC447', '#B9A2FF'];
  let segs = '';
  for (let i = 0; i < 3; i++) {
    const rot = -90 + i * 120 + 6;
    segs += `<circle cx="150" cy="150" r="138" fill="none" stroke="rgba(196,178,255,.13)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${L} ${C}" transform="rotate(${rot} 150 150)"/>
    <circle class="seg" data-i="${i}" data-l="${L}" cx="150" cy="150" r="138" fill="none" stroke="${cols[i]}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${L} ${C}" stroke-dashoffset="${L}" transform="rotate(${rot} 150 150)" style="filter:drop-shadow(0 0 8px ${cols[i]})"/>`;
  }
  let fib = '';
  for (let i = 0; i < 90; i++) {
    const a = i * 4 * Math.PI / 180, r1 = 38 + (i % 3) * 3, r2 = 92 - (i % 5) * 4;
    fib += `<line x1="${(150 + r1 * Math.cos(a)).toFixed(1)}" y1="${(150 + r1 * Math.sin(a)).toFixed(1)}" x2="${(150 + r2 * Math.cos(a)).toFixed(1)}" y2="${(150 + r2 * Math.sin(a)).toFixed(1)}" stroke="${i % 2 ? '#7FF5DA' : '#B9A2FF'}" stroke-opacity="${.25 + (i % 4) * .12}" stroke-width="${i % 3 ? 1.4 : 2.2}"/>`;
  }
  const n = done.filter(Boolean).length;
  return `<div class="eye${closed ? ' sleepy' : ''}"><svg viewBox="0 0 300 300">
  <defs><radialGradient id="ir" cx="50%" cy="50%" r="50%"><stop offset="30%" stop-color="#1A8F79"/><stop offset="70%" stop-color="#3B2A8F"/><stop offset="100%" stop-color="#1B1150"/></radialGradient>
  <radialGradient id="eglow" cx="50%" cy="50%" r="50%"><stop offset="55%" stop-color="rgba(61,232,195,.28)"/><stop offset="100%" stop-color="rgba(61,232,195,0)"/></radialGradient></defs>
  <circle cx="150" cy="150" r="150" fill="url(#eglow)" class="eglow"/>
  ${segs}
  <g class="lid"><circle cx="150" cy="150" r="104" fill="url(#ir)" stroke="#120A35" stroke-width="5"/>
  <g class="fibers">${fib}</g>
  <circle cx="150" cy="150" r="102" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="2"/>
  <g class="pupil" style="transform:scale(${.78 + n * .1})"><circle cx="150" cy="150" r="36" fill="#07041A"/><circle cx="150" cy="150" r="36" fill="none" stroke="rgba(61,232,195,.5)" stroke-width="2"/></g>
  <g class="glint"><circle cx="131" cy="128" r="11" fill="#fff" opacity=".9"/><circle cx="170" cy="168" r="4.5" fill="#fff" opacity=".55"/></g></g>
  </svg></div>`;
};
Z.fillEye = (el, done, animate) => {
  $$('.seg', el).forEach((s, i) => {
    const L = s.dataset.l, to = done[i] ? 0 : L;
    if (animate && done[i] && !Z.RM) setTimeout(() => s.style.strokeDashoffset = to, 250 + i * 180); else s.style.strokeDashoffset = to;
  });
  const pu = $('.pupil', el); if (pu) pu.style.transform = `scale(${.78 + done.filter(Boolean).length * .1})`;
};

Z.ring = (r, pct, id, grad = 'rg', w = 10) => {
  const C = 2 * Math.PI * r;
  return `<circle cx="${r + w}" cy="${r + w}" r="${r}" fill="none" stroke="rgba(196,178,255,.12)" stroke-width="${w}"/><circle class="ring2" ${id ? `id="${id}"` : ''} data-c="${C}" cx="${r + w}" cy="${r + w}" r="${r}" fill="none" stroke="url(#${grad})" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 ${r + w} ${r + w})"/>`;
};
Z.setRing = (el, pct) => { if (el) el.style.strokeDashoffset = el.dataset.c * (1 - Math.max(0, Math.min(1, pct))); };
Z.GRADS = `<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3DE8C3"/><stop offset="1" stop-color="#B9A2FF"/></linearGradient><linearGradient id="rgL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9A2FF"/><stop offset="1" stop-color="#FF6F8E"/></linearGradient><linearGradient id="rgH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC447"/><stop offset="1" stop-color="#FF6F8E"/></linearGradient></defs>`;

Z.countUp = (n, to, dur = 1100, fmt = v => Math.round(v)) => {
  if (Z.RM) { n.textContent = fmt(to); return; }
  const t0 = performance.now();
  const f = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - (1 - p) ** 3; n.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
Z.bump = el => { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
Z.shake = el => { if (!el || Z.RM) return; el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }], { duration: 380 }); };

Z.confetti = (from, n = 26) => {
  if (Z.RM) return;
  const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 }, cols = ['#3DE8C3', '#FFC447', '#B9A2FF', '#FF6F8E', '#6CC7FF'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'cf'; p.style.background = cols[i % 5];
    if (i % 3 == 0) p.style.borderRadius = '50%';
    p.style.left = r.left + r.width / 2 + 'px'; p.style.top = r.top + r.height / 2 + 'px'; document.body.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * (n > 30 ? 180 : 100);
    p.animate([{ transform: 'translate(-50%,-50%) rotate(0) scale(1)', opacity: 1 },
    { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 50}px) rotate(${Math.random() * 540}deg) scale(.7)`, opacity: 1, offset: .65 },
    { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 720}deg) scale(.4)`, opacity: 0 }],
      { duration: 1000 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
  }
};

Z.toast = msg => {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#stage').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 2200);
};

/* bottom sheet */
Z.sheet = (html, mount) => {
  Z.closeSheet(true);
  const w = document.createElement('div'); w.className = 'shwrap';
  w.innerHTML = `<div class="shbg"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  $('#stage').appendChild(w);
  requestAnimationFrame(() => w.classList.add('on'));
  ['input', 'click'].forEach(t => w.addEventListener(t, () => { w.dataset.touched = 1; }));
  w.querySelector('.shbg').onclick = () => Z.closeSheet();
  mount && mount(w.querySelector('.sheet'));
  return w.querySelector('.sheet');
};
Z.closeSheet = (now) => {
  const w = $('.shwrap'); if (!w) return;
  if (now) { w.remove(); return; }
  w.dataset.closing = 1; w.classList.remove('on'); setTimeout(() => { w.remove(); Z.sheetClosed && Z.sheetClosed(); }, 380);
};
Z.confirm = (title, text, yes, no, onYes, danger, onNo) => Z.sheet(`<h2 class="disp">${title}</h2><p class="sub" style="margin:8px 0 18px">${text}</p>
  <div class="col"><button class="cta ${danger ? 'rose' : ''}" data-yes>${yes}</button><button class="cta ghost" data-no>${no}</button></div>`, s => {
  s.querySelector('[data-yes]').onclick = () => { Z.closeSheet(); onYes(); };
  s.querySelector('[data-no]').onclick = () => { Z.closeSheet(); onNo && onNo(); };
});

/* keep the screen on during long timers, where the browser allows it */
let lock = null, want = false;
Z.awake = async on => { try { if (window.Android && Android.keepAwake) { Android.keepAwake(!!on); return; } want = !!on;
  if (want && navigator.wakeLock && !lock) { const l = await navigator.wakeLock.request('screen'); if (!want || lock) { await l.release(); return; } lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); }
  if (!want && lock) { const l = lock; lock = null; await l.release(); } } catch (e) { lock = null; } };
/* the browser drops the lock when the page is hidden: ask again on return */
document.addEventListener('visibilitychange', () => { if (!document.hidden && want) Z.awake(true); });

Z.mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
Z.msS = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}
