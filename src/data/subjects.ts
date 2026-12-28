import quiz from './python/quiz_python.json'
import theory from './python/python-theory.json'
import ai from './ai/course-ai.json'
import security from './security/course-security.json'
import type { Subject } from '../types'

const theoryDifficulties: Record<number, string> = theory.difficulties
const difficulties: Record<number, string> = quiz.difficulties

export const subjects: Subject[] = [
  {
    ...quiz.subject,
    icon: 'python-svgrepo-com.svg',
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
  {
    id: 'tri-tue-nhan-tao',
    icon: 'artificial-intelligence-book-svgrepo-com.svg',
    name: 'Trí tuệ nhân tạo',
    shortDesc: 'Ôn kiến thức nền tảng về trí tuệ nhân tạo và học máy.',
    badge: 'AI',
    topics: ai.topics,
  },
  {
    id: 'an-toan-thong-tin',
    icon: 'padlock-svgrepo-com.svg',
    name: 'An toàn thông tin',
    shortDesc: 'Ôn kiến thức nền tảng về bảo mật dữ liệu và hệ thống.',
    badge: 'Bảo mật',
    topics: security.topics,
  },
  {
    id: 'cong-nghe-phan-mem',
    icon: 'cong-nghe-phan-mem.svg',
    name: 'Công nghệ phần mềm',
    shortDesc: 'Ôn quy trình phát triển, thiết kế và kiểm thử phần mềm.',
    badge: 'Phần mềm',
    topics: [],
  },
  {
    id: 'he-thong-nhung',
    icon: 'he-thong-nhung.svg',
    name: 'Hệ thống nhúng',
    shortDesc: 'Ôn vi điều khiển và cách phần mềm tương tác với phần cứng.',
    badge: 'Kỹ thuật',
    topics: [],
  },
  {
    id: 'giao-duc-quoc-phong',
    icon: 'giao-duc-quoc-phong.svg',
    name: 'Giáo dục quốc phòng',
    shortDesc: 'Ôn kiến thức cơ bản về quốc phòng và an ninh.',
    badge: 'Đại cương',
    topics: [],
  },
  {
    id: 'toan-2',
    icon: 'toan-2.svg',
    name: 'Toán 2',
    shortDesc: 'Ôn khái niệm, công thức và các dạng bài tập của học phần Toán 2.',
    badge: 'Toán học',
    topics: [],
  },
]
