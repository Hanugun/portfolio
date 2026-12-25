// Is the small stand-in in database.ts honest? These checks ask a real PostgreSQL.
// Run them with: npm run test:postgres (needs psql and a running server, see PGHOST, PGPORT and PGUSER)
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve as inProject } from 'node:path';
import test, { after, before } from 'node:test';
import { freshConnection, run, waitsFor } from './database.ts';
import { sales } from './day.ts';
import { Connection } from './psql.ts';
import { ruleNames, type Rule } from './rules.ts';
import { receive } from './shop.ts';
import { creditTables, shop, tables } from './source.ts';
import { addOldDebt, payAhead } from './credit.ts';
import type { Sale, Value } from './types.ts';
import { isBlocked, isQuiet, morning, moves, troubles, type Situation, type World } from './world.ts';

const schema = `rules_${process.pid}`;
let main: Connection;
before(async () => {
  main = new Connection(schema);
  const { value } = (await main.run('show server_version')) as { value: { server_version: string }[] };
  console.log(`PostgreSQL ${value[0].server_version}`);
});
after(async () => {
  await Promise.all([...opened].map(connection => connection.kill()));
  await main.run(`drop schema if exists ${schema} cascade`);
  await main.close();
});

const opened = new Set<Connection>();
const idle: Connection[] = [];
function connect(): Connection {
  const connection = idle.pop() ?? new Connection(schema);
  opened.add(connection);
  return connection;
}

async function morningTables(crossedOut: Rule[], pieces: number) {
  await main.run(`drop schema if exists ${schema} cascade`);
  await main.run(`create schema ${schema}`);
  for (const statement of tables(crossedOut).replace(/--.*$/gm, '').split(';')) if (statement.trim()) await expectDone(statement.trim());
  await expectDone('insert into stock values (?, ?)', ['shirt', pieces]);
  for (const { customer } of sales) await expectDone('insert into customers (id) values (?)', [customer]);
}
async function expectDone(text: string, values: (string | number)[] = []) {
  const outcome = await main.run(text, values);
  if ('error' in outcome) assert.fail(`${text} gave ${outcome.error}`);
  return outcome.value;
}
const readBook = async () => ({
  stock: await expectDone('select item, pieces from stock'),
  customers: await expectDone('select id, owes from customers order by id'),
  sales: await expectDone('select key, item, customer, price from sales order by key'),
  answers: await expectDone('select key, answer from answers order by key'),
});
const modelBook = ({ book }: Pick<Situation, 'book'>) => ({
  stock: Object.entries(book.stock).map(([item, pieces]) => ({ item, pieces })),
  customers: Object.entries(book.customers).map(([id, owes]) => ({ id, owes })),
  sales: [...book.sales].sort((a, b) => a.key.localeCompare(b.key)),
  answers: [...book.answers].sort((a, b) => a.key.localeCompare(b.key)),
});

/** Different numbers on every call, but the same ones every time the checks run. */
function dice(seed: number) {
  return (sides: number) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % sides;
  };
}

/** Plays one random day in the model and on PostgreSQL side by side. */
async function playBoth(crossedOut: Rule[], seed: number): Promise<{ statements: number; waits: number }> {
  const connections = new Map<string, Connection>();
  try {
    return await play(crossedOut, seed, connections);
  } finally {
    // Only a day that went wrong still has connections here. Their locks would hold up the next day.
    await Promise.all([...connections.values()].map(connection => connection.kill()));
  }
}

async function play(crossedOut: Rule[], seed: number, connections: Map<string, Connection>) {
  const roll = dice(seed);
  const world: World = { program: shop(crossedOut), sales, pieces: 1 + (seed % 2), trouble: 2, everyOrder: true };
  await morningTables(crossedOut, world.pieces);
  const nameOf = ({ phone, copy }: { phone: number; copy: number }) => `${phone} ${copy}`;
  const seenWaiting = new Set<string>();
  let statements = 0;

  let now = morning(world);
  for (;;) {
    const list = moves(world, now);
    if (!list.length) break;
    for (const [i, request] of now.requests.entries()) {
      const id = nameOf(request);
      if (!isBlocked(now, i) || seenWaiting.has(id)) continue;
      // The model says that this statement has to wait. PostgreSQL must not answer it either.
      seenWaiting.add(id);
      const { next } = request.task;
      if (!('call' in next) || next.call.op !== 'sql') throw new Error('Only a statement can wait');
      const connection = connections.get(id)!;
      await connection.run('savepoint probe');
      await connection.run("set local lock_timeout = '40ms'");
      assert.deepEqual(await connection.run(next.call.text, next.call.values), { error: '55P03' }, `should wait: ${next.call.text}`);
      await connection.run('rollback to savepoint probe');
    }
    let choice = roll(list.length);
    if ((troubles as readonly string[]).includes(list[choice].event.what)) choice = roll(list.length); // accidents are rarer
    const { event, go } = list[choice];
    if (event.what === 'arrive') connections.set(nameOf(event), connect());
    if (event.what === 'server stops') {
      await Promise.all([...connections.values()].map(connection => connection.kill()));
      connections.clear();
      // Wait until PostgreSQL has noticed and rolled their transactions back.
      while ((await expectDone("select count(*) as n from pg_stat_activity where application_name = ? and state like 'idle in transaction%'", [schema]))[0].n) await new Promise(resolve => setTimeout(resolve, 5));
    }
    if (event.what === 'sql') {
      const id = nameOf(event);
      const request = now.requests.find(item => nameOf(item) === id)!;
      const { call } = request.task.next as { call: { text: string; values: (string | number)[] } };
      const real = await connections.get(id)!.run(call.text, call.values);
      if (!call.text.startsWith('select pg_advisory')) assert.deepEqual(real, event.error ? { error: event.error } : { value: event.rows }, call.text);
      statements++;
    }
    now = await go();
    for (const [id, connection] of connections) if (!now.requests.some(request => nameOf(request) === id)) {
      connections.delete(id);
      idle.push(connection);
    }
  }
  assert.ok(isQuiet(now) && now.phones.every(phone => phone.sold));
  assert.deepEqual(await readBook(), modelBook(now));
  return { statements, waits: seenWaiting.size };
}

const all = { days: 0, statements: 0, waits: 0 };
for (const crossedOut of [[], ...ruleNames.map(rule => [rule])]) {
  test(`${crossedOut.length ? `without ${crossedOut}` : 'with every rule'}: random days end the same in the model and in PostgreSQL`, async t => {
    const days = Number(process.env.DAYS ?? 100);
    let statements = 0;
    let waits = 0;
    for (let seed = 1; seed <= days; seed++) {
      const played = await playBoth(crossedOut, seed).catch(error => { throw new Error(`Day ${seed}: ${error.message}`, { cause: error }); });
      statements += played.statements;
      waits += played.waits;
    }
    assert.ok(statements > days * 4, `only ${statements} statements were played`);
    all.days += days; all.statements += statements; all.waits += waits;
    t.diagnostic(`${days} days, ${statements} statements, ${waits} times one sale had to wait for another`);
  });
}

test('the page tells the numbers of this run', { skip: process.env.DAYS !== undefined }, () => {
  const file = inProject('src/lab/postgres-run.json');
  if (process.env.SAVE) writeFileSync(file, `${JSON.stringify(all)}\n`);
  assert.deepEqual(all, JSON.parse(readFileSync(file, 'utf8')), 'Run the checks once with SAVE=1 to update the page');
});

test('a transaction in which one statement failed saves nothing, in the model and in PostgreSQL', async () => {
  await morningTables([], 1);
  const { key, item } = sales[0];
  let { book } = morning({ program: shop(), sales, pieces: 1, trouble: 0 });
  let mine = freshConnection();
  const statements: [text: string, ...values: Value[]][] = [
    ['insert into answers (key, answer) values (?, ?)', key, 'recorded'],
    ['begin'],
    ['update stock set pieces = pieces - 1 where item = ?', item],
    ['insert into answers (key, answer) values (?, ?)', key, 'recorded'], // the key is taken
    ['select pieces from stock where item = ?', item], // refused, because the transaction has failed
    ['commit'], // rolls back instead
    ['select pieces from stock where item = ?', item],
    ['begin'],
    ['update stock set pieces = pieces - 1 where item = ?', item],
    ['insert into sales (key, item, customer, price) values (?, ?, ?, ?)', key, item, 'nobody', 100], // there is no such customer
    ['commit'],
    ['select pieces from stock where item = ?', item],
    ['select pieces from stock where item = ?', 'trousers'], // and no such item
  ];
  for (const [text, ...values] of statements) {
    const step = run(book, mine, text, values);
    ({ book, mine } = step);
    assert.deepEqual(await main.run(text, values), step.outcome, text);
  }
  assert.equal(book.stock[item], 1);
  assert.deepEqual(await readBook(), modelBook({ book }));
});

test('a sale to a customer who is not in the table is refused as a whole', async () => {
  await morningTables([], 1);
  await assert.rejects(receive(main.sql, { ...sales[0], customer: 'nobody' }), { code: '23503' });
  const book = await readBook();
  assert.deepEqual([book.sales, book.answers, book.stock], [[], [], [{ item: 'shirt', pieces: 1 }]]);
});

test('a refused sale lets go of its locks at the error, not at the rollback, in the model and in PostgreSQL', async () => {
  await morningTables([], 2);
  const { shop: place, key, item } = sales[0];
  const lock: Value[] = ['select pg_advisory_xact_lock(?)', place], take: Value[] = ['update stock set pieces = pieces - 1 where item = ?', item];
  const [a, b] = [connect(), connect()];
  let { book } = morning({ program: shop(), sales, pieces: 2, trouble: 0 });
  let mine = freshConnection();
  async function onBoth([text, ...values]: Value[]) {
    const step = run(book, mine, String(text), values);
    ({ book, mine } = step);
    assert.deepEqual(await a.run(String(text), values), step.outcome, String(text));
  }
  for (const statement of [['begin'], lock, take]) await onBoth(statement);
  for (const [text, ...values] of [lock, take]) assert.ok(waitsFor(book, String(text), values, [mine]), 'B would have to wait now');
  await onBoth(['insert into sales (key, item, customer, price) values (?, ?, ?, ?)', key, item, 'nobody', 100]);
  // A is still in its transaction, and B doesn't have to wait any more. If it did, PostgreSQL would stop it after 3 seconds with an error.
  await b.run('begin');
  for (const [text, ...values] of [lock, take]) {
    assert.equal(waitsFor(book, String(text), values, [mine]), undefined);
    assert.deepEqual(await b.run(String(text), values), { value: [] }, String(text));
  }
  for (const connection of [a, b]) await connection.run('rollback');
  idle.push(a, b);
});

const freshSale = (customer: string): Sale => ({ ...sales[0], key: crypto.randomUUID(), customer });

test('one sale sent on 20 connections at once is written once', async () => {
  await morningTables([], 5);
  const sale = freshSale('first');
  const connections = Array.from({ length: 20 }, connect);
  const answers = await Promise.all(connections.map(({ sql }) => receive(sql, sale)));
  idle.push(...connections);
  assert.deepEqual(answers, Array(20).fill('recorded'));
  const book = await readBook();
  assert.equal(book.sales.length, 1);
  assert.deepEqual(book.stock, [{ item: 'shirt', pieces: 4 }]);
  assert.equal(book.customers[0].owes, 100);
});

test('20 phones and 5 shirts: 5 sales are written and 15 are refused', async () => {
  await morningTables([], 5);
  const connections = Array.from({ length: 20 }, connect);
  const answers = await Promise.all(connections.map(({ sql }) => receive(sql, freshSale('second'))));
  idle.push(...connections);
  assert.equal(answers.filter(answer => answer === 'recorded').length, 5);
  assert.equal(answers.filter(answer => answer === 'sold out').length, 15);
  const book = await readBook();
  assert.equal(book.sales.length, 5);
  assert.deepEqual(book.stock, [{ item: 'shirt', pieces: 0 }]);
  assert.equal(book.customers[1].owes, 500);
});

/** Starts a statement that has to wait, and comes back once PostgreSQL says that it does. */
async function startsWaiting(connection: Connection, text: string, values: Value[] = []) {
  const outcome = connection.run(text, values);
  while (!(await expectDone("select count(*) as n from pg_stat_activity where application_name = ? and wait_event_type = 'Lock' and query like ?", [schema, `${text.split('?')[0]}%`]))[0].n) await new Promise(resolve => setTimeout(resolve, 5));
  return outcome;
}

test('what the page says about locks and numbers', async t => {
  await t.test('a condition in the update is enough to sell the last shirt only once', async () => {
    await morningTables(['one-at-a-time'], 1);
    const [a, b] = [connect(), connect()];
    const take = 'update stock set pieces = pieces - 1 where item = ? and pieces > 0 returning pieces';
    await a.run('begin');
    await b.run('begin');
    assert.deepEqual(await a.run(take, ['shirt']), { value: [{ pieces: 0 }] });
    const second = startsWaiting(b, take, ['shirt']);
    await new Promise(resolve => setTimeout(resolve, 50));
    await a.run('commit');
    assert.deepEqual(await second, { value: [] }); // it looked at the shelf again after the wait
    await b.run('commit');
    assert.deepEqual((await readBook()).stock, [{ item: 'shirt', pieces: 0 }]);
    idle.push(a, b);
  });

  for (const [level, seen, update] of [['read committed', 0, { value: [] }], ['repeatable read', 1, { error: '40001' }]] as const) {
    await t.test(`in ${level}, a sale that has waited for the lock reads ${seen ? 'the shelf from before the wait' : 'the shelf as it is now'}`, async () => {
      await morningTables([], 1);
      const [a, b] = [connect(), connect()];
      await a.run('begin');
      await a.run('select pg_advisory_xact_lock(1)');
      await b.run(`begin isolation level ${level}`);
      const lock = startsWaiting(b, 'select pg_advisory_xact_lock(1)');
      await new Promise(resolve => setTimeout(resolve, 50));
      await a.run('update stock set pieces = pieces - 1 where item = ?', ['shirt']);
      await a.run('commit');
      await lock;
      assert.deepEqual(await b.run('select pieces from stock where item = ?', ['shirt']), { value: [{ pieces: seen }] });
      assert.deepEqual(await b.run('update stock set pieces = pieces - 1 where item = ?', ['shirt']), update);
      await b.run('rollback');
      idle.push(a, b);
    });
  }

  await t.test('numbers are handed out before the commit, so a phone can miss a change for good', async () => {
    await morningTables([], 1);
    await expectDone('create table changes (number integer generated always as identity primary key, what text not null)');
    const [a, b] = [connect(), connect()];
    const add = 'insert into changes (what) values (?) returning number';
    const after = async (number: Value) => (await expectDone('select number from changes where number > ? order by number', [number])).map(row => row.number);

    await a.run('begin');
    await b.run('begin');
    assert.deepEqual(await a.run(add, ['first']), { value: [{ number: 1 }] });
    assert.deepEqual(await b.run(add, ['second']), { value: [{ number: 2 }] });
    await b.run('commit');
    assert.deepEqual(await after(0), [2]); // the phone now has everything up to 2
    await a.run('commit');
    assert.deepEqual(await after(2), []); // and never hears of number 1

    // With the lock taken first, the second change gets its number after the first is committed.
    await a.run('begin');
    await a.run('select pg_advisory_xact_lock(1)');
    await a.run(add, ['third']);
    await b.run('begin');
    const lock = startsWaiting(b, 'select pg_advisory_xact_lock(1)');
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.deepEqual(await after(2), []);
    await a.run('commit');
    await lock;
    await b.run(add, ['fourth']);
    assert.deepEqual(await after(2), [3]);
    await b.run('commit');
    assert.deepEqual(await after(3), [4]);
    idle.push(a, b);
  });
});

test('20 changes to one customer at once: the credit is spent, and on the oldest debts', async () => {
  await morningTables([], 1);
  for (const statement of creditTables.replace(/--.*$/gm, '').split(';')) if (statement.trim()) await expectDone(statement.trim());
  await expectDone('insert into accounts (customer) values (?)', ['busy']);
  const connections = Array.from({ length: 20 }, connect);
  await Promise.all(connections.map(({ sql }, i) => (i % 2 ? payAhead(sql, 'busy', 100) : addOldDebt(sql, 'busy', 300))));
  idle.push(...connections);
  assert.deepEqual(await expectDone('select credit from accounts'), [{ credit: 0 }]);
  assert.deepEqual((await expectDone('select unpaid from debts order by id')).map(row => row.unpaid), [0, 0, 0, 200, 300, 300, 300, 300, 300, 300]);
});

test('money paid ahead pays the oldest debt, also when the debt is typed in later', async () => {
  await morningTables([], 1);
  for (const statement of creditTables.replace(/--.*$/gm, '').split(';')) if (statement.trim()) await expectDone(statement.trim());
  for (const customer of ['pays first', 'owes first']) await expectDone('insert into accounts (customer) values (?)', [customer]);
  await payAhead(main.sql, 'pays first', 100);
  await addOldDebt(main.sql, 'pays first', 300);
  await addOldDebt(main.sql, 'owes first', 300);
  await payAhead(main.sql, 'owes first', 100);
  assert.deepEqual(await expectDone('select customer, credit, unpaid from accounts join debts using (customer) order by customer'), [
    { customer: 'owes first', credit: 0, unpaid: 200 },
    { customer: 'pays first', credit: 0, unpaid: 200 },
  ]);
});
