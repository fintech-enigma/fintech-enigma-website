import initialQuestions from '../data/questions.json' with { type: 'json' }

export const topics = {
  A: 'Om Fintech Enigma',
  B: 'Filosofi og risiko',
  C: 'Kjøp og salg',
  D: 'Verdsetting',
  E: 'Analysegruppen',
  F: 'Rapporter og kommunikasjon',
  G: 'Kunnskapsbasen',
}

export function findQuestions(questions, search = '') {
  const term = search.trim().toLocaleLowerCase('nb')
  return (questions ?? initialQuestions)
    .filter(q => [q.question, q.answer, q.code].some(s => s.toLocaleLowerCase('nb').includes(term)))
    .sort((a,b) => a.code.localeCompare(b.code, 'nb', {numeric:true}))
}
