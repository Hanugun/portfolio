import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { creditCode, screensAfter, type CreditCode } from './credit-day.ts';
import { freshConnection, run } from './database.ts';
import { badRun, everyChoice, everyWorld, examples, goodRun, lostPhone, sales } from './day.ts';
import { judge, type Damage } from './judge.ts';
import { broken, mistakes } from './mistakes.ts';
import { readLines, ruleNames, withoutRules, type Rule } from './rules.ts';
import { searchAll, shortestStory } from './search.ts';
import { program, type Program, type Result } from './program.ts';
import { creditSource, shop, shopLines, shopSource, shopTables, toJavaScript } from './source.ts';
import { tell, type Scene, type Story } from './story.ts';
import { dayBehind, rowFor } from './table.ts';
import { morning, moves, troubles, type Situation, type World } from './world.ts';

const world = (crossedOut: Rule[], change: Partial<World> = {}): World => ({ program: shop(crossedOut), sales, pieces: 1, trouble: 1, ...change });

test('with every rule in place, no order of events and no two accidents end badly', async () => {
  let situations = 0;
  for (const day of everyWorld(shop())) {
    const found = await searchAll(day);
    assert.deepEqual(found.bad, []);
    assert.ok(found.situations > 30_000, `only ${found.situations} situations`);
    assert.equal(found.steps.reduce((sum, step) => sum + step.situations, 0), found.situations);
    assert.equal(found.steps.reduce((sum, step) => sum + step.endings, 0), found.endings.length);
    situations += found.situations;
  }
  const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
  assert.equal(readme.split(situations.toLocaleString('en-US')).length, 3, `the README should say ${situations}, in both languages`);
});

for (const rule of ruleNames) {
  test(`without ${rule} the search finds the damage it prevents`, async () => {
    const { pieces, trouble } = examples[rule];
    const found = await searchAll(world([rule], { pieces, trouble: trouble ? 1 : 0, kinds: trouble && [trouble] }));
    assert.ok(found.bad.includes(examples[rule].damage), found.bad.join());
  });
}

test('taking steps that nobody can notice first does not change how the day can end', async () => {
  const days = [
    ...[[], ...ruleNames.map(rule => [rule])].map(crossedOut => ({ crossedOut, trouble: 1 })),
    { crossedOut: [], trouble: 2 }, // the search on the page
  ];
  for (const { crossedOut, trouble } of days) for (const pieces of [1, 2]) {
    const [quick, full] = await Promise.all([false, true].map(everyOrder => searchAll(world(crossedOut, { pieces, trouble, everyOrder }))));
    assert.deepEqual(quick.endings.sort(), full.endings.sort());
    assert.ok(quick.situations < full.situations);
  }
});

/** Nothing goes wrong, and the second phone sells only after the first one has finished. */
async function quietDay(program: Program, pieces: number): Promise<Damage | 'no end' | undefined> {
  const day = world([], { program, pieces, trouble: 0 });
  let now = morning(day);
  for (let i = 0; i < 200; i++) {
    const list = moves(day, now);
    if (!list.length) return judge(day, now);
    now = await (list.find(({ event }) => event.what !== 'sell') ?? list[0]).go();
  }
  return 'no end';
}
test('no rule is missing: every other line is needed on a quiet day too, or the book stays right without it', async t => {
  const lines = readLines(toJavaScript(shopSource));
  // Some lines belong to a rule although they stay when it is crossed out: nothing but the rule uses them.
  // For send-again that is the list of unsent sales, and for one-key the two functions at the end.
  const isOwn = (text: string) => text.includes('const unsent =');
  const helpers = lines.findIndex(({ text }) => text.includes('function answerTo'));
  for (const { text, rule } of lines.slice(0, helpers)) if (/(answerTo|remember)\(/.test(text)) assert.equal(rule, 'one-key');

  for (const [i, { text, rule }] of lines.slice(0, helpers).entries()) {
    if (rule || isOwn(text) || !text.trim() || text.startsWith('//')) continue;
    let rest: Program;
    try {
      rest = program(lines.filter((_, n) => n !== i).map(line => line.text).join('\n'), shopTables);
      if (await quietDay(rest, 1) || await quietDay(rest, 2)) continue;
    } catch { continue; } // the code doesn't run at all without this line
    const tooLong = ({ situations }: { situations: number }) => assert.ok(situations < 200_000, `The day never ends without: ${text}`);
    for (const day of everyWorld(rest)) assert.deepEqual((await searchAll(day, tooLong)).bad, [], `This line is a rule too: ${text}`);
    t.diagnostic(`the book stays right without: ${text.trim()}`);
  }
});

for (const mistake of mistakes) {
  test(`the search notices a mistake: ${mistake.what.en}`, async () => {
    const code = broken(mistake);
    const endsAsExpected = async (trouble: number, pieces: number) => {
      const day = world([], { program: code, trouble, pieces, everyOrder: true });
      return shortestStory(day, { end: now => judge(day, now) === mistake.finds });
    };
    for (const trouble of [0, 1, 2]) for (const pieces of [2, 1]) if (await endsAsExpected(trouble, pieces)) return;
    assert.fail(`No day ends with a sale that is ${mistake.finds}`);
  });
}

/** One request, on which the database fails at the given statement. Tells what the server still says to it. */
async function failsAt(code: Program, failing: number) {
  let { book } = morning(world([], { program: code }));
  let mine = freshConnection();
  const past: Result[] = [], said: string[] = [];
  for (;;) {
    const next = await code('receive', sales[0], past);
    if (!('call' in next)) return { said, after: said.slice(failing + 1), answered: 'ended' in next, open: mine.open };
    if (next.call.op !== 'sql') throw new Error('The server only talks to the database');
    const { text, values } = next.call;
    said.push(text);
    if (said.length - 1 === failing) {
      mine = { ...mine, failed: mine.open };
      past.push({ error: '57014' }); // query_canceled
      continue;
    }
    const step = run(book, mine, text, values);
    ({ book, mine } = step);
    past.push(step.outcome);
  }
}
test('a failed statement ends the transaction, and the phone gets no answer', async () => {
  const { said } = await failsAt(shop(), Infinity);
  assert.equal(said.at(-1), 'commit');
  for (let i = 0; i < said.length; i++) assert.deepEqual(await failsAt(shop(), i), { said: [...said.slice(0, i + 1), 'rollback'], after: ['rollback'], answered: false, open: false });

  const careless = program(toJavaScript(shopSource.replace('    await sql`rollback`; // rule: all-or-nothing\n', '')), shopTables);
  for (let i = 1; i < said.length - 1; i++) assert.equal((await failsAt(careless, i)).open, true, 'without the rollback the connection goes back with its transaction open');
});

test('a sale that fails every time leaves nothing in the book, and its phone sends it for ever', async () => {
  const mixedUp = shopSource.replace('${sale.item}, ${sale.customer}', '${sale.customer}, ${sale.item}');
  const code = program(toJavaScript(mixedUp), shopTables);
  const { said, answered, open } = await failsAt(code, Infinity);
  assert.match(said.at(-2)!, /^insert into sales/); // the tables know no such item and no such customer
  assert.deepEqual([said.at(-1), answered, open], ['rollback', false, false]);
  assert.equal(await quietDay(code, 2), 'no end');
});

test('no rule here saves a sale that exists only on a lost phone', async () => {
  const found = await searchAll(world([], { kinds: ['phone lost'] }));
  assert.deepEqual(found.bad, ['lost']);
  const { world: day, steps, damage } = await lostPhone(shop());
  check(tell(day, steps, damage), 'a lost phone');
});

test('the judge notices each kind of damage by itself', () => {
  const day = world([], { pieces: 2 });
  const sold = (shown: string, rows: number, pieces: number, owes: number): Situation => {
    const now = morning(day);
    now.phones[0] = { ...now.phones[0], sold: true, shown };
    const [{ key, item, customer, price }] = sales;
    return { ...now, book: { ...now.book, sales: Array(rows).fill({ key, item, customer, price }), stock: { shirt: pieces }, customers: { ...now.book.customers, first: owes } } };
  };
  assert.equal(judge(day, sold('recorded', 1, 1, 100)), undefined);
  assert.equal(judge({ ...day, pieces: 0 }, sold('sold out', 0, 0, 0)), undefined);
  assert.equal(judge(day, sold('sold out', 0, 2, 0)), 'refused too early');
  assert.equal(judge(day, sold('recorded', 0, 2, 0)), 'lost');
  assert.equal(judge(day, sold('sold', 0, 2, 0)), 'lost');
  assert.equal(judge(day, sold('recorded', 2, 0, 200)), 'twice');
  assert.equal(judge(day, sold('sold out', 1, 1, 100)), 'refused but written');
  assert.equal(judge(day, sold('recorded', 1, 2, 100)), 'half');
  assert.equal(judge(day, sold('recorded', 1, 1, 0)), 'half');
  for (const slip of [{ item: 'trousers' }, { customer: 'second' }, { price: 0 }]) {
    const now = sold('recorded', 1, 1, 100);
    assert.equal(judge(day, { ...now, book: { ...now.book, sales: [{ ...now.book.sales[0], ...slip }] } }), 'wrong');
  }
  assert.equal(judge(day, sold(sales[0].key, 1, 1, 100)), 'wrong');
  const both = sold('recorded', 1, -1, 100);
  both.phones[1] = { ...both.phones[1], sold: true, shown: 'recorded' };
  const { key, item, customer, price } = sales[1];
  both.book = { ...both.book, sales: [...both.book.sales, { key, item, customer, price }], customers: { first: 100, second: price } };
  assert.equal(judge({ ...day, pieces: 1 }, both), 'oversold');
});

test('the browser runs the same lines that the page shows', () => {
  const { code, tables } = shopLines();
  assert.deepEqual([...code, ...tables].map(line => line.rule), [...readLines(shopSource), ...readLines(shopTables)].map(line => line.rule));
  assert.equal([...readLines(shopSource), ...readLines(shopTables)].filter(line => line.rule).length, 11);
});

test('crossing a rule out deletes its lines and nothing else', () => {
  const all = readLines(shopSource);
  for (const rule of ruleNames) {
    const left = withoutRules(shopSource, [rule]).split('\n');
    assert.deepEqual(left, all.filter(line => line.rule !== rule).map(line => line.text));
    assert.ok(left.length < all.length);
  }
});

/** What a sentence says must be what the model did. */
function check(story: Story, about: string) {
  let before: Scene = story.start;
  for (const { text, phone, after } of story.beats) {
    const where = `${about}: ${text.en}`;
    assert.match(text.ko, /[가-힣]/, where);
    const written = after.rows.length - before.rows.length;
    if (/writes (the sale|[AB]’s sale) in the book|writes [AB]’s sale and takes|in the book again/.test(text.en)) assert.equal(written, 1, where);
    if (/writes nothing|refuses|has to wait|starts|stops/.test(text.en)) assert.deepEqual({ ...after, phones: 0 }, { ...before, phones: 0 }, where);
    if (/takes the (same )?shirt/.test(text.en)) assert.equal(after.pieces, before.pieces - 1, where);
    if (/shows “Recorded”/.test(text.en)) assert.equal(after.phones[phone].shown, 'recorded', where);
    if (/shows “Sold out”/.test(text.en)) assert.deepEqual([before.phones[phone].shown, after.phones[phone].shown], ['sold', 'sold out'], where);
    if (/forgets it/.test(text.en)) assert.ok(before.phones[phone].saved || after.phones[phone].shown === 'sold', where);
    if (/forgets it/.test(text.en)) assert.ok(!after.phones[phone].saved, where);
    if (/has to wait/.test(text.en)) assert.ok(story.beats.some(beat => beat.phone !== phone), where);
    if (/saves the sale/.test(text.en)) assert.ok(after.phones[phone].saved, where);
    if (/on its disk/.test(text.en)) assert.ok(before.phones[phone].saved, where);
    if (/no trace/.test(text.en)) assert.ok(!before.phones[phone].saved, where);
    if (/only in its memory|without saving/.test(text.en)) assert.ok(!after.phones[phone].saved, where);
    const shelf = /shelf (?:still )?says (\d)/.exec(text.en);
    if (shelf) assert.equal(before.pieces, Number(shelf[1]), where);
    before = after;
  }
  const said = `${story.end.title.en} ${story.end.text.en}`;
  const { rows, pieces, owes } = before;
  if (/Two in the book/.test(said)) assert.equal(rows.filter(row => row === rows[0]).length, 2, about);
  if (/None in the book/.test(said)) assert.equal(rows.length, 0, about);
  const stillSold = /Phone ([AB]) still says “Sold”/.exec(said);
  if (stillSold) assert.deepEqual([before.phones['AB'.indexOf(stillSold[1])].shown, rows.includes('AB'.indexOf(stillSold[1]))], ['sold', false], about);
  if (/server refused it/.test(said)) assert.equal(pieces, 0, about);
  if (/second phone had already said “Sold”/.test(said)) assert.ok(story.beats.some(({ after }) => after.phones[1].shown === 'sold') && before.phones[1].shown === 'sold out', about);
  if (/One in the book|one sale in the book/.test(said)) assert.equal(rows.length, 1, about);
  if (/owes double/.test(said)) assert.equal(Math.max(...owes), 200, about);
  if (/debt still say one/.test(said)) assert.deepEqual([pieces, Math.max(...owes)], [1, 100], about);
  if (/owes nothing/.test(said)) assert.equal(Math.max(...owes), 0, about);
  if (/debt match/.test(said)) assert.deepEqual([pieces, Math.max(...owes)], [1, 100], about);
  if (/shelf says −1/.test(said)) assert.equal(pieces, -1, about);
}

test('every way of crossing rules out ends badly, and the page tells it as it happened', async () => {
  for (const choice of everyChoice()) for (const last of choice.length ? choice : [undefined]) {
    const order = [...choice.filter(rule => rule !== last), ...(last ? [last] : [])];
    const bad = await badRun(shop(choice), order);
    if (!last) { assert.equal(bad, undefined); continue; }
    assert.ok(bad, `no bad ending without ${order}`);
    check(tell(bad.world, bad.steps, bad.damage), `without ${order}`);
  }
});

test('with the rules in place, the same accidents end well', async () => {
  for (const rule of ruleNames) {
    const { world: day, steps } = await goodRun(shop(), rule);
    const story = tell(day, steps);
    assert.equal(story.end.good, true);
    check(story, `with ${rule}`);
  }
});

test('stories exist for every accident that can hurt', async () => {
  for (const rule of ruleNames) for (const pieces of [1, 2]) for (const trouble of troubles) {
    const day = world([rule], { pieces, kinds: [trouble], everyOrder: true });
    const { bad } = await searchAll({ ...day, everyOrder: false });
    if (!bad.length) continue;
    for (const damage of bad) check(tell(day, (await shortestStory(day, { end: now => judge(day, now) === damage }))!, damage), `${rule}, ${trouble}, ${damage}`);
  }
});

test('the table of rules and accidents, and a day behind every cell of it', async () => {
  const inWords = async (missing?: Rule) => {
    const program = shop(missing ? [missing] : []);
    const cells = await rowFor(program, missing);
    for (const cell of cells) {
      const { world: day, steps, damage } = await dayBehind(program, cell);
      const about = `${missing ?? 'every rule'}, ${cell.accident}`;
      assert.equal(damage, cell.damage, about);
      check(tell(day, steps, damage), about);
      if (cell.accident !== 'none') assert.ok(steps.some(({ event }) => event.what === cell.accident), `${about}: the accident has to happen`);
    }
    return cells.map(cell => cell.damage ?? '');
  };
  // Without an accident, a request lost, an answer lost, a phone that gives up, a phone that dies, a server that stops
  assert.deepEqual(await inWords(), ['', '', '', '', '', '']);
  assert.deepEqual(await inWords('save-first'), ['', '', '', '', 'lost', '']);
  assert.deepEqual(await inWords('send-again'), ['', 'lost', 'lost', 'lost', 'lost', 'lost']);
  assert.deepEqual(await inWords('one-key'), ['', '', 'twice', 'twice', 'twice', 'twice']);
  assert.deepEqual(await inWords('all-or-nothing'), ['oversold', 'oversold', 'oversold', 'oversold', 'oversold', 'half']);
  assert.deepEqual(await inWords('one-at-a-time'), Array(6).fill('oversold'));
});

test('without the lock, the unique key in the table still keeps a sale from being written twice', async () => {
  const found = await searchAll(world(['one-at-a-time'], { pieces: 2, trouble: 2 }));
  assert.deepEqual(found.bad, []);

  // Without the lock and without the unique key, two copies of a sale both look, find nothing, and both write.
  const code = program(toJavaScript(withoutRules(shopSource, ['one-at-a-time'])), withoutRules(shopTables, ['one-key']));
  assert.ok((await searchAll(world([], { program: code, pieces: 2 }))).bad.includes('twice'));
});

test('two sales to the same customer end well too', async () => {
  const sameCustomer = sales.map(sale => ({ ...sale, customer: 'first' }));
  for (const pieces of [1, 2]) assert.deepEqual((await searchAll(world([], { sales: sameCustomer, pieces, trouble: 2 }))).bad, []);
  assert.ok((await searchAll(world(['all-or-nothing'], { sales: sameCustomer, pieces: 2, kinds: ['server stops'] }))).bad.includes('half'));
});

test('three screens agree about what a customer owes, whatever was typed in first', async () => {
  const code = (crossedOut: string[]): CreditCode => creditCode(toJavaScript(withoutRules(creditSource, crossedOut)));
  const paidFirst: [keyof CreditCode, number][] = [['payAhead', 100], ['addOldDebt', 300]];
  const debtFirst = [...paidFirst].reverse();
  for (const events of [paidFirst, debtFirst]) assert.deepEqual(await screensAfter(code([]), events), { card: 200, checkout: 0, list: 200 });

  const before = code(['oldest-debt-first']);
  assert.deepEqual(await screensAfter(before, debtFirst, false), { card: 200, checkout: 0, list: 200 }); // this order always worked
  assert.deepEqual(await screensAfter(before, paidFirst, false), { card: 200, checkout: 100, list: 300 }); // the bug
  assert.deepEqual(await screensAfter(before, paidFirst, true), { card: 200, checkout: 0, list: 300 }); // after the first fix
});
