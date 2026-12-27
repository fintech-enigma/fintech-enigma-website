export const reports = [
  ['halvarsrapport-2026', 'Halvårsrapport 2026', 'Halvårsrapport', 'Rapport fra første halvår 2026.'],
  ['arsrapport-2025', 'Årsrapport 2025', 'Årsrapport', 'Fondets utvikling og arbeidet gjennom 2025.'],
  ['halvarsrapport-2025', 'Halvårsrapport 2025', 'Halvårsrapport', 'En oppsummering av første halvår 2025.'],
  ['arsrapport-2024', 'Årsrapport 2024', 'Årsrapport', 'Tilbakeblikk på fondet og arbeidet i 2024.'],
  ['halvarsrapport-2024', 'Halvårsrapport 2024', 'Halvårsrapport', 'Rapport fra første halvår 2024.'],
  ['arsrapport-2023', 'Årsrapport 2023', 'Årsrapport', 'Rapport fra fondets første år.'],
  ['stresstest-2025', 'Stresstest av porteføljen 2025', 'Analyse', 'Stresstest av porteføljen for hele 2025.'],
  ['stresstest-h1-2025', 'Stresstest av porteføljen H1 2025', 'Analyse', 'Stresstest fra første halvår 2025.'],
  ['risikoanalyse-mowi-2025', 'Risikoanalyse av MOWI 2025', 'Analyse', 'Risikoanalyse fra rapportarkivet, september 2025.'],
]
const titles = {'/': 'Fondsforvaltning og kvantitativ analyse', '/om-oss': 'Om oss', '/fondet': 'Fintech Enigma Fondet', '/fondet/investeringsfilosofi': 'Investeringsfilosofi', '/innsikt': 'Innsikt og rapporter', '/for-bedrifter': 'For bedrifter', '/bli-med': 'Bli med i Fintech', '/kontakt': 'Kontakt oss'}
export function pageTitle(path) {
  return titles[path] || reports.find(([slug]) => path === `/innsikt/${slug}`)?.[1] || 'Siden finnes ikke'
}

