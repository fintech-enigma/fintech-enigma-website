begin;
-- NULL uses the 58 bundled questions until an editor saves the first change.
-- The existing site_settings policies and updated_at trigger also apply here.
alter table public.site_settings add column if not exists questions jsonb
  check (questions is null or jsonb_typeof(questions) = 'array');

alter table public.reports drop constraint if exists reports_kind_check;
alter table public.reports add constraint reports_kind_check
  check (kind in ('Månedsrapport', 'Halvårsrapport', 'Årsrapport', 'Analyse'));

-- Preserve any editorial changes made after the initial import.
update public.reports set description = 'Fondet falt 0,22 %, mot en oppgang på 12,07 % for OSEBX. Rapporten forklarer hvorfor, posisjon for posisjon.'
 where slug = 'halvarsrapport-2026' and description = 'Rapport fra første halvår 2026.';
update public.reports set description = 'Fondet steg 18,37 %, mot 18,44 % for OSEBX. Et defensivt første halvår og nye posisjoner i andre.'
 where slug = 'arsrapport-2025' and description = 'Fondets utvikling og arbeidet gjennom 2025.';
update public.reports set title = 'Stresstest av porteføljen H2 2025'
 where slug = 'stresstest-2025' and title = 'Stresstest av porteføljen 2025';
update public.reports set description = 'Stresstest av porteføljen for andre halvår 2025.'
 where slug = 'stresstest-2025' and description = 'Stresstest av porteføljen for hele 2025.';
commit;
