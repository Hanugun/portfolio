// What the app does with a problem its model wrote, on a model of the same rules.
// The first triangle and its wrong answer, 11, are from a real draft of November 2026. The rest is made for this page.
import { fast, fastWithBug, pointsInside, type Triangle } from './programs.ts';

export interface Test { shape: Triangle; claimed: number; hidden?: boolean }
export interface Draft { fast: (shape: Triangle) => number; tests: Test[] }
export const drafts: Draft[] = [
  { fast, tests: [
    { shape: [[-3, -1], [4, 2], [1, 6]], claimed: 11 },
    { shape: [[0, 0], [4, 1], [1, 4]], claimed: 6 },
    { shape: [[0, 0], [6, 1], [2, 3]], claimed: 7, hidden: true },
  ] },
  { fast: fastWithBug, tests: [
    { shape: [[0, 0], [5, 1], [1, 4]], claimed: 9 },
    { shape: [[0, 0], [6, 0], [0, 5]], claimed: 14 },
    { shape: [[0, 1], [4, 0], [5, 4]], claimed: 8, hidden: true },
  ] },
  { fast, tests: [
    { shape: [[0, 0], [7, 0], [3, 4]], claimed: 9 },
    { shape: [[0, 0], [6, 2], [1, 5]], claimed: 13 },
    { shape: [[0, 0], [7, 2], [2, 5]], claimed: 12, hidden: true },
  ] },
];

/** Both programs run on every test. The model's answers are only looked at if the programs agree. */
export function check(draft: Draft) {
  const rows = draft.tests.map(test => ({ ...test, fast: draft.fast(test.shape), slow: pointsInside(test.shape).length }));
  const differs = rows.findIndex(row => row.fast !== row.slow);
  if (differs >= 0) return { rows, result: 'disagree' as const, at: differs };
  const example = rows.findIndex(row => !row.hidden && row.claimed !== row.fast);
  if (example >= 0) return { rows, result: 'example' as const, at: example };
  return { rows, result: 'kept' as const, at: rows.findIndex(row => row.claimed !== row.fast) };
}

/** A triangle on graph paper. It is moved to the middle; the grid keeps its lines. */
export const across = 10, down = 9;
export function drawing(shape: Triangle) {
  const xs = shape.map(([x]) => x), ys = shape.map(([, y]) => y);
  const left = Math.floor((across - Math.max(...xs) + Math.min(...xs)) / 2) - Math.min(...xs);
  const base = Math.ceil((down + Math.max(...ys) - Math.min(...ys)) / 2) + Math.min(...ys);
  const at = ([x, y]: readonly number[]) => [x + left, base - y];
  const order = pointsInside(shape).map(point => at(point).join());
  let dots = '';
  // No dots on the border: three sheets lie side by side and would show them cut in half.
  for (let y = 1; y < down; y++) for (let x = 1; x < across; x++) {
    const n = order.indexOf(`${x},${y}`);
    dots += n < 0 ? `<circle cx="${x}" cy="${y}" r=".075"/>` : `<circle class="in" style="--n:${n}" cx="${x}" cy="${y}" r=".075"/>`;
  }
  return `<path class="shape" d="M${shape.map(point => at(point).join(' ')).join('L')}Z"/>${dots}`;
}
