// How an audio guide is made on this page: text, then a voice from the text, then subtitles from the voice.
// Two mistakes are planted: the text says dog where the picture shows a cat, and the subtitles mishear "pier".
export type Slot = 'boats' | 'sea' | 'animal' | 'spot';
/** For every word a reviewer can check: is it the right one? */
export type Words = Record<Slot, boolean>;
export interface Guide { text: Words | null; voice: Words | null; subtitles: Words | null; old: { voice: boolean; subtitles: boolean } }
export type Verdict = 'right' | 'fixed' | 'source' | 'again';

export const empty = (): Guide => ({ text: null, voice: null, subtitles: null, old: { voice: false, subtitles: false } });

export const write = (): Guide => ({ ...empty(), text: { boats: true, sea: true, animal: false, spot: true } });
/** The voice says exactly what is written, mistakes included. Subtitles made earlier belong to the earlier voice. */
export const speak = (guide: Guide): Guide => guide.text ? { ...guide, voice: { ...guide.text }, old: { voice: false, subtitles: guide.subtitles !== null } } : guide;
/** The subtitles come from listening, so they repeat the voice's mistakes and add one of their own. */
export const listen = (guide: Guide): Guide => guide.voice ? { ...guide, subtitles: { ...guide.voice, spot: false }, old: { ...guide.old, subtitles: false } } : guide;

/** A reviewer points at a word. The text is checked against the picture, the subtitles against the voice. */
export function check(guide: Guide, where: 'text' | 'subtitles', slot: Slot): { guide: Guide; verdict: Verdict } {
  const words = guide[where];
  if (!words || words[slot]) return { guide, verdict: 'right' };
  if (where === 'text') return { verdict: 'fixed', guide: { ...guide, text: { ...words, [slot]: true }, old: { voice: guide.voice !== null, subtitles: guide.subtitles !== null } } };
  if (guide.old.subtitles) return { guide, verdict: 'again' };
  if (!guide.voice![slot]) return { guide, verdict: 'source' };
  return { verdict: 'fixed', guide: { ...guide, subtitles: { ...words, [slot]: true } } };
}

const right = (words: Words | null) => !!words && Object.values(words).every(Boolean);
export const ready = (guide: Guide) => right(guide.text) && right(guide.voice) && right(guide.subtitles) && !guide.old.voice && !guide.old.subtitles;

/** Start and end of every sentence in milliseconds, from its length. */
export function times(sentences: string[], perLetter: number): { from: number; to: number }[] {
  let at = 0;
  return sentences.map(sentence => { const from = at; at += Math.round(500 + sentence.length * perLetter); return { from, to: at }; });
}
/** 5900 → 00:05.900, the way a VTT file writes it. */
export const stamp = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`;
