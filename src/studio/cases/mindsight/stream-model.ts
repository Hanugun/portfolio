// The way of a chat message in Mindsight, as a small model: filter, daily limit, OpenAI, history. In that order.
export const LIMIT = 10;
export type Message = 'ordinary' | 'harmful';
/** `filter` and `limit` can be taken out by the visitor. `used` counts today's answered messages. */
export interface Day { filter: boolean; limit: boolean; used: number; history: Message[] }
export type Stop = 'filter' | 'limit' | 'history';

export const morning = (): Day => ({ filter: true, limit: true, used: 0, history: [] });
export const left = (day: Day) => Math.max(0, LIMIT - day.used);

export function send(day: Day, message: Message): { day: Day; stop: Stop } {
  if (day.filter && message === 'harmful') return { day, stop: 'filter' };
  if (day.limit && left(day) === 0) return { day, stop: 'limit' };
  return { day: { ...day, used: day.used + 1, history: [...day.history, message] }, stop: 'history' };
}
