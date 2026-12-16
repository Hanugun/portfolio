// Types that mirror docs/api-contract.md. Keep the two in sync.

export type TopicId =
  | 'arrays-hashing'
  | 'two-pointers'
  | 'sliding-window'
  | 'stack'
  | 'binary-search'
  | 'linked-list'
  | 'trees'
  | 'tries'
  | 'heap'
  | 'backtracking'
  | 'graphs'
  | 'dynamic-programming'
  | 'greedy'
  | 'intervals'
  | 'math'
  | 'bit-manipulation';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type AttemptStatus = 'in_progress' | 'solved' | 'skipped';

export type ReviewVerdict = 'optimal' | 'not_optimal' | 'unsure';

/** How the Clarify chat labelled a question. */
export type ClarificationLabel = 'good' | 'already_stated' | 'not_a_clarification';

export interface Attempt {
  id: number;
  problem_id: string;
  status: AttemptStatus;
  score: number | null;
  syntax_questions: number;
  approach_questions: number;
  wrong_submissions: number;
  solution_revealed: boolean;
  started_at: string;
  finished_at: string | null;
  time_seconds: number | null;
  /** Verdict of the latest solution review; null until one has completed. */
  review_verdict: ReviewVerdict | null;
  /** Good questions asked in the Clarify chat before solving (never affects the score). */
  good_clarifications: number;
}

/** The chats on the problem page. "clarify" and "review" are always free. */
export type HelpKind = 'clarify' | 'syntax' | 'approach' | 'review';

/** Every chat, including the solution chat under the revealed solution (always free). */
export type ChatKind = HelpKind | 'solution';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  /** Only on user messages in the Clarify chat. */
  label?: ClarificationLabel | null;
}

export interface AttemptDetail {
  attempt: Attempt;
  messages: Record<ChatKind, ChatMessage[]>;
}

export type TestStatus = 'passed' | 'failed' | 'error' | 'timeout' | 'not_run';

export interface TestResult {
  index: number;
  hidden: boolean;
  status: TestStatus;
  input: string;
  expected: string;
  output: string | null;
  stdout: string;
  error: string | null;
}

export type Verdict =
  | 'accepted'
  | 'wrong_answer'
  | 'runtime_error'
  | 'time_limit_exceeded'
  | 'syntax_error';

export interface RunError {
  type: string;
  message: string;
  line: number | null;
  traceback: string;
}

export interface RunResult {
  verdict: Verdict;
  passed: number;
  total: number;
  runtime_ms: number;
  error: RunError | null;
  tests: TestResult[];
}

export interface Scoring {
  start: number;
  syntax_question: number;
  approach_question: number;
  wrong_submission: number;
  aced_threshold: number;
}

export interface Health {
  status: string;
  ai: { available: boolean; model: string; model_installed: boolean; detail: string };
  scoring: Scoring;
}

export interface Topic {
  id: TopicId;
  name: string;
  counts: Record<Difficulty, number>;
}

export interface Example {
  input: string;
  output: string;
  explanation: string | null;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  topic: TopicId;
  tags: TopicId[];
  interview_weight: number;
  source: 'bank' | 'ai';
  saved: boolean;
  kind: 'function' | 'design';
  description_md: string;
  examples: Example[];
  constraints: string[];
  starter_code: string;
  best_score: number | null;
}

/** A plain-Python version of a reference solution that uses library shortcuts. */
export interface ByHand {
  /** Shortcut names the reference uses, e.g. ["heapq"] or ["Counter", "deque"]. */
  replaces: string[];
  code: string;
  note: string;
}

export interface Reveal {
  solution_code: string;
  explanation_md: string;
  attempt: Attempt;
  /** Null when the reference uses no library shortcuts. */
  by_hand: ByHand | null;
}

export interface HistoryItem extends Attempt {
  problem_title: string;
  difficulty: Difficulty;
  topic: TopicId;
  source: 'bank' | 'ai';
}

export interface StatsRow {
  scored_attempts: number;
  solved: number;
  average_score: number | null;
}

export interface Stats {
  totals: {
    scored_attempts: number;
    solved: number;
    skipped: number;
    average_score: number | null;
    total_time_seconds: number;
  };
  by_topic: (StatsRow & { topic: TopicId; name: string })[];
  by_difficulty: (StatsRow & { difficulty: Difficulty })[];
}

export type HelpEvent =
  | { type: 'status'; message: string }
  | { type: 'delta'; text: string }
  | {
      type: 'done';
      attempt: Attempt;
      message: ChatMessage;
      /** Set by /review. */
      verdict?: ReviewVerdict;
      /** Set by /help with kind "clarify". */
      clarification?: ClarificationLabel;
    }
  | { type: 'error'; code: string; message: string };

export type GenerateEvent =
  | { type: 'status'; message: string }
  | { type: 'done'; problem_id: string }
  | { type: 'error'; code: string; message: string };
