// Mistakes put into the shop's code on purpose. For each of them the search has to find a day that ends badly.
// A search that finds nothing wrong proves little, unless it is known to notice when something is.
import type { Damage } from './judge.ts';
import { program, type Program } from './program.ts';
import { shopSource, shopTables, toJavaScript } from './source.ts';
import type { Words } from './story.ts';

export interface Mistake {
  what: Words;
  finds: Damage;
  edits: [old: string, now: string][];
}

const lock = '  await sql`select pg_advisory_xact_lock(${sale.shop})`; // rule: one-at-a-time\n';
const shelf = '  const [shelf] = await sql`select pieces from stock where item = ${sale.item}`;\n';
const refuse = "  if (answer === 'sold out') return answer;\n";
const row = '  await sql`insert into sales (key, item, customer, price)\n    values (${sale.key}, ${sale.item}, ${sale.customer}, ${sale.price})`;\n';
const debt = '  await sql`update customers set owes = owes + ${sale.price} where id = ${sale.customer}`;\n';
const keep = '  await remember(sql, sale.key, answer); // rule: one-key\n';
const commit = '    await sql`commit`; // rule: all-or-nothing\n';
const forget = '  await phone.forget(sale);\n';

export const mistakes: Mistake[] = [
  {
    what: { en: 'The phone says “Sold” first and saves the sale after that.', ko: '휴대폰이 ‘판매 완료’를 먼저 띄우고 나서 저장한다.' },
    finds: 'lost',
    edits: [["  await phone.save(sale); // rule: save-first\n  await phone.show(sale, 'sold');\n", "  await phone.show(sale, 'sold');\n  await phone.save(sale);\n"]],
  },
  {
    what: { en: 'The phone forgets the sale as soon as it is sent.', ko: '휴대폰이 보내자마자 판매 기록을 지운다.' },
    finds: 'lost',
    edits: [[forget, ''], ['  while (!answer)', `${forget}  while (!answer)`]],
  },
  {
    what: { en: 'The phone gives up after the second try.', ko: '휴대폰이 두 번 보내 보고 포기한다.' },
    finds: 'lost',
    edits: [['  while (!answer) answer = await phone.send(sale);', '  if (!answer) answer = await phone.send(sale);']],
  },
  {
    what: { en: 'The server says “recorded” to a sale it has refused.', ko: '서버가 거절한 판매에도 ‘기록됨’이라고 답한다.' },
    finds: 'lost',
    edits: [[refuse, "  if (answer === 'sold out') return 'recorded';\n"]],
  },
  {
    what: { en: 'The key is written down after the commit.', ko: '커밋한 뒤에 키를 저장한다.' },
    finds: 'twice',
    edits: [[keep, ''], [commit, `${commit}    await remember(sql, sale.key, answer);\n`]],
  },
  {
    what: { en: 'The customer’s debt is added after the commit.', ko: '커밋한 뒤에 손님 외상을 더한다.' },
    finds: 'half',
    edits: [[debt, ''], [commit, `${commit}    if (answer === 'recorded') ${debt.trim()}\n`]],
  },
  {
    what: { en: 'The server mixes up the units and writes a price that is a hundred times too high.', ko: '서버가 가격의 단위를 착각해 백 배로 적는다.' },
    finds: 'wrong',
    edits: [['${sale.customer}, ${sale.price})`;', '${sale.customer}, ${sale.price * 100})`;']],
  },
  {
    what: { en: 'The lock is taken after looking at the shelf.', ko: '재고를 읽고 나서 잠금을 건다.' },
    finds: 'oversold',
    edits: [[lock, ''], [shelf, shelf + lock]],
  },
  {
    what: { en: 'The server still sells when the shelf says 0.', ko: '재고가 0장인데도 판매한다.' },
    finds: 'oversold',
    edits: [['shelf.pieces > 0', 'shelf.pieces >= 0']],
  },
  {
    what: { en: 'The sale is written before the shelf is checked.', ko: '재고를 확인하기 전에 판매부터 적는다.' },
    finds: 'refused but written',
    edits: [[row, ''], [refuse, row + refuse]],
  },
  {
    what: { en: 'The server never sells the last shirt.', ko: '마지막 한 장은 절대 팔지 않는다.' },
    finds: 'refused too early',
    edits: [['shelf.pieces > 0', 'shelf.pieces > 1']],
  },
];

/** The shop with one mistake in it. */
export function broken({ edits, what }: Mistake): Program {
  let text = shopSource;
  for (const [old, now] of edits) {
    if (text.split(old).length !== 2) throw new Error(`${what.en} This is not in shop.ts exactly once:\n${old}`);
    text = text.replace(old, () => now);
  }
  return program(toJavaScript(text), shopTables);
}
