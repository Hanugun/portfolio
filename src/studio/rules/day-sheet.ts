// The sheet of paper that shows one day, and the worker that finds the day.
import type { Lang } from '../lang';
import type { Rule, ShopLines } from '../../lab/rules';
import type { Ask, Question, Reply } from '../../lab/worker';
import { drawLanes } from './lanes';
import { shorten } from './scene';

export interface DaySheet {
  /** Finds a day with these rules crossed out, and draws it under this name. */
  show(name: string, crossedOut: Rule[], question: Question, drawn?: () => void): void;
  /** Tries everything again. Tells after every step how far it has got. */
  search(crossedOut: Rule[], tell: (found: Extract<Reply, { found: unknown }>) => void): void;
}

export function daySheet(root: HTMLElement, { lines, lang, key }: { lines: ShopLines; lang: Lang; key: string }): DaySheet {
  const day = root.querySelector<HTMLElement>('[data-day]')!;
  const heading = root.querySelector<HTMLElement>('[data-day-name]')!;
  let worker: Worker | undefined;
  let asked = 0;
  function ask(crossedOut: Rule[], question: Question, onReply: (reply: Reply) => void) {
    // A search that is still running answers an old question, so it is stopped.
    worker?.terminate();
    worker = new Worker(new URL('../../lab/worker.ts', import.meta.url), { type: 'module' });
    const id = ++asked;
    worker.onmessage = ({ data }: MessageEvent<Reply>) => { if (data.id === asked) onReply(data); };
    worker.onerror = () => day.classList.remove('is-asking');
    worker.postMessage({ id, lines, crossedOut, ...question } satisfies Ask);
  }

  return {
    show(name, crossedOut, question, drawn) {
      day.classList.add('is-asking');
      ask(crossedOut, question, reply => {
        if (!('story' in reply) || !reply.story) return;
        heading.textContent = name;
        day.innerHTML = drawLanes(shorten(reply.story, lang), lang, key);
        day.classList.remove('is-asking');
        day.classList.add('is-new');
        drawn?.();
      });
    },
    search(crossedOut, tell) {
      day.classList.remove('is-asking');
      ask(crossedOut, { want: 'search' }, reply => { if ('found' in reply) tell(reply); });
    },
  };
}

/** While the search runs, its button does nothing. It isn't disabled, because a disabled button loses the keyboard's focus. */
export const setBusy = (button: HTMLElement, busy: boolean) => (busy ? button.setAttribute('aria-disabled', 'true') : button.removeAttribute('aria-disabled'));
export const isBusy = (button: HTMLElement) => button.hasAttribute('aria-disabled');

/** Brings the day into view when it is somewhere else on the page. The heading takes the focus, and a screen reader reads it. */
export function goTo(heading: HTMLElement, far: boolean) {
  heading.focus({ preventScroll: true });
  if (!far) return;
  const behavior = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  const part = heading.closest('.rule-board')?.getBoundingClientRect();
  if (!part) return heading.scrollIntoView({ block: 'start', behavior });
  // The home page moves on to its next part as soon as the end of this one is passed.
  const last = Math.max(part.top, part.bottom - innerHeight);
  scrollBy({ top: Math.min(heading.getBoundingClientRect().top - 20, last), behavior });
}
