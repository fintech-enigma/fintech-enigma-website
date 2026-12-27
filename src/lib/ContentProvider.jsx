import { useCallback, useEffect, useRef, useState } from 'react'
import { ContentContext } from './ContentContext.js'
import { supabase } from './supabase.js'
import initial from '../data/initial-content.json'

export default function ContentProvider({children}) {
  const [ready,setReady] = useState(!supabase)
  const [content,setContent] = useState(initial)
  const [loading,setLoading] = useState(Boolean(supabase))
  const [error,setError] = useState('')
  const inFlight=useRef(null)
  const refresh=useCallback(async()=>{
    if(!supabase) return initial
    if(inFlight.current) return inFlight.current
    inFlight.current=(async()=>{
      try {
        const results=await Promise.all([
          supabase.from('fund_returns').select('*').order('date'),
          supabase.from('reports').select('*').eq('published',true).order('period_end',{ascending:false}),
          supabase.from('board_members').select('*').eq('active',true).order('sort_order'),
          supabase.from('site_settings').select('*').eq('id',1).single(),
        ])
        for(const result of results) if(result.error) throw result.error
        const next={returns:results[0].data,reports:results[1].data,members:results[2].data,settings:results[3].data}
        setContent(next);setReady(true);setError('');return next
      } catch {
        setError('Oppdatert innhold kunne ikke hentes. Sist innlastede innhold vises.');return null
      } finally {setLoading(false);inFlight.current=null}
    })()
    return inFlight.current
  },[])
  useEffect(()=>{
    refresh()
    if(!supabase) return
    const onFocus=()=>{if(!document.hidden) refresh()}
    const timer=setInterval(onFocus,30000)
    window.addEventListener('focus',onFocus)
    document.addEventListener('visibilitychange',onFocus)
    return ()=>{clearInterval(timer);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onFocus)}
  },[refresh])
  return <ContentContext.Provider value={{...content,ready,loading,error,refresh,configured:Boolean(supabase)}}>{children}</ContentContext.Provider>
}
