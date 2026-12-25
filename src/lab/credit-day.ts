// The bug of November 2026 as a small model: a customer pays ahead, then an old debt is typed in from the paper book.
// Three screens read the same two tables, and before the fix they did not agree.
import type { Sql, Value } from './types.ts';
import { oneLine } from './program.ts';

export interface Accounts {
  credit: number;
  debts: { id: number; unpaid: number }[];
}
export interface Screens {
  card: number; // the customer's page: what they owe in all
  checkout: number; // how much credit the next sale may spend
  list: number; // the list of debts: what is still unpaid
}

/** Knows the statements in credit.ts for one customer and nothing else. */
function smallDatabase(accounts: Accounts): Sql {
  const statements: Record<string, (...values: any[]) => Record<string, Value>[] | void> = {
    begin: () => {},
    commit: () => {},
    rollback: () => { throw new Error('This model never has to take anything back'); },
    'update accounts set credit = credit + ? where customer = ?': amount => { accounts.credit += amount; },
    'update accounts set credit = credit - ? where customer = ?': amount => { accounts.credit -= amount; },
    'insert into debts (customer, unpaid) values (?, ?)': (_, unpaid) => { accounts.debts.push({ id: accounts.debts.length + 1, unpaid }); },
    'select id, unpaid from debts where customer = ? and unpaid > 0 order by id': () => accounts.debts.filter(debt => debt.unpaid > 0).map(debt => ({ ...debt })),
    'select credit from accounts where customer = ? for update': () => [{ credit: accounts.credit }],
    'update debts set unpaid = unpaid - ? where id = ?': (paid, id) => { accounts.debts[id - 1].unpaid -= paid; },
  };
  return async (text, ...values) => {
    const statement = statements[oneLine(text)];
    if (!statement) throw new Error(`The model does not know this statement: ${oneLine(text)}`);
    return statement(...values) ?? [];
  };
}

type Change = (sql: Sql, customer: string, amount: number) => Promise<void>;
export type CreditCode = { payAhead: Change; addOldDebt: Change };
export const creditCode = (javascript: string): CreditCode => new Function(`'use strict';\n${javascript}\nreturn { payAhead, addOldDebt };`)();

/** What the three screens say after these events. The first fix changed only what the checkout offers. */
export async function screensAfter(code: CreditCode, events: [keyof CreditCode, number][], firstFix = true): Promise<Screens> {
  const accounts: Accounts = { credit: 0, debts: [] };
  const sql = smallDatabase(accounts);
  for (const [what, amount] of events) await code[what](sql, 'customer', amount);
  const list = accounts.debts.reduce((sum, debt) => sum + debt.unpaid, 0);
  const { credit } = accounts;
  return { card: list - credit, checkout: firstFix ? Math.max(0, credit - list) : credit, list };
}
