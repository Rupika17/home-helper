import { ChangeEvent, useState } from 'react'

export type ItemValues = {
  name: string; qty: number; min_qty: number
  expiry: string | null; category: string | null; location: string | null
}
type Props = {
  init?: Partial<ItemValues>; showQty: boolean; cats: string[]; label: string
  onSave: (v: ItemValues) => void; onCancel?: () => void
}

export default function ItemForm({ init, showQty, cats, label, onSave, onCancel }: Props) {
  const empty = { name: '', loc: '', cat: '', qty: '', min: '', exp: '' }
  const [f, setF] = useState({
    name: init?.name ?? '', loc: init?.location ?? '', cat: init?.category ?? '',
    qty: String(init?.qty ?? ''), min: String(init?.min_qty ?? ''), exp: init?.expiry ?? '',
  })
  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })

  const save = () => {
    if (!f.name.trim()) return
    onSave({
      name: f.name.trim(), location: f.loc.trim() || null, category: f.cat.trim() || null,
      qty: +f.qty || 0, min_qty: +f.min || 0, expiry: f.exp || null,
    })
    if (!init) setF(empty)
  }

  return (
    <div>
      <div className="r"><input placeholder="Name" value={f.name} onChange={set('name')} /></div>
      <div className="r"><input placeholder="Where is it kept? (e.g. kitchen cupboard)" value={f.loc} onChange={set('loc')} /></div>
      <div className="r">
        <input list="cats" placeholder="Category (optional)" value={f.cat} onChange={set('cat')} />
        <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <div className="r">
        {showQty && <input type="number" min={0} placeholder="Qty" value={f.qty} onChange={set('qty')} />}
        <input type="number" min={0} placeholder="Min qty" value={f.min} onChange={set('min')} />
      </div>
      <div className="mu">Expiry date (optional): you get a reminder before it expires</div>
      <div className="r"><input type="date" value={f.exp} onChange={set('exp')} /></div>
      <div className="r">
        <button className="b" onClick={save}>{label}</button>
        {onCancel && <button className="g" onClick={onCancel}>Cancel</button>}
      </div>
    </div>
  )
}
