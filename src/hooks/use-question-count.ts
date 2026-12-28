import { useState } from 'react'
import { readStorage, writeStorage } from '../utils/storage'
import { maxQuestionsPerAttempt } from '../utils/shuffle'

const storageKey = 'studypro_question_count'
const defaultCount = 20

export function useQuestionCount(max: number) {
  const [preferred, setPreferred] = useState(() => {
    const saved = readStorage<unknown>(storageKey, defaultCount)
    return typeof saved === 'number' && Number.isInteger(saved) && saved > 0 && saved <= maxQuestionsPerAttempt
      ? saved
      : defaultCount
  })
  const choices = [20, 30, 40, 50].filter(count => count < max).concat(max)
  const count = choices.findLast(option => option <= preferred) ?? choices[0]

  function selectCount(value: number) {
    setPreferred(value)
    writeStorage(storageKey, value)
  }

  return { choices, count, selectCount }
}
