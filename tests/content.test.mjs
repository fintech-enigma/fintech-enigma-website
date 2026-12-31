import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {returnAxis,BASE_CLOSE,latestReport,returnPayload,slugify,validDate,validLinkedIn,safeAsset} from '../src/lib/content.js'
const initial=JSON.parse(fs.readFileSync(new URL('../src/data/initial-content.json',import.meta.url)))
test('Latest report uses period, ignores analyses and unpublished drafts',()=>{
 const base={published:true,kind:'Årsrapport'}
 const reports=[{...base,slug:'old-uploaded-late',period_end:'2023-12-31'},{...base,slug:'latest',period_end:'2026-06-30'},{...base,slug:'future-draft',period_end:'2027-12-31',published:false},{...base,slug:'new-analysis',period_end:'2026-12-31',kind:'Analyse'}]
 assert.equal(latestReport(reports).slug,'latest');assert.equal(latestReport([]),null)
})
test('Return payload preserves cumulative values and normalizes decimal commas',()=>{
 const row=returnPayload({date:'2026-12-24',monthly:'1,55',fund:'57,48',index_date:'2026-12-24',index_close:'2154,97',index_source:'Manual verified'})
 assert.equal(row.fund,57.48);assert.equal(row.index_close,2154.97)
})
test('Reject missing, invalid, stale and future-to-measurement quotes',()=>{
 const row={date:'2026-12-24',monthly:'1',fund:'57',index_date:'2026-12-24',index_close:'2154',index_source:'Source'}
 for(const patch of [{fund:''},{fund:'abc'},{monthly:-101},{index_close:0},{index_date:'2026-12-25'},{index_date:'2026-12-01'},{date:'2026-02-30'},{index_source:''}]) assert.throws(()=>returnPayload({...row,...patch}))
})
test('Safe links and slugs',()=>{
 assert.equal(slugify('Halvårsrapport 2027'),'halvarsrapport-2027')
 assert.ok(validLinkedIn('https://www.linkedin.com/in/iris-naess/'))
 assert.ok(!validLinkedIn('https://linkedin.com.evil.example/in/person'))
 assert.ok(!validLinkedIn('javascript:alert(1)'))
 assert.equal(safeAsset('javascript:alert(1)'),'')
 assert.ok(!validDate('2026-02-30'))
})
test('Initial data contains the existing reports, members and 47 returns',()=>{
 assert.equal(initial.returns.length,47);assert.equal(initial.members.length,5)
 assert.equal(latestReport(initial.reports).slug,'manedsrapport-november-2026')
 assert.equal(initial.returns.at(-1).fund,57.48)
 for(const r of initial.returns){assert.doesNotThrow(()=>returnPayload(r));assert.ok(Math.abs(r.benchmark-(r.index_close/BASE_CLOSE-1)*100)<0.00001)}
 for(const r of initial.reports)assert.ok(fs.existsSync(new URL(`../public${r.pdf_url}`,import.meta.url)))
})

test('Chart axis remains bounded for zero, negative and large returns',()=>{
 for(const values of [[0,0],[-100,-5],[0,57.48,75.68],[-100,100000]]) {
  const axis=returnAxis(values)
  assert.ok(axis.max>axis.min)
  assert.ok(axis.ticks.length<=8)
  for(const value of values) assert.ok(value>=axis.min && value<=axis.max)
 }
})

import { findQuestions, topics } from '../src/lib/questions.js'

test('Member lookup includes all seven themes, references and answer text',()=>{
  const rows = findQuestions(null)
  assert.equal(new Set(rows.map(r=>r.code)).size,58)
  assert.deepEqual([...new Set(rows.map(r=>r.topic))], Object.keys(topics))
  assert.ok(rows.every(r=>r.chapter && r.question.endsWith('?') && r.answer))
  assert.equal(findQuestions(null,' AISC ')[0].code,'G05')
  assert.equal(findQuestions(null,'stop-loss')[0].code,'E09')
  assert.deepEqual(findQuestions([]),[])
})
test('Published monthly reports supersede older reports, drafts stay hidden',()=>{
  const monthly=initial.reports.find(r=>r.slug==='manedsrapport-november-2026')
 assert.deepEqual(initial.reports.filter(r=>r.kind==='Månedsrapport').map(r=>r.period_end),['2026-11-30','2026-10-31','2026-09-30'])
  assert.equal(latestReport([...initial.reports,{...monthly,period_end:'2026-12-31',published:false}]),monthly)
})
