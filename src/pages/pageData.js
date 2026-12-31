export const reports = [
  ['halvarsrapport-2026', 'Halvårsrapport 2026', 'Halvårsrapport', 'Fondet falt 0,22 %, mot en oppgang på 12,07 % for OSEBX. Rapporten forklarer hvorfor, posisjon for posisjon.'],
  ['arsrapport-2025', 'Årsrapport 2025', 'Årsrapport', 'Fondet steg 18,37 %, mot 18,44 % for OSEBX. Et defensivt første halvår og nye posisjoner i andre.'],
  ['halvarsrapport-2025', 'Halvårsrapport 2025', 'Halvårsrapport', 'En oppsummering av første halvår 2025.'],
  ['arsrapport-2024', 'Årsrapport 2024', 'Årsrapport', 'Tilbakeblikk på fondet og arbeidet i 2024.'],
  ['halvarsrapport-2024', 'Halvårsrapport 2024', 'Halvårsrapport', 'Rapport fra første halvår 2024.'],
  ['arsrapport-2023', 'Årsrapport 2023', 'Årsrapport', 'Rapport fra fondets første år.'],
  ['stresstest-2025', 'Stresstest av porteføljen H2 2025', 'Analyse', 'Stresstest av porteføljen for andre halvår 2025.'],
  ['stresstest-h1-2025', 'Stresstest av porteføljen H1 2025', 'Analyse', 'Stresstest fra første halvår 2025.'],
  ['risikoanalyse-mowi-2025', 'Risikoanalyse av MOWI 2025', 'Analyse', 'Risikoanalyse fra rapportarkivet, september 2025.'],
  ['manedsrapport-november-2026', 'Månedsrapport november 2026', 'Månedsrapport', 'Uro i AI-sektoren og høy volatilitet. Vi kjøpte Ericsson og Bonheur og solgte Keo Capital.', '2026-11-30'],
  ['manedsrapport-oktober-2026', 'Månedsrapport oktober 2026', 'Månedsrapport', 'Hvorfor vi mener en bredere AI-korreksjon er blitt mer sannsynlig. Ny posisjon i Mowi.', '2026-10-31'],
  ['manedsrapport-september-2026', 'Månedsrapport september 2026', 'Månedsrapport', 'Vår første månedsrapport. Gull løftet porteføljen, og vi kjøpte Norbit.', '2026-09-30'],
]
const titles = {'/': 'Fondsforvaltning og kvantitativ analyse', '/om-oss': 'Om oss', '/fondet': 'Fintech Enigma Fondet', '/fondet/investeringsfilosofi': 'Investeringsfilosofi', '/innsikt': 'Innsikt og rapporter', '/for-bedrifter': 'For bedrifter', '/bli-med': 'Bli med i Fintech', '/for-medlemmer': 'For medlemmer', '/kontakt': 'Kontakt oss'}
export function pageTitle(path) {
  return titles[path] || reports.find(([slug]) => path === `/innsikt/${slug}`)?.[1] || 'Siden finnes ikke'
}

