// Runs the search away from the page, so the page stays smooth while it works.
import { badRun, everyWorld, goodRun, lostPhone, type Run } from './day.ts';
import { program } from './program.ts';
import { linesLeft, type Rule, type ShopLines } from './rules.ts';
import { searchAll, type Found } from './search.ts';
import { tell, type Story } from './story.ts';
import { dayBehind, type Cell } from './table.ts';

/** crossedOut keeps the order in which the rules were crossed out. */
export type Ask = { id: number; lines: ShopLines; crossedOut: Rule[] } & Question;
export type Question = { want: 'story'; rule: Rule } | { want: 'cell'; cell: Cell } | { want: 'lost phone' | 'search' };
export type Reply = { id: number; story?: Story } | { id: number; found: Pick<Found, 'situations' | 'bad' | 'steps'>[]; done: boolean };

onmessage = async ({ data }: MessageEvent<Ask>) => {
  const { id, lines, crossedOut } = data;
  const code = program(linesLeft(lines.code, crossedOut), linesLeft(lines.tables, crossedOut));
  const reply = (message: Reply) => postMessage(message);
  const told = (run?: Run) => reply({ id, story: run && tell(run.world, run.steps, run.damage) });
  if (data.want === 'lost phone') return told(await lostPhone(code));
  if (data.want === 'cell') return told(await dayBehind(code, data.cell));
  if (data.want === 'story') return told(crossedOut.length ? await badRun(code, crossedOut) : await goodRun(code, data.rule));

  const all: Found[] = [];
  const shown = () => all.map(({ situations, bad, steps }) => ({ situations, bad, steps }));
  for (const [i, world] of everyWorld(code).entries()) {
    await searchAll(world, found => { all[i] = found; reply({ id, found: shown(), done: false }); });
  }
  reply({ id, found: shown(), done: true });
};
