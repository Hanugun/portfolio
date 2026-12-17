// The scene stays static HTML/SVG. Only direct interaction and motion need JS.
export {};
import { deskKey, roomKey, type InspectionKey } from './desk-copy';
import { openRecruiter } from './recruiter';
import { cameraFor } from './room-camera';
import { revealProfileSection } from './profile-navigation';
const world = document.querySelector<HTMLElement>('#world')!;
const lightButton = document.querySelector<HTMLButtonElement>('#light')!;
const motionButton = document.querySelector<HTMLButtonElement>('#motion')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const aliases: Record<string, string> = { career: 'bio', contact: 'bio' };
let active: string | null = null;
let previousFocus: HTMLElement | SVGElement | null = null;
let transition = 0;
let paused = false;
let pointerFrame = 0;
const deskPortal = document.querySelector<HTMLDialogElement>('#desk-portal')!;
const desk = deskPortal.querySelector<HTMLElement>('.desk-experience')!;
const roomScene = () => world.querySelector<SVGSVGElement>(matchMedia('(max-width:760px)').matches ? '#mobile-room' : '#room')!;

async function openDesk(key: InspectionKey, updateHistory: boolean, returnFocus?: HTMLElement | SVGElement, instant = false) {
  await import('./desk');
  const token = ++transition;
  const wasOpen = deskPortal.open;
  if (!wasOpen) previousFocus = returnFocus ?? document.activeElement as HTMLElement | SVGElement;
  active = roomKey(key);
  reflectSelection(); resetParallax();
  desk.dispatchEvent(new CustomEvent('desk:open', { detail:{key} }));
  if (updateHistory) history.replaceState(null, '', `#${roomKey(key)}`);
  deskPortal.setAttribute('aria-label', key === 'bio' ? (document.documentElement.lang === 'ko' ? '레오니드 소개' : 'About Leonid') : (document.documentElement.lang === 'ko' ? '프로젝트 작업대' : 'Project workbench'));
  if (wasOpen) return;
  deskPortal.showModal();
  document.body.style.overflow = 'hidden';
  await cameraFor(desk).enter(roomScene(),instant);
  if (token === transition) desk.querySelector<HTMLButtonElement>('#step-back')!.focus({ preventScroll:true });
}

async function closeDesk(updateHistory = true) {
  if (!deskPortal.open) return;
  const token = ++transition;
  if (desk.querySelector('dialog[open]')) return;
  await cameraFor(desk).exit(roomScene());
  if (token !== transition) return;
  deskPortal.close(); document.body.style.overflow = '';
  active = null; reflectSelection();
  if (updateHistory) history.replaceState(null, '', location.pathname + location.search);
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll:true });
}
desk.addEventListener('desk:back', () => void closeDesk());
desk.querySelector<HTMLAnchorElement>('.desk-about')!.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  void closeDesk(false).then(() => {
    location.hash = 'bio';
    const profile = document.querySelector<HTMLElement>('#bio')!;
    profile.tabIndex = -1;
    profile.focus({ preventScroll:true });
    profile.scrollIntoView();
  });
});
desk.addEventListener('desk:selection', ((event: CustomEvent<{key: InspectionKey}>) => { if (deskPortal.open) { active = roomKey(event.detail.key); reflectSelection(); } }) as EventListener);
deskPortal.addEventListener('cancel', event => { if (event.target !== deskPortal) return; event.preventDefault(); void closeDesk(); });

function reflectSelection() {
  world.querySelectorAll<SVGElement>('.object,.pin').forEach(object => object.classList.toggle('selected', object.dataset.project === active));
}

export async function openProject(key: string, updateHistory = true, returnFocus?: HTMLElement | SVGElement) {
  const section = key in aliases ? key : null;
  key = aliases[key] ?? key;
  if (key === 'bio' || ['orta','art','curizm','patron','mindsight','code','codehelper','film','history-of-esports','work'].includes(key)) {
    await openDesk(key === 'bio' ? 'bio' : deskKey(key), updateHistory, returnFocus);
    if (section) {
      revealProfileSection(desk,`about-${section}`);
      if(updateHistory) history.replaceState(null,'',`#${section}`);
    }
  }
}

document.addEventListener('click', event => {
  const target = event.target as Element;
  const project = target.closest<HTMLElement | SVGElement>('[data-project]');
  if (target.closest('.desk-experience')) return;
  if (project && project.closest('.timber-scene,.mobile-room-scene') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    void openProject(project.dataset.project!,true,project);
    return;
  }
});

document.querySelectorAll<SVGElement>('.object').forEach(object => {
  object.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void openProject(object.dataset.project!,true,object); }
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
    if (location.hash === '#recruiter') openRecruiter();
  })();
  else if (['orta','art','curizm','patron','mindsight','code','codehelper','film','history-of-esports','work'].includes(key)) void openProject(key, false);
  else if (deskPortal.open) void closeDesk(false);
}
window.addEventListener('hashchange', followHash);
let returnFromDesk: string | null = null;
try { returnFromDesk = sessionStorage.getItem('desk-return'); sessionStorage.removeItem('desk-return'); } catch {}
if (returnFromDesk) {
  void openDesk(deskKey(returnFromDesk), false, undefined, true).then(() => { requestAnimationFrame(() => void closeDesk()); });
} else followHash();
