export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      documents: {
        Row: {
          id: string
          user_id: string
          title: string | null
          original_text: string
          processed_text: string
          style: 'minimal' | 'neutral' | 'conversational' | 'creative'
          language: 'ru' | 'en'
          created_at: string
          updated_at: string
          theme: 'light' | 'dark' | 'color' | 'reader'
          meta: Json | null
        }
        Insert: {
          id?: string
          user_id: string
          title?: string | null
          original_text: string
          processed_text: string
          style: 'minimal' | 'neutral' | 'conversational' | 'creative'
          language: 'ru' | 'en'
          theme: 'light' | 'dark' | 'color' | 'reader'
          meta?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<Database['public']['Tables']['documents']['Row'], 'id' | 'user_id' | 'created_at'>>
        Relationships: [
          {
            foreignKeyName: 'documents_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      history: {
        Row: {
          id: string
          document_id: string
          user_id: string
          diff: string
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          user_id: string
          diff: string
          created_at?: string
        }
        Update: Partial<Omit<Database['public']['Tables']['history']['Row'], 'id'>>
        Relationships: [
          {
            foreignKeyName: 'history_document_id_fkey'
            columns: ['document_id']
            referencedRelation: 'documents'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'history_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          }
        ]
      }
      users: {
        Row: {
          id: string
          email: string
          created_at: string
        }
        Insert: {
          id: string
          email: string
          created_at?: string
        }
        Update: Partial<Omit<Database['public']['Tables']['users']['Row'], 'id'>>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
