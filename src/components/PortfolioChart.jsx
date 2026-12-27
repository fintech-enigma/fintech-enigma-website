import { useEffect, useRef, useState } from 'react'
import { returnAxis } from '../lib/content.js'
import { useContent } from '../lib/ContentContext.js'

const percent = value => value === null ? 'Ikke tilgjengelig' : `${value.toLocaleString('nb-NO', {minimumFractionDigits:2, maximumFractionDigits:2})} %`
const dateLabel = date => new Date(`${date}T12:00:00Z`).toLocaleDateString('nb-NO', {timeZone:'UTC'})

export default function PortfolioChart() {
  const { returns: data } = useContent()
  if(data.length < 2) return <p className="portfolio-chart">Grafen vises når minst to målepunkter er lagt inn.</p>
  return <ReturnPlot rows={data.map(r=>({...r,time:Date.parse(r.date)}))} />
}
function ReturnPlot({rows}) {
  const container = useRef(null)
  const [width,setWidth] = useState(760)
  const [selected,setSelected] = useState(null)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280,entry.contentRect.width)))
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])
  const height=310, left=44, right=14, top=18, bottom=36
  const {min,max,ticks}=returnAxis(rows.flatMap(r=>[r.fund,r.benchmark ?? 0]))
  const x = time => left+(time-rows[0].time)/(rows.at(-1).time-rows[0].time)*(width-left-right)
  const y = value => top+(max-value)/(max-min)*(height-top-bottom)
  const path = key => {
    let drawing=false
    return rows.map(row => {
      if(row[key] === null){drawing=false;return ''}
      const segment=`${drawing?'L':'M'}${x(row.time)},${y(row[key])}`
      drawing=true;return segment
    }).join(' ')
  }
  const current=rows[Math.min(selected ?? rows.length-1,rows.length-1)]
  const move = event => {
    const rect=event.currentTarget.getBoundingClientRect()
    const position=(event.clientX-rect.left)*width/rect.width
    setSelected(rows.reduce((best,row,i)=>Math.abs(x(row.time)-position)<Math.abs(x(rows[best].time)-position)?i:best,0))
  }
  return <figure className="portfolio-chart returns-chart" aria-label="Fondets justerte kumulative avkastning sammenlignet med OSEBX">
    <div className="returns-heading"><h3>Fondets utvikling</h3><p className="eyebrow returns-start">Siden {new Date(`${rows[0].date}T12:00:00Z`).toLocaleDateString('nb-NO',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</p></div>
    <div className="returns-legend"><span><i className="fund-swatch" />Fintech Enigma · justert</span><span><i className="index-swatch" />OSEBX</span></div>
    <div className="returns-readout" aria-live="polite"><span>{dateLabel(current.date)}</span><strong className="fund-value">Fondet {percent(current.fund)}</strong><strong>OSEBX {percent(current.benchmark)}</strong></div>
    <div ref={container} className="returns-plot">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Kumulativ avkastning i prosent. Bruk venstre og høyre piltast for å utforske målepunktene." tabIndex="0" onPointerMove={move} onPointerDown={move} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setSelected(i=>Math.max(0,Math.min(rows.length-1,(i ?? rows.length-1)+(e.key==='ArrowRight'?1:-1))))}}}>
        <title>Fondet og OSEBX – kumulativ avkastning</title>
        {ticks.map(t=><g key={t}><line x1={left} x2={width-right} y1={y(t)} y2={y(t)} stroke={t===0?'#b5cddc':'#e6eef3'} /><text x={left-9} y={y(t)+4} textAnchor="end" className="returns-tick">{t} %</text></g>)}
        {Array.from({length:new Date(rows.at(-1).date).getUTCFullYear()-new Date(rows[0].date).getUTCFullYear()+1},(_,i)=>new Date(rows[0].date).getUTCFullYear()+i).map(year=><text key={year} x={x(year===new Date(rows[0].date).getUTCFullYear()?rows[0].time:Date.UTC(year,0,1))} y={height-9} textAnchor={year===new Date(rows[0].date).getUTCFullYear()?'start':'middle'} className="returns-tick">{year}</text>)}
        <path d={path('benchmark')} fill="none" stroke="#a16b28" strokeWidth="2.2" strokeDasharray="6 4" strokeLinejoin="round" />
        <path d={path('fund')} fill="none" stroke="#0786c4" strokeWidth="3" strokeLinejoin="round" />
        <line x1={x(current.time)} x2={x(current.time)} y1={top} y2={height-bottom} stroke="#7594a8" strokeDasharray="3 5" />
        <circle cx={x(current.time)} cy={y(current.fund)} r="5" fill="#0786c4" stroke="white" strokeWidth="2" />
        {current.benchmark !== null && <circle cx={x(current.time)} cy={y(current.benchmark)} r="4" fill="#a16b28" stroke="white" strokeWidth="2" />}
      </svg>
    </div>
  </figure>
}
