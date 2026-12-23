// Runs the "try to lose a sale" model on the page. The rules live in sync-model.ts.
import { confirm, markSent, markWaiting, nextToSend, receive, restore, sell, startState, totals, type SyncState } from './sync-model';

const STORE = 'orta-sync-model';
const still = matchMedia('(prefers-reduced-motion: reduce)');
type Copy = Record<string, string>;

function start(root: HTMLElement) {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-sync="${name}"]`)!;
  const copy = JSON.parse(root.dataset.copy!) as Copy;
  const say = (name: string, sale?: { no: number; key: string }) =>
    copy[name].replace('{n}', String(sale?.no ?? '')).replace('{key}', sale?.key.slice(0, 4) ?? '');
  const ROWS = root.dataset.play === undefined ? 4 : 3;
  const line = $('line'), plug = $<HTMLButtonElement>('plug'), cut = $<HTMLButtonElement>('cut'), message = $('message');
  const saved = () => { try { return sessionStorage.getItem(STORE); } catch { return null; } };
  let state: SyncState = restore(saved()) ?? startState();
  let running = false, run = 0, cutKey = '', playing = false;

  const wait = (ms: number) => new Promise<void>(done => setTimeout(done, still.matches ? Math.min(ms, 120) : ms));
  const set = (next: SyncState) => { state = next; if (!playing) try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* private window */ } render(); };

  function row(no: number, key: string, status: string, kind: string) {
    const li = document.createElement('li'), name = document.createElement('b'), code = document.createElement('code'), text = document.createElement('span');
    li.dataset.kind = kind; name.textContent = say('sale', { no, key }); code.textContent = key.slice(0, 4); text.textContent = status;
    li.append(name, code, text); return li;
  }
  function fill(list: HTMLElement, rows: HTMLElement[]) {
    const seen = new Set([...list.children].map(li => (li as HTMLElement).dataset.id));
    rows.forEach(li => { if (seen.size && !seen.has(li.dataset.id)) li.classList.add('is-new'); });
    list.replaceChildren(...rows);
  }
  function render() {
    root.dataset.online = String(state.online);
    fill($('phone'), state.phone.slice(-ROWS).reverse().map(sale => {
      const stage = sale.stage === 'unanswered' && state.online ? 'sending' : sale.stage;
      const li = row(sale.no, sale.key, copy[stage], stage); li.dataset.id = sale.key; return li;
    }));
    fill($('ledger'), state.ledger.slice(-ROWS).reverse().map(sale => {
      const li = row(sale.no, sale.key, sale.repeats ? copy.repeated : copy.recorded, sale.repeats ? 'repeated' : 'confirmed'); li.dataset.id = sale.key; return li;
    }));
    for (const [list, all] of [['phone', state.phone], ['ledger', state.ledger]] as const) {
      const hidden = all.length - ROWS, more = $(`${list}-more`);
      more.textContent = hidden > 0 ? copy.earlier.replace('{n}', String(hidden)) : '';
    }
    for (const [name, value] of Object.entries(totals(state))) $(name).textContent = String(value);
    $('signal').textContent = state.online ? copy.online : copy.offline;
    plug.textContent = state.online ? copy.unplug : copy.plugIn;
    cut.disabled = !state.online;
  }
  const tell = (name: string, sale?: { no: number; key: string }) => { message.textContent = say(name, sale); };

  /** A slip of paper crosses the line. It stops where it is if the line goes down. */
  async function cross(text: string, back: boolean, ms: number) {
    const slip = document.createElement('span'); slip.className = 'sync-slip'; slip.textContent = text; slip.classList.toggle('is-answer', back); line.append(slip);
    const width = line.clientWidth - slip.offsetWidth, from = back ? width : 0, to = back ? 0 : width;
    const move = still.matches ? null : slip.animate([{ translate: `${from}px 0` }, { translate: `${to}px 0` }], { duration: ms, easing: 'ease-in-out', fill: 'both' });
    const mine = run, end = performance.now() + (still.matches ? 120 : ms); let held = true;
    while (performance.now() < end) { await wait(40); if (!state.online || mine !== run) { held = false; break; } }
    move?.pause(); slip.classList.toggle('is-dropped', !held); setTimeout(() => slip.remove(), held ? 0 : 420);
    return held && mine === run;
  }

  async function sendQueue() {
    if (running) return; running = true; const mine = run;
    let repeats = false, sent = 0;
    while (state.online && mine === run) {
      const sale = nextToSend(state); if (!sale) break;
      const again = sale.stage === 'unanswered';
      set(markSent(state, sale.key));
      if (!await cross(say('sale', sale), false, 620)) { if (mine === run) set(again ? state : markWaiting(state, sale.key)); break; }
      set(receive(state, sale));
      if (again) { repeats = true; tell('again', sale); await wait(900); if (mine !== run) break; }
      if (cutKey === sale.key) { cutKey = ''; await wait(260); if (mine !== run) break; set({ ...state, online: false }); const held = document.activeElement === document.body; tell('cut', sale); if (held) plug.focus({ preventScroll: true }); break; }
      if (!await cross(copy.ok, true, 380)) { if (mine === run && !state.online) tell('cut', sale); break; }
      set(confirm(state, sale.key)); sent++;
      if (!nextToSend(state)) tell(repeats ? 'agreeRepeat' : sent > 1 ? 'agree' : 'reached', sale);
    }
    if (mine !== run) return;
    running = false;
    if (state.online && nextToSend(state)) void sendQueue();
  }

  function add() {
    const key = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
    set(sell(state, key)); return state.phone.at(-1)!;
  }
  const sellOne = () => { const sale = add(); if (state.online) void sendQueue(); else tell('saved', sale); };
  $('sell').addEventListener('click', sellOne);
  cut.addEventListener('click', () => { const sale = add(); cutKey = sale.key; tell('cutting', sale); void sendQueue(); });
  const flip = () => {
    cutKey = ''; set({ ...state, online: !state.online });
    if (state.online) { tell(nextToSend(state) ? 'back' : 'backEmpty'); void sendQueue(); } else tell('dropped');
  };
  plug.addEventListener('click', flip);
  const reset = $<HTMLButtonElement>('reset');
  reset.addEventListener('click', () => { run++; running = false; cutKey = ''; line.querySelectorAll('.sync-slip').forEach(slip => slip.remove()); set(startState()); tell('start'); });

  render(); tell(state.online ? 'start' : 'dropped');
  root.querySelector<HTMLElement>('[data-sync-text]')!.hidden = true;
  root.querySelector<HTMLElement>('[data-sync-model]')!.hidden = false;
  if (state.online && nextToSend(state)) void sendQueue();
  if (root.dataset.play !== undefined && !saved() && !still.matches) playWhenSeen();

  /** One outage, played once while the model is in view. The first touch hands it over. */
  function playWhenSeen() {
    let stopped = false;
    const settled = () => new Promise<void>(done => { const look = () => stopped || !running && !nextToSend(state) ? done() : void setTimeout(look, 80); look(); });
    const press = async (button: HTMLElement, action: () => void, after: number) => {
      if (stopped) return;
      button.classList.add('is-pressed'); await wait(170); button.classList.remove('is-pressed');
      if (stopped) return;
      action(); await wait(after);
    };
    const end = () => {
      if (stopped) return; stopped = true; playing = false; seen.disconnect();
      reset.textContent = copy.again_from_start; message.setAttribute('aria-live', 'polite');
      for (const name of ['pointerdown', 'keydown'] as const) root.removeEventListener(name, takeOver, true);
    };
    // "Stop" only stops: the click must not also start over.
    const takeOver = (event: Event) => {
      if (event instanceof KeyboardEvent && !['Enter', ' '].includes(event.key)) return;
      const onReset = event.target === reset && playing; end();
      if (onReset) reset.addEventListener('click', click => click.stopImmediatePropagation(), { capture: true, once: true });
    };
    const seen = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { seen.disconnect(); void play(); } }, { threshold: .6 });
    async function play() {
      await wait(1500); if (stopped) return;
      playing = true; reset.textContent = copy.stop; message.setAttribute('aria-live', 'off');
      await press($('sell'), sellOne, 300); await settled(); await wait(1100);
      await press(plug, flip, 1500);
      await press($('sell'), sellOne, 1000); await press($('sell'), sellOne, 2100);
      await press(plug, flip, 300); await settled(); await wait(700);
      if (!stopped) { tell('turn'); end(); }
    }
    for (const name of ['pointerdown', 'keydown'] as const) root.addEventListener(name, takeOver, true);
    seen.observe(root.querySelector('.sync-stage')!);
  }
}
document.querySelectorAll<HTMLElement>('[data-sync-demo]').forEach(start);
