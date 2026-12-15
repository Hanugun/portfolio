// Small, executable browser models, not connections to the production products.
export const stock = [24, 16, 8];
export const prices = [245000, 180000, 320000];
export interface Entry { id: string; quantities: number[]; amount: number; credit: boolean; reverses?: string }
export interface Shop { online: boolean; entries: Entry[]; acknowledged: string[] }
export const newShop = (): Shop => ({ online: false, entries: [], acknowledged: [] });
export function appendEntry(shop: Shop, entry: Entry): Shop {
  if (shop.entries.some(e => e.id === entry.id)) return shop;
  if (entry.reverses && (!shop.entries.some(e => e.id === entry.reverses && !e.reverses) || shop.entries.some(e => e.reverses === entry.reverses))) return shop;
  return { ...shop, entries: [...shop.entries, entry], acknowledged: shop.online ? [...shop.acknowledged, entry.id] : shop.acknowledged };
}
export const reconnect = (shop: Shop): Shop => ({ ...shop, online: !shop.online, acknowledged: !shop.online ? shop.entries.map(e => e.id) : shop.acknowledged });
export const balance = (shop: Shop) => ({
  stock: stock.map((n, i) => n - shop.entries.reduce((total, e) => total + e.quantities[i], 0)),
  revenue: shop.entries.reduce((n, e) => n + e.amount, 0),
  debt: shop.entries.filter(e => e.credit).reduce((n, e) => n + e.amount, 0),
  pending: shop.entries.filter(e => !shop.acknowledged.includes(e.id)).length,
});
export const reverseEntry = (entry: Entry, id: string): Entry => ({ id, quantities: entry.quantities.map(n => -n), amount: -entry.amount, credit: entry.credit, reverses: entry.id });
export interface ChatGate { used: number; limit: number }
export function sendChat(gate: ChatGate, flagged: boolean) {
  if (flagged) return { ...gate, result: 'moderated' as const };
  if (gate.used >= gate.limit) return { ...gate, result: 'quota' as const };
  return { ...gate, used: gate.used + 1, result: 'sent' as const };
}
// The two implementations actually execute against every acceptance case.
// The first intentionally reuses an index. The second fixes that defect.
export function twoSum(nums: number[], target: number, fixed: boolean): number[] | null {
  if (!fixed) {
    for (let i = 0; i < nums.length; i++) {
      const j = nums.indexOf(target - nums[i]);
      if (j !== -1) return [i, j];
    }
    return null;
  }
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
  return null;
}
export function validPair(nums: number[], target: number, pair: number[] | null) {
  if (pair) return pair.length === 2 && pair[0] !== pair[1] && nums[pair[0]] + nums[pair[1]] === target;
  return !nums.some((n, i) => nums.some((m, j) => i !== j && n + m === target));
}
export const acceptance = [{ nums: [2, 7, 11, 15], target: 9 }, { nums: [3, 3], target: 6 }, { nums: [1, 2, 5], target: 10 }];
export interface Cut { id: string; seconds: number; planned: boolean }
export const roughCut: Cut[] = [{ id: 'opening', seconds: 3, planned: true }, { id: 'flash', seconds: .12, planned: false }, { id: 'turn', seconds: 3, planned: true }, { id: 'ending', seconds: 3, planned: true }];
export const checkEdit = (cuts: Cut[]) => cuts.filter(c => !c.planned).map(c => c.id);
export const cutAt = (cuts: Cut[], seconds: number) => {
  let elapsed = 0;
  return cuts.find(c => { elapsed += c.seconds; return seconds < elapsed; }) ?? cuts.at(-1)!;
};
