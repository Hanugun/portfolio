// The score of one attempt, with the app's own prices.
export const prices = { clarify: 0, syntax: 5, wrong: 5, approach: 20, solution: 100 } as const;
export type Help = keyof typeof prices;
const askedOfTheAI: Help[] = ['clarify', 'syntax', 'approach'];

export class Attempt {
  /** What was asked for, how much of it was charged, and the points it really took (never below zero). */
  used = Object.fromEntries(Object.keys(prices).map(help => [help, { times: 0, charged: 0, points: 0 }])) as Record<Help, { times: number; charged: number; points: number }>;
  lockedAt: number | null = null;
  ai = true;
  get score() {
    if (this.lockedAt !== null) return this.lockedAt;
    const { syntax, wrong, approach, solution } = this.used;
    return solution.charged ? 0 : Math.max(0, 100 - prices.syntax * syntax.charged - prices.wrong * wrong.charged - prices.approach * approach.charged);
  }
  take(help: Help): 'no-answer' | 'after' | 'free' | 'nothing-left' | 'charged' {
    if (!this.ai && askedOfTheAI.includes(help)) return 'no-answer';
    const before = this.score;
    this.used[help].times++;
    if (this.lockedAt !== null) return 'after';
    this.used[help].charged++;
    this.used[help].points += before - this.score;
    return !prices[help] ? 'free' : before ? 'charged' : 'nothing-left';
  }
  solve() { this.lockedAt ??= this.score; }
}
