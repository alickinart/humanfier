import type { Metadata } from 'next'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'
import { ThemeProvider } from 'next-themes'
import { Header } from '@/components/Header'
import { I18nProvider } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'Humanifier',
  description: 'Очеловечивание ИИ-текстов',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <I18nProvider>
            <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <Header />
            </header>
            <main>{children}</main>
            <Toaster />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
