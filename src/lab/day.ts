// The made-up day the page plays, and the accident that shows best what each rule is for.
import { judge, type Damage } from './judge.ts';
import type { Program } from './program.ts';
import { ruleNames, type Rule } from './rules.ts';
import { searchAll, shortestStory, type Step } from './search.ts';
import type { Sale } from './types.ts';
import { isBlocked, type Situation, type Trouble, type World } from './world.ts';

// The two prices differ, so that code which mixes the sales up doesn't get away with it.
export const sales: Sale[] = [
  { key: '7f3c9a1e-5b0d-4c52-9e64-1d2f0a7b8c31', shop: 1, item: 'shirt', customer: 'first', price: 100 },
  { key: 'b81d44f0-2e7a-4f19-8c05-6a9e3d5c7f20', shop: 1, item: 'shirt', customer: 'second', price: 90 },
];

interface Example {
  pieces: number;
  trouble?: Trouble;
  damage: Damage;
  /** In the run with the rule, the accident has to happen at the same moment. */
  via: (now: Situation) => unknown;
  phones: number;
}
export const examples: Record<Rule, Example> = {
  'save-first': {
    pieces: 2, trouble: 'phone dies', damage: 'lost', phones: 1,
    via: now => now.phones[0].shown === 'sold' && !now.phones[0].sent && !now.troubleLeft,
  },
  'send-again': {
    pieces: 2, trouble: 'request lost', damage: 'lost', phones: 1,
    via: now => !now.troubleLeft,
  },
  'one-key': {
    pieces: 2, trouble: 'answer lost', damage: 'twice', phones: 1,
    via: now => now.book.sales.length === 1,
  },
  'all-or-nothing': {
    pieces: 2, trouble: 'server stops', damage: 'half', phones: 1,
    via: now => now.troubleLeft > 0 && now.requests.some(request => request.connection.written.length > 1),
  },
  'one-at-a-time': {
    pieces: 1, damage: 'oversold', phones: 2,
    via: ({ requests: [first, second], ...now }) =>
      first?.phone === 0 && first.connection.written.length > 1 && second && isBlocked({ ...now, requests: [first, second] }, 1),
  },
};

const dayOf = (program: Program, { pieces, trouble }: Example): World => ({
  program, sales, pieces, trouble: trouble ? 1 : 0, kinds: trouble ? [trouble] : [], everyOrder: true,
});

export interface Run {
  world: World;
  steps: Step[];
  damage?: Damage;
}

/** What happens on that day when every rule is in place. */
export async function goodRun(program: Program, rule: Rule): Promise<Run> {
  const example = examples[rule];
  const world = dayOf(program, example);
  const steps = await shortestStory(world, {
    via: example.via,
    end: now => !judge(world, now) && !now.troubleLeft && now.phones.filter(phone => phone.sold).length === example.phones,
  });
  if (!steps) throw new Error(`No good run for ${rule}`);
  return { world, steps };
}

/** The easiest bad ending to tell. The rule crossed out last chooses the accident that is tried first. */
export async function badRun(program: Program, crossedOut: readonly Rule[]): Promise<Run | undefined> {
  const last = crossedOut.at(-1);
  if (last) {
    const example = examples[last];
    const world = dayOf(program, example);
    for (const wanted of [(damage?: Damage) => damage === example.damage, (damage?: Damage) => damage !== undefined]) {
      const steps = await shortestStory(world, { end: now => wanted(judge(world, now)) });
      if (steps) return { world, steps, damage: judge(world, steps.at(-1)!.after) };
    }
  }
  for (const pieces of [2, 1]) {
    const world: World = { program, sales, pieces, trouble: 1, everyOrder: true };
    if (!(await searchAll({ ...world, everyOrder: false })).bad.length) continue;
    const steps = await shortestStory(world, { end: now => judge(world, now) !== undefined });
    if (steps) return { world, steps, damage: judge(world, steps.at(-1)!.after) };
  }
}

/** What the full search covers: two phones, one shirt or two, and up to two accidents. */
export const everyWorld = (program: Program): World[] => [1, 2].map(pieces => ({ program, sales, pieces, trouble: 2 }));

/** The one accident that no rule here can help with. */
export async function lostPhone(program: Program): Promise<Run> {
  const world: World = { program, sales, pieces: 2, trouble: 1, kinds: ['phone lost'], everyOrder: true };
  const steps = await shortestStory(world, { end: now => judge(world, now) === 'lost' });
  if (!steps) throw new Error('A lost phone should lose its sale');
  return { world, steps, damage: 'lost' };
}

/** Every subset of the rules a visitor can cross out. */
export const everyChoice = (): Rule[][] =>
  Array.from({ length: 2 ** ruleNames.length }, (_, n) => ruleNames.filter((_, i) => n & (1 << i)));
