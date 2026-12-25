// Numbers for the page. They are worked out while the site is built, never typed in by hand.
import { everyWorld } from './day.ts';
import { readLines, ruleNames, type Line, type Rule } from './rules.ts';
import { searchAll, type Found } from './search.ts';
import { shop, shopSource, shopTables } from './source.ts';
import { rowFor, type Cell } from './table.ts';

/** The lines of each rule, in the code and in the database. */
export const linesOf = (rule: Rule): Line[] => [...readLines(shopSource), ...readLines(shopTables)].filter(line => line.rule === rule);

let searched: Promise<Found[]> | undefined;
/** Every situation with all the rules in place, for one shirt and for two. The build fails if one of them ends badly. */
export const everyDay = (): Promise<Found[]> => (searched ??= Promise.all(everyWorld(shop()).map(async world => {
  const found = await searchAll(world);
  if (found.bad.length) throw new Error(`The rules are not enough: ${found.bad}`);
  return found;
})));
export const situations = async (): Promise<number> => (await everyDay()).reduce((sum, found) => sum + found.situations, 0);

let rows: Promise<{ missing?: Rule; cells: Cell[] }[]> | undefined;
/** The table of rules and accidents: first with every rule, then without each of them. */
export const everyRow = () => (rows ??= Promise.all([undefined, ...ruleNames].map(async missing => ({ missing, cells: await rowFor(shop(missing ? [missing] : []), missing) }))));
