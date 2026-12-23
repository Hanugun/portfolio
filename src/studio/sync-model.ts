// A small working model of how Orta keeps sales safe when the internet drops:
// a queue on the phone, a ledger on the server and one key per sale.
export type Stage = 'waiting' | 'unanswered' | 'confirmed';
export interface PhoneSale { no: number; key: string; stage: Stage }
export interface LedgerRow { no: number; key: string; repeats: number }
export interface SyncState { online: boolean; phone: PhoneSale[]; ledger: LedgerRow[] }

export function startState(keys: [string, string] = ['3b90', 'e41c']): SyncState {
  return {
    online: true,
    phone: keys.map((key, i) => ({ no: i + 1, key, stage: 'confirmed' })),
    ledger: keys.map((key, i) => ({ no: i + 1, key, repeats: 0 })),
  };
}

const patch = (state: SyncState, key: string, stage: Stage): SyncState =>
  ({ ...state, phone: state.phone.map(sale => sale.key === key ? { ...sale, stage } : sale) });

/** The phone saves the sale first. Sending it comes later. */
export const sell = (state: SyncState, key: string): SyncState =>
  ({ ...state, phone: [...state.phone, { no: state.phone.length + 1, key, stage: 'waiting' }] });

/** The oldest sale the server has not confirmed. The queue leaves in order. */
export const nextToSend = (state: SyncState) => state.phone.find(sale => sale.stage !== 'confirmed');

/** Sent, and no answer yet. If the answer never comes, it is sent again. */
export const markSent = (state: SyncState, key: string) => patch(state, key, 'unanswered');
export const markWaiting = (state: SyncState, key: string) => patch(state, key, 'waiting');
export const confirm = (state: SyncState, key: string) => patch(state, key, 'confirmed');

/** The server records each key once. A repeat is noticed and not counted. */
export function receive(state: SyncState, sale: Pick<PhoneSale, 'no' | 'key'>): SyncState {
  if (state.ledger.some(row => row.key === sale.key))
    return { ...state, ledger: state.ledger.map(row => row.key === sale.key ? { ...row, repeats: row.repeats + 1 } : row) };
  return { ...state, ledger: [...state.ledger, { no: sale.no, key: sale.key, repeats: 0 }] };
}

/** Counted from the two lists, never assumed. */
export function totals(state: SyncState) {
  const recorded = new Set(state.ledger.map(row => row.key));
  return {
    sold: state.phone.length,
    recorded: state.ledger.length,
    lost: state.phone.filter(sale => sale.stage === 'confirmed' && !recorded.has(sale.key)).length,
    twice: state.ledger.length - recorded.size,
  };
}

/** Reads a state saved in this tab, or gives nothing if it does not look right. */
export function restore(text: string | null): SyncState | null {
  try {
    const value = JSON.parse(text ?? '') as SyncState;
    const stages = ['waiting', 'unanswered', 'confirmed'];
    const ok = typeof value.online === 'boolean' && Array.isArray(value.phone) && Array.isArray(value.ledger)
      && value.phone.every(s => typeof s.key === 'string' && Number.isInteger(s.no) && stages.includes(s.stage))
      && value.ledger.every(r => typeof r.key === 'string' && Number.isInteger(r.no) && Number.isInteger(r.repeats));
    return ok ? value : null;
  } catch { return null; }
}
