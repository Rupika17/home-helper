import { useState } from 'react'
import type { Household, Reminder } from '../types'
import Profile from './Profile'
import GarbagePage from './GarbagePage'
import Reminders from './Reminders'

type Page = '' | 'profile' | 'garbage' | 'reminders'
type Props = { hh: Household; rem: Reminder[]; reload: () => void; name: string; onHousehold: () => void }

export default function Settings({ hh, rem, reload, name, onHousehold }: Props) {
  const [page, setPage] = useState<Page>('')
  const rows: [Page, string, string, string][] = [
    ['profile', '👤', 'Profile', 'Name, email, house name, invite code'],
    ['garbage', '🗑️', 'Garbage', 'Upload your calendar and see the dates'],
    ['reminders', '🔔', 'Reminders', 'Add, edit or remove reminders'],
  ]

  if (page) {
    return (
      <>
        <div style={{ margin: '4px 0 12px' }}>
            <button className="g" onClick={() => setPage('')}>← Settings</button>
        </div>
        {page === 'profile' && <Profile hh={hh} name={name} onHousehold={onHousehold} />}
        {page === 'garbage' && <GarbagePage hid={hh.id} rem={rem} reload={reload} />}
        {page === 'reminders' && <Reminders hid={hh.id} rem={rem} reload={reload} />}
      </>
    )
  }
  return (
    <div className="card">
      <h2>⚙️ Settings</h2>
      {rows.map(([k, icon, label, sub]) => (
        <div className="pk click" key={k} onClick={() => setPage(k)}>
          <div className="ic" style={{ background: '#5b6bd6' }}>{icon}</div>
          <div className="grow"><b>{label}</b><div className="mu">{sub}</div></div>
          <span>›</span>
        </div>
      ))}
    </div>
  )
}