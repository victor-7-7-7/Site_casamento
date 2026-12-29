-- SQL Editor autenticado, após setup.sql + reservations.sql. Tudo sofre rollback.
begin;
do $$
declare table_name text; role_name text; func record;
begin
  foreach table_name in array array['wedding_rsvps','wedding_gifts','wedding_gift_reservations','wedding_rate_limits'] loop
    assert (select relrowsecurity from pg_class where oid=('public.'||table_name)::regclass), 'RLS desativada';
    foreach role_name in array array['anon','authenticated'] loop
      assert not has_table_privilege(role_name,'public.'||table_name,'SELECT'), 'Leitura pública indevida';
      assert not has_any_column_privilege(role_name,'public.'||table_name,'INSERT'), 'INSERT público indevido';
      assert not has_table_privilege(role_name,'public.'||table_name,'UPDATE'), 'UPDATE público indevido';
      assert not has_table_privilege(role_name,'public.'||table_name,'DELETE'), 'DELETE público indevido';
    end loop;
    assert has_table_privilege('service_role','public.'||table_name,'SELECT,INSERT,UPDATE,DELETE'), 'Faltam privilégios do backend';
  end loop;
  for func in select oid from pg_proc where pronamespace='public'::regnamespace and proname in
    ('wedding_reserve','wedding_catalog','wedding_check_rate','wedding_upsert_gift','wedding_finish_reservation') loop
    assert not (select prosecdef from pg_proc where oid=func.oid), 'Função SECURITY DEFINER indevida';
    assert not has_function_privilege('anon',func.oid,'EXECUTE'), 'RPC pública indevida';
    assert not has_function_privilege('authenticated',func.oid,'EXECUTE'), 'RPC authenticated indevida';
    assert has_function_privilege('service_role',func.oid,'EXECUTE'), 'RPC indisponível ao backend';
  end loop;
end $$;
set local role anon;
do $$ begin
  begin
    insert into public.wedding_rsvps(full_name,phone,attending,consent) values('Teste Privado','+5511999990000',false,true);
    raise exception 'INSERT público aceito';
  exception when insufficient_privilege then null; end;
  begin
    perform public.wedding_catalog(); raise exception 'RPC pública aceita';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role service_role;
insert into public.wedding_rsvps(full_name,phone,attending,companion_count,companions,notes,consent)
values('Teste Verificacao','+5511999990000',true,1,array['Pessoa Convidada'],'',true);
do $$ begin
  begin
    insert into public.wedding_rsvps(full_name,phone,attending,consent) values(' TESTE  VERIFICACAO ','+5511999990000',false,true);
    raise exception 'Duplicata RSVP aceita';
  exception when unique_violation then null; end;
  begin
    insert into public.wedding_rsvps(full_name,phone,attending,companion_count,companions,consent)
    values('Teste Invalido','+5511999990001',false,1,array['Pessoa Convidada'],true);
    raise exception 'Acompanhante em ausência aceito';
  exception when check_violation then null; end;
end $$;
select public.wedding_upsert_gift('{"id":"verificacao-privada","name":"Presente de teste","quantity":1}'::jsonb);
do $$
declare payload jsonb; result jsonb; repeat_result jsonb; catalog jsonb;
begin
  payload=jsonb_build_object('gift_id','verificacao-privada','full_name','Pessoa de Teste','phone','+5511999990002','quantity',1,'consent',true,'request_id',gen_random_uuid());
  result=public.wedding_reserve(payload); repeat_result=public.wedding_reserve(payload);
  assert result=repeat_result, 'Idempotência não preservada';
  assert (select count(*) from public.wedding_gift_reservations where gift_id='verificacao-privada')=1, 'Reserva duplicada';
  begin
    perform public.wedding_reserve(payload||jsonb_build_object('request_id',gen_random_uuid(),'phone','+5511999990003'));
    raise exception 'Capacidade ultrapassada';
  exception when raise_exception then if sqlerrm!='unavailable' then raise; end if; end;
  catalog=public.wedding_catalog();
  assert catalog::text not like '%full_name%' and catalog::text not like '%phone%', 'Dados privados no catálogo';
  perform public.wedding_finish_reservation((result->>'reservation_id')::uuid,'received');
  assert (select state from public.wedding_gift_reservations where id=(result->>'reservation_id')::uuid)='received', 'Recebimento não registrado';
  for i in 1..10 loop assert public.wedding_check_rate(repeat('a',64)), 'Limite antecipado'; end loop;
  assert not public.wedding_check_rate(repeat('a',64)), 'Limite de tentativas inativo';
end $$;
reset role;
rollback;
-- Concorrência entre conexões deve ser homologada também no ambiente remoto:
-- duas requisições simultâneas para uma unidade => exatamente um 201 e um 409.
