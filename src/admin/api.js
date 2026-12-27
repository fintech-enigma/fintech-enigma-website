import { supabase } from '../lib/supabase.js'
export async function loadAdminContent() {
  const results=await Promise.all([
    supabase.from('fund_returns').select('*').order('date'),
    supabase.from('reports').select('*').order('period_end',{ascending:false}),
    supabase.from('board_members').select('*').order('sort_order'),
    supabase.from('site_settings').select('*').eq('id',1).single(),
  ])
  for(const r of results) if(r.error) throw r.error
  return {returns:results[0].data,reports:results[1].data,members:results[2].data,settings:results[3].data}
}
export async function saveRecord(table, record, previous, key='id') {
  if(!supabase) throw new Error('Supabase er ikke koblet til.')
  // Updates only succeed if nobody has changed the record since it was loaded.
  const query=previous
    ? supabase.from(table).update(record).eq(key,previous[key]).eq('updated_at',previous.updated_at)
    : supabase.from(table).insert(record)
  const {data,error}=await query.select().maybeSingle()
  if(error) throw new Error(error.code==='23505'?'Datoen eller adressen finnes allerede. Åpne den eksisterende raden for å redigere.':error.message)
  if(!data) throw new Error('Endringen ble ikke lagret. Innholdet kan være endret av en annen administrator, eller tilgangen din er fjernet. Last oversikten på nytt.')
  return data
}
export async function uploadAsset(file,bucket) {
  if(!file) return null
  if(!supabase) throw new Error('Supabase er ikke koblet til.')
  const pdf=bucket==='reports'
  const allowed=pdf?['application/pdf']:['image/jpeg','image/png','image/webp']
  if(!allowed.includes(file.type)) throw new Error(pdf?'Velg en PDF-fil.':'Velg JPG, PNG eller WebP.')
  if(file.size>(pdf?25:10)*1024*1024) throw new Error(`Filen må være mindre enn ${pdf?25:10} MB.`)
  if(pdf){const header=await file.slice(0,5).text();if(header!=='%PDF-') throw new Error('Filen er ikke en gyldig PDF.')}
  else {const bitmap=await createImageBitmap(file);bitmap.close()}
  const extension={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type]
  const path=`${crypto.randomUUID()}.${extension}`
  const {error}=await supabase.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false})
  if(error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
