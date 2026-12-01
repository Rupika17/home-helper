import type { Household, Item, Reminder, ShopItem } from '../types'
import { daysUntil, fmt, rel } from '../lib/dates'
import { look } from '../lib/garbage'
import { supabase } from '../supabase'
import { useState } from 'react'

type Props = { hh: Household; items: Item[]; shop: ShopItem[]; rem: Reminder[]; go: (t: 'pantry' | 'shop' | 'rem') => void; name: string }

export default function Home({ hh, items, shop, rem, go, name }: Props) {
  const [nm, setNm] = useState('')
  // Reminders (garbage + other) show at the top only when 7 days or less are left.
  const week = rem
    .filter((r) => (r.kind === 'garbage' ? daysUntil(r.due) >= 0 : true) && daysUntil(r.due) <= 7)
    .sort((a, b) => a.due.localeCompare(b.due))
  const urgent = week.some((r) => daysUntil(r.due) <= 1)
  const expiring = items.filter((i) => i.expiry && i.qty > 0 && daysUntil(i.expiry) <= 3).sort((a, b) => a.expiry!.localeCompare(b.expiry!))
  const toBuy = [...items.filter((i) => i.on_list || i.qty <= i.min_qty).map((i) => i.name), ...shop.map((s) => s.name)]
  const headline = expiring.length ? `⚠️ ${expiring.length} expiring soon` : toBuy.length ? `🛒 ${toBuy.length} to buy` : '✅ All stocked'

  return (
    <>
      {week.length > 0 && (
        <div className="card" style={{ border: `2px solid var(${urgent ? '--wa' : '--ac'})` }}>
          <h2>📌 This week{urgent ? ' · don’t forget!' : ''}</h2>
          {week.map((r) => {
            const [c, icon] = r.kind === 'garbage' ? look(r.title) : ['#5b6bd6', '🔔']
            return (
              <div className="pk" key={r.id}>
                <div className="ic" style={{ background: c }}>{icon}</div>
                <div className="grow"><b>{r.title}</b><div className="mu">{fmt(r.due)}</div></div>
                <span className="tag" style={{ color: c }}>{rel(daysUntil(r.due))}</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="hero">
        <small>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
        <div className="big">{headline}</div>
      </div>

      <div className="stats">
        <div className="st buy" onClick={() => go('shop')}><b>{toBuy.length}</b><span>To buy</span></div>
        <div className="st exp" onClick={() => go('pantry')}><b>{expiring.length}</b><span>Expiring</span></div>
      </div>

      <div className="card">
        <h2>⏰ Expiring soon</h2>
        {expiring.length ? expiring.map((i) => (
          <div className="it" key={i.id}>
            <span>{i.name}</span>
            <span className={`tag ${daysUntil(i.expiry!) < 0 ? 'out' : 'low'}`}>{daysUntil(i.expiry!) < 0 ? 'expired' : rel(daysUntil(i.expiry!))}</span>
          </div>
        )) : <span className="mu">Nothing expiring in 3 days 🎉</span>}
      </div>

      <div className="card">
        <h2>🛒 To buy</h2>
        {toBuy.length ? toBuy.map((n, k) => <span className="chip" key={k}>{n}</span>) : <span className="mu">All stocked 🎉</span>}
      </div>
    </>
  )
}
