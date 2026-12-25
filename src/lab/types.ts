// The words the shop's code uses. The code is the same whether a small model or PostgreSQL is behind it.
export type Answer = 'recorded' | 'sold out';

export interface Sale {
  key: string; // made on the phone, and the same every time this sale is sent
  shop: number;
  item: string;
  customer: string;
  price: number;
}

export interface Phone {
  save(sale: Sale): Promise<void>;
  saved(): Promise<Sale[]>;
  forget(sale: Sale): Promise<void>;
  show(sale: Sale, text: 'sold' | Answer): Promise<void>;
  send(sale: Sale): Promise<Answer | undefined>; // undefined: no answer came back
}

export type Value = string | number;
export type Sql = (text: TemplateStringsArray, ...values: Value[]) => Promise<Record<string, any>[]>;
