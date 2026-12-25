// One evening with Patron, as a small model: who may control the TV, and what has to travel to it.
export type Order = { kind: 'play'; picture: number } | { kind: 'pause' } | { kind: 'resume' };
export interface Evening { phone: string | null; picture: number | null; playing: boolean }

export const start = (): Evening => ({ phone: null, picture: null, playing: false });

/** Typing the code from the TV's screen pairs a phone with that TV. */
export const pair = (state: Evening, phone: string, typed: string, shown: string): Evening => typed === shown ? { ...state, phone } : state;

/** The backend passes an order on only for the paired phone. `file` is true when the TV has to fetch a picture. */
export function send(state: Evening, phone: string, order: Order): { state: Evening; passed: boolean; file: boolean } {
  if (phone !== state.phone) return { state, passed: false, file: false };
  if (order.kind === 'play') return { state: { ...state, picture: order.picture, playing: true }, passed: true, file: order.picture !== state.picture };
  return { state: { ...state, playing: order.kind === 'resume' && state.picture !== null }, passed: true, file: false };
}
