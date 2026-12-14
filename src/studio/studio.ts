// The scene stays static HTML/SVG. Only direct interaction and motion need JS.
export {};
const world = document.querySelector<HTMLElement>('#world')!;
const dialog = document.querySelector<HTMLDialogElement>('#drawer')!;
const content = document.querySelector<HTMLElement>('#drawer-content')!;
const veil = document.querySelector<HTMLElement>('#veil')!;
const closeButton = document.querySelector<HTMLButtonElement>('#close')!;
const lightButton = document.querySelector<HTMLButtonElement>('#light')!;
const motionButton = document.querySelector<HTMLButtonElement>('#motion')!;
const templates = new Map([...document.querySelectorAll<HTMLTemplateElement>('template[data-panel]')].map(t => [t.dataset.panel!, t]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const aliases: Record<string, string> = { career: 'bio', contact: 'bio' };
let active: string | null = null;
let previousFocus: HTMLElement | SVGElement | null = null;
let transition = 0;
let shotRequest = 0;
let art = false;
let paused = false;
let pointerFrame = 0;

function animate(element: Element, keyframes: Keyframe[], duration: number, delay = 0) {
  if (reduced.matches) return Promise.resolve();
  return element.animate(keyframes, { duration, delay, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' }).finished.catch(() => {});
}

function reflectSelection() {
  document.querySelectorAll<SVGElement>('.object').forEach(object => object.classList.toggle('selected', object.dataset.project === active));
}

function syncArt() {
  world.classList.toggle('art-second', art);
  document.querySelector('#gallery-art')?.classList.toggle('second', art);
  const next = document.querySelector<HTMLButtonElement>('#next-art');
  const name = document.querySelector('#art-name');
  if (next && name) name.textContent = `${art ? next.dataset.second : next.dataset.first} · ${art ? 2 : 1}/2`;
}

async function openProject(key: string, updateHistory = true) {
  const section = key in aliases ? key : null;
  key = aliases[key] ?? key;
  const template = templates.get(key);
  if (!template) return;
  if (active === key && dialog.open) {
    if (section) content.querySelector(`#${section}`)?.scrollIntoView({ block: 'start' });
    return;
  }
  const token = ++transition;
  const wasOpen = dialog.open;
  if (!wasOpen) previousFocus = document.activeElement as HTMLElement | SVGElement;
  active = key;
  shotRequest++;
  reflectSelection();
  resetParallax();
  if (wasOpen) {
    await animate(content, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-5px)' }], 100);
    if (token !== transition) return;
  }
  content.replaceChildren(template.content.cloneNode(true));
  content.dataset.view = key;
  content.scrollTop = 0;
  dialog.scrollTop = 0;
  document.querySelector('#drawer-label')!.textContent = template.dataset.label ?? '';
  syncArt();
  if (!dialog.open) dialog.showModal();
  world.classList.add('is-inspecting');
  veil.classList.add('visible');
  closeButton.focus({ preventScroll: true });
  // Drawers are transient views of this desk, not additional page visits.
  if (updateHistory) history.replaceState(null, '', `#${section ?? key}`);
  if (section) content.querySelector(`#${section}`)?.scrollIntoView({ block: 'start' });
  if (!wasOpen) void animate(dialog, [{ opacity: 0, transform: 'translateX(75px)' }, { opacity: 1, transform: 'translateX(0)' }], 490);
  const story = content.querySelector('.story, .catalogue');
  const viewer = content.querySelector('.viewer');
  if (story) void animate(story, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 430, wasOpen ? 0 : 100);
  if (viewer) void animate(viewer, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], 550, wasOpen ? 40 : 150);
}

async function closeProject(updateHistory = true) {
  if (!dialog.open) return;
  const token = ++transition;
  shotRequest++;
  active = null;
  reflectSelection();
  world.classList.remove('is-inspecting');
  veil.classList.remove('visible');
  await animate(dialog, [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(50px)' }], 260);
  if (token !== transition) return;
  dialog.close();
  content.replaceChildren();
  if (updateHistory) history.replaceState(null, '', location.pathname + location.search);
  if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true });
}

async function changeShot(button: HTMLButtonElement) {
  const image = document.querySelector<HTMLImageElement>('#app-shot');
  if (!image || button.getAttribute('aria-pressed') === 'true' || !button.dataset.shot) return;
  const token = ++shotRequest;
  const next = new Image();
  next.src = button.dataset.shot;
  try { await next.decode(); } catch { return; }
  if (token !== shotRequest || !image.isConnected) return;
  await animate(image, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(5px)' }], 120);
  if (token !== shotRequest || !image.isConnected) return;
  image.src = next.src;
  image.alt = button.dataset.alt ?? '';
  image.width = next.naturalWidth;
  image.height = next.naturalHeight;
  content.querySelectorAll('[data-shot]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  void animate(image, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 220);
}

document.addEventListener('click', event => {
  const target = event.target as Element;
  const project = target.closest<HTMLElement | SVGElement>('[data-project]');
  if (project && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    void openProject(project.dataset.project!);
    return;
  }
  const shot = target.closest<HTMLButtonElement>('[data-shot]');
  if (shot) void changeShot(shot);
  if (target.closest('#next-art')) { art = !art; syncArt(); }
});

document.querySelectorAll<SVGElement>('.object').forEach(object => {
  object.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void openProject(object.dataset.project!); }
  });
});

function highlight(target: EventTarget | null, enabled: boolean) {
  const project = (target as Element | null)?.closest<HTMLElement>('[data-project]');
  if (!project) return;
  document.querySelector<SVGElement>(`.object[data-project="${project.dataset.project}"]`)?.classList.toggle('highlighted', enabled);
}
document.addEventListener('pointerover', e => highlight(e.target, true));
document.addEventListener('pointerout', e => highlight(e.target, false));
document.addEventListener('focusin', e => highlight(e.target, true));
document.addEventListener('focusout', e => highlight(e.target, false));

closeButton.addEventListener('click', () => void closeProject());
dialog.addEventListener('cancel', event => { event.preventDefault(); void closeProject(); });
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) void closeProject();
});

function resetParallax() {
  cancelAnimationFrame(pointerFrame);
  world.style.setProperty('--look-x', '0px');
  world.style.setProperty('--look-y', '0px');
}
world.addEventListener('pointermove', event => {
  if (!finePointer.matches || reduced.matches || paused || active) return;
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    world.style.setProperty('--look-x', `${(event.clientX / innerWidth - .5) * 9}px`);
    world.style.setProperty('--look-y', `${(event.clientY / innerHeight - .5) * 6}px`);
  });
});
world.addEventListener('pointerleave', resetParallax);
reduced.addEventListener('change', () => {
  resetParallax();
  if (reduced.matches) document.getAnimations().forEach(animation => {
    // Ambient CSS loops have infinite duration and cannot be finished.
    if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
  });
});

function setLight(evening: boolean) {
  world.classList.toggle('evening', evening);
  lightButton.setAttribute('aria-pressed', String(evening));
  lightButton.setAttribute('aria-label', (evening ? lightButton.dataset.labelDay : lightButton.dataset.labelEvening)!);
  document.querySelector('#light-text')!.textContent = (evening ? lightButton.dataset.evening : lightButton.dataset.day)!;
}
lightButton.addEventListener('click', () => {
  const evening = !world.classList.contains('evening');
  setLight(evening);
  try { localStorage.setItem('studio-light', evening ? 'evening' : 'day'); } catch { /* Storage may be unavailable in private browsers. */ }
});
function syncMotion() {
  world.classList.toggle('motion-paused', paused || document.hidden);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', (paused ? motionButton.dataset.playLabel : motionButton.dataset.pauseLabel)!);
  motionButton.querySelector('.motion-symbol')!.textContent = paused ? '▷' : 'Ⅱ';
  resetParallax();
}
motionButton.addEventListener('click', () => { paused = !paused; syncMotion(); try { localStorage.setItem('studio-paused', String(paused)); } catch {} });
document.addEventListener('visibilitychange', syncMotion);
try { setLight(localStorage.getItem('studio-light') === 'evening'); paused = localStorage.getItem('studio-paused') === 'true'; } catch {}
syncMotion();

function followHash() {
  const key = location.hash.slice(1);
  if (templates.has(aliases[key] ?? key)) void openProject(key, false);
  else if (dialog.open) void closeProject(false);
}
window.addEventListener('hashchange', followHash);
followHash();
