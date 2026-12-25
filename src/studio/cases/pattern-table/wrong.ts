// Real code, twelve one-spot changes and seven tests. Whatever is on the screen is what runs.
// The changes are the ones the course's own script (check/build-data.js) tries on this pattern.
import { uniqueTests } from '../../demo-models.ts';

export const LINES = [
  'function firstUniqueIndex(text) {',
  '  const counts = new Map();',
  '  for (const char of text) {',
  '    counts.set(char, (counts.get(char) ?? 0) + 1);',
  '  }',
  '  for (let i = 0; i < text.length; i++) {',
  '    if (counts.get(text[i]) === 1) return i;',
  '  }',
  '  return -1;',
  '}',
];
/** `after` finds the spot: the change starts right behind it. Line numbers count from 1. */
export interface Change { line: number; after: string; from: string; to: string; symbol: string; kept: boolean }
export const CHANGES: Change[] = [
  { line: 4, after: '(counts.', from: 'get', to: 'has', symbol: 'has', kept: false },
  { line: 4, after: '?? ', from: '0', to: '1', symbol: '1', kept: true },
  { line: 4, after: '?? 0)', from: ' + 1', to: '', symbol: '+ 1', kept: true },
  { line: 4, after: '?? 0) ', from: '+', to: '-', symbol: '− 1', kept: true },
  { line: 6, after: 'i = ', from: '0', to: '1', symbol: '1', kept: true },
  { line: 6, after: 'i ', from: '<', to: '<=', symbol: '<=', kept: false },
  { line: 6, after: 'text.length', from: '', to: ' - 1', symbol: '− 1', kept: true },
  { line: 7, after: 'counts.', from: 'get', to: 'has', symbol: 'has', kept: true },
  { line: 7, after: 'text[', from: 'i', to: 'i - 1', symbol: 'i − 1', kept: true },
  { line: 7, after: 'text[i]) ', from: '===', to: '!==', symbol: '!==', kept: true },
  { line: 7, after: '=== ', from: '1', to: '0', symbol: '0', kept: true },
  { line: 9, after: 'return ', from: '-1', to: '0', symbol: '0', kept: true },
];
export interface Spot { before: string; mark: string; behind: string }
/** One line with its change made, cut in three so that the change can be marked. */
export function changedLine({ line, after, from, to }: Change): Spot {
  const text = LINES[line - 1];
  const at = text.lastIndexOf(after + from) + after.length;
  if (at < after.length) throw new Error(`no spot on line ${line}`);
  return { before: text.slice(0, at), mark: to, behind: text.slice(at + from.length) };
}
export function codeWith(change?: Change) {
  if (!change) return LINES.join('\n');
  const { before, mark, behind } = changedLine(change);
  return LINES.map((line, n) => n === change.line - 1 ? before + mark + behind : line).join('\n');
}
export interface Result { text: string; expected: number; got: number; ok: boolean }
export function runTests(change?: Change): Result[] {
  const run: (text: string) => number = new Function(`'use strict';\n${codeWith(change)}\nreturn firstUniqueIndex;`)();
  return uniqueTests.map(([text, expected]) => { const got = run(text); return { text, expected, got, ok: got === expected }; });
}
