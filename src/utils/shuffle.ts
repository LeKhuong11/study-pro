import type { Question } from '../types'

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export const maxQuestionsPerAttempt = 50

function sampleQuestions(questions: Question[], limit: number) {
  if (questions.length <= limit) return questions

  const groups = new Map<Question['difficulty'], Question[]>()
  for (const question of questions) {
    const group = groups.get(question.difficulty)
    if (group) group.push(question)
    else groups.set(question.difficulty, [question])
  }

  let covered = 0
  let selected = 0
  return Array.from(groups.values()).flatMap(group => {
    covered += group.length
    const target = Math.round(covered * limit / questions.length)
    const sample = shuffle(group).slice(0, target - selected)
    selected = target
    return sample
  })
}

export function prepareQuestions(questions: Question[], randomize: boolean, limit = maxQuestionsPerAttempt) {
  const sampled = sampleQuestions(questions, Math.min(limit, maxQuestionsPerAttempt))
  const selected = new Set(sampled)
  const ordered = randomize ? shuffle(sampled) : questions.filter(question => selected.has(question))

  return ordered.map(question => {
    const options = question.options.map((text, id) => ({ text, id }))
    return {
      ...question,
      correctText: question.options[question.correctOptionIndex],
      choices: randomize ? shuffle(options) : options,
    }
  })
}

export type QuizQuestion = ReturnType<typeof prepareQuestions>[number]
