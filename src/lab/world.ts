// The small world the shop's code runs in: two phones, one server, and a few things that go wrong.
//
// moves() lists everything that could happen next. The search tries all of it.
import { freshConnection, run, waitsFor, type Book, type Connection } from './database.ts';
import type { Name, Next, Program, Result } from './program.ts';
import type { Answer, Sale } from './types.ts';

export const troubles = ['request lost', 'answer lost', 'phone gives up', 'phone dies', 'server stops'] as const;
/** No rule here helps when the phone itself is gone, so the search leaves that out unless it is asked for. */
export type Trouble = (typeof troubles)[number] | 'phone lost';
export type Event =
  | { what: 'sell' | 'save' | 'open' | 'forget' | 'no answer'; phone: number }
  | { what: 'send' | 'arrive'; phone: number; copy: number } // copy: the 1st, 2nd... time this sale is sent
  | { what: 'show'; phone: number; text?: string }
  | { what: 'answer'; phone: number; answer: Answer }
  | { what: 'sql'; phone: number; copy: number; text: string; rows: Record<string, unknown>[]; error?: string }
  | { what: Trouble; phone: number };

interface Task {
  name: Name;
  past: Result[];
  next: Next;
}
export interface PhoneState {
  sold: boolean; // the seller has pressed Sell
  saved: boolean; // the sale is on the phone's disk
  shown: string; // the last thing the screen said about it
  waiting: boolean; // the sale is sent and the phone listens for an answer
  sent: number; // how many times it has been sent
  task?: Task;
}
/** A sale on its way to the server or, with an answer, on its way back. */
interface Letter {
  phone: number;
  copy: number;
  answer?: Answer;
  late: boolean; // the phone no longer listens for this one
}
interface Request {
  phone: number;
  copy: number;
  task: Task;
  connection: Connection;
  late: boolean;
}
export interface Situation {
  troubleLeft: number;
  phones: PhoneState[];
  mail: Letter[];
  requests: Request[];
  book: Book;
}
export interface Move {
  event: Event;
  go: () => Promise<Situation>;
}

export interface World {
  program: Program;
  sales: Sale[]; // one for each phone
  pieces: number; // shirts on the shelf in the morning
  trouble: number; // how many things may go wrong in one day
  kinds?: readonly Trouble[]; // which things; all of them if left out
  everyOrder?: boolean; // also try orders that nobody could tell apart
}

export const morning = ({ program, sales, pieces, trouble }: World): Situation => ({
  troubleLeft: trouble,
  phones: sales.map(() => ({ sold: false, saved: false, shown: '', waiting: false, sent: 0 })),
  mail: [],
  requests: [],
  book: {
    stock: { [sales[0].item]: pieces },
    customers: Object.fromEntries(sales.map(sale => [sale.customer, 0])),
    sales: [],
    answers: [],
    uniqueKey: program.uniqueKey,
  },
});

/** Everyone has finished and nothing is on its way. */
export const isQuiet = (now: Situation) => !now.mail.length && !now.requests.length && now.phones.every(phone => !phone.task);

/** This request waits for a lock, a row or a key that another request holds. */
export function isBlocked(now: Situation, i: number): boolean {
  const { next } = now.requests[i].task;
  if (!('call' in next) || next.call.op !== 'sql') return false;
  return waitsFor(now.book, next.call.text, next.call.values, without(now.requests, i).map(other => other.connection)) !== undefined;
}

const replace = <T>(list: T[], at: number, item: T) => list.map((old, i) => (i === at ? item : old));
const without = <T>(list: T[], at: number) => list.filter((_, i) => i !== at);

/** The phone stops listening. What it sent may still reach the server, but no answer will reach the phone. */
const stopListening = (now: Situation, at: number): Situation => ({
  ...now,
  mail: now.mail.filter(letter => letter.phone !== at || !letter.answer).map(letter => (letter.phone === at ? { ...letter, late: true } : letter)),
  requests: now.requests.map(request => (request.phone === at ? { ...request, late: true } : request)),
});

export function moves(world: World, now: Situation): Move[] {
  const { program, sales } = world;
  const start = async (name: Name, at: number): Promise<Task> => ({ name, past: [], next: await program(name, sales[at], []) });
  const tell = async (task: Task, at: number, result: Result): Promise<Task> => {
    const past = [...task.past, result];
    return { ...task, past, next: await program(task.name, sales[at], past) };
  };
  const setPhone = (from: Situation, at: number, change: Partial<PhoneState>): Situation => {
    const phone = { ...from.phones[at], ...change };
    if (!phone.task || !('call' in phone.task.next)) delete phone.task;
    return { ...from, phones: replace(from.phones, at, phone) };
  };
  /** One of the things that go wrong. Each one uses up some of the day's trouble. */
  const wrong = (what: Trouble, phone: number, go: (from: Situation) => Situation | Promise<Situation>): Move[] =>
    now.troubleLeft && (world.kinds ?? (troubles as readonly Trouble[])).includes(what)
      ? [{ event: { what, phone }, go: async () => go({ ...now, troubleLeft: now.troubleLeft - 1 }) }]
      : [];

  /** What a phone can do next, and whether anybody else could notice it. */
  function phoneMoves(phone: PhoneState, at: number): { list: Move[]; unseen: boolean } {
    const { task } = phone;
    if (!phone.sold) return { list: [{ event: { what: 'sell', phone: at }, go: async () => setPhone(now, at, { sold: true, task: await start('sell', at) }) }], unseen: false };
    if (!task || !('call' in task.next)) return { list: [], unseen: false };

    const { call } = task.next;
    const goOn = async (from: Situation, value?: unknown, change: Partial<PhoneState> = {}) =>
      setPhone(from, at, { waiting: false, ...change, task: await tell(task, at, { value }) });
    // The battery dies or the app is closed. When it opens again, only what is on the disk is still there.
    const dies = [
      ...wrong('phone dies', at, async from => setPhone(stopListening(from, at), at, { waiting: false, task: await start('reopen', at) })),
      ...wrong('phone lost', at, from => setPhone(stopListening(from, at), at, { waiting: false, saved: false, task: undefined })),
    ];

    if (phone.waiting) {
      const answered = now.mail.findIndex(letter => letter.phone === at && letter.answer);
      const onItsWay = [...now.mail, ...now.requests].some(item => item.phone === at && !item.late);
      const givesUp = onItsWay ? wrong('phone gives up', at, from => goOn(stopListening(from, at))) : [];
      if (!onItsWay) return { list: [{ event: { what: 'no answer', phone: at }, go: () => goOn(now) }, ...dies], unseen: true };
      if (answered < 0) return { list: [...givesUp, ...dies], unseen: false };
      const { answer } = now.mail[answered];
      const mail = without(now.mail, answered);
      return {
        // As long as the server can stop, this answer could still vanish with it.
        unseen: !wrong('server stops', at, from => from).length,
        list: [
          { event: { what: 'answer', phone: at, answer: answer! }, go: () => goOn({ ...now, mail }, answer) },
          ...wrong('answer lost', at, from => ({ ...from, mail })),
          ...givesUp,
          ...dies,
        ],
      };
    }
    const step = (event: Event, go: () => Promise<Situation>) => ({ list: [{ event, go }, ...dies], unseen: true });
    switch (call.op) {
      case 'save': return step({ what: 'save', phone: at }, () => goOn(now, undefined, { saved: true }));
      case 'forget': return step({ what: 'forget', phone: at }, () => goOn(now, undefined, { saved: false }));
      case 'saved': return step({ what: 'open', phone: at }, () => goOn(now, phone.saved ? [sales[at]] : []));
      // Without an answer there is nothing new to show, and the screen stays as it is.
      case 'show': return step({ what: 'show', phone: at, text: call.text }, () => goOn(now, undefined, { shown: call.text ?? phone.shown }));
      case 'send': {
        const copy = phone.sent + 1;
        return step({ what: 'send', phone: at, copy }, async () =>
          setPhone({ ...now, mail: [...now.mail, { phone: at, copy, late: false }] }, at, { waiting: true, sent: copy }));
      }
      default: throw new Error(`A phone cannot do this: ${call.op}`);
    }
  }

  function requestMove(request: Request, i: number): { list: Move[]; unseen: boolean } {
    const { next } = request.task;
    if (!('call' in next) || next.call.op !== 'sql') throw new Error('The server only talks to the database');
    if (isBlocked(now, i)) return { list: [], unseen: false };
    const { text, values } = next.call;

    const { book, mine, outcome } = run(now.book, request.connection, text, values);
    const { phone, copy, late } = request;
    const event: Event = { what: 'sql', phone, copy, text, rows: 'value' in outcome ? outcome.value : [] };
    if ('error' in outcome) event.error = outcome.error;
    const go = async (): Promise<Situation> => {
      const task = await tell(request.task, phone, outcome);
      if ('call' in task.next) return { ...now, book, requests: replace(now.requests, i, { ...request, task, connection: mine }) };
      // The next request would get this connection from the pool, and would still hold the shop's lock.
      if (mine.open) throw new Error('The request has ended, but its transaction is still open');
      const requests = without(now.requests, i);
      // An error on the server or an empty reply is no answer to the phone.
      if ('stopped' in task.next || !task.next.ended || late) return { ...now, book, requests };
      return { ...now, book, requests, mail: [...now.mail, { phone, copy, late, answer: task.next.ended as Answer }] };
    };
    const unseen = text === 'begin' || (request.connection.open && text.startsWith('insert into sales'));
    return { list: [{ event, go }], unseen };
  }

  const all = [...now.phones.map(phoneMoves), ...now.requests.map(requestMove)];
  // A step that touches nobody else can go first: every order in which it goes later ends the same way.
  // This only saves time. A test checks that the endings are the same without it.
  if (!world.everyOrder) {
    const first = all.find(({ unseen }) => unseen);
    if (first) return first.list;
  }
  const arrivals = now.mail.flatMap((letter, i): Move[] => {
    if (letter.answer) return [];
    const { phone, copy, late } = letter;
    const mail = without(now.mail, i);
    return [
      { event: { what: 'arrive', phone, copy }, go: async () => ({ ...now, mail, requests: [...now.requests, { phone, copy, late, task: await start('receive', phone), connection: freshConnection() }] }) },
      ...wrong('request lost', phone, from => ({ ...from, mail })),
    ];
  });
  // The server's process is killed and starts again. Saved rows stay. Open transactions are gone, and so is an answer
  // that has not gone out yet: the sale is in the book, and the phone doesn't know.
  const inside = [...now.requests, ...now.mail.filter(letter => letter.answer)];
  const stop = inside.length ? wrong('server stops', inside[0].phone, from => ({ ...from, requests: [], mail: from.mail.filter(letter => !letter.answer) })) : [];
  return [...all.flatMap(({ list }) => list), ...arrivals, ...stop];
}
