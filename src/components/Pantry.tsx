import { useState } from 'react'
import { supabase } from '../supabase'
import type { Item } from '../types'
import { daysUntil, fmt, rel } from '../lib/dates'
import ItemForm, { ItemValues } from './ItemForm'

type Props = { hid: string; items: Item[]; reload: () => void }

export default function Pantry({ hid, items, reload }: Props) {
  const [panel, setPanel] = useState<'' | 's' | 'a'>('')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<string | null>(null)

  const cats = [...new Set(items.map((i) => i.category).filter(Boolean))] as string[]
  const shown = items.filter((i) => !q || `${i.name} ${i.location ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const toggle = (p: 's' | 'a') => { setPanel(panel === p ? '' : p); if (p === 's') setQ('') }

  const update = async (id: string, patch: Partial<Item>) => { await supabase.from('items').update(patch).eq('id', id); reload() }
  const remove = async (id: string) => { if (confirm('Delete this item?')) { await supabase.from('items').delete().eq('id', id); reload() } }
  const add = async (v: ItemValues) => { await supabase.from('items').insert({ household_id: hid, ...v }); reload() }
  const save = async (id: string, v: ItemValues) => {
    const { qty: _qty, ...patch } = v
    await update(id, patch)
    setEdit(null)
  }
  const status = (i: Item): [string, string] => (i.qty <= 0 ? ['out', 'Out'] : i.qty <= i.min_qty ? ['low', 'Low'] : ['ok', 'In stock'])

  return (
    <>
      <div className="r">
        <button className={panel === 's' ? 'b' : 'g'} onClick={() => toggle('s')}>🔍 Search</button>
        <button className={panel === 'a' ? 'b' : 'g'} onClick={() => toggle('a')}>➕ Add item</button>
      </div>

      {panel === 's' && (
        <div className="card">
          <h2>Search / is it available?</h2>
          <input autoFocus placeholder="Search items or places…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && (shown.length ? shown.map((i) => (
            <div className="mu" key={i.id}>{i.name}: <b className={status(i)[0]}>{i.qty > 0 ? `available (${i.qty})` : 'not available'}</b>{i.location ? ` · 📍 ${i.location}` : ''}</div>
          )) : <div className="mu">“{q}” is not in your list.</div>)}
        </div>
      )}
      {panel === 'a' && <div className="card"><h2>Add item</h2><ItemForm showQty cats={cats} label="Add" onSave={add} /></div>}

      <div className="card">
        <h2>Items ({shown.length})</h2>
        {shown.map((i) => edit === i.id ? (
          <div className="it block" key={i.id}>
            <ItemForm init={i} showQty={false} cats={cats} label="Save" onSave={(v) => save(i.id, v)} onCancel={() => setEdit(null)} />
          </div>
        ) : (
          <div className="it" key={i.id}>
            <div className="grow">
              <b>{i.name}</b> <span className={`tag ${status(i)[0]}`}>{status(i)[1]}</span>
              <div className="mu">
                {i.location ? `📍 ${i.location} · ` : ''}{i.category ? `${i.category} · ` : ''}min {i.min_qty}
                {i.expiry ? ` · exp ${fmt(i.expiry)} (${rel(daysUntil(i.expiry))})` : ''}
              </div>
            </div>
            <div className="q">
              <button className="g" onClick={() => update(i.id, { qty: Math.max(0, i.qty - 1) })}>−</button>
              <b>{i.qty}</b>
              <button className="g" onClick={() => update(i.id, { qty: i.qty + 1 })}>+</button>
              <button className="g" title="Add to / remove from shopping list" onClick={() => update(i.id, { on_list: !i.on_list })}>{i.on_list ? '🛒✓' : '🛒'}</button>
              <button className="g" title="Edit" onClick={() => setEdit(i.id)}>✏️</button>
              <button className="g" onClick={() => remove(i.id)}>✕</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
