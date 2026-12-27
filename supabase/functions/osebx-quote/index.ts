import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status,headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}})
Deno.serve(async req => {
  if(req.method === 'OPTIONS') return new Response('ok',{headers:cors})
  if(req.method !== 'POST') return json({error:'Bruk POST.'},405)
  try {
    const authorization = req.headers.get('Authorization') || ''
    if(!authorization.startsWith('Bearer ')) return json({error:'Logg inn først.'},401)
    const client = createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:authorization}},auth:{persistSession:false}})
    const {data:{user},error:authError} = await client.auth.getUser(authorization.slice(7))
    if(authError || !user) return json({error:'Logg inn på nytt.'},401)
    const {data:admin,error:adminError} = await client.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle()
    if(adminError || !admin) return json({error:'Du har ikke administratortilgang.'},403)
    const {date} = await req.json()
    if(typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date || date < '2023-02-26' || date > new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'})) return json({error:'Velg en gyldig måledato, senest i dag.'},400)
    const end=Date.parse(date)/1000+86400, start=end-8*86400
    const url=`https://query1.finance.yahoo.com/v8/finance/chart/OSEBX.OL?period1=${start}&period2=${end}&interval=1d`
    const response=await fetch(url,{headers:{'User-Agent':'Fintech-Enigma/1.0'},signal:AbortSignal.timeout(10000)})
    if(!response.ok) return json({error:'OSEBX-kilden svarte ikke. Prøv senere eller registrer en kontrollert kurs manuelt.'},502)
    const payload=await response.json()
    const result=payload.chart?.result?.[0]
    if(result?.meta?.symbol !== 'OSEBX.OL') return json({error:'Kilden returnerte ikke OSEBX.'},502)
    const dates=result.timestamp ?? [], closes=result.indicators?.quote?.[0]?.close ?? []
    const quotes=dates.map((t:number,i:number)=>({date:new Date(t*1000).toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'}),close:closes[i]})).filter((q:{date:string,close:number})=>q.date<=date && Number.isFinite(q.close) && q.close>0).sort((a:{date:string},b:{date:string})=>a.date.localeCompare(b.date))
    const quote=quotes.at(-1)
    if(!quote || Date.parse(date)-Date.parse(quote.date)>7*86400000) return json({error:'Ingen fersk sluttkurs for måledatoen. Registrer kontrollert kurs manuelt.'},404)
    // Never return a still-trading current-day quote as an end-of-day close.
    const osloNow=new Date().toLocaleString('sv-SE',{timeZone:'Europe/Oslo',hour12:false})
    if(quote.date===osloNow.slice(0,10) && osloNow.slice(11,16)<'18:00') return json({error:'Dagens sluttkurs er ikke klar. Prøv etter kl. 18 eller velg en tidligere måledato.'},409)
    return json({index_date:quote.date,index_close:quote.close,index_source:'Yahoo Finance · OSEBX.OL',benchmark:(quote.close/1226.6500244140625-1)*100})
  } catch {return json({error:'Kunne ikke hente OSEBX. Prøv igjen eller registrer kursen manuelt.'},502)}
})
