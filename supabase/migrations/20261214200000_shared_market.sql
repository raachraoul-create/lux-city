-- New private market only. Never read or write legacy profiles/game_state.
begin;
create schema lux_market;
revoke all on schema lux_market from public, anon, authenticated;
create table lux_market.wallet (
  uid uuid primary key references auth.users(id) on delete cascade,
  credits bigint not null default 100 check (credits>=0),
  bags int not null default 0 check (bags>=0)
);
create table lux_market.shop (
  id text primary key,
  item text not null,
  price bigint not null check (price>0),
  qty integer not null check (qty between 0 and 40),
  clerk uuid references auth.users(id) on delete set null,
  until_at timestamptz not null default '-infinity',
  npc_till bigint not null default 0 check (npc_till>=0)
);
insert into lux_market.shop(id,item,price,qty) values ('beckerich-halle','Markttüte',12,12);
create table lux_market.order_receipt (
  uid uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  qty integer not null check (qty between -4 and 4 and qty<>0),
  credits_after bigint not null,
  bags_after integer not null,
  primary key (uid, request_id)
);
alter table lux_market.wallet enable row level security;
alter table lux_market.shop enable row level security;
alter table lux_market.order_receipt enable row level security;
revoke all on all tables in schema lux_market from public, anon, authenticated;

create function public.lux_market_state() returns jsonb
language plpgsql security definer set search_path = ''
as $body$
declare u uuid:=auth.uid(); w lux_market.wallet; s lux_market.shop;
begin
  if u is null then raise exception 'market_auth_required' using errcode='28000'; end if;
  insert into lux_market.wallet(uid) values(u) on conflict do nothing;
  select * into strict w from lux_market.wallet where uid=u;
  select * into strict s from lux_market.shop where id='beckerich-halle';
  return pg_catalog.jsonb_build_object('shop',s.id,'item',s.item,'price',s.price,'stock',s.qty,'credits',w.credits,'bags',w.bags,
    'clerk',case when s.clerk is null or s.until_at<=pg_catalog.clock_timestamp() then 'npc' when s.clerk=u then 'you' else 'player' end);
end
$body$;

-- Server-time lease; browsers disappear without leaving a permanent NPC blockade.
create function public.lux_market_staff(p_action text) returns jsonb
language plpgsql security definer set search_path = ''
as $body$
declare u uuid:=auth.uid(); s lux_market.shop; t timestamptz;
begin
  if u is null then raise exception 'market_auth_required' using errcode='28000'; end if;
  if p_action is null or p_action not in ('take','renew','leave') then raise exception 'market_bad_action'; end if;
  select * into strict s from lux_market.shop where id='beckerich-halle' for update;
  t:=pg_catalog.clock_timestamp();
  if p_action='leave' and s.clerk=u then
    update lux_market.shop set clerk=null,until_at='-infinity' where id=s.id;
  elsif (p_action='take' and (s.clerk is null or s.until_at<=t or s.clerk=u))
     or (p_action='renew' and s.clerk=u and s.until_at>t) then
    update lux_market.shop set clerk=u,until_at=t+interval '30 seconds' where id=s.id;
  end if;
  return public.lux_market_state();
end
$body$;

-- Positive qty buys; negative qty returns owned unopened bags to the staffed till.
-- The request ID persists across retries. The single shop row serializes all stock,
-- clerk and wallet mutations before balances are touched.
create function public.lux_market_trade(p_request uuid,p_qty integer) returns jsonb
language plpgsql security definer set search_path = ''
as $body$
declare u uuid:=auth.uid(); s lux_market.shop; w lux_market.wallet; r lux_market.order_receipt;
  operator uuid; t timestamptz; total bigint;
begin
  if u is null then raise exception 'market_auth_required' using errcode='28000'; end if;
  if p_request is null or p_qty is null or p_qty=0 or p_qty not between -4 and 4 then raise exception 'market_bad_order'; end if;
  select * into strict s from lux_market.shop where id='beckerich-halle' for update;
  if s.clerk is not null and s.until_at>pg_catalog.clock_timestamp() then operator:=s.clerk; end if;
  insert into lux_market.wallet(uid) values(u) on conflict do nothing;
  select * into strict w from lux_market.wallet where uid=u for update;
  select * into r from lux_market.order_receipt where uid=u and request_id=p_request;
  if found then
    if r.qty<>p_qty then raise exception 'market_request_conflict'; end if;
    return public.lux_market_state()||pg_catalog.jsonb_build_object('receipt',r.request_id,'duplicate',true);
  end if;
  total:=p_qty*s.price;
  if p_qty>0 then
    if operator=u then raise exception 'market_no_self_purchase'; end if;
    if s.qty<p_qty then raise exception 'market_sold_out'; end if;
    if w.credits<total then raise exception 'market_insufficient_credits'; end if;
    update lux_market.wallet set credits=credits-total,bags=bags+p_qty where uid=u;
    if operator is null then update lux_market.shop set qty=qty-p_qty,npc_till=npc_till+total where id=s.id;
    else
      -- A player-run till receives seller proceeds after the same stock debit.
      update lux_market.shop set qty=qty-p_qty where id=s.id;
      insert into lux_market.wallet(uid,credits) values(operator,100+total)
        on conflict (uid) do update set credits=lux_market.wallet.credits+total;
    end if;
  else
    if operator is distinct from u then raise exception 'market_clerk_required'; end if;
    if w.bags< -p_qty then raise exception 'market_insufficient_bags'; end if;
    if s.qty-p_qty>40 then raise exception 'market_stock_limit'; end if;
    -- The clerk restocks only from their own purchases. No currency is minted.
    update lux_market.wallet set bags=bags+p_qty where uid=u;
    update lux_market.shop set qty=qty-p_qty where id=s.id;
  end if;
  select * into strict w from lux_market.wallet where uid=u;
  insert into lux_market.order_receipt values(u,p_request,p_qty,w.credits,w.bags);
  return public.lux_market_state()||pg_catalog.jsonb_build_object('receipt',p_request,'duplicate',false);
end
$body$;

revoke all on function public.lux_market_state() from public, anon, authenticated;
revoke all on function public.lux_market_staff(text) from public, anon, authenticated;
revoke all on function public.lux_market_trade(uuid,integer) from public, anon, authenticated;
grant execute on function public.lux_market_state() to authenticated;
grant execute on function public.lux_market_staff(text) to authenticated;
grant execute on function public.lux_market_trade(uuid,integer) to authenticated;
commit;
