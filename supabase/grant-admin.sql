-- Replace the email with an existing Auth user's email. Run as project owner.
-- Never run this from the website or grant direct insert access to admin_users.
do $$
declare target_id uuid;
begin
 select id into target_id from auth.users where lower(email)=lower('BYTT-TIL-DIN-EPOST');
 if target_id is null then raise exception 'Opprett eller inviter brukeren i Authentication først.'; end if;
 insert into public.admin_users(user_id) values(target_id) on conflict do nothing;
end $$;
-- Revoke later (replace email):
-- delete from public.admin_users where user_id in (select id from auth.users where lower(email)=lower('EPOST'));
