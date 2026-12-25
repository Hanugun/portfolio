import assert from 'node:assert/strict';
import test from 'node:test';
import { check, drafts } from './drafts.ts';
import { fast, pointsInside, type Triangle } from './programs.ts';
import { Attempt } from './score.ts';

test('the real draft: the model wrote 11 and both programs count 18', () => {
  const { rows, result, at } = check(drafts[0]);
  assert.deepEqual([result, at, rows[0].claimed, rows[0].fast, rows[0].slow], ['example', 0, 11, 18, 18]);
});
test('the second draft disagrees, the third is kept with a corrected hidden test', () => {
  const second = check(drafts[1]), third = check(drafts[2]);
  assert.deepEqual([second.result, second.at, second.rows[1].fast, second.rows[1].slow], ['disagree', 1, 14, 10]);
  assert.deepEqual([third.result, third.at, third.rows[2].claimed, third.rows[2].fast], ['kept', 2, 12, 15]);
});
test('every sheet has exactly one wrong answer to find', () => {
  for (const draft of drafts) assert.equal(check(draft).rows.filter(row => row.claimed !== row.slow).length, 1);
});
test('the two programs agree on every triangle in a 5 by 5 square', () => {
  const points = Array.from({ length: 25 }, (_, n) => [n % 5, Math.floor(n / 5)] as [number, number]);
  for (const a of points) for (const b of points) for (const c of points) {
    if ((b[0] - a[0]) * (c[1] - a[1]) === (b[1] - a[1]) * (c[0] - a[0])) continue;
    const shape: Triangle = [a, b, c];
    assert.equal(fast(shape), pointsInside(shape).length);
  }
});
test('the score follows the price list', () => {
  const attempt = new Attempt();
  assert.equal(attempt.take('clarify'), 'free'); attempt.take('syntax'); attempt.take('wrong'); attempt.take('approach');
  assert.equal(attempt.score, 70);
  attempt.ai = false;
  assert.equal(attempt.take('approach'), 'no-answer'); assert.equal(attempt.score, 70);
  attempt.ai = true; attempt.solve();
  assert.equal(attempt.take('solution'), 'after'); assert.equal(attempt.score, 70);
});
test('the score never goes below zero, and a solution seen before the solve makes it zero', () => {
  const poor = new Attempt(); for (let n = 0; n < 7; n++) poor.take('approach');
  assert.equal(poor.score, 0); assert.equal(poor.take('syntax'), 'nothing-left');
  const seen = new Attempt(); seen.take('solution'); seen.solve(); assert.equal(seen.score, 0);
});
