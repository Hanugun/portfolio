-- The tables behind shop.ts. The key of a sale is made on the phone.
-- An item belongs to one shop, so the shop's lock covers its shelf too.
create table stock (item text primary key, pieces integer not null);
create table customers (id text primary key, owes integer not null default 0);
create table sales (key uuid not null, item text not null references stock,
  customer text not null references customers, price integer not null);
create table answers (key uuid not null, answer text not null);
alter table answers add primary key (key); -- rule: one-key
