import assert from 'node:assert/strict';
import test from 'node:test';
import { confirm, markSent, nextToSend, receive, restore, sell, startState, totals } from './sync-model.ts';

const send = (state: ReturnType<typeof startState>, answered = true) => {
  const sale = nextToSend(state)!;
  state = receive(markSent(state, sale.key), sale);
  return answered ? confirm(state, sale.key) : state;
};

test('sales made offline wait on the phone and leave in order', () => {
  let state = sell(sell({ ...startState(), online: false }, 'a'), 'b');
  assert.deepEqual(totals(state), { sold: 4, recorded: 2, lost: 0, twice: 0 });
  assert.equal(nextToSend(state)?.key, 'a');
  state = send(send(state));
  assert.deepEqual(state.ledger.map(row => row.key), ['3b90', 'e41c', 'a', 'b']);
  assert.equal(nextToSend(state), undefined);
});

test('a lost answer means a second send, not a second sale', () => {
  let state = send(sell(startState(), 'a'), false);
  assert.equal(nextToSend(state)?.stage, 'unanswered');
  state = send(state);
  assert.deepEqual(totals(state), { sold: 3, recorded: 3, lost: 0, twice: 0 });
  assert.equal(state.ledger.at(-1)?.repeats, 1);
});

test('nothing is lost or doubled however often the line fails', () => {
  let state = startState(), seed = 7;
  const chance = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) {
    if (chance() < .5) state = sell(state, `k${i}`);
    if (nextToSend(state) && chance() < .6) state = send(state, chance() < .5);
  }
  while (nextToSend(state)) state = send(state);
  const { sold, recorded, lost, twice } = totals(state);
  assert.ok(sold > 100); assert.equal(recorded, sold); assert.equal(lost, 0); assert.equal(twice, 0);
});

test('the totals would show a loss or a double if there were one', () => {
  const state = startState();
  assert.equal(totals({ ...state, ledger: state.ledger.slice(1) }).lost, 1);
  assert.equal(totals({ ...state, ledger: [...state.ledger, state.ledger[0]] }).twice, 1);
});

test('a reload keeps the queue, and damaged storage is ignored', () => {
  const state = send(sell(startState(), 'a'), false);
  assert.deepEqual(restore(JSON.stringify(state)), state);
  for (const bad of [null, '', '{', '{"online":true}', '{"online":true,"phone":[{}],"ledger":[]}']) assert.equal(restore(bad), null);
});
