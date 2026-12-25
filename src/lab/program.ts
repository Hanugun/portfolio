// Runs the shop's code one call at a time, and can stop it between any two calls.
//
// Where the code has got to depends only on the answers it has been given so far. So a position is a list of
// past results. To move on, the code is run again from its start with one more result. That makes it possible to
// go back to any earlier moment and try something else, which the search needs.
import type { Phone, Sale, Sql, Value } from './types.ts';
import type { Outcome } from './database.ts';

export type Name = 'sell' | 'reopen' | 'receive';
export type Call = { op: 'save' | 'saved' | 'forget' | 'send' } | { op: 'show'; text?: string } | { op: 'sql'; text: string; values: Value[] };
export type Result = { value?: unknown } | Extract<Outcome, { error: string }>;
/** What the code does next: it makes a call, it ends, or a database error stops it. */
export type Next = { call: Call } | { ended: unknown } | { stopped: string };
export interface Program {
  (name: Name, sale: Sale, past: Result[]): Promise<Next>;
  uniqueKey: boolean; // the tables let every key in only once
}

type Ask = (call: Call) => Promise<any>;
const phoneFor = (ask: Ask): Phone => ({
  save: () => ask({ op: 'save' }),
  saved: () => ask({ op: 'saved' }),
  forget: () => ask({ op: 'forget' }),
  show: (_, text) => ask({ op: 'show', text }),
  send: () => ask({ op: 'send' }),
});
const sqlFor = (ask: Ask): Sql => (text, ...values) => ask({ op: 'sql', text: oneLine(text), values });
/** insert into sales (...) values (?, ?, ?, ?) */
export const oneLine = (text: TemplateStringsArray) => text.join('?').replace(/\s+/g, ' ');

export function program(javascript: string, tables: string): Program {
  const code: Record<Name, (tool: unknown, sale: Sale) => Promise<unknown>> = new Function(
    `'use strict';\n${javascript}\nreturn { sell, reopen, receive };`,
  )();
  const seen = new Map<string, Promise<Next>>();
  const play = (name: Name, sale: Sale, past: Result[]) => {
    const position = JSON.stringify([name, sale.key, past]);
    let next = seen.get(position);
    if (!next) seen.set(position, (next = playUntilNextCall(code[name], name, sale, past)));
    return next;
  };
  return Object.assign(play, { uniqueKey: tables.includes('alter table answers add primary key (key)') });
}

function playUntilNextCall(code: (tool: unknown, sale: Sale) => Promise<unknown>, name: Name, sale: Sale, past: Result[]): Promise<Next> {
  return new Promise((resolve, reject) => {
    let told = 0;
    const ask: Ask = call => {
      if (told === past.length) {
        resolve({ call });
        return new Promise(() => {}); // stays here; this copy of the code is thrown away
      }
      const result = past[told++];
      return 'error' in result ? Promise.reject(new DatabaseError(result.error)) : Promise.resolve(result.value);
    };
    code(name === 'receive' ? sqlFor(ask) : phoneFor(ask), sale).then(
      ended => resolve({ ended }),
      error => (error instanceof DatabaseError ? resolve({ stopped: error.message }) : reject(error)),
    );
  });
}

class DatabaseError extends Error {}
