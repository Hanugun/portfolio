import assert from 'node:assert/strict';
import test from 'node:test';
import { pair, send, start } from './remote-model.ts';

const paired = pair(start(), 'mine', '123456789', '123456789');

test('only the right code pairs a phone', () => {
  assert.equal(pair(start(), 'mine', '123456780', '123456789').phone, null);
  assert.equal(paired.phone, 'mine');
});
test('an order from any other phone changes nothing', () => {
  const playing = send(paired, 'mine', { kind: 'play', picture: 2 }).state;
  for (const state of [start(), paired, playing]) assert.deepEqual(send(state, 'stranger', { kind: 'play', picture: 1 }), { state, passed: false, file: false });
});
test('a new picture needs its file, and pausing needs only the order', () => {
  const first = send(paired, 'mine', { kind: 'play', picture: 1 });
  assert.deepEqual(first, { state: { phone: 'mine', picture: 1, playing: true }, passed: true, file: true });
  const paused = send(first.state, 'mine', { kind: 'pause' });
  assert.deepEqual([paused.state.playing, paused.state.picture, paused.file], [false, 1, false]);
  assert.equal(send(paused.state, 'mine', { kind: 'resume' }).state.playing, true);
  assert.equal(send(first.state, 'mine', { kind: 'play', picture: 1 }).file, false);
});
test('nothing can play before a picture is chosen', () => assert.equal(send(paired, 'mine', { kind: 'resume' }).state.playing, false));
