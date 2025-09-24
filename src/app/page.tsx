'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button as UIButton } from '@/components/ui/button'
import { Menu } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { motion } from 'framer-motion'
import { useI18n } from '@/lib/i18n'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { diff_match_patch } from 'diff-match-patch'
import { saveAs } from 'file-saver'

export default function Home() {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [style, setStyle] = useState<'minimal'|'neutral'|'conversational'|'creative'>('neutral')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [uploading, setUploading] = useState(false)
  const [showCompare, setShowCompare] = useState(false)

  const onHumanify = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/humanify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, style })
      })
      const data = await res.json()
      setResult(data.result)
      // Save document for authenticated users
      const { data: userResp } = await supabase.auth.getUser()
      if (userResp?.user) {
        await fetch('/api/documents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            original_text: text,
            processed_text: data.result,
            style,
            language: 'ru',
            theme: 'light',
          })
        })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Humanifier</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <UIButton variant="outline" className="gap-2">
                  <Menu className="h-4 w-4" />
                  {t.styles[style]}
                </UIButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => setStyle('minimal')}>{t.styles.minimal}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStyle('neutral')}>{t.styles.neutral}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStyle('conversational')}>{t.styles.conversational}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStyle('creative')}>{t.styles.creative}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t.inputPlaceholder} className="min-h-[200px]" />
          <div>
            <input
              type="file"
              accept=".txt,.docx,.pdf,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setUploading(true)
                try {
                  const form = new FormData()
                  form.append('file', file)
                  const res = await fetch('/api/parse', { method: 'POST', body: form })
                  const data = await res.json()
                  if (data?.text) setText(data.text)
                } finally {
                  setUploading(false)
                }
              }}
            />
            {uploading && <p className="text-xs text-muted-foreground mt-1">Загрузка и парсинг…</p>}
          </div>
          <div className="flex gap-3">
            <Button onClick={onHumanify} disabled={loading}>
              {loading ? t.processing : t.humanify}
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader>
              <CardTitle>{t.result}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <div className="flex gap-2">
                  <UIButton variant="outline" onClick={() => { navigator.clipboard.writeText(result); toast('Скопировано') }}>Копировать</UIButton>
                  <UIButton variant="outline" onClick={() => setShowCompare((v) => !v)}>{showCompare ? 'Скрыть сравнение' : 'Сравнить версии'}</UIButton>
                  <UIButton variant="outline" onClick={() => {
                    const blob = new Blob([result], { type: 'text/plain;charset=utf-8' });
                    saveAs(blob, 'humanified.txt')
                  }}>TXT</UIButton>
                </div>
                {!showCompare && (
                  <pre className="whitespace-pre-wrap text-sm">{result}</pre>
                )}
                {showCompare && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium">Исходный</h3>
                      <Separator className="my-2" />
                      <pre className="whitespace-pre-wrap text-sm">{text}</pre>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium">Обработанный</h3>
                      <Separator className="my-2" />
                      <DiffView original={text} modified={result} />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}

function DiffView({ original, modified }: { original: string; modified: string }) {
  const dmp = new diff_match_patch()
  const diffs = dmp.diff_main(original, modified)
  dmp.diff_cleanupSemantic(diffs)
  return (
    <div className="prose prose-sm max-w-none">
      {diffs.map((part, idx) => {
        const [op, text] = part as unknown as [number, string]
        if (op === 0) return <span key={idx}>{text}</span>
        if (op === -1) return <mark key={idx} className="bg-red-200 line-through decoration-2">{text}</mark>
        return <mark key={idx} className="bg-green-200">{text}</mark>
      })}
    </div>
  )
}
