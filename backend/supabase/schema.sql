create extension if not exists pgcrypto;

create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  name varchar not null,
  type varchar not null check (type in ('Cash', 'Bank', 'E-Wallet')),
  balance numeric(15, 2) not null default 0,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  title varchar not null,
  amount numeric(15, 2) not null check (amount > 0),
  type varchar not null check (type in ('income', 'expense')),
  category varchar not null,
  notes text,
  transaction_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists transactions_wallet_date_idx
  on public.transactions (wallet_id, transaction_date desc, created_at desc);
create index if not exists transactions_date_idx
  on public.transactions (transaction_date desc, created_at desc);

alter table public.wallets enable row level security;
alter table public.transactions enable row level security;

create or replace function public.create_transaction(
  p_wallet_id uuid,
  p_title text,
  p_amount numeric,
  p_type text,
  p_category text,
  p_notes text default null,
  p_transaction_date date default current_date
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
  created_transaction public.transactions;
  balance_change numeric(15, 2);
begin
  if p_amount <= 0 then
    raise exception 'Transaction amount must be greater than zero.';
  end if;
  if p_type not in ('income', 'expense') then
    raise exception 'Transaction type must be income or expense.';
  end if;

  balance_change := case when p_type = 'income' then p_amount else -p_amount end;
  update public.wallets
     set balance = balance + balance_change
   where id = p_wallet_id
     and balance + balance_change >= 0;

  if not found then
    if exists (select 1 from public.wallets where id = p_wallet_id) then
      raise exception 'Insufficient wallet balance.';
    end if;
    raise exception 'Wallet not found.';
  end if;

  insert into public.transactions
    (wallet_id, title, amount, type, category, notes, transaction_date)
  values
    (p_wallet_id, p_title, p_amount, p_type, p_category, p_notes,
     coalesce(p_transaction_date, current_date))
  returning * into created_transaction;
  return created_transaction;
end;
$$;

create or replace function public.delete_transaction(p_transaction_id uuid)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_transaction public.transactions;
  balance_change numeric(15, 2);
begin
  select * into deleted_transaction
    from public.transactions
   where id = p_transaction_id
   for update;
  if not found then
    return null;
  end if;

  balance_change := case
    when deleted_transaction.type = 'income' then -deleted_transaction.amount
    else deleted_transaction.amount
  end;
  update public.wallets
     set balance = balance + balance_change
   where id = deleted_transaction.wallet_id;

  delete from public.transactions where id = p_transaction_id;
  return deleted_transaction;
end;
$$;

revoke all on function public.create_transaction(uuid, text, numeric, text, text, text, date) from public, anon, authenticated;
revoke all on function public.delete_transaction(uuid) from public, anon, authenticated;
grant execute on function public.create_transaction(uuid, text, numeric, text, text, text, date) to service_role;
grant execute on function public.delete_transaction(uuid) to service_role;

-- Optional starter wallets. Run once after creating the tables if desired.
-- insert into public.wallets (name, type, balance, description) values
--   ('Cash', 'Cash', 0, 'Uang tunai'),
--   ('Rekening utama', 'Bank', 0, 'Rekening bank'),
--   ('Dompet digital', 'E-Wallet', 0, 'Saldo e-wallet');
