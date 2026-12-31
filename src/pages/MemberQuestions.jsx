import { useState } from 'react'
import { findQuestions, topics } from '../lib/questions.js'

export default function MemberQuestions({questions}) {
  const [search, setSearch] = useState('')
  const matches = findQuestions(questions, search)
  const sections = Object.entries(topics)
    .map(([id, title]) => ({id, title, rows: matches.filter(row => row.topic === id)}))
    .filter(section => section.rows.length)

  return <div className="shell page-section questions" id="sporsmal">
    <label htmlFor="question-search">Søk i spørsmål og svar</label>
    <input type="search" id="question-search" value={search} onChange={e => setSearch(e.target.value)}
      placeholder="Søk etter for eksempel risikomodeller eller DCF" />
    <p role="status">{search.trim() ? matches.length ? matches.length + ' treff' : 'Ingen treff. Prøv et annet søkeord.' : matches.length + ' spørsmål'}</p>
    <nav className="people-navigation" aria-label="Hopp til tema">
      {sections.map(({id,title}) => <a key={id} href={'#tema-'+id}>{title}</a>)}
    </nav>
    {sections.map(({id,title,rows}) =>
      <section key={id} id={'tema-'+id}>
        <h2>{title}</h2>
        {rows.map(({code,question,answer,chapter}) =>
          <details key={code}>
            <summary>{question}</summary>
            <p>{answer}</p>
            <p className="question-ref">Vil du vite mer? Se kodeksen, {/^[0-9]/.test(chapter) && 'kapittel '}{chapter}, eller oppslag {code} i kunnskapsbasen. Ta kontakt med din nærmeste leder hvis du ikke har tilgang.</p>
          </details>)}
        <a href="#sporsmal" className="text-link">Tilbake til søk og temaer ↑</a>
      </section>)}
  </div>
}
