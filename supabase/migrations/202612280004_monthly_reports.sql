-- Run after 202612280003_members_reports.sql and deployment of the PDFs.
begin;
insert into public.reports (slug,title,kind,description,period_end,pdf_url,published)
select 'manedsrapport-november-2026', 'Månedsrapport november 2026', 'Månedsrapport', 'Uro i AI-sektoren og høy volatilitet. Vi kjøpte Ericsson og Bonheur og solgte Keo Capital.', '2026-11-30', '/reports/manedsrapport-november-2026.pdf', true
where not exists (
  select 1 from public.reports where kind = 'Månedsrapport'
  and date_trunc('month',period_end::timestamp) = date_trunc('month',date '2026-11-30'::timestamp)
)
on conflict (slug) do nothing;
insert into public.reports (slug,title,kind,description,period_end,pdf_url,published)
select 'manedsrapport-oktober-2026', 'Månedsrapport oktober 2026', 'Månedsrapport', 'Hvorfor vi mener en bredere AI-korreksjon er blitt mer sannsynlig. Ny posisjon i Mowi.', '2026-10-31', '/reports/manedsrapport-oktober-2026.pdf', true
where not exists (
  select 1 from public.reports where kind = 'Månedsrapport'
  and date_trunc('month',period_end::timestamp) = date_trunc('month',date '2026-10-31'::timestamp)
)
on conflict (slug) do nothing;
insert into public.reports (slug,title,kind,description,period_end,pdf_url,published)
select 'manedsrapport-september-2026', 'Månedsrapport september 2026', 'Månedsrapport', 'Vår første månedsrapport. Gull løftet porteføljen, og vi kjøpte Norbit.', '2026-09-30', '/reports/manedsrapport-september-2026.pdf', true
where not exists (
  select 1 from public.reports where kind = 'Månedsrapport'
  and date_trunc('month',period_end::timestamp) = date_trunc('month',date '2026-09-30'::timestamp)
)
on conflict (slug) do nothing;
commit;
