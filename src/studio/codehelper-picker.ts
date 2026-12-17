export interface StudyProblem {
  id: string;
  title: string;
  difficulty: string;
  topic: string;
  tags: string[];
  interview_weight: number;
  kind: string;
  description_md: string;
  constraints: string[];
  examples: { inputs: unknown; expected: unknown; explanation: string }[];
  starter_code: string;
}

export interface StudyFilters { topics: readonly string[]; difficulties: readonly string[] }
export interface PickerHistory {
  bestByProblem?: Readonly<Record<string, number>>;
  averageByTopic?: Readonly<Record<string, number>>;
  recent?: ReadonlySet<string>;
}

// Ported from the supplied backend/app/picker.py formula. The public study
// sheet supplies NO history, so mastery, topic and recency factors are all 1.
export function problemWeight(problem: StudyProblem, history: PickerHistory = {}) {
  const best = history.bestByProblem?.[problem.id];
  const average = history.averageByTopic?.[problem.topic];
  const topicFactor = average === undefined ? 1 : 1 + (100 - average) / 100;
  return problem.interview_weight * (best !== undefined && best >= 80 ? 0.25 : 1)
    * topicFactor * (history.recent?.has(problem.id) ? 0.05 : 1);
}

export function eligibleProblems(bank: readonly StudyProblem[], filters: StudyFilters, excluded: ReadonlySet<string>) {
  return bank.filter(problem => filters.topics.includes(problem.topic)
    && filters.difficulties.includes(problem.difficulty) && !excluded.has(problem.id));
}

export function pickProblem(bank: readonly StudyProblem[], filters: StudyFilters, excluded: ReadonlySet<string>, random = Math.random, history: PickerHistory = {}) {
  const candidates = eligibleProblems(bank, filters, excluded);
  if (!candidates.length) return null;
  const weights = candidates.map(problem => problemWeight(problem, history));
  if (weights.some(weight => !Number.isFinite(weight) || weight <= 0)) throw new Error('Invalid problem weight');
  const draw = random();
  if (!Number.isFinite(draw) || draw < 0 || draw >= 1) throw new Error('Random draw must be in [0, 1)');
  let cursor = draw * weights.reduce((sum, weight) => sum + weight, 0);
  for (let index = 0; index < candidates.length; index++) {
    cursor -= weights[index];
    if (cursor < 0) return candidates[index];
  }
  return candidates[candidates.length - 1];
}
