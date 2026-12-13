// "Three inks": prints images as halftone plates and runs the small interactions of the mockups.
// Everything is drawn on canvases that multiply over the paper, the way ink does.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

type Tone = (nx: number, ny: number) => number; // ink coverage 0..1 at a point given in 0..1 coordinates

/** Draws one halftone plate: a grid of dots at an angle, each dot sized by the coverage under it. */
function drawPlate(canvas: HTMLCanvasElement, w: number, h: number, cell: number, angleDeg: number, color: string, tone: Tone) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color;
  const a = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const cx = w / 2;
  const cy = h / 2;
  const n = Math.ceil(Math.hypot(w, h) / cell / 2) + 2;
  const full = cell * 0.74; // at this radius neighbouring dots close up into solid ink
  ctx.beginPath();
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = cx + i * cell * cos - j * cell * sin;
      const y = cy + i * cell * sin + j * cell * cos;
      if (x < -cell || x > w + cell || y < -cell || y > h + cell) continue;
      const v = tone(x / w, y / h);
      if (v <= 0.012) continue;
      const r = full * Math.sqrt(Math.min(1, v));
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}

/** A stand-in figure for the portrait until a photo is supplied: a bust shaded through the three inks. */
function drawStandIn(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#e3ebff');
  bg.addColorStop(1, '#fff1c9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const fig = document.createElement('canvas');
  fig.width = w;
  fig.height = h;
  const f = fig.getContext('2d');
  if (!f) return;
  const ink = f.createLinearGradient(w * 0.3, h * 0.16, w * 0.7, h);
  ink.addColorStop(0, '#ffc21a');
  ink.addColorStop(0.42, '#ff3355');
  ink.addColorStop(0.9, '#2f6bff');
  f.fillStyle = ink;
  f.beginPath();
  f.ellipse(w * 0.5, h * 1.08, w * 0.5, h * 0.37, 0, 0, Math.PI * 2); // shoulders
  f.fill();
  f.beginPath();
  f.ellipse(w * 0.5, h * 0.66, w * 0.085, h * 0.12, 0, 0, Math.PI * 2); // neck
  f.fill();
  f.beginPath();
  f.ellipse(w * 0.5, h * 0.4, w * 0.185, h * 0.215, 0, 0, Math.PI * 2); // head
  f.fill();
  // Light from the upper left, shade to the lower right, only where the figure is
  f.globalCompositeOperation = 'source-atop';
  const light = f.createRadialGradient(w * 0.4, h * 0.3, 0, w * 0.4, h * 0.3, w * 0.5);
  light.addColorStop(0, 'rgba(255,255,255,0.55)');
  light.addColorStop(1, 'rgba(255,255,255,0)');
  f.fillStyle = light;
  f.fillRect(0, 0, w, h);
  const shade = f.createLinearGradient(w * 0.3, h * 0.2, w * 0.9, h);
  shade.addColorStop(0, 'rgba(16,23,58,0)');
  shade.addColorStop(1, 'rgba(16,23,58,0.16)');
  f.fillStyle = shade;
  f.fillRect(0, 0, w, h);
  ctx.drawImage(fig, 0, 0);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Cyan, magenta and yellow shares of the picture go to the blue, red and gold plates.
// Screen angles are the classic ones, so the dots form rosettes instead of moiré.
const PLATES = [
  { cls: 'plate-blue', ink: '--blue', channel: 0, angle: 15, gain: 0.95 },
  { cls: 'plate-red', ink: '--red', channel: 1, angle: 75, gain: 0.82 },
  { cls: 'plate-gold', ink: '--gold', channel: 2, angle: 0, gain: 0.9 },
] as const;

/** Prints a picture (or the stand-in) on the three plate canvases inside `root`. */
async function printPicture(root: HTMLElement) {
  const w = root.clientWidth;
  const h = root.clientHeight;
  if (!w || !h) return;
  const cell = Number(root.dataset.cell) || Math.min(7.5, Math.max(5, w / 72));
  // A small copy of the picture, about two samples per dot, so each dot averages what is under it
  const sw = Math.max(8, Math.ceil((w / cell) * 2));
  const sh = Math.max(8, Math.ceil((h / cell) * 2));
  const sample = document.createElement('canvas');
  sample.width = sw;
  sample.height = sh;
  const sctx = sample.getContext('2d', { willReadFrequently: true });
  if (!sctx) return;
  sctx.imageSmoothingQuality = 'high';
  const src = root.dataset.src;
  let drawn = false;
  if (src) {
    try {
      const img = await loadImage(src);
      // Cover the sheet, keeping the focus point (default: upper middle, where a face usually is)
      const fx = Number(root.dataset.focusX ?? 0.5);
      const fy = Number(root.dataset.focusY ?? 0.35);
      const scale = Math.max(sw / img.naturalWidth, sh / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      sctx.fillStyle = '#fff';
      sctx.fillRect(0, 0, sw, sh);
      sctx.drawImage(img, (sw - dw) * fx, (sh - dh) * fy, dw, dh);
      drawn = true;
    } catch {
      drawn = false;
    }
  }
  if (!drawn) drawStandIn(sctx, sw, sh);
  const data = sctx.getImageData(0, 0, sw, sh).data;
  // A photo is levelled first: its darkest and lightest tones are stretched to the full range and the
  // midtones lifted, so a dim or flat picture still prints open and clear.
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) curve[i] = i / 255;
  if (drawn) {
    const hist = new Uint32Array(256);
    for (let i = 0; i < data.length; i += 4) {
      hist[Math.round(data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722)]++;
    }
    const total = sw * sh;
    let lo = 0;
    let hi = 255;
    for (let sum = 0; lo < 255 && (sum += hist[lo]) < total * 0.02; lo++);
    for (let sum = 0; hi > 0 && (sum += hist[hi]) < total * 0.02; hi--);
    const span = Math.max(40, hi - lo);
    // A strong midtone lift keeps skin light: three inks multiply, so even moderate coverage prints dark
    for (let i = 0; i < 256; i++) curve[i] = Math.min(1, Math.max(0, (i - lo) / span)) ** 0.6;
  }
  for (const plate of PLATES) {
    const canvas = root.querySelector<HTMLCanvasElement>(`.${plate.cls}`);
    if (!canvas) continue;
    const tone: Tone = (nx, ny) => {
      const x = Math.min(sw - 1, Math.max(0, Math.round(nx * (sw - 1))));
      const y = Math.min(sh - 1, Math.max(0, Math.round(ny * (sh - 1))));
      const v = 1 - curve[data[(y * sw + x) * 4 + plate.channel]];
      // drawPlate's dots cover about 1.7 times the tone they are given, which suits flat shapes. A photo
      // gets the inverse, so ink coverage follows the picture and three overlapping inks don't block up.
      const photo = drawn ? 0.6 : 1;
      return Math.max(0, (v - 0.03) * 1.06) * plate.gain * photo;
    };
    drawPlate(canvas, w, h, cell, plate.angle, cssVar(plate.ink), tone);
  }
}

/** Flat shapes shaded with dots: section edges, the sun behind the phones, panel textures. */
function printTone(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const kind = canvas.dataset.tone;
  const cell = Number(canvas.dataset.cell) || 9;
  const angle = Number(canvas.dataset.angle ?? 45);
  const color = cssVar(`--${canvas.dataset.ink || 'key'}`);
  const max = Number(canvas.dataset.max ?? 1);
  let tone: Tone;
  if (kind === 'up') tone = (_x, y) => y * y * max; // grows downward into a solid field
  else if (kind === 'down') tone = (_x, y) => (1 - y) * (1 - y) * max;
  else if (kind === 'right') tone = (x) => x * max;
  else if (kind === 'left') tone = (x) => (1 - x) * max;
  else {
    // 'sun': full in the middle, fading out to the edge
    const ax = w / Math.max(w, h);
    const ay = h / Math.max(w, h);
    tone = (x, y) => {
      const d = Math.hypot((x - 0.5) * 2 * ax, (y - 0.5) * 2 * ay) / Math.min(ax, ay);
      return Math.max(0, 1 - d) ** 1.25 * max;
    };
  }
  drawPlate(canvas, w, h, cell, angle, color, tone);
}

function printAll() {
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-tone]').forEach(printTone);
  return Promise.all([...document.querySelectorAll<HTMLElement>('[data-print]')].map(printPicture));
}

// ---- First screen: the plates slide into register once, then drift a little with the pointer ----
async function startHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  try {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
    await printAll();
  } finally {
    hero?.classList.add('is-printed');
    document.documentElement.classList.add('is-printed');
  }
  if (!hero || reduceMotion) return;
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    hero.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--mx', '0');
    hero.style.setProperty('--my', '0');
  });
}

// Reprint when the layout changes size
let resizeTimer = 0;
let lastWidth = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === lastWidth) return; // mobile address bars change the height only
  lastWidth = window.innerWidth;
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(printAll, 180);
});

// ---- The stack of phone screens: press one to bring it to the front ----
function startDecks() {
  for (const deck of document.querySelectorAll<HTMLElement>('[data-deck]')) {
    const cards = [...deck.querySelectorAll<HTMLButtonElement>('[data-card]')];
    const caption = deck.querySelector<HTMLElement>('[data-deck-caption]');
    let order = cards.map((_, i) => i); // order[0] is the front card
    const apply = () => {
      order.forEach((card, pos) => {
        cards[card].dataset.pos = String(pos);
        cards[card].setAttribute('aria-pressed', pos === 0 ? 'true' : 'false');
      });
      if (caption) caption.textContent = cards[order[0]].dataset.caption ?? '';
    };
    cards.forEach((card, i) =>
      card.addEventListener('click', () => {
        if (order[0] === i) order.push(order.shift() as number); // the front card steps back
        else order = [i, ...order.filter((x) => x !== i)];
        apply();
      }),
    );
    apply();
  }
}

// ---- Patron: the phone tells the display what to show ----
function startRemotes() {
  for (const toy of document.querySelectorAll<HTMLElement>('[data-remote]')) {
    const next = toy.querySelector<HTMLButtonElement>('[data-remote-next]');
    const screen = toy.querySelector<HTMLElement>('[data-remote-screen]');
    const now = toy.querySelector<HTMLElement>('[data-remote-now]');
    const link = toy.querySelector<HTMLElement>('[data-remote-link]');
    const total = 3;
    let index = 0;
    let busy = false;
    const label = (n: number) => (toy.dataset.now ?? '{n} / {total}').replace('{n}', String(n)).replace('{total}', String(total));
    next?.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      index = (index + 1) % total;
      if (now) now.textContent = label(index + 1);
      link?.classList.remove('is-sending');
      void link?.offsetWidth; // restart the animation
      link?.classList.add('is-sending');
      window.setTimeout(
        () => {
          if (screen) screen.dataset.art = String(index);
          busy = false;
        },
        reduceMotion ? 0 : 420,
      );
    });
  }
}

// ---- Orta case study: step through how a sale survives an outage ----
function startReplays() {
  for (const replay of document.querySelectorAll<HTMLElement>('[data-replay]')) {
    const steps = [...replay.querySelectorAll<HTMLElement>('[data-step-text]')];
    const dots = [...replay.querySelectorAll<HTMLButtonElement>('[data-step-go]')];
    const prev = replay.querySelector<HTMLButtonElement>('[data-step-prev]');
    const next = replay.querySelector<HTMLButtonElement>('[data-step-next]');
    const play = replay.querySelector<HTMLButtonElement>('[data-step-play]');
    const last = steps.length - 1;
    let step = 0;
    let timer = 0;
    const show = (n: number) => {
      step = Math.max(0, Math.min(last, n));
      replay.dataset.step = String(step);
      steps.forEach((el, i) => (el.hidden = i !== step));
      replay.querySelectorAll<HTMLElement>('[data-show]').forEach((el) => {
        el.hidden = !(el.dataset.show ?? '').split(' ').includes(String(step));
      });
      dots.forEach((el, i) => {
        el.setAttribute('aria-current', i === step ? 'step' : 'false');
        el.classList.toggle('is-done', i < step);
      });
      if (prev) prev.disabled = step === 0;
      if (next) next.disabled = step === last;
    };
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
      replay.classList.remove('is-playing');
      if (play) play.textContent = play.dataset.labelPlay ?? 'Play';
    };
    prev?.addEventListener('click', () => (stop(), show(step - 1)));
    next?.addEventListener('click', () => (stop(), show(step + 1)));
    dots.forEach((el, i) => el.addEventListener('click', () => (stop(), show(i))));
    play?.addEventListener('click', () => {
      if (timer) return stop();
      if (step === last) show(0);
      replay.classList.add('is-playing');
      play.textContent = play.dataset.labelPause ?? 'Pause';
      timer = window.setInterval(() => {
        if (step === last) return stop();
        show(step + 1);
      }, 2600);
    });
    show(0);
  }
}

startHero();
startDecks();
startRemotes();
startReplays();
