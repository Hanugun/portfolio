// What a phone and the server do with a sale.
// A line marked "rule:" belongs to one of the rules a visitor can cross out.
import type { Answer, Phone, Sale, Sql } from './types.ts';

// The phone

export async function sell(phone: Phone, sale: Sale): Promise<void> {
  await phone.save(sale); // rule: save-first
  await phone.show(sale, 'sold');
  await deliver(phone, sale);
}

async function deliver(phone: Phone, sale: Sale): Promise<void> {
  let answer = await phone.send(sale);
  while (!answer) answer = await phone.send(sale); // rule: send-again
  await phone.show(sale, answer);
  await phone.forget(sale);
}

export async function reopen(phone: Phone): Promise<void> {
  const unsent = await phone.saved();
  for (const sale of unsent) await deliver(phone, sale); // rule: send-again
}

// The server

// sql is one connection, and it stays with this request to the end.
// With a pool, begin and commit could land on two different ones.
export async function receive(sql: Sql, sale: Sale): Promise<Answer> {
  try {
    await sql`begin`; // rule: all-or-nothing
    const answer = await record(sql, sale);
    await sql`commit`; // rule: all-or-nothing
    return answer;
  } catch (error) {
    await sql`rollback`; // rule: all-or-nothing
    throw error;
  }
}

async function record(sql: Sql, sale: Sale): Promise<Answer> {
  await sql`select pg_advisory_xact_lock(${sale.shop})`; // rule: one-at-a-time

  const before = await answerTo(sql, sale.key); // rule: one-key
  if (before) return before; // rule: one-key

  const [shelf] = await sql`select pieces from stock where item = ${sale.item}`;
  const answer = shelf.pieces > 0 ? 'recorded' : 'sold out';
  await remember(sql, sale.key, answer); // rule: one-key
  if (answer === 'sold out') return answer;

  await sql`insert into sales (key, item, customer, price)
    values (${sale.key}, ${sale.item}, ${sale.customer}, ${sale.price})`;
  await sql`update stock set pieces = pieces - 1 where item = ${sale.item}`;
  await sql`update customers set owes = owes + ${sale.price} where id = ${sale.customer}`;
  return answer;
}

async function answerTo(sql: Sql, key: string): Promise<Answer | undefined> {
  const [row] = await sql`select answer from answers where key = ${key}`;
  return row?.answer;
}

async function remember(sql: Sql, key: string, answer: Answer): Promise<void> {
  await sql`insert into answers (key, answer) values (${key}, ${answer})`;
}
