'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

type Locale = 'ru' | 'en'

const messages = {
  ru: {
    appName: 'Humanifier',
    login: 'Войти',
    account: 'Аккаунт',
    signOut: 'Выйти',
    home: 'Главная',
    theme: 'Тема',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    themeSystem: 'Системная',
    themeColor: 'Цветная',
    themeReader: 'Режим чтения',
    language: 'Язык',
    langRu: 'Русский',
    langEn: 'English',
    styles: {
      minimal: 'Минимальная',
      neutral: 'Нейтральная',
      conversational: 'Разговорная',
      creative: 'Творческая',
    },
    inputPlaceholder: 'Вставьте текст или загрузите файл',
    humanify: 'Очеловечить',
    processing: 'Обработка…',
    result: 'Результат',
    uploadParsing: 'Загрузка и парсинг…',
    dashboard: 'История документов',
    open: 'Открыть',
    remove: 'Удалить',
    created: 'Создано',
  },
  en: {
    appName: 'Humanifier',
    login: 'Sign in',
    account: 'Account',
    signOut: 'Sign out',
    home: 'Home',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    themeColor: 'Color',
    themeReader: 'Reader',
    language: 'Language',
    langRu: 'Русский',
    langEn: 'English',
    styles: {
      minimal: 'Minimal',
      neutral: 'Neutral',
      conversational: 'Conversational',
      creative: 'Creative',
    },
    inputPlaceholder: 'Paste text or upload a file',
    humanify: 'Humanify',
    processing: 'Processing…',
    result: 'Result',
    uploadParsing: 'Uploading and parsing…',
    dashboard: 'Documents history',
    open: 'Open',
    remove: 'Delete',
    created: 'Created',
  },
}

type Messages = typeof messages['ru']

type I18nContextValue = {
  locale: Locale
  setLocale: (l: Locale) => void
  t: Messages
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ru')
  useEffect(() => {
    const saved = (typeof window !== 'undefined' && localStorage.getItem('locale')) as Locale | null
    if (saved === 'ru' || saved === 'en') setLocaleState(saved)
  }, [])
  const setLocale = (l: Locale) => {
    setLocaleState(l)
    if (typeof window !== 'undefined') localStorage.setItem('locale', l)
    document.documentElement.setAttribute('lang', l)
  }
  const t = useMemo(() => messages[locale], [locale])
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}


