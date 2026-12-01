import { ChangeEvent, useState } from 'react'
import { supabase } from '../supabase'
import type { Reminder } from '../types'
import { daysUntil, fmt } from '../lib/dates'
import { GARBAGE_TYPES, look } from '../lib/garbage'
import { parseICS, Pickup } from '../lib/ics'
import { parseLines, readPdf } from '../lib/pdf'

type Props = { hid: string; rem: Reminder[]; reload: () => void }

export default function GarbagePage({ hid, rem, reload }: Props) {
  const [txt, setTxt] = useState('')
  const [msg, setMsg] = useState('')
  const [type, setType] = useState('')
  const [due, setDue] = useState('')
  const list = rem
    .filter((r) => r.kind === 'garbage' && daysUntil(r.due) >= 0)
    .sort((a, b) => a.due.localeCompare(b.due))

  const importRows = async (rows: Pickup[]) => {
    const upcoming = rows
      .filter((r) => daysUntil(r.date) >= 0)
      .map((r) => ({ household_id: hid, kind: 'garbage', title: r.title, due: r.date }))
    if (!upcoming.length) { setMsg('No upcoming dates were recognised.'); return }
    const { error } = await supabase.from('reminders').upsert(upcoming, { onConflict: 'household_id,kind,title,due', ignoreDuplicates: true })
    setMsg(error ? error.message : `${upcoming.length} dates imported. Please check the list below.`)
    reload()
  }
  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      if (/\.pdf$/i.test(f.name)) await importRows(await readPdf(f))
      else {
        const t = await f.text()
        await importRows(/BEGIN:VEVENT/.test(t) ? parseICS(t) : parseLines(t))
      }
    } catch (err) { setMsg('Could not read this file: ' + (err as Error).message) }
    e.target.value = ''
  }
  const addOne = async () => {
    if (!type.trim() || !due) return
    const { error } = await supabase.from('reminders').insert({ household_id: hid, kind: 'garbage', title: type.trim(), due })
    setMsg(error ? error.message : '')
    setType('')
    reload()
  }
  const remove = async (id: string) => { await supabase.from('reminders').delete().eq('id', id); reload() }
  const clearAll = async () => {
    if (!confirm('Remove all garbage dates?')) return
    await supabase.from('reminders').delete().eq('household_id', hid).eq('kind', 'garbage')
    reload()
  }

  return (
    <>
      <div className="card">
        <h2>🗑️ Upload garbage calendar</h2>
        <input type="file" accept=".pdf,.ics,.txt" onChange={onFile} />
        <div className="mu" style={{ margin: '6px 0' }}>Or paste lines like: 2026-11-12 GFT</div>
        <textarea rows={4} value={txt} onChange={(e) => setTxt(e.target.value)} />
        <div className="r"><button className="b" onClick={() => importRows(parseLines(txt))}>Import</button></div>
        {msg && <p className="mu">{msg}</p>}
      </div>

      <div className="card">
        <h2>➕ Add one date</h2>
        <div className="r">
          <input list="gtypes2" placeholder="Type (e.g. GFT)" value={type} onChange={(e) => setType(e.target.value)} />
          <datalist id="gtypes2">{GARBAGE_TYPES.map((t) => <option key={t} value={t} />)}</datalist>
        </div>
        <div className="r"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
        <div className="r"><button className="b" onClick={addOne}>Add</button></div>
      </div>

      <div className="card">
        <div className="between">
          <h2 style={{ margin: 0 }}>Imported dates ({list.length})</h2>
          {list.length > 0 && <button className="g" onClick={clearAll}>Clear all</button>}
        </div>
        {list.map((r) => {
          const [c, icon] = look(r.title)
          return (
            <div className="pk" key={r.id}>
              <div className="ic" style={{ background: c }}>{icon}</div>
              <b className="grow">{r.title}</b><span>{fmt(r.due)}</span>
              <button className="g" onClick={() => remove(r.id)}>✕</button>
            </div>
          )
        })}
        {!list.length && <span className="mu">None yet.</span>}
      </div>
    </>
  )
}