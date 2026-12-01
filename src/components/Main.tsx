import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import type { Household, Item, ShopItem, Reminder } from '../types'
import { useTable } from '../hooks/useTable'
import { runReminders } from '../lib/notify'
import Home from './Home'
import Pantry from './Pantry'
import Shopping from './Shopping'
import Settings from './Settings'
import logo from '../../assets/icon-only.png'

type Tab = 'home' | 'pantry' | 'shop' | 'rem'
const TABS: [Tab, string, string][] = [['home', '🏠', 'Home'], ['pantry', '🥫', 'Pantry'], ['shop', '🛒', 'Shop'], ['rem', '⚙️', 'Settings']]

export default function Main({ hh, onHousehold }: { hh: Household; onHousehold: () => void }) {
  const [tab, setTab] = useState<Tab>('home')
  const [items, reloadItems] = useTable<Item>('items', hh.id, 'name')
  const [shop, reloadShop] = useTable<ShopItem>('shopping_items', hh.id, 'created_at')
  const [rem, reloadRem] = useTable<Reminder>('reminders', hh.id, 'due')
  const [name, setName] = useState('')

  useEffect(() => {
    const read = (u: { user_metadata?: Record<string, unknown> } | null | undefined) => setName(String(u?.user_metadata?.name ?? ''))
    supabase.auth.getUser().then(({ data }) => read(data.user))
    const { data: s } = supabase.auth.onAuthStateChange((_e, ss) => read(ss?.user))
    return () => s.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    runReminders(items, rem)
    const t = setInterval(() => runReminders(items, rem), 36e5)
    return () => clearInterval(t)
  }, [items, rem])

  const count = items.filter((i) => i.on_list || i.qty <= i.min_qty).length + shop.length

  return (
    <div className="app">
      <div className="head">
        <img src={logo} alt="" />
        <h1>{name || hh.name || 'Home Helper'}</h1>
      </div>
      <nav className="tabs">
        {TABS.map(([k, icon, label]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            <span>{icon}</span>{label}{k === 'shop' && count ? ` (${count})` : ''}
          </button>
        ))}
      </nav>
      {tab === 'home' && <Home hh={hh} items={items} shop={shop} rem={rem} go={setTab} name={name} />}
      {tab === 'pantry' && <Pantry hid={hh.id} items={items} reload={reloadItems} />}
      {tab === 'shop' && <Shopping hid={hh.id} items={items} shop={shop} reloadItems={reloadItems} reloadShop={reloadShop} />}
      {tab === 'rem' && <Settings hh={hh} rem={rem} reload={reloadRem} name={name} onHousehold={onHousehold} />}
    </div>
  )
}
