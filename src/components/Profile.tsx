import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import type { Household } from '../types'

export default function Profile({ hh, name, onHousehold }: { hh: Household; name: string; onHousehold: () => void }) {
  const [email, setEmail] = useState('')
  const [nm, setNm] = useState(name)
  const [hn, setHn] = useState(hh.name)
  const [msg, setMsg] = useState('')

  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? '')) }, [])

  const save = async () => {
    setMsg('')
    const a = await supabase.auth.updateUser({ data: { name: nm.trim() } })
    const h = hn.trim() && hn.trim() !== hh.name
      ? await supabase.from('households').update({ name: hn.trim() }).eq('id', hh.id)
      : null
    if (a.error) setMsg(a.error.message)
    else if (h?.error) setMsg(h.error.message)
    else { setMsg('Saved ✓'); onHousehold() }
  }

  return (
    <>
      <div className="card">
        <h2>👤 Profile</h2>
        <div className="mu">Email</div>
        <div className="r"><input value={email} readOnly /></div>
        <div className="mu">Your name</div>
        <div className="r"><input value={nm} onChange={(e) => setNm(e.target.value)} placeholder="Your name" /></div>
        <div className="mu">House name</div>
        <div className="r"><input value={hn} onChange={(e) => setHn(e.target.value)} /></div>
        <div className="mu">Invite code (share it so family can join)</div>
        <div className="r">
          <input value={hh.invite_code} readOnly />
          <button className="g" onClick={() => navigator.clipboard?.writeText(hh.invite_code)}>Copy</button>
        </div>
        <div className="r"><button className="b" onClick={save}>Save changes</button></div>
        {msg && <p className="mu">{msg}</p>}
      </div>
      <button className="g" onClick={() => supabase.auth.signOut()}>Log out</button>
    </>
  )
}