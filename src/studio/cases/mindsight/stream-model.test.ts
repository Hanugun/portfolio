import assert from 'node:assert/strict';
import test from 'node:test';
import { left, LIMIT, morning, send, type Day } from './stream-model.ts';

const many = (day: Day, n: number) => { for (let i = 0; i < n; i++) day = send(day, 'ordinary').day; return day; };

test('an ordinary message is answered, counted and saved', () => {
  const { day, stop } = send(morning(), 'ordinary');
  assert.deepEqual([stop, day.used, left(day), day.history], ['history', 1, LIMIT - 1, ['ordinary']]);
});
test('a filtered message costs nothing', () => {
  const day = many(morning(), 3);
  assert.deepEqual(send(day, 'harmful'), { day, stop: 'filter' });
});
test('the eleventh message waits until tomorrow', () => {
  const full = many(morning(), LIMIT);
  assert.equal(left(full), 0);
  assert.deepEqual(send(full, 'ordinary'), { day: full, stop: 'limit' });
  assert.equal(send(full, 'harmful').stop, 'filter', 'the filter still comes first');
});
test('without the filter a harmful message reaches the AI and the history', () => {
  const { day, stop } = send({ ...morning(), filter: false }, 'harmful');
  assert.deepEqual([stop, day.history], ['history', ['harmful']]);
});
test('without the limit nothing stops at ten', () => {
  const day = many({ ...morning(), limit: false }, LIMIT + 4);
  assert.deepEqual([day.used, left(day), day.history.length], [LIMIT + 4, 0, LIMIT + 4]);
  assert.equal(send({ ...day, limit: true }, 'ordinary').stop, 'limit', 'putting the limit back stops the next one');
});
