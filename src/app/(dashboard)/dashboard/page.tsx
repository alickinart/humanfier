"use client"

import useSWR from 'swr'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type Document = {
  id: string
  title: string | null
  original_text: string
  processed_text: string
  created_at: string
}

export default function DashboardPage() {
  const { t } = useI18n()
  const { data, mutate, isLoading } = useSWR<{ documents: Document[] }>('/api/documents', fetcher)

  const onDelete = async (id: string) => {
    await fetch(`/api/documents?id=${id}`, { method: 'DELETE' })
    mutate()
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">{t.dashboard}</h1>
      {isLoading && <p>Loading…</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {(data?.documents ?? []).map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{doc.title || doc.original_text?.slice(0, 40) || '—'}</span>
                <span className="text-xs text-muted-foreground">{t.created}: {new Date(doc.created_at).toLocaleString()}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button variant="secondary" onClick={() => (window.location.href = `/?id=${doc.id}`)}>{t.open}</Button>
              <Button variant="destructive" onClick={() => onDelete(doc.id)}>{t.remove}</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}


