import type { Question, Topic } from '../types'
import { shuffle } from './shuffle'

export function sampleQuestionsByTopic(topics: Pick<Topic, 'questions'>[], limit: number): Question[] {
  const groups = shuffle(topics.filter(topic => topic.questions.length > 0))
    .map(topic => shuffle(topic.questions))
  const selected: Question[] = []

  for (let round = 0; groups.length > 0 && selected.length < limit; round++) {
    for (const questions of groups) {
      selected.push(questions[round])
      if (selected.length === limit) return selected
    }
    // Exhausted topics release their remaining slots to the next round.
    for (let index = groups.length - 1; index >= 0; index--) {
      if (groups[index].length === round + 1) groups.splice(index, 1)
    }
  }

  return selected
}
