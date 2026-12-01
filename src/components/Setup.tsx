import { useState } from 'react'
import { supabase } from '../supabase'

// First run: create a household (Supabase RPC) or join one with an invite code (Supabase RPC).
export default function Setup({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')

  const create = async () => {
    const { error } = await supabase.rpc('create_household', { p_name: name })
    if (error) setMsg(error.message); else onDone()
  }
  const join = async () => {
    const { error } = await supabase.rpc('join_household', { p_code: code })
    if (error) setMsg(error.message); else onDone()
  }

  return (
    <div className="app">
      <h1>🏠 Home Helper</h1>
      <div className="card">
        <h2>Create your household</h2>
        <div className="r"><input placeholder="Household name (e.g. The Sahariyas)" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <button className="b" onClick={create}>Create</button>
      </div>
      <div className="card">
        <h2>Or join your family</h2>
        <div className="r"><input placeholder="Invite code" value={code} onChange={(e) => setCode(e.target.value)} /></div>
        <button className="b" onClick={join} disabled={!code.trim()}>Join</button>
      </div>
      {msg && <p className="mu">{msg}</p>}
      <button className="g" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </div>
  )
}
