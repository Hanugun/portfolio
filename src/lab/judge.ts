// The judge never looks at the code. It compares what the sellers saw with what the book says.
import type { Situation, World } from './world.ts';

export type Damage = 'lost' | 'twice' | 'half' | 'wrong' | 'oversold' | 'refused but written' | 'refused too early';

export function judge(world: World, end: Situation): Damage | undefined {
  const { sales, stock, customers } = end.book;
  const rows = world.sales.map(sale => sales.filter(row => row.key === sale.key));
  const refused = end.phones.some(({ shown }) => shown === 'sold out');

  // More sales in the book than there were shirts, and every seller was told it is fine.
  if (sales.length > world.pieces && !refused && rows.every(found => found.length < 2)) return 'oversold';
  for (const [i, { item, customer, price }] of world.sales.entries()) {
    const { shown } = end.phones[i];
    const written = rows[i].length;
    if (written > 1) return 'twice';
    if (shown === 'sold out' && written) return 'refused but written';
    if ((shown === 'sold' || shown === 'recorded') && !written) return 'lost';
    // The seller sees one of the shop's own answers, and nothing else.
    if (!['', 'sold', 'recorded', 'sold out'].includes(shown)) return 'wrong';
    // The row says what was sold, to whom and for how much.
    if (rows[i].some(row => row.item !== item || row.customer !== customer || row.price !== price)) return 'wrong';
    // The parts of a sale must agree: the row, the shelf and what the customer owes.
    const bought = sales.filter(row => row.customer === customer);
    if (customers[customer] !== bought.reduce((sum, { price }) => sum + price, 0)) return 'half';
  }
  if (stock[world.sales[0].item] !== world.pieces - sales.length) return 'half';
  // Nobody is sent away while a shirt is left.
  if (refused && sales.length < world.pieces) return 'refused too early';
}
