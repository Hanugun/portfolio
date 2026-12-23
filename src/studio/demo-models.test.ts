import assert from 'node:assert/strict';
import test from 'node:test';
import * as m from './demo-models.ts';

test('one shirt is sold once, whichever phone comes back first', () => {
  for (const order of [['a', 'b'], ['b', 'a']] as m.PhoneId[][]) {
    let state = m.sellShirt(m.sellShirt(m.shirtStart(), 'a'), 'b');
    assert.equal(state.stock, 1);
    for (const id of order) state = m.connect(state, id);
    assert.equal(state.stock, 0);
    assert.equal(state.phones[order[0]].sale, 'recorded');
    assert.equal(state.phones[order[1]].sale, 'refused');
  }
});
test('a phone that is online learns the shirt is gone', () => {
  let state = m.connect(m.connect(m.shirtStart(), 'a'), 'b');
  state = m.sellShirt(state, 'a');
  assert.equal(state.phones.b.stock, 0);
  assert.equal(m.sellShirt(state, 'b'), state);
});
test('the right version passes every test and each wrong one fails', () => {
  for (const add of ['', ' + 1', ' - 1'] as const) for (const start of ['0', '1'] as const) for (const check of ['=== 1', '!== 1', '=== 0'] as const) {
    const right = add === ' + 1' && start === '0' && check === '=== 1';
    assert.equal(m.runTests({ add, start, test: check }).every(row => row.ok), right, `${add}|${start}|${check}`);
  }
});
test('step counts match the ones the course measures', () => {
  for (const [size, slow, fast] of [[200, 40_201, 401], [700, 490_701, 1_401], [2_000, 4_002_001, 4_001]]) {
    const text = m.longText(size);
    assert.equal(text.length, size);
    assert.equal(m.countSteps(m.recountEveryPosition, text), slow);
    assert.equal(m.countSteps((t, step) => m.firstUniqueIndex(t, m.rightPicks, step), text), fast);
  }
});
test('urgent work waits for the piece to finish, and no piece is rendered twice', () => {
  let state = m.startRender(m.cardStart()), film = 0, news = 0;
  for (let i = 0; i < 40 && state.using !== 'none'; i++) {
    if (i === 4 || i === 11) state = m.askForCard(state);
    const before = state; state = m.finishPiece(state);
    if (before.using === 'film') film++; else news++;
    assert.ok(state.film >= before.film);
  }
  assert.equal(film, m.FILM_PIECES); assert.equal(news, 2 * m.NEWS_PIECES); assert.equal(state.using, 'none');
});
test('the first draft is refused and the second is kept with the computed answer', () => {
  assert.equal(m.checkDraft(m.drafts[0]).kept, false);
  const second = m.checkDraft(m.drafts[1]);
  assert.equal(second.kept, true);
  assert.deepEqual(second.rows.at(-1), { text: 'aabbbb', claimed: 5, fast: 4, slow: 4 });
});
