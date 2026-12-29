import { useEffect, useState } from 'react'
import { supabase, syncReady } from '../lib/supabase.js'
import SignIn from '../pages/SignIn.jsx'

export default function AuthGate({ children }) {
  const [state, setState] = useState(syncReady ? 'checking' : 'open')

  useEffect(() => {
    if (!syncReady) return undefined
    let alive = true
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (alive) setState(data?.session ? 'in' : 'out')
      })
      .catch(() => {
        if (alive) setState('out')
      })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (alive) setState(next ? 'in' : 'out')
    })
    return () => {
      alive = false
      listener?.subscription?.unsubscribe()
    }
  }, [])

  if (state === 'checking') return <div className="splash">ShootLog</div>
  if (state === 'out') return <SignIn />
  return children
}
