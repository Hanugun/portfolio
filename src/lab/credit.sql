-- The tables behind credit.ts. A lower id is an older debt.
create table accounts (customer text primary key, credit integer not null default 0);
create table debts (id integer generated always as identity primary key, customer text not null, unpaid integer not null);
