// Two ways to look for a bad ending in the small world.
import { judge, type Damage } from './judge.ts';
import { isQuiet, morning, moves, type Event, type Situation, type World } from './world.ts';

export interface Step {
  event: Event;
  after: Situation;
}
export interface Found {
  situations: number; // different situations reached
  endings: string[]; // the ones where everything has come to rest
  bad: Damage[]; // the kinds of bad ending met
  steps: Count[]; // the same, counted for every step of the day
}
/** What the day can look like after this many events. */
export interface Count {
  situations: number;
  endings: number;
  bad: number;
}

/** Tries everything: every order of events, with every accident at every moment it can happen. */
export async function searchAll(world: World, progress?: (found: Found) => void): Promise<Found> {
  const reached = new Set<string>();
  const found: Found = { situations: 0, endings: [], bad: [], steps: [] };
  const add = (now: Situation, list: Situation[]) => {
    const key = nameOf(now);
    if (reached.has(key)) return;
    reached.add(key);
    list.push(now);
  };
  let front: Situation[] = [];
  add(morning(world), front);
  while (front.length) {
    const next: Situation[] = [];
    const step = { situations: front.length, endings: 0, bad: 0 };
    for (const now of front) {
      const list = moves(world, now);
      if (isQuiet(now)) {
        found.endings.push(nameOf(now));
        step.endings++;
        const damage = judge(world, now);
        if (damage) step.bad++;
        if (damage && !found.bad.includes(damage)) found.bad.push(damage);
      } else if (!list.length) throw new Error('Someone is waiting for something that can never happen');
      for (const { go } of list) add(await go(), next);
    }
    found.situations += front.length;
    found.steps.push(step);
    progress?.(found);
    front = next;
  }
  return found;
}

export interface Wanted {
  end: (now: Situation) => boolean;
  /** Something that must be true at some moment on the way. */
  via?: (now: Situation) => unknown;
}
/** The run that is easiest to tell: the turn passes between people the fewest times, and passes early. */
export async function shortestStory(world: World, { end, via }: Wanted): Promise<Step[] | undefined> {
  interface Place { now: Situation; turn: string; seen: boolean; event?: Event; from?: Place }
  const reached = new Set<string>();
  let front: Place[] = [{ now: morning(world), turn: '', seen: !via }];
  while (front.length) {
    const later: Place[] = [];
    for (const start of front) {
      const sameTurn = [start];
      for (const place of sameTurn) { // also visits the places this loop adds
        const key = `${place.turn} ${place.seen} ${nameOf(place.now)}`;
        if (reached.has(key)) continue;
        reached.add(key);
        if (reached.size > 500_000) throw new Error('This search has no end. Does a phone keep sending a sale that fails every time?');
        if (place.seen && isQuiet(place.now) && end(place.now)) return wayTo(place);
        for (const { event, go } of moves(world, place.now)) {
          const turn = turnOf(event);
          const now = await go();
          (turn === place.turn ? sameTurn : later).push({ now, turn, event, from: place, seen: place.seen || !!via!(now) });
        }
      }
    }
    front = later;
  }
}
function wayTo(place: { now: Situation; event?: Event; from?: any }): Step[] {
  const steps: Step[] = [];
  for (let at = place; at?.event; at = at.from) steps.unshift({ event: at.event, after: at.now });
  return steps;
}

/** Whose turn an event belongs to: a phone, the server working on one request, or an accident. */
export function turnOf(event: Event): string {
  if (event.what === 'sql' || event.what === 'arrive') return `server ${event.phone} ${event.copy}`;
  const accident = event.what === 'request lost' || event.what === 'answer lost' || event.what === 'server stops' || event.what === 'phone dies' || event.what === 'phone lost';
  return accident ? event.what : `phone ${event.phone}`;
}

/** Two situations are the same if nothing in the world could tell them apart. */
export function nameOf(now: Situation): string {
  const sorted = (list: object[]) => list.map(item => JSON.stringify(item, hide)).sort();
  return JSON.stringify([now.troubleLeft, now.phones, sorted(now.mail), sorted(now.requests), now.book.stock, now.book.customers, sorted(now.book.sales), sorted(now.book.answers)], hide);
}
// Counts that only the story needs. The code in the world cannot see them.
const hide = (key: string, value: unknown) => (key === 'copy' || key === 'sent' ? undefined : value);
