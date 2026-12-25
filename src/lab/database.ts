// A very small stand-in for PostgreSQL. It knows the statements in shop.ts and nothing else.
//
// It copies the behaviour the rules depend on:
// - outside a transaction, every statement is saved the moment it runs;
// - inside one, nobody else sees the changes before commit, and they vanish if the server stops;
// - a changed row, a new unique key and an advisory lock make other transactions wait until this one ends.
//
// postgres.check.ts plays the same runs on a real PostgreSQL and compares every answer and every table.
import type { Answer, Value } from './types.ts';

export interface Book {
  stock: Record<string, number>;
  customers: Record<string, number>;
  sales: { key: string; item: string; customer: string; price: number }[];
  answers: { key: string; answer: Answer }[];
  uniqueKey: boolean; // shop.sql gives the answers a primary key
}

type Written =
  | { sale: Book['sales'][number] }
  | { answer: Book['answers'][number] }
  | { stock: string; by: number }
  | { customer: string; by: number };

/** One connection: what its open transaction has changed so far, and what it makes others wait for. */
export interface Connection {
  open: boolean;
  failed: boolean;
  written: Written[];
  holds: string[];
}
export const freshConnection = (): Connection => ({ open: false, failed: false, written: [], holds: [] });

export type Outcome = { value: Record<string, Value>[] } | { error: string };

interface Statement {
  holds?: (book: Book, ...values: any[]) => string | undefined;
  rows?: (book: Book, ...values: any[]) => Record<string, Value>[];
  writes?: (...values: any[]) => Written;
  refuses?: (book: Book, ...values: any[]) => string | undefined;
}

const statements: Record<string, Statement> = {
  'select pg_advisory_xact_lock(?)': { holds: (_book, shop) => `shop ${shop}` },
  'select answer from answers where key = ?': {
    rows: (book, key) => book.answers.filter(row => row.key === key).map(({ answer }) => ({ answer })),
  },
  'select pieces from stock where item = ?': {
    rows: (book, item) => (item in book.stock ? [{ pieces: book.stock[item] }] : []),
  },
  'insert into answers (key, answer) values (?, ?)': {
    holds: (book, key) => (book.uniqueKey ? `key ${key}` : undefined),
    refuses: (book, key) => (book.uniqueKey && book.answers.some(row => row.key === key) ? '23505' : undefined), // unique_violation
    writes: (key, answer) => ({ answer: { key, answer } }),
  },
  'insert into sales (key, item, customer, price) values (?, ?, ?, ?)': {
    refuses: (book, _key, item, customer) => (item in book.stock && customer in book.customers ? undefined : '23503'), // foreign_key_violation
    writes: (key, item, customer, price) => ({ sale: { key, item, customer, price } }),
  },
  'update stock set pieces = pieces - 1 where item = ?': {
    holds: (_book, item) => `stock ${item}`,
    writes: item => ({ stock: item, by: -1 }),
  },
  'update customers set owes = owes + ? where id = ?': {
    holds: (_book, _price, customer) => `customer ${customer}`,
    writes: (price, customer) => ({ customer, by: price }),
  },
};

function write(book: Book, written: Written): Book {
  if ('sale' in written) return { ...book, sales: [...book.sales, written.sale] };
  if ('answer' in written) return { ...book, answers: [...book.answers, written.answer] };
  if ('stock' in written) return { ...book, stock: { ...book.stock, [written.stock]: book.stock[written.stock] + written.by } };
  return { ...book, customers: { ...book.customers, [written.customer]: book.customers[written.customer] + written.by } };
}

function known(text: string): Statement {
  const statement = statements[text];
  if (!statement) throw new Error(`The model does not know this statement: ${text}`);
  return statement;
}

/** What this statement must wait for: a lock, a row or a key that another open transaction holds. */
export function waitsFor(book: Book, text: string, values: Value[], others: Connection[]): string | undefined {
  if (text === 'begin' || text === 'commit' || text === 'rollback') return undefined;
  const needed = known(text).holds?.(book, ...values);
  return needed && others.some(other => other.holds.includes(needed)) ? needed : undefined;
}

/** Runs one statement. Returns new copies, because the search keeps every earlier situation. */
export function run(book: Book, mine: Connection, text: string, values: Value[]): { book: Book; mine: Connection; outcome: Outcome } {
  const done: Outcome = { value: [] };
  if (text === 'begin') return { book, mine: { ...freshConnection(), open: true }, outcome: done };
  if (text === 'rollback') return { book, mine: freshConnection(), outcome: done };
  if (text === 'commit') return { book: mine.failed ? book : mine.written.reduce(write, book), mine: freshConnection(), outcome: done };

  const statement = known(text);
  if (mine.failed) return { book, mine, outcome: { error: '25P02' } }; // in_failed_sql_transaction
  const seen = mine.written.reduce(write, book); // its own changes, and only what others have committed
  const error = statement.refuses?.(seen, ...values);
  // PostgreSQL drops the changes and lets go of the locks at the error, not at the rollback.
  if (error) return { book, mine: { ...freshConnection(), open: mine.open, failed: mine.open }, outcome: { error } };

  const written = statement.writes?.(...values);
  const outcome: Outcome = { value: statement.rows?.(seen, ...values) ?? [] };
  if (!mine.open) return { book: written ? write(book, written) : book, mine, outcome };

  const held = statement.holds?.(book, ...values);
  return {
    book,
    outcome,
    mine: {
      ...mine,
      written: written ? [...mine.written, written] : mine.written,
      holds: held && !mine.holds.includes(held) ? [...mine.holds, held] : mine.holds,
    },
  };
}
