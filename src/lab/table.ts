// Every rule against every accident: what the search finds when one rule is missing and one thing goes wrong.
import { examples, sales, type Run } from './day.ts';
import { judge, type Damage } from './judge.ts';
import type { Program } from './program.ts';
import type { Rule } from './rules.ts';
import { searchAll, shortestStory } from './search.ts';
import { troubles, type Trouble, type World } from './world.ts';

export const accidents = ['none', ...troubles] as const;
export type Accident = (typeof accidents)[number];
export interface Cell {
  accident: Accident;
  damage?: Damage; // none: the book is right after every order of events
  pieces: number; // shirts on the shelf in the day that shows it
  usual?: true; // the same damage happens without the accident too
}

const dayWith = (program: Program, pieces: number, accident: Accident): World => ({
  program, sales, pieces, trouble: accident === 'none' ? 0 : 1, kinds: accident === 'none' ? [] : [accident],
});

/** One row of the table. The rule, if one is missing, decides which damage is named first. */
export async function rowFor(program: Program, missing?: Rule): Promise<Cell[]> {
  const cells: Cell[] = [];
  let usual: Damage[] = [];
  for (const accident of accidents) {
    const found: { damage: Damage; pieces: number }[] = [];
    for (const pieces of [2, 1]) {
      const { bad } = await searchAll(dayWith(program, pieces, accident));
      for (const damage of bad) if (!found.some(other => other.damage === damage)) found.push({ damage, pieces });
    }
    const isNew = found.filter(({ damage }) => !usual.includes(damage));
    const list = isNew.length ? isNew : found;
    const worst = list.find(({ damage }) => missing && damage === examples[missing].damage) ?? list.at(0);
    cells.push({ accident, pieces: accident === 'none' ? 1 : 2, ...worst, ...(worst && !isNew.length ? { usual: true } : {}) });
    if (accident === 'none') usual = found.map(({ damage }) => damage);
  }
  return cells;
}

/** The day behind a cell. When nothing is damaged, the accident comes at the moment that would hurt most. */
export async function dayBehind(program: Program, { accident, damage, pieces }: Cell): Promise<Run> {
  const world: World = { ...dayWith(program, pieces, accident), everyOrder: true };
  if (damage) {
    const steps = await shortestStory(world, { end: now => judge(world, now) === damage && !now.troubleLeft });
    if (!steps) throw new Error(`No day ends with ${damage} after ${accident}`);
    return { world, steps, damage };
  }
  const phones = accident === 'none' ? 2 : 1;
  const worst = Object.values(examples).find(({ trouble }) => trouble === (accident === 'none' ? undefined : accident as Trouble))?.via;
  const end: Parameters<typeof shortestStory>[1]['end'] = now => !judge(world, now) && !now.troubleLeft && now.phones.filter(phone => phone.sold).length === phones;
  const steps = (worst && await shortestStory(world, { via: worst, end })) ?? await shortestStory(world, { end });
  if (!steps) throw new Error(`No good day after ${accident}`);
  return { world, steps };
}
