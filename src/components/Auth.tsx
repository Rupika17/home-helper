import { FormEvent, useState } from 'react'
import { supabase } from '../supabase'

export default function Auth() {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [name, setName] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setMsg('')
    const r = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email, password: pw })
      : await supabase.auth.signUp({ email, password: pw, options: { data: { name: name.trim() } } })
    if (r.error) setMsg(r.error.message)
    else if (mode === 'up' && !r.data.session) setMsg('Check your email to confirm your account, then sign in.')
  }

  return (
    <div className="app">
      <h1>🏠 Home Helper</h1>
      <form className="card" onSubmit={submit}>
        <h2>{mode === 'in' ? 'Sign in' : 'Create account'}</h2>
        {mode === 'up' && <div className="r"><input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} /></div>}
        <div className="r"><input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="r"><input type="password" placeholder="Password (min 6 characters)" value={pw} onChange={(e) => setPw(e.target.value)} minLength={6} required /></div>
        <div className="r"><button className="b" type="submit">{mode === 'in' ? 'Sign in' : 'Sign up'}</button></div>
        {msg && <p className="mu">{msg}</p>}
        <button type="button" className="g" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
          {mode === 'in' ? 'New here? Create an account' : 'Have an account? Sign in'}
        </button>
      </form>
    </div>
  )
}
