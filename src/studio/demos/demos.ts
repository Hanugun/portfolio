// Puts the small models on the page. Their rules live in demo-models.ts.
import * as m from '../demo-models';

const PIECE_MS = 900;
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
const quote = (text: string) => `“${text}”`;
const number = (n: number) => n.toLocaleString('en-US');

function open(root: HTMLElement) {
  root.querySelector<HTMLElement>('[data-demo-text]')!.hidden = true;
  root.querySelector<HTMLElement>('[data-demo-model]')!.hidden = false;
  const copy = JSON.parse(root.dataset.copy!) as Record<string, string>;
  const part = <T extends HTMLElement = HTMLElement>(name: string, from: ParentNode = root) => from.querySelector<T>(`[data-part="${name}"]`)!;
  const tell = (name: string, values: Record<string, string | number> = {}) => { part('message').textContent = fill(copy[name], values); };
  return { copy, part, tell };
}

function shirt(root: HTMLElement) {
  const { copy, part, tell } = open(root);
  let state = m.shirtStart();
  const box = (id: m.PhoneId) => root.querySelector<HTMLElement>(`[data-phone="${id}"]`)!;
  const render = () => {
    for (const id of m.PHONES) {
      const phone = state.phones[id], el = box(id);
      el.dataset.online = String(phone.online);
      el.dataset.sale = phone.sale;
      part('signal', el).textContent = phone.online ? copy.online : copy.offline;
      part('stock', el).textContent = fill(copy.stock, { n: phone.stock });
      part('sale', el).textContent = copy[phone.sale];
      part<HTMLButtonElement>('sell', el).disabled = phone.stock < 1 || phone.sale !== 'none';
      part<HTMLButtonElement>('connect', el).disabled = phone.online;
    }
    root.dataset.stock = String(state.stock);
    part('server').textContent = fill(copy.stock, { n: state.stock });
  };
  for (const id of m.PHONES) {
    const p = id.toUpperCase(), other = id === 'a' ? 'b' : 'a';
    part('sell', box(id)).addEventListener('click', () => {
      state = m.sellShirt(state, id);
      render();
      const { sale } = state.phones[id];
      if (sale === 'waiting') tell(state.phones[other].sale === 'waiting' ? 'both' : 'sold', { p });
      else tell(`${sale}Say`, { p });
    });
    part('connect', box(id)).addEventListener('click', () => {
      const before = state.phones[id].sale;
      state = m.connect(state, id);
      render();
      const phone = state.phones[id];
      if (before === 'waiting') tell(`${phone.sale}Say`, { p });
      else tell(phone.stock ? 'connected' : 'gone', { p });
    });
  }
  part('reset').addEventListener('click', () => { state = m.shirtStart(); render(); tell('start'); });
  render();
  tell('start');
}

function bug(root: HTMLElement) {
  const { copy, part, tell } = open(root);
  const selects = [...root.querySelectorAll<HTMLSelectElement>('[data-pick]')];
  const picks = () => Object.fromEntries(selects.map(select => [select.dataset.pick, select.value])) as unknown as m.Picks;
  const name = (text: string) => text ? quote(text) : copy.empty;
  const show = (results?: ReturnType<typeof m.runTests>) => part('tests').replaceChildren(...m.uniqueTests.map(([text], i) => {
    const li = document.createElement('li');
    li.textContent = name(text);
    if (results) {
      const got = document.createElement('span');
      got.textContent = String(results[i].got);
      li.dataset.ok = String(results[i].ok);
      li.append(got);
    }
    return li;
  }));
  part('run').addEventListener('click', () => {
    const results = m.runTests(picks()), wrong = results.find(row => !row.ok), all = results.length;
    show(results);
    if (wrong) tell('fail', { n: results.filter(row => row.ok).length, all, text: name(wrong.text), expected: wrong.expected, got: wrong.got });
    else tell('pass', { all });
  });
  for (const select of selects) {
    // Browsers put back old choices after a reload; the lesson starts from its own.
    select.value = ([...select.options].find(option => option.defaultSelected) ?? select.options[0]).value;
    select.addEventListener('change', () => { show(); tell('changed'); });
  }

  const slider = part<HTMLInputElement>('slider');
  const most = m.countSteps(m.recountEveryPosition, m.longText(Number(slider.max)));
  const race = () => {
    const size = Number(slider.value), text = m.longText(size);
    const letters = fill(copy.letters, { n: number(size) });
    part('size').textContent = letters;
    slider.setAttribute('aria-valuetext', letters);
    // Both bars use one scale, set by the longest text.
    const row = (which: string, steps: number) => {
      part(which).textContent = fill(copy.steps, { n: number(steps) });
      part(`${which}-bar`).style.width = `${Math.max(.4, steps / most * 100)}%`;
    };
    row('slow', m.countSteps(m.recountEveryPosition, text));
    row('fast', m.countSteps((t, step) => m.firstUniqueIndex(t, m.rightPicks, step), text));
  };
  slider.addEventListener('input', race);
  show();
  tell('start');
  race();
}

function card(root: HTMLElement) {
  const { part, tell } = open(root);
  let state = m.cardStart(), timer = 0;
  const start = part<HTMLButtonElement>('start'), ask = part<HTMLButtonElement>('ask'), stage = part('stage');
  const render = () => {
    stage.dataset.using = state.using;
    stage.dataset.asked = String(state.asked);
    for (const name of ['film', 'news'] as const) [...part(name).children].forEach((li, i) => {
      (li as HTMLElement).dataset.piece = i < state[name] ? 'saved' : i === state[name] && state.using === name ? 'now' : 'todo';
    });
    part('film-count').textContent = `${state.film} / ${m.FILM_PIECES}`;
    part('news-count').textContent = `${state.news} / ${m.NEWS_PIECES}`;
    start.disabled = state.using !== 'none' || state.film === m.FILM_PIECES;
    ask.disabled = state.using !== 'film' || state.asked;
  };
  const tick = () => {
    const before = state;
    state = m.finishPiece(state);
    render();
    if (before.using === 'film' && state.using === 'news') tell('news', { n: state.film });
    if (before.using === 'news' && state.using === 'film') tell('back', { n: state.film + 1 });
    if (state.using === 'none') tell('done');
    else timer = window.setTimeout(tick, PIECE_MS);
  };
  start.addEventListener('click', () => {
    state = m.startRender(state);
    render();
    tell('film');
    clearTimeout(timer);
    timer = window.setTimeout(tick, PIECE_MS);
    ask.focus({ preventScroll: true });
  });
  ask.addEventListener('click', () => { state = m.askForCard(state); render(); tell('asked', { n: state.film + 1 }); });
  part('reset').addEventListener('click', () => { clearTimeout(timer); state = m.cardStart(); render(); tell('start'); });
  render();
  tell('start');
}

function draft(root: HTMLElement) {
  const { copy, part, tell } = open(root);
  const go = part('go');
  let attempt = 0, phase: 'run' | 'next' | 'again' = 'run';
  const render = (checked: boolean) => {
    const result = m.checkDraft(m.drafts[attempt]);
    part('rows').replaceChildren(...result.rows.map(row => {
      const tr = document.createElement('tr'), head = document.createElement('th');
      head.scope = 'row';
      head.textContent = quote(row.text);
      tr.append(head, ...[row.claimed, checked ? row.fast : '', checked ? row.slow : ''].map(value => {
        const td = document.createElement('td');
        td.textContent = String(value);
        return td;
      }));
      if (checked && row.fast !== row.slow) tr.dataset.state = 'differs';
      else if (checked && row.claimed !== row.fast) tr.dataset.state = 'replaced';
      return tr;
    }));
    part('paper').dataset.verdict = !checked ? '' : result.kept ? 'kept' : 'refused';
    go.textContent = copy[phase];
    return result;
  };
  go.addEventListener('click', () => {
    if (phase === 'run') {
      phase = attempt < m.drafts.length - 1 ? 'next' : 'again';
      const { kept, rows } = render(true);
      const row = rows.find(each => kept ? each.claimed !== each.fast : each.fast !== each.slow)!;
      tell(kept ? 'kept' : 'refused', { ...row, text: quote(row.text) });
    } else {
      attempt = phase === 'next' ? attempt + 1 : 0;
      phase = 'run';
      render(false);
      tell(attempt ? 'second' : 'start');
    }
  });
  render(false);
  tell('start');
}

const kinds: Record<string, (root: HTMLElement) => void> = { shirt, bug, card, draft };
document.querySelectorAll<HTMLElement>('[data-demo]').forEach(root => kinds[root.dataset.demo!](root));
