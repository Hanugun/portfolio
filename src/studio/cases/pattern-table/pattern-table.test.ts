import assert from 'node:assert/strict';
import test from 'node:test';
import { countSteps, firstUniqueIndex, longText, recountEveryPosition, rightPicks, uniqueTests } from '../../demo-models.ts';
import * as progress from './progress.ts';
import { reviews } from './reviews.ts';
import { CHANGES, codeWith, runTests } from './wrong.ts';

test('the code on the page is right, and agrees with the tested model', () => {
  assert.ok(runTests().every(result => result.ok));
  for (const [text] of uniqueTests) assert.equal(runTests().find(result => result.text === text)!.got, firstUniqueIndex(text));
});
test('ten changes fail a test and two pass them all', () => {
  assert.equal(new Set(CHANGES.map(change => codeWith(change))).size, 12);
  for (const change of CHANGES) assert.equal(runTests(change).some(result => !result.ok), change.kept, codeWith(change));
  assert.equal(CHANGES.filter(change => change.kept).length, 10);
});
test('merged progress is never lost, in any order of syncing', () => {
  for (const order of ['pl', 'lp', 'plp', 'lpl', 'pplllp'] as const) {
    let world = progress.solve(progress.start(), 'laptop', 'St');
    for (const step of order) world = progress.sync(world, step === 'p' ? 'phone' : 'laptop');
    for (const id of progress.DEVICES) world = progress.sync(world, id);
    assert.deepEqual(progress.lost(world), []);
    assert.ok(progress.settled(world));
    assert.deepEqual(Object.keys(world.shared.copy).sort(), ['Dp', 'Hs', 'St', 'Sw', 'Tp']);
    assert.equal(world.shared.copy.St, 5, 'the earlier time stays');
  }
});
test('a device with an old revision is told so, takes the newer copy and sends again', () => {
  const world = progress.sync(progress.sync(progress.start(), 'phone'), 'laptop');
  assert.deepEqual(world.requests.map(request => [request.kind, request.status]), [['put', 409], ['get', 200], ['put', 200]]);
  assert.equal(world.shared.rev, 3);
});
test('replacing copies loses work', () => {
  let world = progress.start('replace');
  for (const id of ['phone', 'laptop', 'phone'] as const) world = progress.sync(world, id);
  assert.deepEqual(progress.lost(world), ['Sw', 'St']);
});
test('reviews come after 1, 3, 7 and 21 days, and a failed one the next day', () => {
  assert.deepEqual(reviews().map(review => review.day), [1, 4, 11, 32]);
  assert.deepEqual(reviews([4]).map(review => review.day), [1, 4, 5, 8, 15, 36]);
  for (const day of [1, 4, 11, 32]) assert.ok(reviews([day]).at(-1)!.day < 56, 'one failed review still fits the calendar');
  assert.deepEqual(reviews([1, 2]).map(review => review.day), [1, 2, 3, 6, 13, 34]);
});
test('every length on the slider is the slowest case for both versions', () => {
  for (let size = 200; size <= 2200; size += 200) {
    const text = longText(size);
    assert.equal(countSteps(recountEveryPosition, text), size * size + size + 1);
    assert.equal(countSteps((t, step) => firstUniqueIndex(t, rightPicks, step), text), 2 * size + 1);
  }
});
