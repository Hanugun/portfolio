// Reads the shop's code from the disk, for the tests and for the build. The page shows these files and runs them.
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { resolve } from 'node:path';
import { program, type Program } from './program.ts';
import { readLines, withoutRules, type Rule, type ShopLines } from './rules.ts';

const read = (name: string) => readFileSync(resolve('src/lab', name), 'utf8').replaceAll('\r', '');
export const shopSource = read('shop.ts');
export const shopTables = read('shop.sql');
export const creditSource = read('credit.ts');
export const creditTables = read('credit.sql');

/** The same code without its types, imports and exports. Every line stays in its place. */
export const toJavaScript = (source: string): string =>
  stripTypeScriptTypes(source).replace(/^import .*$/gm, '').replace(/^export /gm, '');

export const tables = (crossedOut: readonly Rule[] = []): string => withoutRules(shopTables, crossedOut);
export const shop = (crossedOut: readonly Rule[] = []): Program => program(toJavaScript(withoutRules(shopSource, crossedOut)), tables(crossedOut));

/** What the browser needs to run the code itself: JavaScript lines that still know their rule. */
export const shopLines = (): ShopLines => ({ code: readLines(toJavaScript(shopSource)), tables: readLines(shopTables) });
