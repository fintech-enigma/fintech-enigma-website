import fs from 'node:fs'
import { reports } from '../src/pages/pageData.js'
import { parseReturns } from '../src/data/returns.js'
const uuid = n => `00000000-0000-4000-8000-${String(n).padStart(12,'0')}`
const members=JSON.parse(fs.readFileSync('src/pages/people.json','utf8')).board
const initial={
 returns:parseReturns(fs.readFileSync('src/data/fund-returns.csv','utf8')).map(r=>({date:r.date,monthly:r.monthly,fund:r.fund,index_date:r.indexDate,index_close:r.close,benchmark:r.benchmark,index_source:'Yahoo Finance · OSEBX.OL',updated_at:null})),
 reports:reports.map(([slug,title,kind,description,periodEnd],i)=>({id:uuid(i+1),slug,title,kind,description,period_end:periodEnd ?? `${slug.match(/20\d{2}/)[0]}-${slug.includes('halvars')||slug.includes('h1')?'06-30':slug.includes('mowi')?'09-22':'12-31'}`,pdf_url:`/reports/${slug}.pdf`,published:true,updated_at:null})),
 members:members.map((r,i)=>({id:uuid(100+i),name:r.name,role:r.title,image_url:r.img,linkedin_url:r.link||'',sort_order:i,active:true,updated_at:null})),
 settings:{id:1,board_period:'2026/2027',group_image:'/images/people-2026-27/alle.jpg',analysts_image:'/images/people-2026-27/analyse.jpg',managers_image:'/images/people-2026-27/forvalter.jpg',updated_at:null}
}
// Monthly reports need the expanded kind constraint from migration 003.
const monthly = initial.reports.filter(r=>r.kind==='Månedsrapport')
initial.reports.sort((a,b)=>b.period_end.localeCompare(a.period_end))
fs.writeFileSync('src/data/initial-content.json',JSON.stringify(initial,null,2)+'\n')
const sqlValue=v=>v===null?'null':typeof v==='boolean'||typeof v==='number'?String(v):`'${v.replaceAll("'","''")}'`
let sql='-- Initial content only. ON CONFLICT does not replace admin edits.\nbegin;\n'
for(const [table,items] of [['fund_returns',initial.returns],['reports',initial.reports.filter(r=>r.kind!=='Månedsrapport')],['board_members',initial.members],['site_settings',[initial.settings]]]) {
 for(const item of items){const row={...item};delete row.updated_at;delete row.benchmark;sql+=`insert into public.${table} (${Object.keys(row).join(',')}) values (${Object.values(row).map(sqlValue).join(',')}) on conflict do nothing;\n`}
}
fs.writeFileSync('supabase/migrations/202612260002_initial_content.sql',sql+'commit;\n')

let monthlySql = '-- Run after 202612280003_members_reports.sql and deployment of the PDFs.\nbegin;\n'
for(const report of monthly){
 const {slug,title,kind,description,period_end,pdf_url,published} = report
 const values = [slug,title,kind,description,period_end,pdf_url,published].map(sqlValue).join(', ')
 monthlySql += `insert into public.reports (slug,title,kind,description,period_end,pdf_url,published)
select ${values}
where not exists (
  select 1 from public.reports where kind = 'Månedsrapport'
  and date_trunc('month',period_end::timestamp) = date_trunc('month',date '${period_end}'::timestamp)
)
on conflict (slug) do nothing;
`
}
fs.writeFileSync('supabase/migrations/202612280004_monthly_reports.sql',monthlySql+'commit;\n')
