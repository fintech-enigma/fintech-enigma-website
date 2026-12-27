export const BASE_CLOSE = 1226.6500244140625
export function latestReport(reports) {
  return reports.filter(r => r.published && r.kind !== 'Analyse').sort((a,b) => b.period_end.localeCompare(a.period_end) || b.slug.localeCompare(a.slug))[0] ?? null
}
export function numeric(value, label) {
  const cleaned = String(value ?? '').trim().replace(',', '.')
  if (!cleaned || !Number.isFinite(Number(cleaned))) throw new Error(`${label} må være et tall.`)
  return Number(cleaned)
}
export function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value
}
export function returnPayload(form) {
  if (!validDate(form.date) || form.date < '2023-02-26') throw new Error('Velg en gyldig måledato fra 26.02.2023.')
  const monthly = numeric(form.monthly, 'Månedsavkastning')
  const fund = numeric(form.fund, 'Samlet avkastning')
  const index_close = numeric(form.index_close, 'OSEBX-kurs')
  if (monthly < -100 || fund < -100 || monthly > 10000 || fund > 100000 || index_close <= 0 || index_close > 1000000) throw new Error('Kontroller avkastningen og indekskursen.')
  if (!validDate(form.index_date) || form.index_date > form.date || Date.parse(form.date)-Date.parse(form.index_date) > 7*86400000) throw new Error('Indekskursen må være fra måledatoen eller en børsdag inntil sju dager før.')
  if (!form.index_source?.trim()) throw new Error('Oppgi kilde for indekskursen.')
  return {date:form.date, monthly, fund, index_date:form.index_date, index_close, index_source:form.index_source.trim()}
}
export function slugify(text) {
  return text.toLowerCase().replaceAll('æ','ae').replaceAll('ø','o').replaceAll('å','a').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
}
export function safeAsset(value) {
  return typeof value === 'string' && (/^\/(images|reports)\//.test(value) || /^https:\/\//.test(value)) ? value : ''
}
export function validLinkedIn(value) {
  if (!value) return true
  try { const u = new URL(value); return u.protocol === 'https:' && ['linkedin.com','www.linkedin.com'].includes(u.hostname) && u.pathname.startsWith('/in/') } catch { return false }
}

// Keep chart rendering bounded even when a valid return is very large.
export function returnAxis(values) {
  const low = Math.min(0, ...values)
  const high = Math.max(0, ...values)
  const target = Math.max(20, (high-low)/5)
  const magnitude = 10 ** Math.floor(Math.log10(target))
  const step = [1,2,5,10].map(n=>n*magnitude).find(n=>n>=target)
  const min = Math.floor(low/step)*step
  const max = Math.ceil(high/step)*step || step
  return {min,max,ticks:Array.from({length:Math.round((max-min)/step)+1},(_,i)=>min+i*step)}
}
