import test from 'node:test';
import assert from 'node:assert/strict';
import bank from './codehelper-bank.json' with { type: 'json' };
import { eligibleProblems, pickProblem, problemWeight } from './codehelper-picker.ts';

const problems = bank.problems;
const filters = { topics: [...new Set(problems.map(p => p.topic))], difficulties: ['easy', 'medium', 'hard'] };

test('the exported bank contains only 75 unique public problem records across 16 topics', () => {
  assert.equal(problems.length, 75);
  assert.equal(new Set(problems.map(p => p.id)).size, 75);
  assert.equal(filters.topics.length, 16);
  const allowed = ['id','title','difficulty','topic','tags','interview_weight','kind','description_md','constraints','examples','starter_code'].sort();
  for (const problem of problems) {
    assert.deepEqual(Object.keys(problem).sort(), allowed);
    assert.ok(filters.difficulties.includes(problem.difficulty));
    assert.ok(problem.description_md && problem.starter_code && problem.examples.length);
    assert.equal(problemWeight(problem), problem.interview_weight);
  }
});

test('the picker obeys topic/difficulty filters and excludes previous draws without silently widening them', () => {
  const selected = { topics: ['arrays-hashing'], difficulties: ['easy'] };
  const candidates = eligibleProblems(problems, selected, new Set());
  assert.ok(candidates.length > 1);
  const excluded = new Set<string>();
  for (let i = 0; i < candidates.length; i++) {
    const problem = pickProblem(problems, selected, excluded, () => 0)!;
    assert.equal(problem.topic, 'arrays-hashing');
    assert.equal(problem.difficulty, 'easy');
    assert.equal(excluded.has(problem.id), false);
    excluded.add(problem.id);
  }
  assert.equal(pickProblem(problems, selected, excluded), null);
  assert.equal(pickProblem(problems, { ...selected, topics: [] }, new Set()), null);
  assert.equal(pickProblem(problems, { ...selected, difficulties: [] }, new Set()), null);
});

test('weighted boundary draws follow interview_weight rather than uniform array selection', () => {
  const pair = [{ ...problems[0], interview_weight: 4 }, { ...problems[1], interview_weight: 5 }];
  assert.equal(pickProblem(pair, filters, new Set(), () => 0)?.id, pair[0].id);
  assert.equal(pickProblem(pair, filters, new Set(), () => 4/9 - 0.000001)?.id, pair[0].id);
  assert.equal(pickProblem(pair, filters, new Set(), () => 4/9)?.id, pair[1].id);
  assert.equal(pickProblem(pair, filters, new Set(), () => 0.999999)?.id, pair[1].id);
});

test('mastery, topic and recent factors match the supplied formula; absent history is neutral', () => {
  const problem = problems[0];
  const history = { bestByProblem: { [problem.id]: 80 }, averageByTopic: { [problem.topic]: 20 }, recent: new Set([problem.id]) };
  assert.ok(Math.abs(problemWeight(problem, history) - problem.interview_weight * 0.25 * 1.8 * 0.05) < 1e-10);
  assert.equal(problemWeight(problem, { bestByProblem: { [problem.id]: 79 } }), problem.interview_weight);
  assert.equal(problemWeight(problem, { averageByTopic: { [problem.topic]: 0 } }), problem.interview_weight * 2);
});

test('all 75 problems can be drawn once, exhaustion is explicit and resetting the pool permits new draws', () => {
  const excluded = new Set<string>();
  for (let i = 0; i < 75; i++) {
    const problem = pickProblem(problems, filters, excluded, () => 0.71)!;
    assert.ok(problem);
    assert.equal(excluded.has(problem.id), false);
    excluded.add(problem.id);
  }
  assert.equal(pickProblem(problems, filters, excluded), null);
  excluded.clear();
  assert.ok(pickProblem(problems, filters, excluded));
  assert.throws(() => pickProblem(problems, filters, excluded, () => 1), /Random draw/);
});
