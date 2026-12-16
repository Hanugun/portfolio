import type { Difficulty, TopicId } from '../types';

// Same order and names as SPEC.md. The backend is the source of truth for
// counts; these are used for labels and for the default filter state.
export const TOPICS: { id: TopicId; name: string }[] = [
  { id: 'arrays-hashing', name: 'Arrays & Hashing' },
  { id: 'two-pointers', name: 'Two Pointers' },
  { id: 'sliding-window', name: 'Sliding Window' },
  { id: 'stack', name: 'Stack' },
  { id: 'binary-search', name: 'Binary Search' },
  { id: 'linked-list', name: 'Linked Lists' },
  { id: 'trees', name: 'Trees' },
  { id: 'tries', name: 'Tries' },
  { id: 'heap', name: 'Heaps' },
  { id: 'backtracking', name: 'Backtracking' },
  { id: 'graphs', name: 'Graphs' },
  { id: 'dynamic-programming', name: 'Dynamic Programming' },
  { id: 'greedy', name: 'Greedy' },
  { id: 'intervals', name: 'Intervals' },
  { id: 'math', name: 'Math & Geometry' },
  { id: 'bit-manipulation', name: 'Bit Manipulation' },
];

export const TOPIC_IDS: TopicId[] = TOPICS.map((t) => t.id);

const TOPIC_NAME = new Map(TOPICS.map((t) => [t.id, t.name]));

export function topicName(id: string): string {
  return TOPIC_NAME.get(id as TopicId) ?? id;
}

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};
