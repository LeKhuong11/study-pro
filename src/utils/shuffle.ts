import type { Question } from '../types'

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function prepareQuestions(questions: Question[], randomize: boolean) {
  return (randomize ? shuffle(questions) : questions).map(question => {
    const options = question.options.map((text, id) => ({ text, id }))
    return {
      ...question,
      correctText: question.options[question.correctOptionIndex],
      choices: randomize ? shuffle(options) : options,
    }
  })
}

export type QuizQuestion = ReturnType<typeof prepareQuestions>[number]
