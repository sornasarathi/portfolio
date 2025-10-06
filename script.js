// Theme + Accent + Options menu + Background + Cursor icon
const html = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const bgCanvas = document.getElementById('bgCanvas');

// Options menu controls
const menuToggle = document.getElementById('menuToggle');
const optionsMenu = document.getElementById('optionsMenu');
const accentPicker = document.getElementById('accentPicker');
const cursorSelect = document.getElementById('cursorSelect');

const storage = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ?? fallback; } catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} }
};

// ---------------- Theme
function initTheme() {
  const saved = storage.get('theme', '');
  if (saved) html.setAttribute('data-theme', saved);
  else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    html.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  }
  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    storage.set('theme', next);
  });
}

// ---------------- Options menu
function initMenu() {
  function openMenu() {
    optionsMenu.classList.add('open');
    optionsMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
  }
  function closeMenu() {
    optionsMenu.classList.remove('open');
    optionsMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
  function toggleMenu() {
    if (optionsMenu.classList.contains('open')) closeMenu();
    else openMenu();
  }

  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu();
  });
  document.addEventListener('click', (e) => {
    if (!optionsMenu.contains(e.target) && e.target !== menuToggle) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

// ---------------- Accent color
function initAccent() {
  const saved = storage.get('accent', '');
  if (saved) {
    document.documentElement.style.setProperty('--accent', saved);
    accentPicker.value = saved;
  } else {
    const cssAccent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    accentPicker.value = cssAccent || '#6ee7ff';
  }
  accentPicker.addEventListener('input', (e) => {
    const val = e.target.value;
    document.documentElement.style.setProperty('--accent', val);
    storage.set('accent', val);
  });
}

// ---------------- Cursor icon picker
function initCursorPicker() {
  const saved = storage.get('cursorIcon', 'plus');
  cursorSelect.value = saved || 'plus';
  applyCursor(cursorSelect.value);
  cursorSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    applyCursor(val);
    storage.set('cursorIcon', val);
  });
}

// Draw small icon on canvas and set as cursor
function applyCursor(type) {
  const sz = 32; // cursor bitmap size
  const hs = 16; // hotspot
  const c = document.createElement('canvas');
  c.width = sz; c.height = sz;
  const ctx = c.getContext('2d');
  const cs = getComputedStyle(document.documentElement);
  const accent = cs.getPropertyValue('--accent').trim() || '#6ee7ff';
  const stroke = cs.getPropertyValue('--text').trim() || '#e8eaed';

  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // shadow outline for visibility
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.translate(0.5, 0.5);

  function drawResistor() {
    // leads
    ctx.beginPath();
    ctx.moveTo(4, 16); ctx.lineTo(11, 16);
    ctx.moveTo(21, 16); ctx.lineTo(28, 16);
    ctx.stroke();
    // body
    ctx.beginPath();
    roundRect(ctx, 11, 12, 10, 8, 3); ctx.stroke();
    // stripes
    ctx.strokeStyle = accent;
    ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(14, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 12); ctx.lineTo(18, 20); ctx.stroke();
  }
  function drawIC() {
    ctx.beginPath(); roundRect(ctx, 8, 10, 16, 12, 3); ctx.stroke();
    // pins
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    for (let i=0;i<4;i++){
      ctx.beginPath();
      ctx.moveTo(8 + i*4, 10); ctx.lineTo(8 + i*4, 6); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8 + i*4, 22); ctx.lineTo(8 + i*4, 26); ctx.stroke();
    }
  }
  function drawTransistor() {
    // simple NPN style
    ctx.beginPath();
    ctx.arc(16, 16, 7, 0, Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 16); ctx.lineTo(4, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 9); ctx.lineTo(16, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(26, 26); ctx.stroke();
    // arrow
    ctx.strokeStyle = accent;
    ctx.beginPath(); ctx.moveTo(19, 19); ctx.lineTo(22.5, 22.5); ctx.stroke();
  }
  function drawPlus() {
    ctx.strokeStyle = accent;
    ctx.beginPath(); ctx.moveTo(8, 16); ctx.lineTo(24, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 8); ctx.lineTo(16, 24); ctx.stroke();
  }

  // main stroke on top
  ctx.strokeStyle = stroke;

  switch (type) {
    case 'resistor': drawResistor(); break;
    case 'ic': drawIC(); break;
    case 'transistor': drawTransistor(); break;
    default: drawPlus(); break;
  }

  const url = c.toDataURL('image/png');
  document.body.style.cursor = `url(${url}) ${hs} ${hs}, auto`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
}

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Scroll reveal
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// Tilt cards
function initTilt() {
  const cards = document.querySelectorAll('.tilt');
  const max = 8; // deg
  cards.forEach(card => {
    let rect;
    function update(e) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -2 * max;
      const ry = ((x / rect.width) - 0.5) * 2 * max;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
    function reset() { card.style.transform = 'rotateX(0) rotateY(0)'; }
    card.addEventListener('mouseenter', () => { rect = card.getBoundingClientRect(); });
    card.addEventListener('mousemove', update);
    card.addEventListener('mouseleave', reset);
    card.addEventListener('touchstart', () => card.style.transform = 'scale(0.98)');
    card.addEventListener('touchend', () => card.style.transform = 'none');
  });
}

/* ============ Animated background: sketchy electronics field (softer) ============ */
function initElectronicsField() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!bgCanvas) return;
  const ctx = bgCanvas.getContext('2d');

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;

  function sizeCanvas() {
    W = bgCanvas.clientWidth;
    H = bgCanvas.clientHeight;
    bgCanvas.width = Math.floor(W * DPR);
    bgCanvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);

  // Colors from CSS
  function colors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      ink: cs.getPropertyValue('--ink').trim() || 'rgba(255,255,255,0.5)',
      ink2: cs.getPropertyValue('--ink-2').trim() || 'rgba(255,255,255,0.3)',
      accent: cs.getPropertyValue('--accent').trim() || '#6ee7ff',
    };
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  const TYPES = ['arduino', 'ic', 'chip', 'resistor', 'capacitor', 'diode'];
  // Fewer items overall
  const COUNT = Math.round(Math.min(12, Math.max(6, (W * H) / 160000)));

  const pointer = { x: -9999, y: -9999, active: false };
  window.addEventListener('pointermove', (e) => {
    const rect = bgCanvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; });

  function componentFactory(i) {
    const t = pick(TYPES);
    const s = (t === 'arduino') ? rand(0.8, 0.95) :
              (t === 'ic') ? rand(0.7, 0.9) :
              (t === 'chip') ? rand(0.6, 0.85) :
              rand(0.5, 0.8);
    const baseSize = 48 * s;
    const x = rand(0, W);
    const y = rand(0, H);
    const seed = Math.random() * 1000 + i * 7.77;
    return {
      type: t,
      x, y,
      vx: rand(-0.02, 0.02),
      vy: rand(-0.02, 0.02),
      r: rand(0, Math.PI * 2),
      vr: rand(-0.0015, 0.0015),
      size: baseSize,
      anchorX: x,
      anchorY: y,
      seed,
    };
  }

  const items = Array.from({ length: COUNT }, (_, i) => componentFactory(i));

  // Gentle pseudo drift
  const drift = (t, seed, amp = 0.02) => {
    return {
      x: Math.cos(t * 0.0004 + seed) * amp + Math.sin(t * 0.00017 + seed * 0.3) * amp * 0.6,
      y: Math.sin(t * 0.00035 + seed * 0.7) * amp + Math.cos(t * 0.00013 + seed * 0.2) * amp * 0.6,
    };
  };

  function wrap(i) {
    const margin = 60;
    if (i.x < -margin) i.x = W + margin;
    if (i.x > W + margin) i.x = -margin;
    if (i.y < -margin) i.y = H + margin;
    if (i.y > H + margin) i.y = -margin;
  }

  function spring(i) {
    const k = 0.0015; // softer spring to anchor
    const dx = i.anchorX - i.x;
    const dy = i.anchorY - i.y;
    i.vx += dx * k;
    i.vy += dy * k;
  }

  function cursorForce(i) {
    if (!pointer.active) return;
    const radius = 90; // smaller influence
    const dx = i.x - pointer.x;
    const dy = i.y - pointer.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > radius * radius) return;
    const d = Math.max(10, Math.sqrt(d2));
    const f = (1 - d / radius) * 0.2; // gentler force
    i.vx += (dx / d) * f;
    i.vy += (dy / d) * f;
    i.vr += ((dx - dy) / (radius * 1200)); // tiny spin change
  }

  function integrate(i, t) {
    const d = drift(t, i.seed, 0.02);
    i.vx += d.x;
    i.vy += d.y;
    spring(i);
    cursorForce(i);

    const damp = reduceMotion ? 0.985 : 0.995; // more damping
    i.vx *= damp;
    i.vy *= damp;

    i.x += i.vx;
    i.y += i.vy;

    i.r += reduceMotion ? i.vr * 0.25 : i.vr;
    wrap(i);
  }

  // Sketchy drawing helpers
  function sketchStroke(cb, lw = 1.2) {
    const c = colors();
    ctx.lineWidth = lw;
    ctx.strokeStyle = c.ink;
    cb();
    ctx.stroke();
    ctx.lineWidth = lw * 0.9;
    ctx.strokeStyle = c.ink2;
    ctx.translate(0.6, 0.4);
    cb();
    ctx.stroke();
    ctx.translate(-0.6, -0.4);
  }

  function drawBoard(w, h, r) {
    ctx.beginPath();
    const rr = r;
    ctx.moveTo(-w/2 + rr, -h/2);
    ctx.arcTo(w/2, -h/2, w/2, h/2, rr);
    ctx.arcTo(w/2, h/2, -w/2, h/2, rr);
    ctx.arcTo(-w/2, h/2, -w/2, -h/2, rr);
    ctx.arcTo(-w/2, -h/2, w/2, -h/2, rr);
    ctx.closePath();
  }

  function drawArduino(size) {
    const w = size * 1.7, h = size * 0.95;
    sketchStroke(() => drawBoard(w, h, 10), 1.2);
    const pinYTop = -h/2 + 9;
    const pinYBot = h/2 - 9;
    const pinCount = 12;
    const gap = (w - 40) / (pinCount - 1);
    const c = colors();
    ctx.lineWidth = 1;
    ctx.strokeStyle = c.ink2;
    for (let i = 0; i < pinCount; i++) {
      const x = -w/2 + 20 + i * gap;
      ctx.beginPath();
      ctx.moveTo(x, pinYTop); ctx.lineTo(x, pinYTop + 5);
      ctx.moveTo(x, pinYBot - 5); ctx.lineTo(x, pinYBot);
      ctx.stroke();
    }
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(-w/2 + 18, -h/2 + 16, w*0.34, h*0.30);
    ctx.stroke();
  }

  function drawIC(size) {
    const w = size * 1.1, h = size * 0.45;
    sketchStroke(() => drawBoard(w, h, 6), 1.2);
    const pins = 6;
    const gap = (w - 28) / (pins - 1);
    const c = colors();
    ctx.strokeStyle = c.ink2;
    ctx.lineWidth = 1;
    for (let i = 0; i < pins; i++) {
      const x = -w/2 + 14 + i * gap;
      ctx.beginPath();
      ctx.moveTo(x, -h/2); ctx.lineTo(x, -h/2 - 8);
      ctx.moveTo(x, h/2); ctx.lineTo(x, h/2 + 8);
      ctx.stroke();
    }
  }

  function drawChip(size) {
    const w = size, h = size * 0.75;
    sketchStroke(() => drawBoard(w, h, 7), 1.2);
    const c = colors();
    ctx.strokeStyle = c.ink2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(-w*0.18, -h*0.18, w*0.36, h*0.36);
    ctx.stroke();
  }

  function drawResistor(size) {
    const w = size * 0.85, h = size * 0.28;
    const c = colors();
    ctx.strokeStyle = c.ink2; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-w/2 - 10, 0); ctx.lineTo(-w/2, 0);
    ctx.moveTo(w/2, 0); ctx.lineTo(w/2 + 10, 0);
    ctx.stroke();
    sketchStroke(() => drawBoard(w, h, 6), 1.1);
  }

  function drawCapacitor(size) {
    const w = size * 0.46, h = size * 0.5;
    const c = colors();
    ctx.strokeStyle = c.ink2; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h/2); ctx.lineTo(0, h/2 + 10);
    ctx.moveTo(0, -h/2 - 10); ctx.lineTo(0, -h/2);
    ctx.stroke();
    sketchStroke(() => drawBoard(w, h, 6), 1.1);
  }

  function drawDiode(size) {
    const w = size * 0.8, h = size * 0.22;
    const c = colors();
    ctx.strokeStyle = c.ink2; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-w/2 - 10, 0); ctx.lineTo(-w/2, 0);
    ctx.moveTo(w/2, 0); ctx.lineTo(w/2 + 10, 0);
    ctx.stroke();
    sketchStroke(() => drawBoard(w, h, 4), 1.0);
  }

  function drawItem(i) {
    ctx.save();
    ctx.translate(i.x, i.y);
    ctx.rotate(i.r);
    switch (i.type) {
      case 'arduino': drawArduino(i.size); break;
      case 'ic': drawIC(i.size); break;
      case 'chip': drawChip(i.size); break;
      case 'resistor': drawResistor(i.size); break;
      case 'capacitor': drawCapacitor(i.size); break;
      case 'diode': drawDiode(i.size); break;
    }
    ctx.restore();
  }

  let rafId = 0;
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    // lower overall visibility
    ctx.save();
    ctx.globalAlpha = 0.24;
    for (const it of items) {
      integrate(it, t);
      drawItem(it);
    }
    ctx.restore();
    rafId = requestAnimationFrame(frame);
  }

  if (!reduceMotion) {
    rafId = requestAnimationFrame(frame);
  } else {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.24;
    for (const it of items) drawItem(it);
    ctx.restore();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else if (!reduceMotion) rafId = requestAnimationFrame(frame);
  });
}

// Respect prefers-color-scheme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  const saved = localStorage.getItem('theme');
  if (!saved) html.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Init
initTheme();
initMenu();
initAccent();
initCursorPicker();
initReveal();
initTilt();
initElectronicsField();