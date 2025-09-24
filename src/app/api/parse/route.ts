import { NextResponse } from 'next/server'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const form = await req.formData()
    const file = form.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const filename = file.name || 'upload'
    const mime = file.type || ''
    const lower = filename.toLowerCase()

    let text = ''
    if (mime.includes('text/plain') || lower.endsWith('.txt')) {
      text = buffer.toString('utf8')
    } else if (mime.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document') || lower.endsWith('.docx')) {
      const mammoth = (await import('mammoth')).default
      const { value } = await mammoth.extractRawText({ buffer })
      text = value
    } else if (mime.includes('application/pdf') || lower.endsWith('.pdf')) {
      const pdfParse = (await import('pdf-parse')).default
      const data = await pdfParse(buffer)
      text = data.text
    } else {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 415 })
    }

    return NextResponse.json({ text })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to parse file'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}


