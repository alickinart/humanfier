declare module 'pdf-parse' {
  interface PDFMeta {
    info?: Record<string, unknown>
    metadata?: unknown
    version?: string
  }
  interface PDFResult {
    numpages: number
    numrender: number
    info: PDFMeta['info']
    metadata: PDFMeta['metadata']
    text: string
    version: string
  }
  function pdfParse(dataBuffer: Buffer | Uint8Array): Promise<PDFResult>
  export default pdfParse
}


