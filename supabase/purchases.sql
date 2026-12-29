-- Atualização incremental sobre reservations.sql.
alter table public.wedding_gifts alter column quantity drop not null,
  add column offer jsonb not null default '{}'::jsonb;
alter table public.wedding_gift_reservations add column purchase_request_id uuid unique;

CREATE OR REPLACE FUNCTION public.wedding_reserve(data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare gift public.wedding_gifts%rowtype; previous public.wedding_gift_reservations%rowtype;
  ident uuid; operation uuid; amount integer; allocated bigint; guest text; phone_value text;
begin
  if jsonb_typeof(data)!='object' or data->'consent' is distinct from 'true'::jsonb
     or coalesce(data->>'website','')!='' or jsonb_typeof(data->'quantity') is distinct from 'number'
     or (data->>'quantity') !~ '^[0-9]{1,4}$' then raise exception 'invalid'; end if;
  amount=(data->>'quantity')::integer; operation=(data->>'request_id')::uuid;
  guest=regexp_replace(btrim(data->>'full_name'),'[[:space:]]+',' ','g'); phone_value=data->>'phone';
  if amount not between 1 and 1000 or operation is null or guest is null
     or char_length(guest) not between 5 and 120 or guest !~ '^[[:alpha:]][[:alpha:] ''’.-]*[[:space:]][[:alpha:] ''’.-]+$'
     or phone_value is null or phone_value !~ '^\+[1-9][0-9]{9,14}$'
     then raise exception 'invalid'; end if;
  select * into gift from public.wedding_gifts where id=data->>'gift_id' for update;
  if not found or not gift.active then raise exception 'unavailable'; end if;
  select * into previous from public.wedding_gift_reservations where request_id=operation;
  if found then
    if previous.state='cancelled' then raise exception 'duplicate'; end if;
    if previous.gift_id=gift.id and previous.phone=phone_value and previous.normalized_name=lower(guest) and previous.quantity=amount then
      return jsonb_build_object('saved',true,'reservation_id',previous.id);
    end if;
    raise exception 'duplicate';
  end if;
  select coalesce(sum(quantity),0) into allocated from public.wedding_gift_reservations where gift_id=gift.id and state!='cancelled';
  if gift.quantity is null or gift.offer @> '{"unidentified":true}'::jsonb or amount>gift.quantity-allocated then raise exception 'unavailable'; end if;
  insert into public.wedding_gift_reservations(request_id,gift_id,full_name,phone,quantity,consent)
    values(operation,gift.id,guest,phone_value,amount,true) returning id into ident;
  return jsonb_build_object('saved',true,'reservation_id',ident);
end $function$
;

CREATE OR REPLACE FUNCTION public.wedding_catalog()
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select jsonb_build_object('gifts',coalesce(jsonb_agg(to_jsonb(c) order by c.id),'[]'::jsonb)) from (
    select g.id,g.name,g.description,g.image,g.url,g.kind,g.price_cents,g.quantity,g.offer,
      coalesce(sum(r.quantity) filter(where r.state='received'),0)::integer as purchased,
      coalesce(sum(r.quantity) filter(where r.state='reserved'),0)::integer as reserved,
      greatest(0,g.quantity-coalesce(sum(r.quantity) filter(where r.state!='cancelled'),0))::integer as remaining,
      case when g.quantity is null then 'disponivel' when coalesce(sum(r.quantity) filter(where r.state='received'),0)>=g.quantity then 'ganhamos'
        when coalesce(sum(r.quantity) filter(where r.state!='cancelled'),0)<g.quantity then 'disponivel'
        else 'reservado' end as status
    from public.wedding_gifts g left join public.wedding_gift_reservations r on r.gift_id=g.id
    where g.active group by g.id
  ) c;
$function$
;

create or replace function public.wedding_upsert_gift(data jsonb) returns void
language plpgsql security invoker set search_path='' as $$
declare allocated bigint;
begin
  -- Mesma ordem de bloqueio da reserva; não reduz estoque abaixo do comprometido.
  perform 1 from public.wedding_gifts where id=data->>'id' for update;
  select coalesce(sum(quantity),0) into allocated from public.wedding_gift_reservations where gift_id=data->>'id' and state!='cancelled';
  if coalesce((data->>'quantity')::integer,0)<allocated then raise exception 'quantity_below_allocations'; end if;
  insert into public.wedding_gifts(id,name,description,image,url,kind,price_cents,quantity,offer)
    values(data->>'id',data->>'name',coalesce(data->>'description',''),coalesce(data->>'image','assets/images/presente.svg'),
      coalesce(data->>'url',''),coalesce(data->>'kind','traditional'),(data->>'price_cents')::integer,(data->>'quantity')::integer,coalesce(data->'offer','{}'::jsonb))
    on conflict(id) do update set name=excluded.name,description=excluded.description,image=excluded.image,
      url=excluded.url,kind=excluded.kind,price_cents=excluded.price_cents,quantity=excluded.quantity,offer=case when data ? 'offer' then excluded.offer else public.wedding_gifts.offer end,active=true,updated_at=now();
end $$;

create function public.wedding_purchase(data jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
  gift public.wedding_gifts%rowtype;
  allocation public.wedding_gift_reservations%rowtype;
  operation uuid := (data->>'request_id')::uuid;
  receipt uuid := (data->>'reservation_id')::uuid;
  result jsonb;
begin
  if operation is null or data->'consent' is distinct from 'true'::jsonb then raise exception 'invalid'; end if;
  select * into gift from public.wedding_gifts where id=data->>'gift_id' for update;
  if not found or not gift.active then raise exception 'unavailable'; end if;
  if receipt is null then
    if exists(select 1 from public.wedding_gift_reservations where request_id=operation and purchase_request_id is distinct from operation) then raise exception 'duplicate'; end if;
    result := public.wedding_reserve(data);
    select * into strict allocation from public.wedding_gift_reservations where id=(result->>'reservation_id')::uuid for update;
  else
    select * into allocation from public.wedding_gift_reservations where id=receipt for update;
  end if;
  if allocation.id is null or allocation.gift_id is distinct from gift.id
      or allocation.phone is distinct from (data->>'phone')
      or allocation.normalized_name is distinct from lower(regexp_replace(btrim(data->>'full_name'),'[[:space:]]+',' ','g'))
      or allocation.quantity is distinct from (data->>'quantity')::integer
      or allocation.state='cancelled' then raise exception 'unavailable'; end if;
  if allocation.state='received' then
    if allocation.purchase_request_id is distinct from operation then raise exception 'duplicate'; end if;
  else
    update public.wedding_gift_reservations set state='received',purchase_request_id=operation,updated_at=now() where id=allocation.id;
  end if;
  return jsonb_build_object('saved',true,'purchased',true,'reservation_id',allocation.id);
end $$;

create function public.wedding_undo_purchase(receipt uuid) returns void
language plpgsql security invoker set search_path='' as $$
begin
  perform 1 from public.wedding_gifts where id=(select gift_id from public.wedding_gift_reservations where id=receipt) for update;
  update public.wedding_gift_reservations set state='cancelled',updated_at=now() where id=receipt and state='received';
  if not found then raise exception 'purchase_not_open'; end if;
end $$;

revoke all on function public.wedding_purchase(jsonb), public.wedding_undo_purchase(uuid) from public,anon,authenticated;
grant execute on function public.wedding_purchase(jsonb), public.wedding_undo_purchase(uuid) to service_role;
