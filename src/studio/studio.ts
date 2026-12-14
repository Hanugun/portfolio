// The scene stays static HTML/SVG. Only direct interaction and motion need JS.
export {};
import './desk';
import { deskKey, roomKey, type DeskKey } from './desk-copy';
import { openRecruiter } from './recruiter';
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
let paused = false;
let pointerFrame = 0;
const deskPortal = document.querySelector<HTMLDialogElement>('#desk-portal')!;
const desk = deskPortal.querySelector<HTMLElement>('.desk-experience')!;
let cameraAnimation: Animation | undefined;

async function openDesk(key: DeskKey, updateHistory: boolean, returnFocus?: HTMLElement | SVGElement, instant = false) {
  const token = ++transition;
  const wasOpen = deskPortal.open;
  if (!wasOpen) previousFocus = returnFocus ?? document.activeElement as HTMLElement | SVGElement;
  if (dialog.open) dialog.close();
  veil.classList.remove('visible'); world.classList.remove('is-inspecting');
  active = roomKey(key);
  reflectSelection(); resetParallax();
  desk.dispatchEvent(new CustomEvent('desk:open', { detail:{key} }));
  if (updateHistory) history.replaceState(null, '', `#${roomKey(key)}`);
  if (wasOpen) return;
  const object = world.querySelector(`[data-project="${roomKey(key)}"].object`);
  const bounds = object?.getBoundingClientRect();
  const room = world.getBoundingClientRect();
  const origin = bounds ? `${bounds.left + bounds.width / 2 - room.left}px ${bounds.top + bounds.height / 2 - room.top}px` : '50% 65%';
  world.style.transformOrigin = origin;
  deskPortal.showModal();
  document.body.style.overflow = 'hidden';
  cameraAnimation?.cancel();
  if (!reduced.matches && !instant) {
    cameraAnimation = world.animate([{ transform:'scale(1)', filter:'blur(0)' }, { transform:'scale(2.7)', filter:'blur(3px)' }], { duration:850, easing:'cubic-bezier(.22,.7,.18,1)', fill:'forwards' });
    await animate(deskPortal, [{ opacity:0, transform:'scale(.72)', filter:'blur(4px)' }, { opacity:1, transform:'scale(1)', filter:'blur(0)' }], 850);
  }
  if (token === transition) desk.querySelector<HTMLButtonElement>('#step-back')!.focus({ preventScroll:true });
}

async function closeDesk(updateHistory = true) {
  if (!deskPortal.open) return;
  const token = ++transition;
  if (desk.querySelector('dialog[open]')) return;
  if (!reduced.matches) {
    cameraAnimation?.cancel();
    cameraAnimation = world.animate([{ transform:'scale(2.7)', filter:'blur(3px)' }, { transform:'scale(1)', filter:'blur(0)' }], { duration:650, easing:'cubic-bezier(.22,.7,.18,1)', fill:'forwards' });
    await animate(deskPortal, [{ opacity:1, transform:'scale(1)' }, { opacity:0, transform:'scale(.72)' }], 650);
  }
  if (token !== transition) return;
  deskPortal.close(); cameraAnimation?.cancel(); document.body.style.overflow = '';
  active = null; reflectSelection();
  if (updateHistory) history.replaceState(null, '', location.pathname + location.search);
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll:true });
}
desk.addEventListener('desk:back', () => void closeDesk());
desk.addEventListener('desk:selection', ((event: CustomEvent<{key: DeskKey}>) => { if (deskPortal.open) { active = roomKey(event.detail.key); reflectSelection(); } }) as EventListener);
deskPortal.addEventListener('cancel', event => { if (event.target !== deskPortal) return; event.preventDefault(); void closeDesk(); });

function animate(element: Element, keyframes: Keyframe[], duration: number, delay = 0) {
  if (reduced.matches) return Promise.resolve();
  return element.animate(keyframes, { duration, delay, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' }).finished.catch(() => {});
}

function reflectSelection() {
  document.querySelectorAll<SVGElement>('.object,.pin').forEach(object => object.classList.toggle('selected', object.dataset.project === active));
}

export async function openProject(key: string, updateHistory = true, returnFocus?: HTMLElement | SVGElement) {
  if (!['bio','career','contact'].includes(key)) {
    if (['orta','art','curizm','patron','mindsight','code','codehelper','film','history-of-esports','work'].includes(key)) await openDesk(deskKey(key), updateHistory, returnFocus);
    return;
  }
  if (deskPortal.open) { deskPortal.close(); cameraAnimation?.cancel(); document.body.style.overflow = ''; }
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
  if (!wasOpen) previousFocus = returnFocus ?? document.activeElement as HTMLElement | SVGElement;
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
  if (target.closest('.desk-experience')) return;
  if (project && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    void openProject(project.dataset.project!);
    return;
  }
  const shot = target.closest<HTMLButtonElement>('[data-shot]');
  if (shot) void changeShot(shot);
});

document.querySelectorAll<SVGElement>('.object').forEach(object => {
  object.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void openProject(object.dataset.project!); }
  });
});

let hoveredProject: string | null = null;
let focusedProject: string | null = null;
function projectAt(target: EventTarget | null) {
  return target instanceof Element ? target.closest<HTMLElement>('[data-project]')?.dataset.project ?? null : null;
}
function highlight(target: EventTarget | null, source: 'pointer' | 'focus') {
  const key = projectAt(target);
  if (source === 'pointer') hoveredProject = key;
  else focusedProject = key;
  document.querySelectorAll<SVGElement>('.object,.pin,.room-tooltip').forEach(object => {
    object.classList.toggle('highlighted', object.dataset.project === hoveredProject || object.dataset.project === focusedProject);
  });
}
// Hover and keyboard focus are independent: leaving with the pointer must not
// erase the label of an object that still holds focus (or vice versa).
document.addEventListener('pointerover', e => highlight(e.target, 'pointer'));
document.addEventListener('pointerout', e => highlight(e.relatedTarget, 'pointer'));
document.addEventListener('focusin', e => highlight(e.target, 'focus'));
document.addEventListener('focusout', e => highlight(e.relatedTarget, 'focus'));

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

export function setLight(evening: boolean) {
  world.classList.toggle('evening', evening);
  lightButton.setAttribute('aria-pressed', String(evening));
  document.querySelector('#light-day')!.setAttribute('aria-pressed', String(!evening));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', evening ? '#69705a' : '#d3c8ad');
  try { localStorage.setItem('studio-light', evening ? 'evening' : 'day'); } catch { /* Storage is optional. */ }
}
lightButton.addEventListener('click', () => setLight(true));
document.querySelector('#light-day')!.addEventListener('click', () => setLight(false));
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
  const recruiter = document.querySelector<HTMLDialogElement>('#recruiter-view')!;
  if (key !== 'recruiter' && recruiter.open) recruiter.close();
  if (key === 'recruiter') void (async () => {
    await closeDesk(false);
    await closeProject(false);
    if (location.hash === '#recruiter') openRecruiter();
  })();
  else if (templates.has(aliases[key] ?? key) || ['orta','art','curizm','patron','mindsight','code','codehelper','film','history-of-esports','work'].includes(key)) void openProject(key, false);
  else if (deskPortal.open) void closeDesk(false);
  else if (dialog.open) void closeProject(false);
}
window.addEventListener('hashchange', followHash);
let returnFromDesk: string | null = null;
try { returnFromDesk = sessionStorage.getItem('desk-return'); sessionStorage.removeItem('desk-return'); } catch {}
if (returnFromDesk) {
  void openDesk(deskKey(returnFromDesk), false, undefined, true).then(() => { requestAnimationFrame(() => void closeDesk()); });
} else followHash();
