import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
// Only browser-safe publishable/legacy anon keys belong in this build.
let legacyRole
try { legacyRole = key?.startsWith('eyJ') ? JSON.parse(atob(key.split('.')[1])).role : null } catch { /* Supabase reports malformed public keys. */ }
if (key?.startsWith('sb_secret_') || legacyRole === 'service_role') throw new Error('En hemmelig Supabase-nøkkel må ikke brukes i nettleseren.')
export const supabase = url && key ? createClient(url,key) : null
