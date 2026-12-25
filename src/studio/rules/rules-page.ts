// The page with the whole model: crossing out rules, opening a cell of the table, and searching everything again.
import type { Lang } from '../lang';
import type { Rule, ShopLines } from '../../lab/rules';
import type { Cell } from '../../lab/table';
import { daySheet, goTo, isBusy, setBusy } from './day-sheet';
import { drawSearch } from './draw-search';

const page = document.querySelector<HTMLElement>('[data-rules-page]');
if (page) start(page);

function start(page: HTMLElement) {
  const find = <T extends Element = HTMLElement>(name: string) => page.querySelector<T>(`[data-${name}]`)!;
  const every = (query: string) => [...page.querySelectorAll<HTMLElement>(query)];
  const { without, ...words } = JSON.parse(page.dataset.words!) as Record<string, string> & { without: Record<Rule, string> };
  const lang = page.dataset.lang as Lang;
  const sheet = daySheet(page, { lines: JSON.parse(page.dataset.lines!) as ShopLines, lang, key: words.key });
  const [side, table, dayName, shapes, searchButton, searchText] = ['side', 'table', 'day-name', 'shapes', 'search', 'search-text'].map(name => find(name));
  const paper = side.querySelector('.day-sheet')!;
  // A day taller than the window sticks by its lower end, so that its result can be read.
  const fit = () => { side.style.top = `${Math.min(16, innerHeight - side.offsetHeight - 16)}px`; };
  new ResizeObserver(fit).observe(side);
  addEventListener('resize', fit);
  const toggles = every('[data-toggle]'), lines = every('.line[data-rule]'), cells = every('[data-cell]');
  let crossedOut: Rule[] = page.dataset.first ? [page.dataset.first as Rule] : [];

  const narrow = matchMedia('(max-width:1000px)');
  /** Beside the code there is room for the day. On a narrow screen it goes to the part that asked for it. */
  function put(where: 'first' | 'table') {
    if (where === 'table' && narrow.matches) table.append(paper);
    else if (paper.parentElement !== side) side.append(paper);
  }

  const before = { text: searchText.textContent, shapes: shapes.innerHTML };
  function mark(cell?: HTMLElement) {
    for (const button of toggles) button.setAttribute('aria-pressed', String(crossedOut.includes(button.dataset.toggle as Rule)));
    for (const line of lines) line.classList.toggle('is-crossed', crossedOut.includes(line.dataset.rule as Rule));
    for (const other of cells) other.setAttribute('aria-pressed', String(other === cell));
    // What the last search said is not true for these rules any more.
    searchText.textContent = before.text;
    shapes.innerHTML = before.shapes;
    setBusy(searchButton, false);
    // The address says which rule is out, so a copied link opens the same day.
    const root = lang === 'ko' ? '/ko/rules/' : '/rules/', rest = crossedOut.length === 1 ? `${crossedOut[0]}/` : '';
    history.replaceState(null, '', root + rest);
    document.querySelector('.site-header a[hreflang]')?.setAttribute('href', (lang === 'ko' ? '/rules/' : '/ko/rules/') + rest);
  }

  function toggle(rule: Rule, from: HTMLElement) {
    crossedOut = crossedOut.includes(rule) ? crossedOut.filter(name => name !== rule) : [...crossedOut, rule];
    mark();
    const moved = paper.parentElement !== side;
    put('first');
    const n = crossedOut.length;
    const name = n === 0 ? words.withAll : n === 1 ? without[crossedOut[0]] : words.withoutMany.replace('{n}', String(n));
    sheet.show(name, crossedOut, { want: 'story', rule }, () => { if (narrow.matches && (moved || from.matches('.line'))) goTo(dayName, true); });
  }
  for (const button of toggles) button.addEventListener('click', () => toggle(button.dataset.toggle as Rule, button));
  for (const line of lines) line.addEventListener('click', () => { if (!getSelection()?.toString()) toggle(line.dataset.rule as Rule, line); });

  for (const button of cells) button.addEventListener('click', () => {
    const cell = JSON.parse(button.dataset.cell!) as Cell;
    crossedOut = button.dataset.missing ? [button.dataset.missing as Rule] : [];
    mark(button);
    put('table');
    sheet.show(button.dataset.name!, crossedOut, { want: 'cell', cell }, () => { if (narrow.matches) goTo(dayName, true); });
  });

  searchButton.addEventListener('click', () => {
    if (isBusy(searchButton)) return;
    setBusy(searchButton, true);
    sheet.search(crossedOut, ({ found, done }) => {
      const bad = found.some(world => world.bad.length);
      const n = found.reduce((sum, world) => sum + world.situations, 0);
      searchText.textContent = (done ? (bad ? words.dirty : words.clean) : words.searching).replace('{n}', n.toLocaleString('en-US'));
      shapes.innerHTML = drawSearch(found, lang);
      if (done) setBusy(searchButton, false);
    });
  });
}
