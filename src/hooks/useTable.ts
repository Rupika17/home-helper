import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabase'

// Loads a household table and keeps it live with Supabase Realtime.
export function useTable<T>(table: string, hid: string, order: string) {
  const [rows, setRows] = useState<T[]>([])
  const reload = useCallback(async () => {
    const { data } = await supabase.from(table).select('*').eq('household_id', hid).order(order)
    setRows((data ?? []) as T[])
  }, [table, hid, order])

  useEffect(() => {
    reload()
    const ch = supabase
      .channel(`${table}-${hid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table, filter: `household_id=eq.${hid}` }, () => { reload() })
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [reload, table, hid])

  return [rows, reload] as const
}
