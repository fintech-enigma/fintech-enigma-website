# Fintech Enigma

React/Vite-nettside med adminside og klargjort Supabase-integrasjon. Ikke publisert.

## Start lokalt

```sh
npm install
npm run dev
```

Åpne `/admin` for administrasjon. Uten Supabase-konfigurasjon vises en skrivebeskyttet forhåndsvisning, og nettsiden bruker den eksisterende innholdskopien. Ingen testinnlogging eller lokalStorage-basert autorisasjon brukes.

**Begynn med [oppsettsguiden](docs/ADMIN-OPPSETT.md).** Den dekker database, tilgangsregler, første bruker, miljøvariabler, OSEBX-funksjonen og senere Netlify-publisering.

## Kontroller

```sh
npm run build
npm run lint
npm test
```

`supabase/verify-access.sql` kjøres separat mot det konfigurerte Supabase-prosjektet. Den må bestå før løsningen settes i drift. Lokal bygging og enhetstester kan ikke bekrefte at skyens innlogging, tilgangsregler og opplasting er riktig konfigurert.

## Data og redigering

- `src/admin/`: innlogging, avkastning, rapporter, styremedlemmer og gruppebilder.
- `src/lib/ContentProvider.jsx`: offentlig innhold fra Supabase; oppdateres ved fokus og hvert 30. sekund.
- `supabase/migrations/`: skjema, serverstyrte tilgangsregler og eksisterende innhold.
- `src/data/initial-content.json`: lokal innholdskopi for forhåndsvisning før Supabase er konfigurert. Ved feil i skytilkoblingen vises sist innlastede innhold med en melding.
- `src/data/fund-returns.csv`: opprinnelig semikolonskilt avkastningsfil. Når Supabase er aktiv, er databasen datakilden og denne filen oppdateres ikke automatisk.
- `src/data/osebx-source.json`: historiske OSEBX-sluttkurser hentet fra Yahoo Finance 26.12.2026.
- `supabase/functions/osebx-quote/`: autentisert OSEBX-oppslag. Ingen service_role-nøkkel sendes til nettleseren.
- `public/images` og `public/reports`: eksisterende bilder og rapporter. Nye filer lagres i Supabase Storage.

Kumulativ fondsavkastning bruker verdiene fra den innsendte tabellen, uten omberegning fra avrundede månedstall. OSEBX beregnes fra sluttkurs 24.02.2023, 1226,6500244140625: `(sluttkurs/startkurs - 1) * 100`. Startdatoen 26.02.2023 var en søndag.

Rapportene sorteres etter rapportperiodens slutt. Nyeste publiserte års- eller halvårsrapport styrer både bannerknappen og rapportboksen på forsiden. Analyser vises i egen del av Innsikt. Rapporter kan skjules og styremedlemmer deaktiveres uten sletting.

`npm run seed:prepare` gjenskaper den lokale innholdskopien og startdata-SQL fra opprinnelig CSV, rapportoversikt og medlemsfil. Ikke bruk dette til å overskrive skydata eller som løpende adminverktøy.

## Netlify

`netlify.toml` er kun en lokal konfigurasjonsfil. Ingen publisering er utført. Miljøvariabler settes først lokalt i `.env.local` etter malen `.env.example`. Ikke legg hemmelige nøkler i `VITE_`-variabler.
