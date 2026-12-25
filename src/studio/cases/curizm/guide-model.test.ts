import assert from 'node:assert/strict';
import test from 'node:test';
import { check, empty, listen, ready, speak, stamp, times, write } from './guide-model.ts';

const made = listen(speak(write()));

test('each step needs the one before it', () => {
  assert.equal(speak(empty()).voice, null);
  assert.equal(listen(write()).subtitles, null);
});
test('a mistake in the text travels into the voice and the subtitles', () => {
  assert.deepEqual([made.text!.animal, made.voice!.animal, made.subtitles!.animal], [false, false, false]);
  assert.equal(made.voice!.spot, true);
  assert.equal(made.subtitles!.spot, false);
  assert.equal(ready(made), false);
});
test('a wrong word in the text makes the voice and the subtitles old', () => {
  const { guide, verdict } = check(made, 'text', 'animal');
  assert.equal(verdict, 'fixed');
  assert.deepEqual(guide.old, { voice: true, subtitles: true });
  assert.equal(guide.voice!.animal, false, 'the voice does not change by itself');
});
test('a fix in the subtitles is lost when they are made again', () => {
  const early = check(made, 'subtitles', 'spot').guide;
  assert.equal(early.subtitles!.spot, true);
  const again = listen(speak(check(early, 'text', 'animal').guide));
  assert.equal(again.subtitles!.animal, true);
  assert.equal(again.subtitles!.spot, false);
  assert.equal(ready(again), false);
  assert.equal(ready(check(again, 'subtitles', 'spot').guide), true);
});
test('the subtitles are not blamed for what the voice says', () => {
  assert.equal(check(made, 'subtitles', 'animal').verdict, 'source');
  const spoken = speak(check(made, 'text', 'animal').guide);
  assert.equal(spoken.old.subtitles, true);
  assert.equal(check(spoken, 'subtitles', 'animal').verdict, 'again');
});
test('a right word stays as it is', () => {
  for (const slot of ['boats', 'sea', 'spot'] as const) assert.deepEqual(check(made, 'text', slot), { guide: made, verdict: 'right' });
});
test('times follow the sentences', () => {
  const [a, b] = times(['one', 'three'], 100);
  assert.deepEqual([a, b], [{ from: 0, to: 800 }, { from: 800, to: 1800 }]);
  assert.equal(stamp(5900), '00:05.900');
  assert.equal(stamp(61_007), '01:01.007');
});
