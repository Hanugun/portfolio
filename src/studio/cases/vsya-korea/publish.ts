// What happens after somebody taps "Publish", in three orders of the same steps.
// The program can die in any step. The next tap reads only what the last one wrote down.
export type Step = 'note' | 'upload' | 'record' | 'cover' | 'subtitles' | 'playlists';
export type Order = 'last' | 'after' | 'note';

export const orders: Record<Order, Step[]> = {
  last: ['upload', 'cover', 'subtitles', 'record', 'playlists'],
  after: ['upload', 'record', 'cover', 'subtitles', 'playlists'],
  note: ['note', 'upload', 'record', 'cover', 'subtitles', 'playlists'],
};
export const allSteps = orders.note;

export interface Studio { note: boolean; record: boolean; copies: { cover: boolean }[] }
export type Found = 'nothing' | 'record' | 'note';
export interface Try { found: Found; done: Step[]; after: Studio }

/** One tap on "Publish". The step it dies in is not finished. */
export function publish(order: Order, before: Studio, dies?: Step): Try {
  const after: Studio = { ...before, copies: before.copies.map(copy => ({ ...copy })) };
  const found: Found = before.record ? 'record' : before.note ? 'note' : 'nothing';
  const done: Step[] = [];
  if (found !== 'nothing') return { found, done, after };
  for (const step of orders[order]) {
    if (step === dies) break;
    if (step === 'note') after.note = true;
    if (step === 'upload') after.copies.push({ cover: false });
    if (step === 'record') { after.record = true; after.note = false; }
    if (step === 'cover') after.copies.at(-1)!.cover = true;
    done.push(step);
  }
  return { found, done, after };
}

export const clean = (): Studio => ({ note: false, record: false, copies: [] });

/** The first try dies in `dies`, and then somebody taps "Publish" again. */
export function story(order: Order, dies: Step) {
  const first = publish(order, clean(), dies), second = publish(order, first.after);
  return { first, second, copies: second.after.copies.length, asks: second.found === 'note' };
}

export interface Words {
  steps: Record<Step, string>; done: string; died: string; never: string;
  knows: Record<Found, string>; crashed: Record<string, string>; again: Record<Found, string>; later: string;
  copies: [one: string, other: string]; cover: string; noCover: string; twice: string; publish: string; back: string;
}

/** The rows of the first try. Without a script they are plain text. */
export function drawSteps(order: Order, dies: Step, w: Words, live: boolean) {
  const at = orders[order].indexOf(dies);
  return orders[order].map((step, n) => {
    const state = n < at ? 'done' : n === at ? 'died' : 'never';
    const inside = `<span>${w.steps[step]}</span><i>${w[state]}</i>`;
    const row = live ? `<button type="button" data-step="${step}" aria-pressed="${n === at}">${inside}</button>` : `<div>${inside}</div>`;
    return `<li class="is-${state}${step === 'record' || step === 'note' ? ' is-kept' : ''}" data-row="${step}">${row}</li>`;
  }).join('');
}

const picture = '<svg viewBox="0 0 90 150" aria-hidden="true"><path fill="#7cc3e8" d="M0 0h90v84H0z"/><path fill="#4c8a72" d="M0 62l24-26 18 19 21-30 27 34v32H0z"/><path fill="#fff3dc" d="M12 84V66l13-8 13 8v18zM60 84V52h10v32zM72 84V44h9v40z"/><path fill="#33464f" d="M8 67q17-5 17-14 0 9 17 14z"/><path fill="#2b5fa8" d="M0 84h90v66H0z"/>';
const covered = '<path fill="#fff" d="M9 98h72v13H9z"/><path fill="#ffd34d" d="M18 116h54v13H18z"/>';
const plain = '<path fill="#5d6b70" fill-opacity=".72" d="M0 0h90v150H0z"/>';

/** What hangs in the kiosk window. */
export function drawCopies(copies: Studio['copies'], w: Words, dropped: boolean) {
  return copies.map(({ cover }, n) => `<li${dropped && n === copies.length - 1 ? ' class="is-new"' : ''}>${picture}${cover ? covered : plain}</svg>${n ? `<b>${w.twice}</b>` : ''}<span>${cover ? w.cover : w.noCover}</span></li>`).join('');
}

export const sayCrash = ({ first }: ReturnType<typeof story>, w: Words) =>
  w.crashed[`${first.after.copies.length ? 'up' : 'none'}-${first.after.record ? 'record' : first.after.note ? 'note' : 'nothing'}`];
export const sayAgain = ({ first, second }: ReturnType<typeof story>, w: Words) =>
  w.again[second.found] + (second.found === 'record' && !first.after.copies[0].cover ? ` ${w.later}` : '');
export const kept = ({ note, record }: Studio): Found => record ? 'record' : note ? 'note' : 'nothing';
