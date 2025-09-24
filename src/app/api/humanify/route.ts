import { NextResponse } from 'next/server'
import OpenAI from 'openai'

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: Request) {
  const { text, style = 'neutral', language = 'ru' } = await req.json()

  const stylePrompt: Record<string, string> = {
    minimal: 'Сохрани смысл, исправь явные шероховатости и повторы, чуть смягчи машинность.',
    neutral: 'Нейтральный живой стиль: естественные фразы, плавные связки, без навязчивости.',
    conversational: 'Разговорный стиль: теплее, проще, как человек объясняет человеку, но без жаргона.',
    creative: 'Творческий стиль: выразительнее, метафоры к месту, но без потерь смысла.'
  }

  const system = `Ты редактор, который делает ИИ-тексты естественными на ${language}. Уважай факты, избегай выдумок. Сохраняй структуру, добавляй плавные переходы между абзацами.`
  const user = `Стиль: ${style}. ${stylePrompt[style] || stylePrompt.neutral}\n\nТекст:\n${text}`

  const completion = await client.chat.completions.create({
    model: 'gpt-5.1-mini',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ],
    temperature: style === 'creative' ? 0.9 : style === 'conversational' ? 0.7 : 0.4,
  })

  const result = completion.choices?.[0]?.message?.content ?? ''
  return NextResponse.json({ result })
}
