export function parseReturns(csv) {
  const lines = csv.trim().replace(/^\uFEFF/, '').split(/\r?\n/)
  const header = 'dato;manedlig_justert_prosent;kumulativ_justert_prosent;osebx_kursdato;osebx_sluttkurs;osebx_kumulativ_prosent'
  if (lines.shift() !== header) throw new Error('Uventet kolonneoppsett i avkastningsfilen.')
  const number = value => value === '' ? null : Number(value.replace(',', '.'))
  const rows = lines.map(line => {
    const fields = line.split(';')
    if (fields.length !== 6) throw new Error('Hver rad må ha seks kolonner.')
    const [date, monthly, fund, indexDate, close, benchmark] = fields
    const row = {date, time: Date.parse(date), monthly: number(monthly), fund: number(fund), indexDate, close: number(close), benchmark: number(benchmark)}
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(row.time) || row.monthly === null || row.fund === null || [row.monthly,row.fund,row.close,row.benchmark].some(n => n !== null && !Number.isFinite(n))) throw new Error('Ugyldig dato eller tall i avkastningsfilen.')
    if (row.benchmark !== null && (!indexDate || Date.parse(indexDate) > row.time || !Number.isFinite(Date.parse(indexDate)))) throw new Error('Ugyldig indeksdato.')
    return row
  })
  if (rows.length < 2 || rows.some((r,i) => i && r.time <= rows[i-1].time)) throw new Error('Datoene må være unike og stigende.')
  return rows
}
