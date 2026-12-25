// A ten-second film as data, and four of the studio's checks written again as a small model.
// The limits are the studio's own: a flash under 4 frames, a source cut in the first half second
// of a shot, 2.5 semitones between neighbouring paragraphs, any speech under the narration.
export const FPS = 30, LENGTH = 300;
export const DICTIONARY = ['TenZ', 'Sacy', 'Crashies', 'Zeus', 'Chovy'];
const SHORTEST = 4, EDGE = 15, SEMITONES = 2.5;

/** What the visitor can change. */
export interface Faults { leftover: number; name: string; lift: number; slide: number }
export const CLEAN: Faults = { leftover: 0, name: 'TenZ', lift: 0, slide: 0 };
export const BROKEN: Faults = { leftover: 3, name: 'Leonid', lift: 5, slide: 36 };

interface Span { from: number; to: number }
export interface Paragraph extends Span { names: string[]; hz: number[] }
export interface Cut {
  /** A shot can start with frames that belong to the shot before it in the source. */
  shots: (Span & { id: string; leftover: number })[];
  narration: Paragraph[];
  sounds: (Span & { id: string; speech: Span | null })[];
}

/** A voice around one pitch: it wanders inside a sentence and falls at the end. */
const voice = (length: number, base: number, seed: number) => Array.from({ length }, (_, i) =>
  base * (1 + .05 * Math.sin(i * .31 + seed) + .025 * Math.sin(i * .83 + seed * 2) - .07 * Math.max(0, i / length - .8) * 5));

export function edit({ leftover, name, lift, slide }: Faults): Cut {
  return {
    shots: [
      { id: 'stage', from: 0, to: 44, leftover: 0 },
      { id: 'player', from: 44, to: 132, leftover },
      { id: 'crowd', from: 132, to: 210, leftover: 0 },
      { id: 'interview', from: 210, to: 300, leftover: 0 },
    ],
    narration: [
      { from: 60, to: 128, names: name.trim() ? [name.trim()] : [], hz: voice(68, 101, .4) },
      { from: 140, to: 206, names: [], hz: voice(66, 100, 2.1).map(hz => hz * 2 ** (lift / 12)) },
    ],
    sounds: [
      { id: 'crowd', from: 0, to: 136, speech: null },
      { id: 'voice', from: 214 - slide, to: 292 - slide, speech: { from: 218 - slide, to: 288 - slide } },
    ],
  };
}

export const median = (values: number[]) => [...values].sort((a, b) => a - b)[values.length >> 1];
export type Finding = Span & { id: 'flash' | 'name' | 'pitch' | 'voice'; passed: boolean; kind: string; value: number; name?: string };

/** Reads only the finished cut. It is never told what the visitor changed. */
export function review(cut: Cut): Finding[] {
  const lengths = cut.shots.flatMap(({ from, to, leftover }) => leftover ? [leftover, to - from - leftover] : [to - from]);
  const stray = cut.shots.find(({ leftover }) => leftover > 0 && leftover <= EDGE);
  const flash: Finding = stray
    ? { id: 'flash', passed: false, kind: stray.leftover < SHORTEST ? 'flash' : 'edge', value: stray.leftover, from: stray.from, to: stray.from + stray.leftover }
    : { id: 'flash', passed: true, kind: 'pass', value: Math.min(...lengths), from: 0, to: 0 };

  const spoken = cut.narration.flatMap(({ from, to, names }) => names.map(name => ({ from, to, name })));
  const unknown = spoken.find(({ name }) => !DICTIONARY.includes(name));
  const name: Finding = { id: 'name', passed: !unknown, kind: unknown ? 'unknown' : spoken.length ? 'pass' : 'none', value: spoken.length, ...(unknown ?? spoken[0] ?? { from: 0, to: 0 }) };

  const jumps = cut.narration.slice(1).map((paragraph, n) => ({ ...paragraph, jump: 12 * Math.log2(median(paragraph.hz) / median(cut.narration[n].hz)) }));
  const worst = jumps.reduce((a, b) => Math.abs(b.jump) > Math.abs(a.jump) ? b : a);
  const high = Math.abs(worst.jump) > SEMITONES;
  const pitch: Finding = { id: 'pitch', passed: !high, kind: high ? 'jump' : 'pass', value: Math.abs(worst.jump), from: worst.from, to: worst.to };

  const under = cut.sounds.flatMap(({ speech }) => speech ? cut.narration.map(({ from, to }) => ({ from: Math.max(from, speech.from), to: Math.min(to, speech.to) })) : []).filter(({ from, to }) => to - from >= 1);
  const talk: Finding = under.length
    ? { id: 'voice', passed: false, kind: 'under', value: under.reduce((sum, { from, to }) => sum + to - from, 0) / FPS, from: under[0].from, to: under[0].to }
    : { id: 'voice', passed: true, kind: 'pass', value: 0, from: 0, to: 0 };
  return [flash, name, pitch, talk];
}
