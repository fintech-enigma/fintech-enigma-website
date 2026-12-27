# Teknisk gjennomgang før publisering – 26.12.2026

Nettsiden er ikke publisert, og Netlify er ikke koblet til.

## Rettelser

- OSEBX-svar knyttes til forespørselen og måledatoen. Forsinkede svar fra tidligere redigering ignoreres. Bytte av målepunkt er låst mens en kurs hentes eller lagres.
- «Last oversikten på nytt» låser redigering mens data hentes og oppretter skjemaene på nytt. Et gammelt skjema kan dermed ikke beholde utdaterte verdier etter en konflikt.
- Bytte av adminfane og redigering av andre rapporter/medlemmer er låst under lagring.
- Offentlige sider venter på første vellykkede Supabase-svar. Det statiske startinnholdet vises ikke lenger kort før liveinnholdet; ved første lastefeil vises en prøve-igjen-knapp. Etter en vellykket innlasting beholdes sist hentede innhold ved senere nettverksfeil.
- Grafens akse får et begrenset antall streker også ved svært høye gyldige avkastningstall.
- Medlemskort bruker database-ID som React-nøkkel, slik at like navn ikke kolliderer.
- Passordsiden gjenkjennes også med avsluttende skråstrek.

## Verifisert i denne gjennomgangen

- Seks automatiserte tester, lint og produksjonsbygg.
- Offentlig API returnerer 47 målepunkter, ni publiserte rapporter og fem aktive styremedlemmer. Ingen skjulte testposter returneres.
- Lokale filreferanser finnes, og eksterne bilder/PDF-er brukt i de offentlige postene svarte uten HTTP-feil.
- OSEBX-funksjonen avviser forespørsel uten innlogging (401). Innlogget henting er tidligere testet av brukeren.
- Eksisterende målepunkt 24.12.2026 lagret gjennom admin med uendrede tall; kun updated_at endres. Ingen ekstra målepunkt opprettet.
- To adminfaner: nyere lagring lykkes, gammel versjon avvises; «Last oversikten på nytt» tømmer gammelt skjema og ny redigering/lagring lykkes.
- Forsiden viser fortsatt 57,48 % for fondet og 75,68 % for OSEBX. Begge rapportlenkene peker til Halvårsrapport 2026.
- Forsiden og Om oss kontrollert ved 390 px bredde uten vannrett sidescrolling; mobilmenyen åpner og navigerer.
- Fondet, investeringsfilosofi, Innsikt, Halvårsrapport 2026, For bedrifter, Bli med og Kontakt åpner med riktig overskrift og uten innholdsvarsel. Ingen registrerte konsollfeil i testfanene.
- Brukeren har allerede bekreftet PDF-opplasting, publisering/skjuling av testrapport og endring/skjuling av testmedlem.

## Gjenstår før lansering

1. Slå av «Allow new users to sign up» i Supabase. Offentlig Auth-innstilling viste disable_signup=false ved gjennomgangen. Selvregistrering gir ikke adminrolle, men er ikke ønsket for en løsning kun for inviterte. Anonym innlogging var av, e-postinnlogging på.
2. Konfigurer og test invitasjon/passordtilbakestilling og e-postlevering (SMTP). Ingen e-poster er sendt og ingen passord er endret i denne gjennomgangen.
3. Test med en reell innlogget konto uten adminrolle. SQL-tilgangstesten er tidligere bekreftet bestått av brukeren; denne gjennomgangen opprettet ingen nye brukere.
4. Avklar tillatelse til offentlig bruk av kursdata fra Yahoo Finance og bekreft ønsket OSEBX-indeksvariant og sammenligningsgrunnlag. Funksjonstest er ikke en revisjon av fondets tall eller datalisens.
5. Privat repository, eierskap, sikkerhetskopi av database OG Storage, og gjenopprettingsrutine.
6. Etter godkjenning av publisering: Netlify-variabler, domene, riktige Auth-redirect-adresser og ny test på produksjonsadressen.

Dette er en praktisk kode- og funksjonsgjennomgang, ikke en full sikkerhetsrevisjon. Ingen testposter er slettet; skjulte testfiler kan fortsatt ha offentlige Storage-lenker.
