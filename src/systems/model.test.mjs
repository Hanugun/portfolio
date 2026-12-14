import assert from 'node:assert/strict';
import test from 'node:test';
import { AudioPipeline, DisplayControl, OfflineSales, brutePair, parseValues, referencePair, verifyPair } from './model.ts';

test('offline commands replay in order and repeated requests never double-count', () => {
  const sales = new OfflineSales();
  sales.online = false;
  const first = sales.add();
  const second = sales.add();
  assert.deepEqual(sales.sync(), []);
  assert.equal(sales.ledger.length, 0);
  sales.online = true;
  assert.deepEqual(sales.sync().map(item => item.sale), [first, second]);
  assert.equal(sales.queue.length, 0);
  for (let i = 0; i < 5; i++) sales.replay();
  assert.deepEqual(sales.ledger, [first, second]);
  assert.equal(sales.duplicates, 5);
});

test('lost acknowledgement keeps the original key and safely unblocks the queue on retry', () => {
  const sales = new OfflineSales();
  const first = sales.add();
  const second = sales.add();
  sales.dropReply = true;
  const delivery = sales.sync();
  assert.equal(delivery.length, 1);
  assert.equal(delivery[0].acknowledged, false);
  assert.deepEqual(sales.ledger, [first]);
  assert.deepEqual(sales.queue, [first, second]);
  const retry = sales.sync();
  assert.equal(retry[0].duplicate, true);
  assert.equal(retry[1].duplicate, false);
  assert.deepEqual(sales.ledger, [first, second]);
  assert.equal(sales.queue.length, 0);
  sales.online = false;
  assert.equal(sales.replay(), null);
});

test('pipeline advances sequentially and an edit invalidates downstream fixtures and review', () => {
  const pipeline = new AudioPipeline();
  assert.equal(pipeline.edit('too early'), false);
  for (let i = 1; i <= 3; i++) { pipeline.next(); assert.equal(pipeline.stage, i); }
  assert.equal(pipeline.reviewed, false);
  pipeline.next();
  assert.equal(pipeline.reviewed, true);
  assert.equal(pipeline.edit('  수정된 설명  '), true);
  assert.equal(pipeline.stage, 1);
  assert.equal(pipeline.reviewed, false);
  assert.equal(pipeline.description, '수정된 설명');
  assert.match(pipeline.vtt(), /수정된 설명/);
  assert.equal(pipeline.edit('  '), false);
});

test('reply loss applies to replay and is consumed before the next queued command', () => {
  const sales = new OfflineSales();
  sales.add(); sales.sync();
  sales.dropReply = true;
  const replay = sales.replay();
  assert.equal(replay.acknowledged, false);
  assert.equal(replay.duplicate, true);
  assert.equal(sales.dropReply, false);
  assert.equal(sales.ledger.length, 1);
  sales.add();
  assert.equal(sales.sync()[0].acknowledged, true);
  assert.equal(sales.queue.length, 0);
});

test('VTT preserves all paragraphs inside one valid cue without blank payload lines', () => {
  const pipeline = new AudioPipeline();
  pipeline.next();
  pipeline.edit('첫 문단\r\n\r\n  다음 문단\n \n마지막 문단');
  assert.equal(pipeline.vtt(), 'WEBVTT\n\n00:00.000 --> 00:04.000\n첫 문단\n다음 문단\n마지막 문단');
});

test('display control requires pairing and a connection, and disconnected commands do not replay', () => {
  const display = new DisplayControl();
  assert.equal(display.send('next'), false);
  assert.equal(display.pair('9999'), false);
  assert.equal(display.pair('1846'), true);
  assert.equal(display.send('next'), true);
  assert.equal(display.artwork, 1);
  display.connected = false;
  assert.equal(display.send('next'), false);
  assert.equal(display.send('play'), false);
  assert.equal(display.commands, 1);
  display.connected = true;
  assert.equal(display.artwork, 1);
  assert.equal(display.playing, false);
  display.send('previous');
  display.send('previous');
  assert.equal(display.artwork, 2);
  display.send('play');
  assert.equal(display.playing, true);
});

test('reference agrees with independent brute force over exhaustive small arrays', () => {
  function check(values) {
    for (let target = -5; target <= 5; target++) assert.equal(referencePair(values, target), brutePair(values, target), `${values} -> ${target}`);
    if (values.length < 4) for (let n = -2; n <= 2; n++) check([...values, n]);
  }
  check([]);
});

test('a self-pairing bug is caught while duplicate values at distinct positions are valid', () => {
  assert.equal(referencePair([3], 6, true), true);
  assert.equal(brutePair([3], 6), false);
  assert.equal(referencePair([3, 3], 6), true);
  assert.ok(verifyPair({ values: [3], target: 6 }, true).some(row => row.reference !== row.brute));
  assert.ok(verifyPair({ values: [3], target: 6 }).every(row => row.reference === row.brute));
});

test('input parsing bounds the demo without dropping malformed values', () => {
  assert.deepEqual(parseValues(''), []);
  assert.deepEqual(parseValues(' -3, 0, 4 '), [-3, 0, 4]);
  for (const input of ['1,,2', '1,', 'x', '1.5', '1e2', '10000', Array(13).fill('1').join(',')]) assert.equal(parseValues(input), null);
});
