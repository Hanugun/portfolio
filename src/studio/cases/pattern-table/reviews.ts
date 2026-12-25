// When a pattern comes back. The rule is the course's own (gReviewInfo in app/core.js): a clean review moves on to the
// next wait, anything else brings the pattern back the next day, one step lower.
export const WAITS = [1, 3, 7, 21];
/** `stage` counts the waits already passed when the review is taken. */
export interface Review { day: number; clean: boolean; stage: number }
/** Every review from the first clean write (day 0) on, each taken on its day. The ones on the `failed` days go wrong. */
export function reviews(failed: number[] = []): Review[] {
  const out: Review[] = [];
  for (let stage = 0, day = WAITS[0]; stage < WAITS.length;) {
    const clean = !failed.includes(day);
    out.push({ day, clean, stage });
    stage = clean ? stage + 1 : Math.max(0, stage - 1);
    day += clean ? WAITS[stage] : 1;
  }
  return out;
}
