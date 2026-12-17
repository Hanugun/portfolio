// Room atmosphere is decorative, local and independent of the time of day.
const world = document.querySelector<HTMLElement>('#world')!;
const lampTargets = [...world.querySelectorAll<HTMLElement | SVGElement>('[data-lamp]')];
const rainButton = world.querySelector<HTMLButtonElement>('#rain-toggle')!;
const lampObjects = [...world.querySelectorAll<SVGElement>('.desk-lamp')];
lampObjects.forEach(object => {
  object.setAttribute('role', 'button');
  object.setAttribute('tabindex', world.classList.contains('xray') ? '-1' : '0');
});

function remember(key: string, value: boolean) {
  try { localStorage.setItem(key, String(value)); } catch { /* Atmosphere works without storage. */ }
}

export function setLamp(enabled: boolean) {
  world.classList.toggle('lamp-off', !enabled);
  const label = (enabled ? world.dataset.lampOff : world.dataset.lampOn)!;
  lampTargets.forEach(target => {
    target.setAttribute('aria-pressed', String(enabled));
    target.setAttribute('aria-label', label);
    const title = target.querySelector('title');
    if (title) title.textContent = label;
  });
  remember('studio-lamp', enabled);
}

export function setRain(enabled: boolean) {
  world.classList.toggle('is-raining', enabled);
  rainButton.setAttribute('aria-pressed', String(enabled));
  rainButton.setAttribute('aria-label', (enabled ? world.dataset.rainOff : world.dataset.rainOn)!);
  remember('studio-rain', enabled);
}

lampTargets.forEach(target => target.addEventListener('click', () => setLamp(world.classList.contains('lamp-off'))));
lampObjects.forEach(object => object.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  if (!event.repeat) setLamp(world.classList.contains('lamp-off'));
}));
rainButton.addEventListener('click', () => setRain(!world.classList.contains('is-raining')));

// Read before writing so the two preferences cannot overwrite one another.
let lamp = true;
let rain = false;
try {
  lamp = localStorage.getItem('studio-lamp') !== 'false';
  rain = localStorage.getItem('studio-rain') === 'true';
} catch { /* Keep the quiet, dry default. */ }
setLamp(lamp);
setRain(rain);
