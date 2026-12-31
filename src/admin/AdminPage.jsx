import { findQuestions, topics } from '../lib/questions.js'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useContent } from '../lib/ContentContext.js'
import initial from '../data/initial-content.json'
import { BASE_CLOSE, latestReport, returnPayload, safeAsset, slugify, validDate, validLinkedIn } from '../lib/content.js'
import { loadAdminContent, saveRecord, uploadAsset } from './api.js'
import './admin.css'

const pct = n => `${Number(n).toLocaleString('nb-NO',{maximumFractionDigits:2})} %`
const dateText = d => d?.split('-').reverse().join('.')
function Notice({children,error=false}){return <p className={`admin-notice ${error?'is-error':''}`} role={error?'alert':'status'}>{children}</p>}
function Field({label,children,...props}){return <label className="admin-field"><span>{label}</span>{children || <input {...props}/>}</label>}
function Editor({title,children,onSubmit,busy,readOnly,onCancel,button='Lagre endringer'}){return <form className="admin-editor" onSubmit={onSubmit}><h2>{title}</h2><fieldset disabled={readOnly||busy}>{children}<div className="admin-actions"><button className="button" type="submit">{busy?'Lagrer …':button}</button>{onCancel&&<button type="button" className="button button-outline" onClick={onCancel}>Avbryt</button>}</div></fieldset></form>}

function Login({passwordMode}) {
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('')
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{
    const result=passwordMode?await supabase.auth.updateUser({password}):await supabase.auth.signInWithPassword({email,password})
    if(result.error) throw result.error
    setPassword('');if(passwordMode) window.location.assign('/admin')
  }catch{setError(passwordMode?'Passordet kunne ikke lagres. Åpne en gyldig invitasjons- eller tilbakestillingslenke og prøv igjen.':'Kunne ikke logge inn. Kontroller e-post og passord.')}finally{setBusy(false)}}
  async function reset(){setError('');setBusy(true);try{if(!email) throw new Error();const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/admin/password`});if(error) throw error;setMessage('Hvis kontoen finnes, får du en e-post med lenke for nytt passord.')}catch{setError('Oppgi e-postadressen din og prøv igjen.')}finally{setBusy(false)}}
  return <div className="admin-login"><p className="eyebrow">Kun for inviterte</p><h1>{passwordMode?'Velg et nytt passord':'Logg inn i admin'}</h1><p>Administrer fondets avkastning, rapporter og styret.</p>{message&&<Notice>{message}</Notice>}{error&&<Notice error>{error}</Notice>}<form onSubmit={submit}><fieldset disabled={busy}>{!passwordMode&&<Field label="E-post" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/>}<Field label="Passord" type="password" autoComplete={passwordMode?'new-password':'current-password'} minLength={passwordMode?12:undefined} required value={password} onChange={e=>setPassword(e.target.value)}/><button className="button" type="submit">{busy?'Venter …':passwordMode?'Lagre passord':'Logg inn'}</button>{!passwordMode&&<button className="admin-link-button" type="button" onClick={reset}>Glemt passord?</button>}</fieldset></form></div>
}

export default function AdminPage(){
  const [access,setAccess]=useState(supabase?'loading':'preview'),[email,setEmail]=useState('')
  useEffect(()=>{
    if(!supabase)return
    let live=true,request=0
    async function check(){const sequence=++request;try{const {data:{user},error}=await supabase.auth.getUser();if(!live||sequence!==request)return;if(error||!user){setAccess('login');return}const {data,error:roleError}=await supabase.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();if(!live||sequence!==request)return;setEmail(user.email);setAccess(roleError?'error':data?'admin':'denied')}catch{if(live)setAccess('error')}}
    check();const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{setTimeout(check,0)})
    return()=>{live=false;subscription.unsubscribe()}
  },[])
  const passwordMode=window.location.pathname.replace(/\/+$/, '')==='/admin/password'
  if(access==='loading')return <div className="shell page-section">Kontrollerer innlogging …</div>
  if(supabase&&passwordMode)return <section className="shell page-section"><Login passwordMode/></section>
  if(access==='login')return <section className="shell page-section"><Login/></section>
  if(access==='denied'||access==='error')return <section className="shell page-section"><h1>Administratortilgang</h1><Notice error>{access==='denied'?'Kontoen din har ikke redigeringstilgang. Be prosjektansvarlig gi deg tilgang.':'Tilgangen kunne ikke kontrolleres. Kontroller tilkoblingen og databaseoppsettet.'}</Notice><button className="button" onClick={()=>supabase.auth.signOut()}>Logg ut</button></section>
  return <Workspace readOnly={access==='preview'} email={email}/>
}

function Workspace({readOnly,email}){
  const {refresh}=useContent()
  const [data,setData]=useState(initial),[tab,setTab]=useState('returns'),[busy,setBusy]=useState(false),[loading,setLoading]=useState(!readOnly),[ready,setReady]=useState(readOnly),[error,setError]=useState(''),[message,setMessage]=useState(''),[revision,setRevision]=useState(0)
  useEffect(()=>{if(readOnly)return;let live=true;loadAdminContent().then(d=>{if(live){setData(d);setReady(true);setError('')}}).catch(()=>{if(live){setReady(false);setError('Kunne ikke laste admininnholdet. Kontroller at databaseoppsettet er kjørt.')}}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[readOnly,revision])
  async function save(action){if(readOnly)return;setBusy(true);setError('');setMessage('');try{await action();setMessage('Endringene er lagret.');try{setData(await loadAdminContent());await refresh()}catch{setError('Endringen er lagret, men oversikten kunne ikke oppdateres. Last den på nytt.')}return true}catch(e){setError(e.message||'Kunne ikke lagre.');return false}finally{setBusy(false)}}
  const featured=latestReport(data.reports)
  return <section className="admin-workspace shell page-section"><header className="admin-heading"><div><p className="eyebrow">Fintech Enigma</p><h1>Administrasjon</h1><p>{readOnly?'Forhåndsvisning av admin':email}</p></div><div className="admin-actions"><a className="button button-outline" href="/" target="_blank" rel="noreferrer">Se nettsiden ↗</a>{!readOnly&&<button className="button button-outline" onClick={()=>supabase.auth.signOut()}>Logg ut</button>}</div></header>
    {readOnly&&<Notice><strong>Supabase er ikke koblet til ennå.</strong> Du kan se oppsettet og åpne redigeringsfeltene. Innlogging, opplasting og lagring aktiveres når prosjektet er koblet til. Veiledningen ligger i <code>docs/ADMIN-OPPSETT.md</code>.</Notice>}
    <div className="admin-stats"><div><span>Målepunkter</span><strong>{data.returns.length}</strong></div><div><span>Nyeste rapport på forsiden</span><strong>{featured?.title||'Ingen'}</strong></div><div><span>Aktive styremedlemmer</span><strong>{data.members.filter(m=>m.active).length}</strong></div></div>
    <nav className="admin-tabs" aria-label="Administrasjonsområder">{[['returns','Avkastning'],['reports','Rapporter'],['members','Styret'],['settings','Gruppebilder'],['questions','For medlemmer']].map(([id,label])=><button key={id} type="button" aria-pressed={tab===id} disabled={busy} onClick={()=>{setTab(id);setMessage('');setError('')}}>{label}</button>)}</nav>
    {error&&<Notice error>{error} <button className="admin-link-button" onClick={()=>{setLoading(true);setReady(false);setRevision(r=>r+1)}}>Last oversikten på nytt</button></Notice>}{message&&<Notice>{message}</Notice>}
    {loading?<p>Laster innhold …</p>:!ready?<p>Redigering er låst til innholdet kan lastes.</p>:<>{tab==='returns'&&<ReturnsPanel key={revision} rows={data.returns} save={save} busy={busy} readOnly={readOnly}/>}{tab==='reports'&&<ReportsPanel key={revision} rows={data.reports} save={save} busy={busy} readOnly={readOnly}/>}{tab==='members'&&<MembersPanel key={revision} rows={data.members} save={save} busy={busy} readOnly={readOnly}/>}{tab==='questions'&&<QuestionsPanel key={revision} settings={data.settings} save={save} busy={busy} readOnly={readOnly}/>}{tab==='settings'&&<SettingsPanel key={revision} settings={data.settings} save={save} busy={busy} readOnly={readOnly}/>}</>}
  </section>
}

const emptyReturn={date:'',monthly:'',fund:'',index_date:'',index_close:'',index_source:''}
function ReturnsPanel({rows,save,busy,readOnly}){
  const [form,setForm]=useState(emptyReturn),[editing,setEditing]=useState(null),[fetching,setFetching]=useState(false),[quoteError,setQuoteError]=useState('')
  const quoteRequest=useRef(0)
  useEffect(()=>()=>{quoteRequest.current++},[])
  function update(key,value){if(key==='date')quoteRequest.current++;setForm(f=>({...f,[key]:value,...(key==='date'?{index_date:'',index_close:'',index_source:''}:{})}));setQuoteError('')}
  async function fetchQuote(){const request=++quoteRequest.current;const requestedDate=form.date;setFetching(true);setQuoteError('');try{if(!validDate(form.date))throw new Error('Velg måledato først.');const {data,error}=await supabase.functions.invoke('osebx-quote',{body:{date:form.date}});if(error){let detail;try{detail=await error.context?.json()}catch{}throw new Error(detail?.error||'Kunne ikke hente OSEBX. Du kan registrere en kontrollert sluttkurs manuelt.')}if(data.error)throw new Error(data.error);if(request===quoteRequest.current)setForm(f=>f.date===requestedDate?{...f,index_date:data.index_date,index_close:data.index_close,index_source:data.index_source}:f)}catch(e){if(request===quoteRequest.current)setQuoteError(e.message)}finally{if(request===quoteRequest.current)setFetching(false)}}
  async function submit(e){e.preventDefault();const ok=await save(async()=>{const payload=returnPayload(form);await saveRecord('fund_returns',payload,editing,'date')});if(ok){setForm(emptyReturn);setEditing(null)}}
  return <div className="admin-panel"><div className="admin-intro"><h2>Fondets avkastning</h2><p>Oppgi prosent, for eksempel 2,4. Samlet avkastning skal være siden fondets oppstart. Fondet og OSEBX lagres sammen.</p></div><Editor title={editing?`Rediger ${dateText(editing.date)}`:'Nytt målepunkt'} onSubmit={submit} busy={busy||fetching} readOnly={readOnly} onCancel={editing?()=>{setEditing(null);setForm(emptyReturn)}:undefined} button="Lagre målepunkt"><div className="admin-form-grid"><Field label="Måledato" type="date" required value={form.date} disabled={!!editing} onChange={e=>update('date',e.target.value)} onBlur={()=>{if(!editing&&validDate(form.date)&&!form.index_close)fetchQuote()}}/><Field label="Månedlig avkastning (%)" inputMode="decimal" required value={form.monthly} onChange={e=>update('monthly',e.target.value)}/><Field label="Samlet avkastning (%)" inputMode="decimal" required value={form.fund} onChange={e=>update('fund',e.target.value)}/></div><div className="admin-subsection"><h3>OSEBX</h3><p>Hent siste tilgjengelige sluttkurs på eller før måledatoen, eller fyll inn en kontrollert kurs og kilde.</p><button type="button" className="button button-outline" disabled={!form.date} onClick={fetchQuote}>{fetching?'Henter …':'Hent OSEBX for datoen'}</button>{quoteError&&<Notice error>{quoteError}</Notice>}<div className="admin-form-grid"><Field label="Kursdato OSEBX" type="date" required value={form.index_date} onChange={e=>update('index_date',e.target.value)}/><Field label="Sluttkurs OSEBX (indekspoeng)" inputMode="decimal" required value={form.index_close} onChange={e=>update('index_close',e.target.value)}/><Field label="Kilde" required maxLength={500} value={form.index_source} onChange={e=>update('index_source',e.target.value)}/></div>{Number(String(form.index_close).replace(',','.'))>0&&<p className="admin-preview">OSEBX siden oppstart: <strong>{pct((Number(String(form.index_close).replace(',','.'))/BASE_CLOSE-1)*100)}</strong></p>}</div></Editor><div className="admin-table-wrap"><table><caption>Registrerte målepunkter</caption><thead><tr><th>Dato</th><th>Fondet, måned</th><th>Fondet, samlet</th><th>OSEBX, samlet</th><th>Handling</th></tr></thead><tbody>{[...rows].reverse().map(r=><tr key={r.date}><td>{dateText(r.date)}</td><td>{pct(r.monthly)}</td><td>{pct(r.fund)}</td><td>{pct(r.benchmark)}</td><td><button className="admin-link-button" disabled={busy||fetching} onClick={()=>{quoteRequest.current++;setEditing(r);setForm(r);setQuoteError('')}}>Rediger <span className="sr-only">{dateText(r.date)}</span></button></td></tr>)}</tbody></table></div></div>
}

const emptyReport={title:'',slug:'',kind:'Halvårsrapport',description:'',period_end:'',pdf_url:'',published:false}
function ReportsPanel({rows,save,busy,readOnly}){

  const [form,setForm]=useState(emptyReport),[editing,setEditing]=useState(null),[file,setFile]=useState(null),[fileKey,setFileKey]=useState(0)
  function reset(){setForm(emptyReport);setEditing(null);setFile(null);setFileKey(n=>n+1)}
  async function submit(e){e.preventDefault();const ok=await save(async()=>{if(!validDate(form.period_end))throw new Error('Velg rapportperiodens sluttdato.');if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug))throw new Error('Rapportadressen må bestå av små bokstaver, tall og bindestrek.');const pdf_url=await uploadAsset(file,'reports')||form.pdf_url;if(!pdf_url)throw new Error('Last opp rapportens PDF.');await saveRecord('reports',{slug:form.slug,title:form.title.trim(),kind:form.kind,description:form.description.trim(),period_end:form.period_end,pdf_url,published:form.published},editing)});if(ok)reset()}
  return <div className="admin-panel"><div className="admin-intro"><h2>Rapporter og analyser</h2><p>Den publiserte måneds-, halvårs- eller årsrapporten med nyeste rapportperiode vises automatisk i banneret og rapportboksen på forsiden. Analyser legges under Innsikt.</p></div>
    <Editor title={editing?'Rediger rapport':'Ny rapport'} onSubmit={submit} busy={busy} readOnly={readOnly} onCancel={editing?reset:undefined} button={form.published?'Lagre og vis på nettsiden':'Lagre utkast'}><div className="admin-form-grid"><Field label="Tittel" required maxLength={160} value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value,...(!editing?{slug:slugify(e.target.value)}:{})}))}/><Field label="Rapporttype"><select value={form.kind} onChange={e=>setForm(f=>({...f,kind:e.target.value}))}><option>Månedsrapport</option><option>Halvårsrapport</option><option>Årsrapport</option><option>Analyse</option></select></Field><Field label="Periodens sluttdato" type="date" required value={form.period_end} onChange={e=>setForm(f=>({...f,period_end:e.target.value}))}/><Field label="Adresse under /innsikt/" required maxLength={160} disabled={!!editing} value={form.slug} onChange={e=>setForm(f=>({...f,slug:e.target.value}))}/></div><Field label="Kort beskrivelse"><textarea rows={3} maxLength={2000} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></Field><Field label="PDF (maks 25 MB)" key={fileKey} type="file" accept="application/pdf" onChange={e=>setFile(e.target.files[0]||null)}/>{form.pdf_url&&<a className="text-link" href={safeAsset(form.pdf_url)} target="_blank" rel="noreferrer">Åpne eksisterende PDF ↗</a>}<label className="admin-checkbox"><input type="checkbox" checked={form.published} onChange={e=>setForm(f=>({...f,published:e.target.checked}))}/>Vis rapporten på nettsiden</label><p className="admin-hint">Opplastede filer får en offentlig lenke, også når rapporten lagres som utkast. Last bare opp dokumenter som kan deles.</p><div className="admin-preview"><p className="eyebrow">Forhåndsvisning</p><h3>{form.title||'Rapportens tittel'}</h3><p>{form.description||'Beskrivelsen vises her.'}</p></div></Editor><ul className="admin-records">{rows.map(r=><li key={r.id}><div><h3>{r.title}</h3><p>{r.kind} · {dateText(r.period_end)} · {r.published?'Publisert':'Utkast / skjult'}</p></div><button className="button button-outline" disabled={busy} onClick={()=>{setEditing(r);setForm(r);setFile(null);setFileKey(n=>n+1)}}>Rediger</button></li>)}</ul></div>
}

const emptyMember={name:'',role:'',image_url:'',linkedin_url:'',sort_order:0,active:true}
function MembersPanel({rows,save,busy,readOnly}){
  const [form,setForm]=useState(emptyMember),[editing,setEditing]=useState(null),[file,setFile]=useState(null),[fileKey,setFileKey]=useState(0),[preview,setPreview]=useState('')
  useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview])
  function reset(){setForm(emptyMember);setEditing(null);setFile(null);setPreview('');setFileKey(n=>n+1)}
  async function submit(e){e.preventDefault();const ok=await save(async()=>{if(!validLinkedIn(form.linkedin_url.trim()))throw new Error('Bruk en LinkedIn-profillenke som begynner med https://www.linkedin.com/in/, eller la feltet stå tomt.');const image_url=await uploadAsset(file,'people')||form.image_url;if(!image_url)throw new Error('Velg et bilde.');await saveRecord('board_members',{name:form.name.trim(),role:form.role.trim(),image_url,linkedin_url:form.linkedin_url.trim(),sort_order:Number(form.sort_order),active:form.active},editing)});if(ok)reset()}
  return <div className="admin-panel"><div className="admin-intro"><h2>Styremedlemmer</h2><p>Endre navn, rolle, portrett og LinkedIn. Fjern avmerkingen «Vis på nettsiden» for medlemmer som går ut av styret.</p></div><Editor title={editing?'Rediger styremedlem':'Nytt styremedlem'} onSubmit={submit} busy={busy} readOnly={readOnly} onCancel={editing?reset:undefined}><div className="admin-form-grid"><Field label="Navn" required maxLength={160} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/><Field label="Rolle" required maxLength={160} value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))}/><Field label="LinkedIn-lenke (valgfritt)" type="url" value={form.linkedin_url} onChange={e=>setForm(f=>({...f,linkedin_url:e.target.value}))}/><Field label="Rekkefølge (lavest først)" type="number" min={0} max={1000} required value={form.sort_order} onChange={e=>setForm(f=>({...f,sort_order:e.target.value}))}/></div><Field label="Portrett · JPG, PNG eller WebP (maks 10 MB)" key={fileKey} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const selected=e.target.files[0]||null;setFile(selected);setPreview(selected?URL.createObjectURL(selected):'')}}/><label className="admin-checkbox"><input type="checkbox" checked={form.active} onChange={e=>setForm(f=>({...f,active:e.target.checked}))}/>Vis på nettsiden</label><div className="admin-preview admin-person-preview">{(preview||form.image_url)&&<img src={preview||safeAsset(form.image_url)} alt="Forhåndsvisning av valgt portrett"/>}<div><h3>{form.name||'Navn'}</h3><p>{form.role||'Rolle'}</p></div></div></Editor><ul className="admin-records">{rows.map(r=><li key={r.id}><img className="admin-avatar" src={safeAsset(r.image_url)} alt=""/><div><h3>{r.name}</h3><p>{r.role} · {r.active?'Synlig':'Skjult'}</p></div><button className="button button-outline" disabled={busy} onClick={()=>{setEditing(r);setForm(r);setFile(null);setPreview('');setFileKey(n=>n+1)}}>Rediger</button></li>)}</ul></div>
}
function SettingsPanel({settings,save,busy,readOnly}){
  const [period,setPeriod]=useState(settings.board_period),[files,setFiles]=useState({}),[fileKey,setFileKey]=useState(0)
  async function submit(e){e.preventDefault();const ok=await save(async()=>{if(!/^20\d{2}\/20\d{2}$/.test(period))throw new Error('Skriv perioden som 2026/2027.');const updated={board_period:period};for(const key of ['group_image','analysts_image','managers_image'])updated[key]=await uploadAsset(files[key],'people')||settings[key];await saveRecord('site_settings',updated,settings)});if(ok){setFiles({});setFileKey(n=>n+1)}}
  return <Editor title="Styreperiode og gruppebilder" onSubmit={submit} busy={busy} readOnly={readOnly}><Field label="Styreperiode" required value={period} placeholder="2026/2027" onChange={e=>setPeriod(e.target.value)}/><p className="admin-hint">Fellesbildet oppdateres både på forsiden og «Om oss».</p><div className="admin-upload-grid" key={fileKey}>{[['group_image','Fellesbilde'],['analysts_image','Analysegruppen'],['managers_image','Forvaltergruppen']].map(([key,label])=><div key={key}><img src={safeAsset(settings[key])} alt={label}/><Field label={`${label} · maks 10 MB`} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setFiles(f=>({...f,[key]:e.target.files[0]||null}))}/></div>)}</div></Editor>
}

const blankQuestion = {code:'',topic:'A',question:'',answer:'',chapter:''}

function QuestionsPanel({settings,save,busy,readOnly}) {
  const [editing,setEditing] = useState(null)
  const [form,setForm] = useState(blankQuestion)
  const [search,setSearch] = useState('')
  const rows = findQuestions(settings.questions)
  const editor = useRef(null)
  function reset() {
    setEditing(null)
    setForm(blankQuestion)
  }
  async function persist(next) {
    await saveRecord('site_settings',{questions:next},settings)
  }
  async function submit(event) {
    event.preventDefault()
    const ok = await save(async()=>{
      const item = Object.fromEntries(Object.entries(form).map(([key,value])=>[key,value.trim()]))
      item.code = item.code.toUpperCase()
      if (!item.question || !item.answer || !item.chapter || !item.code) throw new Error('Fyll ut alle feltene.')
      if (rows.some(row=>row.code===item.code && row.code!==editing)) throw new Error('Oppslagsnummeret er allerede i bruk.')
      await persist([...rows.filter(row=>row.code!==editing),item])
    })
    if(ok) {reset();setSearch('')}
  }
  async function remove(row) {
    if(!window.confirm('Fjerne «'+row.question+'» fra medlemssiden?')) return
    if(await save(()=>persist(rows.filter(q=>q.code!==row.code))) && editing===row.code) reset()
  }
  if (!readOnly && !Object.hasOwn(settings,'questions')) return <Notice>Aktiver spørsmål og svar ved å kjøre 202612280003_members_reports.sql i Supabase.</Notice>
  return <div className="admin-panel">
    <div className="admin-intro" ref={editor}><h2>For medlemmer</h2><p>Spørsmål og svar er synlige for alle. Henvisningen til kodeksen og kunnskapsbasen legges til automatisk.</p></div>
    <Editor title={editing?'Rediger spørsmål':'Nytt spørsmål'} onSubmit={submit} busy={busy} readOnly={readOnly} onCancel={editing?reset:undefined} button="Lagre og vis på nettsiden">
      <div className="admin-form-grid">
        <Field label="Tema"><select value={form.topic} onChange={e=>setForm({...form,topic:e.target.value})}>
          {Object.entries(topics).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select></Field>
        <Field label="Oppslagsnummer" required placeholder="A01" maxLength={15} value={form.code} onChange={e=>setForm({...form,code:e.target.value})}/>
      </div>
      <Field label="Spørsmål" required maxLength={300} value={form.question} onChange={e=>setForm({...form,question:e.target.value})}/>
      <Field label="Kort svar"><textarea required maxLength={3000} rows={5} value={form.answer} onChange={e=>setForm({...form,answer:e.target.value})}/></Field>
      <Field label="Kapittel i kodeksen" required placeholder="2.1" maxLength={120} value={form.chapter} onChange={e=>setForm({...form,chapter:e.target.value})}/>
    </Editor>
    <Field type="search" label="Finn spørsmål" value={search} onChange={e=>setSearch(e.target.value)}/>
    <ul className="admin-records">{findQuestions(rows,search).map(row=><li key={row.code}>
      <div><h3>{row.question}</h3><p>{row.code} · {topics[row.topic]}</p></div>
      <button className="button button-outline" disabled={busy} onClick={()=>{setEditing(row.code);setForm(row);editor.current.scrollIntoView()}}>Rediger</button>
      <button className="admin-link-button" disabled={readOnly||busy} onClick={()=>remove(row)}>Fjern</button>
    </li>)}</ul>
  </div>
}
