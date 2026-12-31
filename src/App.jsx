import { lazy, Suspense, useEffect, useState } from 'react'
import PortfolioChart from './components/PortfolioChart.jsx'
import './App.css'
import { PageContent } from './pages/PageContent.jsx'
import { pageTitle } from './pages/pageData.js'
import { useContent } from './lib/ContentContext.js'
import { latestReport, safeAsset } from './lib/content.js'

const AdminPage = lazy(() => import('./admin/AdminPage.jsx'))

const currentYear = new Date().getFullYear()

const links = [['Om oss', '/om-oss'], ['Fondet', '/fondet'], ['Innsikt', '/innsikt'], ['For bedrifter', '/for-bedrifter'], ['Bli med', '/bli-med'], ['For medlemmer', '/for-medlemmer']]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const {reports,settings,error,ready,loading,refresh} = useContent()
  const featured = latestReport(reports)
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const title = path.startsWith('/admin') ? 'Administrasjon' : reports.find(r=>path===`/innsikt/${r.slug}`)?.title || pageTitle(path)
  useEffect(() => {
    document.title = `${title} | Fintech Enigma`
  }, [title])
  useEffect(() => {
    if (!ready || !window.location.hash) return
    try { document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView() } catch { /* Ignore malformed fragment identifiers. */ }
  }, [ready, path])
  return (
    <>
      <a className="skip-link" href="#innhold">Hopp til innhold</a>
      <header className="site-header"><div className="shell header-inner">
        <a className="brand" href="/" aria-label="Fintech Enigma – forsiden"><img src="/images/fintech-logo.svg" alt="" width="60" height="37" /><span>FINTECH <strong>ENIGMA</strong></span></a>
        <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Lukk' : 'Meny'}<span aria-hidden="true">{menuOpen ? '×' : '☰'}</span></button>
        <nav id="main-navigation" className={menuOpen ? 'navigation is-open' : 'navigation'} aria-label="Hovedmeny">{links.map(([label, href]) => <a key={href} href={href} aria-current={path === href || path.startsWith(`${href}/`) ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>)}</nav>
      </div></header>
      <main id="innhold">
        {error && ready && !path.startsWith('/admin') && <p className="shell content-warning" role="status">{error}</p>}
        {!ready && !path.startsWith('/admin') ? <section className="shell page-section" aria-live="polite"><p>{loading?'Laster innhold …':'Innholdet kunne ikke hentes. Prøv igjen om litt.'}</p>{!loading&&<button className="button" onClick={refresh}>Prøv igjen</button>}</section> : path === '/' ? <>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-ring ring-one" aria-hidden="true" /><div className="hero-ring ring-two" aria-hidden="true" /><div className="hero-ring ring-three" aria-hidden="true" />
          <div className="shell hero-content"><p className="eyebrow">En undergruppe av Enigma · ITØK ved UiB</p><h1 id="hero-title">Fintech Enigma</h1><p className="hero-description">Investeringsfondet til Linjeforeningen Enigma, drevet av studenter ved ITØK</p><p className="hero-tagline">- Fondsforvaltning og kvantitativ analyse -</p><div className="actions">{featured && <a className="button button-outline" href={`/innsikt/${featured.slug}`}>{featured.title} <span className="file-type">LES MER</span></a>}</div></div>
        </section>
        <section id="fondet" className="fund-section shell" aria-labelledby="fund-title"><div className="section-heading"><div><p className="eyebrow">Fondet vårt</p><h2 id="fund-title">Fintech Enigma Fondet</h2></div></div><PortfolioChart /><div className="fund-bottom"><p>Vi forvalter linjeforeningen Enigmas oppsparte midler.</p></div></section>
        <section id="om-oss" className="about-section"><div className="shell about-grid"><div className="about-copy"><p className="eyebrow">Finans. Teknologi. Fellesskap.</p><h2>Om oss</h2><p>Fintech Enigma ble startet av en håndfull ITØK-studenter ved Universitetet i Bergen i august 2022. I dag er vi et faglig fellesskap for studenter med interesse for finans og teknologi og teller over førti medlemmer som forvalter sparepengene til Linjeforeningen Enigma. Her får studenter erfaring med ekte analyse, ekte beslutninger og ekte konsekvenser.</p><p>Gjennom fondsforvaltning og kvantitativ analyse utforsker vi hvordan kunnskapen fra studiene kan brukes i praksis.</p></div><figure className="group-photo"><img src={safeAsset(settings.group_image)} alt={`Fintech Enigma samlet til gruppebilde ${settings.board_period}`} width="3648" height="2736" loading="lazy" /><figcaption>Fintech Enigma · Gruppebilde {settings.board_period}</figcaption></figure></div></section>
        <section id="innsikt" className="insights-section shell" aria-labelledby="insights-title"><div className="section-heading"><div><p className="eyebrow">Arbeidet vårt</p><h2 id="insights-title">Fra analyse til innsikt</h2></div></div><div className="insight-grid">{featured && <article className="report-feature"><div className="report-cover" aria-hidden="true"><span>FINTECH ENIGMA</span><div>{featured.kind}<br /><strong>{featured.period_end.slice(0,4)}</strong></div><span>FONDSFORVALTNING & ANALYSE</span></div><div className="report-copy"><p className="eyebrow">Fra rapportarkivet</p><h3>{featured.title}</h3><p>{featured.description}</p><a className="text-link" href={`/innsikt/${featured.slug}`}>Les rapporten</a></div></article>}<div className="practice-list">{[['◎','Forvaltning','Forvaltergruppen finner, diskuterer og stemmer over investeringene i fondet.'],['⌘','Analyse og teknologi','Analysegruppen stresstester porteføljen, vurderer risiko og utforsker tradingstrategier.'],['◌','Faglig fellesskap','Vi holder kurs, bygger kontakt med næringslivet og lærer av ekte beslutninger.']].map(([icon,title,description]) => <article key={title}><span className="topic-mark" aria-hidden="true">{icon}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div></div></section>
        </> : path === '/admin' || path === '/admin/password' ? <Suspense fallback={<p className="shell page-section">Laster administrasjon …</p>}><AdminPage /></Suspense> : <PageContent path={path} />}
      </main>
      <footer className="site-footer">
        <div className="shell footer-grid">
          <div className="footer-enigma">
            <a href="https://itok.no/" aria-label="Enigma – linjeforeningen for ITØK"><img src="/images/enigma-logo.png" alt="Enigma ITØK linjeforening" width="577" height="485" /></a>
            <p>Underordnet linjeforeningen <a href="https://itok.no/">Enigma</a></p>
          </div>
          <div className="footer-column">
            <h2>Finn oss</h2>
            <nav aria-label="Finn oss"><a href="https://www.instagram.com/fintechenigma.uib/">Instagram</a><a href="https://www.linkedin.com/company/fintech-enigma/">LinkedIn</a><a href="https://github.com/fintech-enigma">GitHub</a><a href="https://goo.gl/maps/L6EmoWn5wHDZ9dj96">Fosswinckels gate 14<br />5007 Bergen</a></nav>
          </div>
          <div className="footer-column footer-contact">
            <h2>Kontakt oss</h2>
            <nav aria-label="Kontakt oss"><a href="mailto:fintechenigma@gmail.com">E-post</a><a href="/kontakt">Kontakt oss</a></nav>
          </div>
          <div className="footer-column footer-partner">
            <h2>Partnere</h2>
            <a href="https://stacc.com/" aria-label="Partner Stacc"><img src="/images/stacc-logo.png" alt="Stacc" width="690" height="214" /></a>
          </div>
        </div>
        <div className="shell footer-bottom"><span>© {currentYear} Fintech Enigma</span><span>Innholdet beskriver arbeidet i Fintech Enigma og er ikke investeringsråd.</span><span>Bergen, Norge · <a href="/admin">Admin</a></span></div>
      </footer>
    </>
  )
}
