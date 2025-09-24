'use client'

import Link from 'next/link'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sun, Moon, Laptop, User } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'

export function Header() {
  const { setTheme, theme } = useTheme()
  const { t, setLocale } = useI18n()
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null)
    })
    return () => { sub.subscription.unsubscribe() }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <div className="container mx-auto flex h-14 items-center justify-between px-4">
      <Link href="/" className="font-semibold tracking-tight hover:opacity-80 transition-opacity">
        {t.appName}
      </Link>
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">{t.language}</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setLocale('ru')}>{t.langRu}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLocale('en')}>{t.langEn}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Theme">
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : theme === 'light' ? <Sun className="h-4 w-4" /> : <Laptop className="h-4 w-4" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t.theme}</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setTheme('light')}>{t.themeLight}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('dark')}>{t.themeDark}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('system')}>{t.themeSystem}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setTheme('color')}>{t.themeColor}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('reader')}>{t.themeReader}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {email ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="gap-2">
                <User className="h-4 w-4" /> {email}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t.account}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => (window.location.href = '/')}> 
                {t.home}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => (window.location.href = '/dashboard')}>
                {t.dashboard}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={signOut}>{t.signOut}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button onClick={() => (window.location.href = '/login')}>{t.login}</Button>
        )}
      </div>
    </div>
  )
}


