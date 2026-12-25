// What the server does when a customer pays ahead, or when an old debt is typed in from the paper book.
import type { Sql } from './types.ts';

export async function payAhead(sql: Sql, customer: string, amount: number): Promise<void> {
  await change(sql, customer, async () => {
    await sql`update accounts set credit = credit + ${amount} where customer = ${customer}`;
    await settle(sql, customer);
  });
}

export async function addOldDebt(sql: Sql, customer: string, amount: number): Promise<void> {
  await change(sql, customer, async () => {
    await sql`insert into debts (customer, unpaid) values (${customer}, ${amount})`;
    await settle(sql, customer); // rule: oldest-debt-first
  });
}

async function settle(sql: Sql, customer: string): Promise<void> {
  let credit = await creditOf(sql, customer);
  const debts = await sql`select id, unpaid from debts where customer = ${customer} and unpaid > 0 order by id`;
  for (const debt of debts) {
    const paid = Math.min(credit, debt.unpaid);
    if (!paid) break;
    credit -= paid;
    await sql`update debts set unpaid = unpaid - ${paid} where id = ${debt.id}`;
    await sql`update accounts set credit = credit - ${paid} where customer = ${customer}`;
  }
}

/** One transaction, and one change to a customer's account at a time. */
async function change(sql: Sql, customer: string, work: () => Promise<void>): Promise<void> {
  await sql`begin`;
  try {
    await creditOf(sql, customer);
    await work();
    await sql`commit`;
  } catch (error) {
    await sql`rollback`;
    throw error;
  }
}

/** Reads the credit and keeps the account locked until the transaction ends. */
async function creditOf(sql: Sql, customer: string): Promise<number> {
  const [{ credit }] = await sql`select credit from accounts where customer = ${customer} for update`;
  return credit;
}
