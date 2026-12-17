import { DIFFICULTY_LABEL, topicName } from '../lib/topics';
import type { Difficulty } from '../types';
import { SparklesIcon, StarIcon } from './Icons';

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <span className={`badge diff-${difficulty}`}>{DIFFICULTY_LABEL[difficulty]}</span>;
}

export function TopicBadge({ topic }: { topic: string }) {
  return <span className="badge topic">{topicName(topic)}</span>;
}

export function AiBadge({ saved }: { saved: boolean }) {
  return (
    <span className="badge ai" title={saved ? 'Made by the local AI and saved to your problems' : 'Made by the local AI, not saved yet'}>
      <SparklesIcon size={12} />
      {saved ? 'AI-made' : 'AI-made · not saved'}
    </span>
  );
}

export function Stars({ value }: { value: number }) {
  const rating = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className="stars" title={`Interview rating: ${rating} of 5`} aria-label={`Interview rating ${rating} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} size={13} filled={i <= rating} />
      ))}
    </span>
  );
}
