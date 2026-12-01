import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type { Household } from './types'
import Auth from './components/Auth'
import Setup from './components/Setup'
import Main from './components/Main'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [hh, setHh] = useState<Household | null | undefined>(undefined)

  // Supabase Auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // Which household does this user belong to? (RLS only returns their own)
  const loadHousehold = useCallback(async () => {
    const { data } = await supabase.from('household_members').select('households(id,name,invite_code)').limit(1).maybeSingle()
    setHh(((data as unknown as { households?: Household } | null)?.households) ?? null)
  }, [])

  useEffect(() => {
    if (session) loadHousehold()
    else setHh(undefined)
  }, [session, loadHousehold])

  if (!ready) return null
  if (!session) return <Auth />
  if (hh === undefined) return <p className="mu pad">Loading…</p>
  if (!hh) return <Setup onDone={loadHousehold} />
  return <Main hh={hh} onHousehold={loadHousehold} />
}
