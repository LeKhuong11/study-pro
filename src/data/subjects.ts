import quiz from './python/quiz_python_test_2.json'
import theory from './python/python-theory.json'
import type { Subject } from '../types'

const theoryDifficulties: Record<number, string> = theory.difficulties
const difficulties: Record<number, string> = quiz.difficulties

export const subjects: Subject[] = [
  {
    ...quiz.subject,
    shortDesc: 'Ôn cú pháp, cấu trúc dữ liệu, hàm và các kiến thức lập trình Python.',
    badge: 'Lập trình',
    topics: Object.entries(quiz.topics).map(([id, title]) => {
      const questions = quiz.questions.filter(question => question.topicId === id).map(question => ({
        ...question,
        difficulty: difficulties[question.difficulty],
      }))

      return {
        id,
        title,
        theory: theory.theory.filter(item => item.topicId === id).map(item => ({
          ...item,
          difficulty: theoryDifficulties[item.difficulty],
        })),
        questions: questions.flatMap(question =>
          question.options && question.correctOptionIndex !== undefined
            ? [{ ...question, options: question.options, correctOptionIndex: question.correctOptionIndex }]
            : [],
        ),
        openQuestions: questions.flatMap(question =>
          question.answer !== undefined ? [{ ...question, answer: question.answer }] : [],
        ),
      }
    }),
  },
]
