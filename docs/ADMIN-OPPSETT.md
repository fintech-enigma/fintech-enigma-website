# Adminoppsett – gjør ett steg om gangen

Nettsiden er ikke publisert. `/admin` viser en skrivebeskyttet forhåndsvisning når Supabase ikke er konfigurert. Det er ikke en innlogging eller en lokal database.

## 1. Opprett Supabase-prosjektet

1. Åpne https://supabase.com/dashboard og opprett eller logg inn på egen konto.
2. Opprett en organisasjon for Fintech Enigma og et nytt prosjekt, for eksempel `fintech-enigma-web`.
3. Velg en europeisk region. Gratisplanen kan brukes under utvikling.
4. Lagre databasepassordet i deres passordbehandler. Ikke send passordet eller secret/service_role-nøkler i chatten.
5. Vent til prosjektet er klart. Dette publiserer ikke nettsiden og endrer ikke domenet.

## 2. Opprett tabeller og importer eksisterende innhold

I prosjektets **SQL Editor**, kjør disse filene i rekkefølge:

1. `supabase/migrations/202612260001_admin.sql`
2. `supabase/migrations/202612260002_initial_content.sql`

Første fil oppretter tabeller, tilgangsregler og filområdene `reports` og `people`. Kjør den kun én gang i et nytt prosjekt. Andre fil legger inn dagens rapporter, 47 målepunkter, fem styremedlemmer og gruppebilder. Den erstatter ikke eksisterende redigeringer ved gjentatt kjøring.

Kjør deretter `supabase/verify-access.sql`. Den sjekker at anonyme og vanlige brukere ikke får skrive eller gi seg selv tilgang, mens administratorer kan redigere. Testdata rulles tilbake. Denne testen skal bestå før dere bruker admin til ekte innhold.

Eksisterende PDF-er og bilder ligger fortsatt i nettsidens `public`-mappe. Nye opplastinger lagres i Supabase. Ikke slett de gamle filene fra `public` uten å flytte dem og oppdatere lenkene først.

## 3. Konfigurer innlogging

Under **Authentication**:

- Behold e-post/passord som innloggingsmetode.
- Slå av **Allow new users to sign up** og anonyme innlogginger.
- Under **URL Configuration**: bruk `http://127.0.0.1:5173/admin/password` som Site URL under lokal testing av invitasjoner, og legg til disse tillatte Redirect URLs:
  - `http://127.0.0.1:5173/admin`
  - `http://127.0.0.1:5173/admin/password`
- Opprett din første bruker under **Users → Add user → Create new user**, med din egen e-post og et unikt passord (minst 12 tegn). Angi passordet selv. Ikke del det i chatten.
- Åpne `supabase/grant-admin.sql`, bytt `BYTT-TIL-DIN-EPOST` til samme e-postadresse, og kjør filen i SQL Editor. En Auth-konto alene gir ikke redigeringstilgang.

Senere kan prosjektansvarlig invitere brukere i Supabase og kjøre den samme tilgangstildelingen for hver bruker. Bare prosjektansvarlig får gi eller fjerne adminrettigheter. Dere skal ikke dele én felles konto.

Invitasjoner og «Glemt passord» bruker e-post. Supabases innebygde e-posttjeneste er begrenset til organisasjonsmedlemmer og lave sendekvoter. Konfigurer **Custom SMTP** før dere inviterer resten av styret. Dette gjelder også betalte Supabase-planer. Passordlenker skal lande på `/admin/password`, der brukeren setter sitt eget passord.

## 4. Koble det lokale nettstedet til prosjektet

Finn **Project URL** og **Publishable key** via prosjektets Connect / API Keys-visning.

Kopier `.env.example` til `.env.local` i prosjektroten. Fyll inn:

```dotenv
VITE_SUPABASE_URL=https://DITT-PROSJEKT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_DIN_NOKKEL
```

Bruk bare publishable key (eventuelt eldre `anon`-nøkkel). Aldri secret, service_role eller databasepassord. `.env.local` er utelatt fra Git.

Start Vite på nytt etter endring. Åpne `http://127.0.0.1:5173/admin` og logg inn. Når tilkoblingen er aktiv, lagres endringer i det valgte Supabase-prosjektet, selv om nettsiden fortsatt bare kjører lokalt.

## 5. Aktiver OSEBX-henting

Koden ligger i `supabase/functions/osebx-quote/index.ts`. Den kontrollerer både brukerens innlogging og adminrettigheter før eksterne kurser hentes. Den lagrer ingenting alene.

I Supabase **Edge Functions**, opprett en funksjon med navnet `osebx-quote`, lim inn koden og aktiver funksjonen. JWT-verifisering skal være på (`verify_jwt = true`). Dette oppretter en beskyttet backend-funksjon, ikke en publisert nettside. Ikke skru av autentisering for å omgå feil.

Ved bruk av CLI finnes innstillingen i `supabase/config.toml`. Ingen funksjon er aktivert fra denne chatten så langt.

I admin: velg måledato og hent OSEBX. Ved manglende kurs kan en kontrollert kurs, kursdato og kilde legges inn manuelt. Ingen kurser gjettes. Kursen kan være fra inntil sju dager før måledato. Dagens kurs returneres først etter kl. 18 norsk tid for å unngå å presentere en løpende kurs som sluttkurs.

Yahoo Finance er datakilden for denne førsteversjonen og kan endre tilgjengelighet. Avklar datalisens og driftsegnet kilde før offentlig automatisk henting. Historikken og kildeinformasjonen lagres slik at nettsiden kan vise eksisterende data selv om nye kursoppslag feiler.

## 6. Test lokalt før publisering

- Logg inn med adminbrukeren. Registrer et kontrollert målepunkt og sjekk begge grafer.
- Last opp en ufølsom test-PDF som utkast. Den skal ikke vises offentlig i arkivet.
- Publiser rapporten. Kontroller Innsikt og forsiden. Nyeste rapportperiode (ikke opplastingstid) velges til forsiden. Analyser velges ikke som hovedrapport.
- Endre et styremedlem og et gruppebilde, og sjekk Om oss og forsiden.
- Åpne samme rad i to faner. Etter lagring i den ene skal den andre gi konfliktmelding, ikke overskrive den nye endringen.
- Test utlogging, innlogging uten adminrolle, invitasjonslenke og passordtilbakestilling.
- Kjør tilgangstesten fra steg 2. Gjør også en opplastingstest som administrator og kontroller at en bruker uten adminrolle blir avvist av Storage.

Opplastede filer i `reports` og `people` har offentlige URL-er, også for utkast. Utkast skjules fra nettsidens lister, men er ikke et privat dokumentarkiv. Last aldri opp fortrolig materiale.

Filer får nye navn ved hver opplasting. Dersom lagring av posten feiler etter en vellykket opplasting, kan filen bli liggende ubrukt i Storage. Prosjektansvarlig kan rydde slike filer senere; appen sletter ikke filer automatisk.

Offentlige sider oppdaterer innhold ved åpning, når fanen blir aktiv, og hvert 30. sekund mens den er synlig. Admin oppdaterer innholdet umiddelbart etter lagring. Ingen ny kodepublisering er nødvendig for innholdsendringer etter at nettsiden er lansert.

## 7. Netlify – vent til dere vil publisere

`netlify.toml` er klargjort for React/Vite, Node 22, `npm run build`, `dist` og direkte undersidelenker. Ingen Netlify-side eller domene er konfigurert.

Når dere senere godkjenner publisering:

1. Legg koden i et repository eid av Fintech Enigma, uten `.env.local`.
2. Koble Netlify til repositoryet og sett de samme to offentlige Supabase-variablene i Netlify.
3. Publiser først på en avtalt testadresse. Git-tilkobling / Deploy-knappen kan starte publisering automatisk, så ikke gjør dette ennå.
4. Legg de eksakte produksjonsadressene til i Supabase Redirect URLs, og endre Site URL for invitasjoner til `https://fintechenigma.no/admin/password`.
5. Koble domenet når innlogging, roller, filopplasting og innholdsflyt er testet.

Sett opp sikkerhetskopi av både databasen og opplastede filer før ordinær drift. Databasebackup alene er ikke en kopi av PDF-er og bilder. Ha minst to prosjektansvarlige og rutine for å fjerne tilgang ved styrebytte.

## Kilder

- Supabase Auth-innstillinger: https://supabase.com/docs/guides/auth/general-configuration
- E-postlevering: https://supabase.com/docs/guides/auth/auth-smtp
- Tillatte redirect-adresser: https://supabase.com/docs/guides/auth/redirect-urls
- API-nøkler: https://supabase.com/docs/guides/getting-started/api-keys
- Edge Function-autentisering: https://supabase.com/docs/guides/functions/auth-headers
- Netlify / Vite: https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/
