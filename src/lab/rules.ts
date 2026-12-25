// The rules a visitor can cross out, and how a rule is taken out of the code.
export const ruleNames = ['save-first', 'send-again', 'one-key', 'all-or-nothing', 'one-at-a-time'] as const;
export type Rule = (typeof ruleNames)[number];

const mark = /\s*(?:\/\/|--) rule: ([\w-]+)$/;
export interface Line {
  text: string;
  rule?: Rule;
}
export const readLines = (source: string): Line[] =>
  source.split('\n').map(text => {
    const found = mark.exec(text);
    return found ? { text: text.replace(mark, ''), rule: found[1] as Rule } : { text };
  });

/** The shop's code and its tables, line by line. */
export interface ShopLines {
  code: Line[];
  tables: Line[];
}

/** Crossing a rule out deletes its lines. Nothing else about the code changes. */
export const linesLeft = (lines: readonly Line[], crossedOut: readonly string[]): string =>
  lines.filter(line => !line.rule || !crossedOut.includes(line.rule)).map(line => line.text).join('\n');
export const withoutRules = (source: string, crossedOut: readonly string[]): string => linesLeft(readLines(source), crossedOut);
