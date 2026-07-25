/**
 * 生词本/错题本类型 — 字段与后端 /api/v1/study 响应保持一致（snake_case）。
 */

export interface VocabularyItem {
  id: string
  word: string
  context: string | null
  translation: string | null
  phonetic: string | null
  source_lang: string
  target_lang: string
  created_at: string
  review_count: number
  last_reviewed: string | null
  source_record_id: string | null
}

export type MistakeType = 'word' | 'sentence' | 'grammar'

export interface MistakeItem {
  id: string
  original_text: string
  correction: string | null
  note: string | null
  translation: string | null
  type: MistakeType
  created_at: string
  review_count: number
  last_reviewed: string | null
  source_record_id: string | null
}
