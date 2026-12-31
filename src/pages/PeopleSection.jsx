import { useContent } from '../lib/ContentContext.js'
import { safeAsset } from '../lib/content.js'

function PeopleGrid({members}) {
  return <ul className="people-grid">{members.map(person => {
    const Wrapper = person.link ? 'a' : 'div'
    const linkProps = person.link ? {href: person.link, target: '_blank', rel: 'noreferrer', 'aria-label': `${person.name} på LinkedIn (åpnes i ny fane)`} : {}
    return <li key={person.id} className="person-card">
      <Wrapper className="person-content" {...linkProps}>
        <img src={person.img} alt={`Portrett av ${person.name}`} loading="lazy" width="240" height="240" />
        <h3>{person.name}</h3>
        <p>{person.title}</p>
        {person.link && <span className="person-link">LinkedIn <span aria-hidden="true">↗</span></span>}
      </Wrapper>
    </li>
  })}</ul>
}

export default function PeopleSection() {
  const {members,settings} = useContent()
  const board = members.map(p=>({...p,title:p.role,img:safeAsset(p.image_url),link:p.linkedin_url}))
  return <section className="people-section" aria-labelledby="people-title">
    <div className="shell page-section">
      <div className="section-heading"><div><p className="eyebrow">Menneskene i Fintech Enigma · {settings.board_period}</p><h2 id="people-title">Styret og medlemmene</h2></div></div>
      <nav className="people-navigation" aria-label="Styre og medlemsgrupper"><a href="#styret">Styret</a><a href="#analytikere">Analysegruppen</a><a href="#forvaltere">Forvaltergruppen</a></nav>
      <section id="styret" className="people-group" aria-labelledby="board-title"><h2 id="board-title">Styret {settings.board_period}</h2><PeopleGrid members={board} /></section>
      <section id="analytikere" className="people-group" aria-labelledby="analysts-title"><h2 id="analysts-title">Analysegruppen {settings.board_period}</h2><figure className="team-photo"><img src={safeAsset(settings.analysts_image)} alt={`Analysegruppen i Fintech Enigma ${settings.board_period}`} loading="lazy" /><figcaption>Analysegruppen · {settings.board_period}</figcaption></figure></section>
      <section id="forvaltere" className="people-group" aria-labelledby="managers-title"><h2 id="managers-title">Forvaltergruppen {settings.board_period}</h2><figure className="team-photo"><img src={safeAsset(settings.managers_image)} alt={`Forvaltergruppen i Fintech Enigma ${settings.board_period}`} loading="lazy" /><figcaption>Forvaltergruppen · {settings.board_period}</figcaption></figure></section>
    </div>
  </section>
}
