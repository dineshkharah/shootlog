import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, syncReady } from '../lib/supabase.js'
import SignIn from '../pages/SignIn.jsx'

const AccountContext = createContext(null)

export function useAccount() {
  return useContext(AccountContext)
}

export default function AuthGate({ children }) {
  const [state, setState] = useState(syncReady ? 'checking' : 'open')
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (!syncReady) return undefined
    let alive = true
    const take = (session) => {
      if (!alive) return
      setUser(session?.user || null)
      setState(session ? 'in' : 'out')
    }
    supabase.auth
      .getSession()
      .then(({ data }) => take(data?.session || null))
      .catch(() => take(null))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => take(next || null))
    return () => {
      alive = false
      listener?.subscription?.unsubscribe()
    }
  }, [])

  if (state === 'checking') return <div className="splash">ShootLog</div>

  return (
    <AccountContext.Provider value={user}>
      {state === 'out' ? <SignIn /> : children}
    </AccountContext.Provider>
  )
}
