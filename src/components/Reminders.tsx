import { useState } from 'react'
import { supabase } from '../supabase'
import type { Reminder } from '../types'
import { daysUntil, fmt, rel } from '../lib/dates'
import { askPermission } from '../lib/notify'

type Props = { hid: string; rem: Reminder[]; reload: () => void }

export default function Reminders({ hid, rem, reload }: Props) {
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [msg, setMsg] = useState('')
  const [edit, setEdit] = useState<string | null>(null)
  const [et, setEt] = useState('')
  const [ed, setEd] = useState('')
  const mine = rem.filter((r) => r.kind === 'other').sort((a, b) => a.due.localeCompare(b.due))

  const add = async () => {
    if (!title.trim() || !due) return
    const { error } = await supabase.from('reminders').insert({ household_id: hid, kind: 'other', title: title.trim(), due })
    setMsg(error ? error.message : '')
    setTitle('')
    reload()
  }
  const remove = async (id: string) => { await supabase.from('reminders').delete().eq('id', id); reload() }
  const startEdit = (r: Reminder) => { setEdit(r.id); setEt(r.title); setEd(r.due) }
  const saveEdit = async () => {
    if (!edit || !et.trim() || !ed) return
    const { error } = await supabase.from('reminders').update({ title: et.trim(), due: ed }).eq('id', edit)
    setMsg(error ? error.message : '')
    if (!error) setEdit(null)
    reload()
  }

  return (
    <>
      <div className="card">
        <h2>➕ Add reminder</h2>
        <div className="r"><input placeholder="Reminder (e.g. pay rent)" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="mu">Date</div>
        <div className="r"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
        <div className="r">
          <button className="b" onClick={add}>Add</button>
          <button className="g" onClick={() => askPermission()}>🔔 Enable alerts</button>
        </div>
        {msg && <p className="mu">{msg}</p>}
      </div>

      <div className="card">
        <h2>🔔 Your reminders ({mine.length})</h2>
        {mine.map((r) => edit === r.id ? (
          <div className="it block" key={r.id}>
            <div className="r"><input value={et} onChange={(e) => setEt(e.target.value)} /></div>
            <div className="r"><input type="date" value={ed} onChange={(e) => setEd(e.target.value)} /></div>
            <div className="r">
              <button className="b" onClick={saveEdit}>Save</button>
              <button className="g" onClick={() => setEdit(null)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="pk" key={r.id}>
            <div className="ic" style={{ background: '#5b6bd6' }}>🔔</div>
            <div className="grow"><b>{r.title}</b><div className="mu">{fmt(r.due)} · {rel(daysUntil(r.due))}</div></div>
            <button className="g" title="Edit" onClick={() => startEdit(r)}>✏️</button>
            <button className="g" onClick={() => remove(r.id)}>✕</button>
          </div>
        ))}
        {!mine.length && <span className="mu">None yet.</span>}
      </div>
    </>
  )
}