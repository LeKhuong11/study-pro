export interface TheoryItem {
  heading: string
  content: string
  id?: string
  difficulty?: string
  summary?: string
  keyPoints?: string[]
  code?: string
  output?: string
  commonMistakes?: string[]
  flashcard?: { front: string; back: string }
}

interface QuestionContent {
  id: string
  prompt: string
  code?: string
  difficulty?: string
  explanation: string
}

export interface Question extends QuestionContent {
  options: string[]
  correctOptionIndex: number
}

export interface OpenQuestion extends QuestionContent {
  answer: string
}

export interface Topic {
  id: string
  title: string
  theory: TheoryItem[]
  questions: Question[]
  openQuestions: OpenQuestion[]
}

export interface Subject {
  id: string
  name: string
  shortDesc: string
  badge: string
  topics: Topic[]
}

export type Mode = 'Ôn luyện' | 'Thi thử'

export interface HistoryEntry {
  id: string
  subjectId: string
  subjectName: string
  topicTitle: string
  mode: Mode
  score: number
  total: number
  timestamp: string
}
