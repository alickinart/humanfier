'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export function AuthButtons() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const signInEmail = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) alert(error.message)
      else window.location.href = '/'
    } finally {
      setLoading(false)
    }
  }

  const signUpEmail = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) alert(error.message)
      else alert('Проверьте почту для подтверждения')
    } finally { setLoading(false) }
  }

  const signInProvider = async (provider: 'google' | 'apple') => {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } })
      if (error) alert(error.message)
      else if (data?.url) window.location.href = data.url
    } finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Пароль</Label>
        <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <Button disabled={loading} onClick={signInEmail}>Войти</Button>
        <Button variant="secondary" disabled={loading} onClick={signUpEmail}>Регистрация</Button>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" disabled={loading} onClick={() => signInProvider('google')}>Войти через Google</Button>
        <Button variant="outline" disabled={loading} onClick={() => signInProvider('apple')}>Войти через Apple</Button>
      </div>
    </div>
  )
}
