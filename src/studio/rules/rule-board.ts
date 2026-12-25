// Crossing a rule out deletes its lines, and a worker runs what is left.
import type { Lang } from '../lang';
import type { Rule, ShopLines } from '../../lab/rules';
import type { Question } from '../../lab/worker';
import { daySheet, goTo, isBusy, setBusy } from './day-sheet';

const board = document.querySelector<HTMLElement>('[data-rule-board]');
if (board) start(board);

function start(board: HTMLElement) {
  const find = <T extends Element = HTMLElement>(name: string) => board.querySelector<T>(`[data-${name}]`)!;
  const { without, ...words } = JSON.parse(board.dataset.words!) as Record<string, string> & { without: Record<Rule, string> };
  const sheet = daySheet(board, { lines: JSON.parse(board.dataset.lines!) as ShopLines, lang: board.dataset.lang as Lang, key: words.key });
  const [dayName, searchText, searchButton, lostButton] = ['day-name', 'search-text', 'search', 'lost'].map(name => find(name));
  const rows = [...board.querySelectorAll<HTMLElement>('[data-rule]')];
  let crossedOut: Rule[] = [board.dataset.first as Rule]; // in the order they were crossed out

  const narrow = matchMedia('(max-width:1000px)');
  const withAllRules = searchText.innerHTML;
  function tellDay(name: string, question: Question) {
    // What the last search said is not true for these rules any more.
    searchText.innerHTML = withAllRules;
    setBusy(searchButton, false);
    sheet.show(name, crossedOut, question, () => goTo(dayName, narrow.matches));
  }

  function mark() {
    for (const row of rows) {
      const crossed = crossedOut.includes(row.dataset.rule as Rule);
      const button = row.querySelector('button')!;
      row.classList.toggle('is-crossed', crossed);
      button.setAttribute('aria-pressed', String(crossed));
      button.textContent = crossed ? words.back : words.cross;
    }
  }

  function toggle(rule: Rule) {
    crossedOut = crossedOut.includes(rule) ? crossedOut.filter(name => name !== rule) : [...crossedOut, rule];
    mark();
    const n = crossedOut.length;
    tellDay(n === 0 ? words.withAll : n === 1 ? without[crossedOut[0]] : words.withoutMany.replace('{n}', String(n)), { want: 'story', rule });
  }
  for (const row of rows) {
    row.querySelector('button')!.addEventListener('click', () => toggle(row.dataset.rule as Rule));
    row.querySelector('.rule-code')!.addEventListener('click', () => { if (!getSelection()?.toString()) toggle(row.dataset.rule as Rule); });
  }
  lostButton.addEventListener('click', () => {
    crossedOut = [];
    mark();
    tellDay(words.lost, { want: 'lost phone' });
  });

  searchButton.addEventListener('click', () => {
    if (isBusy(searchButton)) return;
    setBusy(searchButton, true);
    const show = (text: string, n: number) => { searchText.textContent = text.replace('{n}', n.toLocaleString('en-US')); };
    show(words.searching, 0);
    sheet.search(crossedOut, ({ found, done }) => {
      const bad = found.some(world => world.bad.length);
      show(done ? (bad ? words.dirty : words.clean) : words.searching, found.reduce((sum, world) => sum + world.situations, 0));
      if (done) setBusy(searchButton, false);
    });
  });
}
