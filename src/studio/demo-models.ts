// The rules behind the small models on the project pages. Each one follows the
// real product; the pages say where a model is simpler than the product.

/* ---- Orta: two phones, one shirt ---- */
export type PhoneId = 'a' | 'b';
export type SaleStage = 'none' | 'waiting' | 'recorded' | 'refused';
export interface ShirtPhone { online: boolean; stock: number; sale: SaleStage }
export interface ShirtState { stock: number; phones: Record<PhoneId, ShirtPhone> }
export const PHONES: PhoneId[] = ['a', 'b'];

export const shirtStart = (): ShirtState =>
  ({ stock: 1, phones: { a: { online: false, stock: 1, sale: 'none' }, b: { online: false, stock: 1, sale: 'none' } } });

/** The server decides with its own stock. Then every phone that is online takes the server's number. */
function sync(state: ShirtState): ShirtState {
  let stock = state.stock;
  const phones = { ...state.phones };
  for (const id of PHONES) if (phones[id].online && phones[id].sale === 'waiting') {
    phones[id] = { ...phones[id], sale: stock > 0 ? 'recorded' : 'refused' };
    if (stock > 0) stock--;
  }
  for (const id of PHONES) if (phones[id].online) phones[id] = { ...phones[id], stock };
  return { stock, phones };
}
export function sellShirt(state: ShirtState, id: PhoneId): ShirtState {
  const phone = state.phones[id];
  if (phone.stock < 1 || phone.sale !== 'none') return state;
  return sync({ ...state, phones: { ...state.phones, [id]: { ...phone, stock: phone.stock - 1, sale: 'waiting' } } });
}
export const connect = (state: ShirtState, id: PhoneId): ShirtState =>
  sync({ ...state, phones: { ...state.phones, [id]: { ...state.phones[id], online: true } } });

/* ---- Pattern Table: one pattern, with the wrong versions the course's own check kept ---- */
export interface Picks { add: '' | ' + 1' | ' - 1'; start: '0' | '1'; test: '=== 1' | '!== 1' | '=== 0' }
export const rightPicks: Picks = { add: ' + 1', start: '0', test: '=== 1' };
const adds = { '': 0, ' + 1': 1, ' - 1': -1 };

export function firstUniqueIndex(text: string, picks: Picks = rightPicks, step = () => {}): number {
  step();
  const counts = new Map<string, number>();
  for (const char of text) { step(); counts.set(char, (counts.get(char) ?? 0) + adds[picks.add]); }
  for (let i = Number(picks.start); i < text.length; i++) {
    step();
    const count = counts.get(text[i]);
    if (picks.test === '=== 1' ? count === 1 : picks.test === '!== 1' ? count !== 1 : count === 0) return i;
  }
  return -1;
}
export function recountEveryPosition(text: string, step = () => {}): number {
  step();
  for (let i = 0; i < text.length; i++) {
    step();
    let count = 0;
    for (let j = 0; j < text.length; j++) { step(); if (text[j] === text[i]) count++; }
    if (count === 1) return i;
  }
  return -1;
}
export const uniqueTests: [string, number][] =
  [['', -1], ['z', 0], ['aabb', -1], ['leetcode', 0], ['loveleetcode', 2], ['abcab', 2], ['aabbccd', 6]];
export const runTests = (picks: Picks) =>
  uniqueTests.map(([text, expected]) => { const got = firstUniqueIndex(text, picks); return { text, expected, got, ok: got === expected }; });

/** Letters that all repeat, then one z: the slowest input for both versions. */
export const longText = (size: number) => Array.from({ length: size - 1 }, (_, i) => 'abcdefghijklmnopqrstuvwxy'[(i * 7 + (i >> 3)) % 25]).join('') + 'z';
export function countSteps(run: (text: string, step: () => void) => number, text: string) {
  let steps = 0; run(text, () => { steps++; }); return steps;
}

/* ---- History of Esports: a long render gives way to urgent work ---- */
export const FILM_PIECES = 12, NEWS_PIECES = 3;
export interface CardState { film: number; news: number; using: 'none' | 'film' | 'news'; asked: boolean }
export const cardStart = (): CardState => ({ film: 0, news: 0, using: 'none', asked: false });
export const startRender = (state: CardState): CardState => state.using === 'none' && state.film < FILM_PIECES ? { ...state, using: 'film' } : state;
/** An urgent request never stops a piece halfway. */
export const askForCard = (state: CardState): CardState => state.using === 'film' ? { ...state, news: 0, asked: true } : state;
/** One finished piece. Finished pieces are saved, so nothing is ever rendered twice. */
export function finishPiece(state: CardState): CardState {
  if (state.using === 'film') {
    const film = state.film + 1;
    if (state.asked) return { film, news: 0, using: 'news', asked: false };
    return { ...state, film, using: film === FILM_PIECES ? 'none' : 'film' };
  }
  if (state.using === 'news') {
    const news = state.news + 1;
    return { ...state, news, using: news < NEWS_PIECES ? 'news' : state.film < FILM_PIECES ? 'film' : 'none' };
  }
  return state;
}

/* ---- CodeHelper: a problem a model wrote ---- */
export interface Draft { fast: (text: string) => number; tests: [string, number][] }
/** Tries every stretch of the text. Slow, and too simple to get wrong. */
export function longestRunSlow(text: string) {
  let best = 0;
  for (let i = 0; i < text.length; i++) for (let j = i + 1; j <= text.length; j++)
    if (new Set(text.slice(i, j)).size === 1) best = Math.max(best, j - i);
  return best;
}
const longestRun = (countLast: boolean) => (text: string) => {
  let best = 0, run = 0;
  for (let i = 0; i < text.length; i++) {
    if (i && text[i] !== text[i - 1]) { best = Math.max(best, run); run = 0; }
    run++;
  }
  return countLast ? Math.max(best, run) : best;
};
export const drafts: Draft[] = [
  { fast: longestRun(false), tests: [['aab', 2], ['abbb', 3], ['zzyx', 2]] },
  { fast: longestRun(true), tests: [['aab', 2], ['abbb', 3], ['aabbbb', 5]] },
];
export function checkDraft(draft: Draft) {
  const rows = draft.tests.map(([text, claimed]) => ({ text, claimed, fast: draft.fast(text), slow: longestRunSlow(text) }));
  return { rows, kept: rows.every(row => row.fast === row.slow) };
}
