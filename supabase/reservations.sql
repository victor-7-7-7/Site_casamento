-- Após setup.sql, no SQL Editor autenticado. Não contém presentes ou pessoas reais.
-- Também fecha o INSERT público do modelo antigo: todo envio passa pela Edge Function.
begin;
revoke all on public.wedding_rsvps from public, anon, authenticated;
revoke insert (full_name,phone,attending,companion_count,companions,notes,consent)
  on public.wedding_rsvps from anon, authenticated;
drop policy if exists wedding_submit_response on public.wedding_rsvps;
grant usage on schema public to service_role;
grant all on public.wedding_rsvps to service_role;

create table public.wedding_gifts (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  image text not null default 'assets/images/presente.svg' check (image ~ '^(assets/|https://)' and char_length(image)<=2048),
  url text not null default '' check ((url='' or url ~ '^https://') and char_length(url)<=2048),
  kind text not null default 'traditional' check (kind in ('traditional','symbolic')),
  price_cents integer check (price_cents between 0 and 100000000),
  quantity integer not null check (quantity between 1 and 1000),
  active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.wedding_gift_reservations (
  id uuid primary key default gen_random_uuid(), request_id uuid not null unique,
  gift_id text not null references public.wedding_gifts(id),
  full_name text not null check (char_length(btrim(full_name)) between 5 and 120 and btrim(full_name) ~ '[^[:space:]]+[[:space:]]+[^[:space:]]+'),
  normalized_name text generated always as (lower(regexp_replace(btrim(full_name),'[[:space:]]+',' ','g'))) stored,
  phone text not null check (phone ~ '^\+[1-9][0-9]{9,14}$'),
  quantity integer not null check (quantity between 1 and 1000),
  state text not null default 'reserved' check (state in ('reserved','received','cancelled')),
  consent boolean not null check(consent),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index wedding_gift_one_active on public.wedding_gift_reservations(gift_id,phone,normalized_name) where state!='cancelled';
create index wedding_gift_allocations on public.wedding_gift_reservations(gift_id,state);
create table public.wedding_rate_limits (
  client_hash text not null check (client_hash ~ '^[0-9a-f]{64}$'),
  window_start timestamptz not null, attempts integer not null default 1,
  primary key(client_hash,window_start)
);
alter table public.wedding_gifts enable row level security;
alter table public.wedding_gift_reservations enable row level security;
alter table public.wedding_rate_limits enable row level security;
revoke all on public.wedding_gifts,public.wedding_gift_reservations,public.wedding_rate_limits from public,anon,authenticated;
grant all on public.wedding_gifts,public.wedding_gift_reservations,public.wedding_rate_limits to service_role;
-- Sem policies públicas: apenas o servidor usa service_role; nenhuma view contorna RLS.

create function public.wedding_check_rate(client_hash text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare current_attempts integer;
begin
  delete from public.wedding_rate_limits where window_start < now()-interval '2 minutes';
  insert into public.wedding_rate_limits(client_hash,window_start)
    values (client_hash,date_trunc('minute',now()))
    on conflict on constraint wedding_rate_limits_pkey do update
      set attempts=public.wedding_rate_limits.attempts+1
    returning attempts into current_attempts;
  return current_attempts<=10;
end $$;

create function public.wedding_catalog() returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('gifts',coalesce(jsonb_agg(to_jsonb(c) order by c.id),'[]'::jsonb)) from (
    select g.id,g.name,g.description,g.image,g.url,g.kind,g.price_cents,g.quantity,
      greatest(0,g.quantity-coalesce(sum(r.quantity) filter(where r.state!='cancelled'),0))::integer as remaining,
      case when coalesce(sum(r.quantity) filter(where r.state='received'),0)>=g.quantity then 'ganhamos'
        when coalesce(sum(r.quantity) filter(where r.state!='cancelled'),0)<g.quantity then 'disponivel'
        else 'reservado' end as status
    from public.wedding_gifts g left join public.wedding_gift_reservations r on r.gift_id=g.id
    where g.active group by g.id
  ) c;
$$;

create function public.wedding_reserve(data jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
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
  -- Um bloqueio por presente serializa reservas concorrentes e alterações de quantidade.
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
  if amount>gift.quantity-allocated then raise exception 'unavailable'; end if;
  insert into public.wedding_gift_reservations(request_id,gift_id,full_name,phone,quantity,consent)
    values(operation,gift.id,guest,phone_value,amount,true) returning id into ident;
  return jsonb_build_object('saved',true,'reservation_id',ident);
end $$;

-- Uso administrativo somente: SQL Editor autenticado, nunca no navegador.
create function public.wedding_upsert_gift(data jsonb) returns void
language plpgsql security invoker set search_path='' as $$
declare allocated bigint;
begin
  -- Mesma ordem de bloqueio da reserva; não reduz estoque abaixo do comprometido.
  perform 1 from public.wedding_gifts where id=data->>'id' for update;
  select coalesce(sum(quantity),0) into allocated from public.wedding_gift_reservations where gift_id=data->>'id' and state!='cancelled';
  if (data->>'quantity')::integer<allocated then raise exception 'quantity_below_allocations'; end if;
  insert into public.wedding_gifts(id,name,description,image,url,kind,price_cents,quantity)
    values(data->>'id',data->>'name',coalesce(data->>'description',''),coalesce(data->>'image','assets/images/presente.svg'),
      coalesce(data->>'url',''),coalesce(data->>'kind','traditional'),(data->>'price_cents')::integer,(data->>'quantity')::integer)
    on conflict(id) do update set name=excluded.name,description=excluded.description,image=excluded.image,
      url=excluded.url,kind=excluded.kind,price_cents=excluded.price_cents,quantity=excluded.quantity,active=true,updated_at=now();
end $$;

create function public.wedding_finish_reservation(reservation_id uuid, new_state text) returns void
language plpgsql security invoker set search_path='' as $$
begin
  if new_state not in ('received','cancelled') or new_state is null then raise exception 'invalid'; end if;
  update public.wedding_gift_reservations set state=new_state,updated_at=now() where id=reservation_id and state='reserved';
  if not found then raise exception 'reservation_not_open'; end if;
end $$;

revoke all on function public.wedding_check_rate(text),public.wedding_catalog(),public.wedding_reserve(jsonb),public.wedding_upsert_gift(jsonb),public.wedding_finish_reservation(uuid,text) from public,anon,authenticated;
grant execute on function public.wedding_check_rate(text),public.wedding_catalog(),public.wedding_reserve(jsonb),public.wedding_upsert_gift(jsonb),public.wedding_finish_reservation(uuid,text) to service_role;
commit;
