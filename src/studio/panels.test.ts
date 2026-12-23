import test from 'node:test';
import assert from 'node:assert/strict';
import { isNewPush, nearestRest, nextRest, restsFor } from './panels.ts';

// Three parts that fit an 800px window, a 1500px one, and a footer that rests on its lower edge.
const rests = restsFor([{ top: 0, bottom: 800 }, { top: 800, bottom: 1600 }, { top: 1600, bottom: 3100 }, { top: 3100, bottom: 3400, end: true }], 800, 2600);

test('a push moves exactly one part, both ways', () => {
  assert.equal(nextRest(rests, 0, true), 800);
  assert.equal(nextRest(rests, 800, true), 1600);
  assert.equal(nextRest(rests, 800, false), 0);
});
test('a tall part is read before the page moves on', () => {
  assert.equal(nextRest(rests, 1600, true), null);
  assert.equal(nextRest(rests, 2000, false), null);
  assert.equal(nextRest(rests, 2300, true), 2600);
  assert.equal(nextRest(rests, 2600, false), 2300);
});
test('the ends of the page hold still', () => {
  assert.equal(nextRest(rests, 0, false), 0);
  assert.equal(nextRest(rests, 2600, true), 2600);
});
test('a page left between two parts lines up with the nearer one', () => {
  assert.equal(nearestRest(rests, 300), 0);
  assert.equal(nearestRest(rests, 500), 800);
  assert.equal(nearestRest(rests, 1900), 1900);
});
test('the tail of a trackpad swipe is not a second push', () => {
  assert.equal(isNewPush(30, 34, 16), false);
  assert.equal(isNewPush(100, 100, 40), true);
  assert.equal(isNewPush(6, 2, 300), true);
  assert.equal(isNewPush(-8, 20, 16), true);
});
