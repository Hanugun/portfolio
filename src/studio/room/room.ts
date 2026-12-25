// Light, weather, sound and a closer look. Without this file the room is still a picture full of links.
import { recordPlayer } from './record-player';

const world = document.querySelector<HTMLElement>('#world')!;
const settings = world.querySelector<HTMLDetailsElement>('.room-settings')!;
const back = world.querySelector<HTMLElement>('[data-back]')!;
const status = document.querySelector<HTMLElement>('#room-status')!;
const saved = (name: string) => { try { return localStorage.getItem(`room-${name}`) === 'true'; } catch { return false; } };
const save = (name: string, on: boolean) => { try { localStorage.setItem(`room-${name}`, String(on)); } catch { /* The room forgets the choice. */ } };

/** A switch is a class on the room and the pressed state of everything that shows it. */
function set(name: string, on: boolean) {
  world.classList.toggle(name, on);
  for (const control of document.querySelectorAll(`[data-switch="${name}"]`)) control.setAttribute('aria-pressed', String(on));
}

const player = recordPlayer(playing => set('music', playing), () => { status.textContent = status.dataset.silent!; });

function press(name: string) {
  if (name === 'music') { void player.toggle(); return; }
  const on = !world.classList.contains(name);
  set(name, on);
  if (name === 'systems') showSystems(on);
  else if (name === 'lamp') save('dark', !on);
  else save(name, on);
}

function showSystems(on: boolean) {
  // Whatever is behind the plan can't be reached while the plan covers it.
  for (const target of world.querySelectorAll('.room-art :is(a,[role=button])')) target.setAttribute('tabindex', on ? '-1' : '0');
  world.querySelector('.room-art')!.setAttribute('aria-hidden', String(on));
  settings.open = false;
  // On a narrow screen the plan is a long list, and the settings are somewhere below it.
  if (on && back.offsetParent) back.focus();
  else settings.querySelector('summary')!.focus({ preventScroll: true });
}
back.addEventListener('click', () => press('systems'));

for (const control of world.querySelectorAll<HTMLElement | SVGElement>('[data-switch]')) {
  control.addEventListener('click', () => press(control.dataset.switch!));
  // The lamp and the record player are drawn, so they need the keys of a button.
  if (control instanceof SVGElement) control.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) press(control.dataset.switch!);
  });
}
for (const name of ['evening', 'rain', 'still']) set(name, saved(name));
set('lamp', !saved('dark'));

// The panel closes like any other menu: with Escape, or a click elsewhere.
document.addEventListener('pointerdown', event => { if (!settings.contains(event.target as Node)) settings.open = false; });
settings.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !settings.open) return;
  settings.open = false;
  settings.querySelector('summary')!.focus();
});

// An object and its link in the bar light up together. The pointer and the keyboard may each hold one.
const held: Record<string, string | undefined> = {};
function hold(who: 'pointer' | 'keyboard', target: EventTarget | null) {
  held[who] = target instanceof Element ? target.closest<HTMLElement>('[data-project]')?.dataset.project : undefined;
  for (const item of world.querySelectorAll<SVGElement>('svg [data-project]')) item.classList.toggle('is-near', item.dataset.project === held.pointer || item.dataset.project === held.keyboard);
}
world.addEventListener('pointerover', event => hold('pointer', event.target));
world.addEventListener('pointerleave', () => hold('pointer', null));
world.addEventListener('focusin', event => hold('keyboard', event.target));
world.addEventListener('focusout', event => hold('keyboard', event.relatedTarget));
