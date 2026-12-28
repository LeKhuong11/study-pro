import type { Mode, Question } from '../types'
import { maxQuestionsPerAttempt, prepareQuestions, type QuizQuestion } from './shuffle'

export type Answers = Record<string, string | undefined>

export const secondsPerQuestion = 60

export interface QuizSource {
  title: string
  questions: Question[]
}

export interface Session {
  id: string
  source: QuizSource
  questions: QuizQuestion[]
  mode: Mode
  randomize: boolean
  deadline: number | null
}

export interface AttemptState {
  subjectId: string
  session: Session
  answers: Answers
  index: number
  score?: number
}

export function createSession(source: QuizSource, mode: Mode, randomize: boolean, limit = maxQuestionsPerAttempt): Session {
  const questions = prepareQuestions(source.questions, randomize, limit)
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    source,
    questions,
    mode,
    randomize,
    deadline: mode === 'Thi thử' ? Date.now() + questions.length * secondsPerQuestion * 1000 : null,
  }
}
