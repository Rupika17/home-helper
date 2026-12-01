import { useState } from 'react'
import { supabase } from '../supabase'
import type { Item, ShopItem } from '../types'

type Props = { hid: string; items: Item[]; shop: ShopItem[]; reloadItems: () => void; reloadShop: () => void }

export default function Shopping({ hid, items, shop, reloadItems, reloadShop }: Props) {
  const [name, setName] = useState('')
  const [alsoPantry, setAlso] = useState(false)
  const [qty, setQty] = useState<Record<string, string>>({})

  const toBuy = items.filter((i) => i.on_list || i.qty <= i.min_qty)
  const amount = (id: string) => Math.max(1, parseInt(qty[id] ?? '1', 10) || 1)
  const refresh = () => { reloadItems(); reloadShop() }

  const add = async () => {
    const n = name.trim()
    if (!n) return
    if (alsoPantry) await supabase.from('items').insert({ household_id: hid, name: n, on_list: true })
    else await supabase.from('shopping_items').insert({ household_id: hid, name: n })
    setName('')
    refresh()
  }
  const bought = async (i: Item) => {
    await supabase.from('items').update({ qty: i.qty + amount(i.id), on_list: false }).eq('id', i.id)
    refresh()
  }
  const boughtOneOff = async (s: ShopItem, toPantry: boolean) => {
    if (toPantry) await supabase.from('items').insert({ household_id: hid, name: s.name, qty: amount(s.id) })
    await supabase.from('shopping_items').delete().eq('id', s.id)
    refresh()
  }
  const removeOneOff = async (id: string) => { await supabase.from('shopping_items').delete().eq('id', id); refresh() }
  const unlist = async (id: string) => { await supabase.from('items').update({ on_list: false }).eq('id', id); refresh() }

  const QtyBox = ({ id }: { id: string }) => (
    <input className="qty" type="number" min={1} value={qty[id] ?? '1'} aria-label="Quantity bought" onChange={(e) => setQty({ ...qty, [id]: e.target.value })} />
  )

  return (
    <>
      <div className="card">
        <h2>➕ Add to shopping list</h2>
        <div className="r"><input placeholder="Item name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <label className="mu check"><input type="checkbox" checked={alsoPantry} onChange={(e) => setAlso(e.target.checked)} /> Also add to pantry</label>
        <div className="r"><button className="b" onClick={add}>Add</button></div>
      </div>

      <div className="card">
        <h2>Shopping list ({toBuy.length + shop.length})</h2>
        {shop.map((s) => (
          <div className="it" key={s.id}>
            <div className="grow"><b>{s.name}</b><div className="mu">one-off item</div></div>
            <QtyBox id={s.id} />
            <button className="b" onClick={() => boughtOneOff(s, false)}>Bought</button>
            <button className="g" title="Bought and add to pantry" onClick={() => boughtOneOff(s, true)}>🥫 Pantry</button>
            <button className="g" onClick={() => removeOneOff(s.id)}>✕</button>
          </div>
        ))}
        {toBuy.map((i) => (
          <div className="it" key={i.id}>
            <div className="grow"><b>{i.name}</b><div className="mu">have {i.qty} · min {i.min_qty}{i.on_list ? ' · added by you' : ''}</div></div>
            {i.on_list && i.qty > i.min_qty && <button className="g" onClick={() => unlist(i.id)}>Remove</button>}
            <QtyBox id={i.id} />
            <button className="b" onClick={() => bought(i)}>Bought</button>
          </div>
        ))}
        {!toBuy.length && !shop.length && <span className="mu">Nothing to buy 🎉</span>}
      </div>
    </>
  )
}
