import { openProject, setLight } from './studio';
document.querySelectorAll<HTMLElement>('[data-shortcut]').forEach(hint=>{
  hint.textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
});
import { setLamp, setRain } from './atmosphere';
import { openRecruiter } from './recruiter';

const world = document.querySelector<HTMLElement>('#world')!;
const xrayButton = document.querySelector<HTMLButtonElement>('#xray-toggle')!;
const roomSettings = xrayButton.closest<HTMLDetailsElement>('.room-settings')!;
const settingsSummary = roomSettings.querySelector<HTMLElement>('summary')!;
const palette = document.querySelector<HTMLDialogElement>('#command-palette')!;
const input = document.querySelector<HTMLInputElement>('#command-input')!;
const options = [...palette.querySelectorAll<HTMLButtonElement>('[data-command]')];
let results = options;
let selected = 0;
let paletteFocus: HTMLElement | null = null;

const seoulTime = document.querySelector<HTMLTimeElement>('#seoul-time')!;
const seoulFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
let clockTimer: number;
function updateSeoulClock() {
  window.clearTimeout(clockTimer);
  const now = new Date();
  seoulTime.dateTime = now.toISOString();
  seoulTime.textContent = `${seoulFormat.format(now)} KST`;
  clockTimer = window.setTimeout(updateSeoulClock, 60_000 - Date.now() % 60_000);
}
updateSeoulClock();
window.addEventListener('pageshow', updateSeoulClock);
window.addEventListener('pagehide', () => window.clearTimeout(clockTimer));

function setXray(enabled: boolean) {
  const focused = document.activeElement;
  const focusWillHide = [...world.querySelectorAll(enabled ? '.timber-art' : '.systems-overlay')].some(scene => scene.contains(focused))
    || (!enabled && (world.querySelector('.mobile-systems')?.contains(focused)
      || focused === world.querySelector('.xray-mobile-prompt')));
  if (focusWillHide) settingsSummary.focus({ preventScroll: true });
  world.classList.toggle('xray', enabled);
  xrayButton.setAttribute('aria-pressed', String(enabled));
  world.querySelector('.systems-overlay')!.setAttribute('aria-hidden', String(!enabled));
  world.querySelectorAll('.timber-art').forEach(art => art.setAttribute('aria-hidden', String(enabled)));
  world.querySelectorAll<SVGElement>('.timber-art .object,.timber-art [data-vinyl],.timber-art [data-lamp]').forEach(el => el.setAttribute('tabindex', enabled ? '-1' : '0'));
  world.querySelectorAll<SVGElement>('.system-card').forEach(el => el.setAttribute('tabindex', enabled ? '0' : '-1'));
  world.querySelector<HTMLElement>('.mobile-systems')!.hidden = !enabled;
  try { localStorage.setItem('studio-xray', String(enabled)); } catch { /* Optional storage. */ }
}
function toggleXray() {
  setXray(!world.classList.contains('xray'));
  if (roomSettings.open) {
    const focusWillHide = roomSettings.contains(document.activeElement);
    roomSettings.open = false;
    if (focusWillHide) settingsSummary.focus({ preventScroll: true });
  }
}
xrayButton.addEventListener('click', toggleXray);
try { setXray(localStorage.getItem('studio-xray') === 'true'); } catch { setXray(false); }

function choose(index: number, scroll = true) {
  selected = results.length ? (index + results.length) % results.length : -1;
  options.forEach(option => option.setAttribute('aria-selected', String(option === results[selected])));
  const active = results[selected];
  if (active) {
    input.setAttribute('aria-activedescendant', active.id);
    if (scroll) active.scrollIntoView({ block: 'nearest' });
  } else input.removeAttribute('aria-activedescendant');
}
function normalize(value: string) { return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase(); }
function filterCommands() {
  const terms = normalize(input.value).trim().split(/\s+/).filter(Boolean);
  results = options.filter(option => {
    const match = terms.every(term => normalize(`${option.textContent} ${option.dataset.search}`).includes(term));
    option.parentElement!.hidden = !match;
    return match;
  });
  document.querySelector<HTMLElement>('#command-empty')!.hidden = results.length !== 0;
  choose(0, false);
  document.querySelector('#command-results')!.scrollTop = 0;
}
function openPalette() {
  paletteFocus = document.activeElement as HTMLElement;
  input.value = '';
  filterCommands();
  palette.showModal();
  input.focus({ preventScroll: true });
}
function closePalette() { palette.close(); }
document.querySelector('#command-trigger')!.addEventListener('click', openPalette);
document.querySelector('#command-close')!.addEventListener('click', closePalette);
palette.addEventListener('close', () => { if (!document.querySelector('dialog[open]') && paletteFocus?.isConnected) paletteFocus.focus({ preventScroll: true }); });
palette.addEventListener('click', event => {
  if (event.target !== palette) return;
  const rect = palette.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closePalette();
});
input.addEventListener('input', filterCommands);
input.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault(); choose(selected + (event.key === 'ArrowDown' ? 1 : -1));
  } else if (event.key === 'Enter') {
    event.preventDefault(); results[selected]?.click();
  }
});
options.forEach(option => {
  option.addEventListener('pointermove', () => choose(results.indexOf(option), false));
  option.addEventListener('click', () => {
    const command = option.dataset.command!;
    closePalette();
    if (command.startsWith('project:')) location.assign(option.dataset.href!);
    else if (command === 'day') setLight(false);
    else if (command === 'evening') setLight(true);
    else if (command === 'xray') toggleXray();
    else if (command === 'lamp') setLamp(world.classList.contains('lamp-off'));
    else if (command === 'rain') setRain(!world.classList.contains('is-raining'));
    else if (command === 'recruiter') openRecruiter();
    else if (command === 'vinyl') void toggleVinyl();
    else if (command === 'language') location.assign(option.dataset.href! + location.hash);
    else if (option.dataset.href) {
      if (command === 'github' || command === 'linkedin' || command === 'resume') window.open(option.dataset.href, '_blank', 'noopener,noreferrer');
      else location.assign(option.dataset.href);
    }
  });
});
document.addEventListener('keydown', event => {
  if (event.isComposing || event.repeat) return;
  const key = event.key.toLowerCase();
  if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && key === 'k') {
    event.preventDefault(); palette.open ? closePalette() : openPalette(); return;
  }
  const target = event.target as HTMLElement;
  if (event.metaKey || event.ctrlKey || event.altKey || target.closest('input,textarea,select,[contenteditable="true"]') || document.querySelector('dialog[open]')) return;
  if (key === 'x') { event.preventDefault(); toggleXray(); }
});

// Sound is opt-in on every page load. No network, audio files, autoplay or
// hidden background playback: four soft synthesized chords and a quiet bass.
let audio: AudioContext | undefined;
let master: GainNode;
let filter: BiquadFilterNode;
let timer: number | undefined;
let wanted = false;
let generation = 0;
let chordIndex = 0;
let nextChord = 0;
const sources = new Set<AudioScheduledSourceNode>();
const progression = [[57,60,64,67], [53,57,60,64], [55,59,62,66], [48,52,55,59]];
const vinylTargets = [...document.querySelectorAll<HTMLElement | SVGElement>('[data-vinyl]')];
const status = document.querySelector<HTMLElement>('#vinyl-status')!;
world.querySelector<SVGElement>('.turntable')!.setAttribute('role', 'button');

function reflectVinyl(playing: boolean) {
  world.classList.toggle('is-playing', playing);
  vinylTargets.forEach(target => {
    target.setAttribute('aria-pressed', String(playing));
    target.setAttribute('aria-label', (playing ? world.dataset.stopVinyl : world.dataset.playVinyl)!);
  });
  document.querySelectorAll('[data-vinyl-label]').forEach(label => label.textContent = (playing ? world.dataset.vinylOn : world.dataset.vinylOff)!);
  palette.querySelector('[data-command="vinyl"] > span')!.textContent = (playing ? world.dataset.stopVinyl : world.dataset.playVinyl)!;
  status.textContent = (playing ? world.dataset.audioPlaying : world.dataset.audioStopped)!;
}
function initializeAudio() {
  if (audio) return;
  audio = new AudioContext();
  master = audio.createGain();master.gain.value = 0;master.connect(audio.destination);
  filter = audio.createBiquadFilter();filter.type = 'lowpass';filter.frequency.value = 850;filter.Q.value = .45;filter.connect(master);
  const delay = audio.createDelay(1);delay.delayTime.value = .28;
  const echo = audio.createGain();echo.gain.value = .16;
  const feedback = audio.createGain();feedback.gain.value = .2;
  filter.connect(delay);delay.connect(echo);echo.connect(master);delay.connect(feedback);feedback.connect(delay);
}
function tone(midi: number, when: number, duration: number, bass = false) {
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const envelope = audio.createGain();
  oscillator.type = bass ? 'sine' : 'triangle';
  oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  oscillator.detune.value = bass ? 0 : (midi % 3 - 1) * 3;
  envelope.gain.setValueAtTime(0, when);
  envelope.gain.linearRampToValueAtTime(bass ? .035 : .018, when + .35);
  envelope.gain.exponentialRampToValueAtTime(.0001, when + duration);
  oscillator.connect(envelope);envelope.connect(filter);
  sources.add(oscillator);
  oscillator.onended = () => { sources.delete(oscillator);oscillator.disconnect();envelope.disconnect(); };
  oscillator.start(when);oscillator.stop(when + duration + .05);
}
function schedule() {
  if (!audio || !wanted) return;
  while (nextChord < audio.currentTime + .5) {
    const chord = progression[chordIndex++ % progression.length];
    chord.forEach((note,index) => tone(note, nextChord + index * .12, 4.1));
    tone(chord[0] - 12, nextChord, 3.4, true);
    nextChord += 3.8;
  }
}
function stopVinyl() {
  wanted = false;generation++;
  clearInterval(timer);timer = undefined;
  reflectVinyl(false);
  if (!audio) return;
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(0, audio.currentTime, .025);
  sources.forEach(source => { try { source.stop(audio!.currentTime + .1); } catch { /* Already ended. */ } });
  window.setTimeout(() => { if (!wanted && audio?.state === 'running') void audio.suspend(); }, 140);
}
async function toggleVinyl() {
  if (wanted) { stopVinyl();return; }
  wanted = true;
  const token = ++generation;
  try {
    initializeAudio();
    await audio!.resume();
    if (!wanted || token !== generation) return;
    master.gain.cancelScheduledValues(audio!.currentTime);
    master.gain.setTargetAtTime(.6, audio!.currentTime, .12);
    nextChord = audio!.currentTime + .06;
    schedule();timer = window.setInterval(schedule, 250);
    reflectVinyl(true);
  } catch {
    stopVinyl();status.textContent = world.dataset.audioError!;
  }
}
vinylTargets.forEach(target => {
  target.addEventListener('click', () => void toggleVinyl());
  if (target instanceof SVGElement) target.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault();void toggleVinyl(); }
  });
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopVinyl(); else updateSeoulClock(); });
window.addEventListener('pagehide', stopVinyl);
reflectVinyl(false);
