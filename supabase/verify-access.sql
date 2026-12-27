-- Run AFTER the migrations in Supabase SQL Editor. Test changes roll back.
-- This is a real database authorization check, not a browser/UI test.
begin;
insert into auth.users(id,email) values
 ('00000000-0000-4000-9000-000000000001','rls-editor-test@example.invalid'),
 ('00000000-0000-4000-9000-000000000002','rls-reader-test@example.invalid');
insert into public.admin_users(user_id) values ('00000000-0000-4000-9000-000000000001');
insert into public.reports(slug,title,kind,description,period_end,pdf_url,published)
 values ('rls-hidden-test','Test','Analyse','','2026-01-01','/reports/test.pdf',false);
set local role anon;
do $$ begin
 if public.is_editor() then raise exception 'Anonymous editor access'; end if;
 if exists(select 1 from public.reports where slug='rls-hidden-test') then raise exception 'Anonymous draft visibility'; end if;
 begin
  insert into public.fund_returns(date,monthly,fund,index_date,index_close,index_source) values('2027-01-01',0,0,'2027-01-01',1000,'test');
  raise exception 'Anonymous write unexpectedly succeeded';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-9000-000000000002',true);
do $$ begin
 if public.is_editor() then raise exception 'Non-editor has editing rights'; end if;
 if exists(select 1 from public.reports where slug='rls-hidden-test') then raise exception 'Non-editor draft visibility'; end if;
 begin
  insert into public.admin_users(user_id) values ('00000000-0000-4000-9000-000000000002');
  raise exception 'Self-escalation unexpectedly succeeded';
 exception when insufficient_privilege then null; end;
 begin
  insert into public.board_members(name,role,image_url) values ('Test','Test','/images/test.jpg');
  raise exception 'Non-editor write unexpectedly succeeded';
 exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-9000-000000000001',true);
do $$ begin
 if not public.is_editor() then raise exception 'Editor missing editing rights'; end if;
 if not exists(select 1 from public.reports where slug='rls-hidden-test') then raise exception 'Editor cannot see drafts'; end if;
 update public.reports set title='Editor updated' where slug='rls-hidden-test';
 if not exists(select 1 from public.reports where slug='rls-hidden-test' and title='Editor updated') then raise exception 'Editor update failed'; end if;
end $$;
reset role;
rollback;
select 'Tilgangstestene besto. Ingen testdata ble lagret.' as result;
