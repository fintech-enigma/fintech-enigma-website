begin;
-- Administrator rights are granted ONLY by the project owner in SQL/Dashboard.
create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
create policy own_admin_status on public.admin_users for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;
create function public.is_editor() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_editor() from public;
grant execute on function public.is_editor() to anon, authenticated;

create table public.fund_returns (
  date date primary key check (date >= '2023-02-26'),
  monthly numeric not null check (monthly between -100 and 10000),
  fund numeric not null check (fund between -100 and 100000),
  index_date date not null,
  index_close numeric not null check (index_close > 0 and index_close <= 1000000),
  benchmark numeric generated always as ((index_close / 1226.6500244140625 - 1) * 100) stored,
  index_source text not null check (length(index_source) between 1 and 500),
  updated_at timestamptz not null default now(),
  check (index_date <= date and index_date >= date - 7)
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 160),
  title text not null check (length(title) between 1 and 160),
  kind text not null check (kind in ('Årsrapport','Halvårsrapport','Analyse')),
  description text not null default '' check (length(description) <= 2000),
  period_end date not null,
  pdf_url text not null check (pdf_url ~ '^(/reports/[^[:space:]]+\.pdf|https://[^[:space:]]+)$'),
  published boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.board_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 160),
  role text not null check (length(role) between 1 and 160),
  image_url text not null check (image_url ~ '^(/images/[^[:space:]]+|https://[^[:space:]]+)$'),
  linkedin_url text not null default '' check (linkedin_url = '' or linkedin_url ~ '^https://(www\.)?linkedin\.com/in/[^[:space:]]+$'),
  sort_order integer not null default 0 check (sort_order between 0 and 1000),
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  board_period text not null check (board_period ~ '^20[0-9]{2}/20[0-9]{2}$'),
  group_image text not null check (group_image ~ '^(/images/[^[:space:]]+|https://[^[:space:]]+)$'),
  analysts_image text not null check (analysts_image ~ '^(/images/[^[:space:]]+|https://[^[:space:]]+)$'),
  managers_image text not null check (managers_image ~ '^(/images/[^[:space:]]+|https://[^[:space:]]+)$'),
  updated_at timestamptz not null default now()
);
create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = clock_timestamp(); return new; end;
$$;
revoke all on function public.touch_updated_at() from public;

alter table public.fund_returns enable row level security;
alter table public.reports enable row level security;
alter table public.board_members enable row level security;
alter table public.site_settings enable row level security;
create policy public_returns on public.fund_returns for select to anon, authenticated using (true);
create policy public_reports on public.reports for select to anon, authenticated using (published or (select public.is_editor()));
create policy public_board on public.board_members for select to anon, authenticated using (active or (select public.is_editor()));
create policy public_settings on public.site_settings for select to anon, authenticated using (true);
-- No destructive DELETE API; reports/members can be archived and restored.
do $$ declare table_name text; begin
  foreach table_name in array array['fund_returns','reports','board_members','site_settings'] loop
    execute format('revoke all on public.%I from anon, authenticated', table_name);
    execute format('grant select on public.%I to anon, authenticated', table_name);
    execute format('grant insert, update on public.%I to authenticated', table_name);
    execute format('create policy editor_insert on public.%I for insert to authenticated with check ((select public.is_editor()))', table_name);
    execute format('create policy editor_update on public.%I for update to authenticated using ((select public.is_editor())) with check ((select public.is_editor()))', table_name);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.touch_updated_at()', table_name);
  end loop;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('reports','reports',true,26214400,array['application/pdf']),
 ('people','people',true,10485760,array['image/jpeg','image/png','image/webp']);
create policy editor_upload on storage.objects for insert to authenticated
 with check (bucket_id in ('reports','people') and (select public.is_editor()));
create policy editor_read_files on storage.objects for select to authenticated
 using (bucket_id in ('reports','people') and (select public.is_editor()));
-- Immutable upload names; no overwrite or deletion permissions from the browser.
commit;
