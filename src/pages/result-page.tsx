import { useState } from 'react'
import { Trophy } from 'lucide-react'
import { QuizCard } from '../components/quiz-card'
import type { QuizQuestion } from '../utils/shuffle'
import type { Answers } from '../utils/quiz-session'

export function ResultPage({ questions, answers, score, onRetry, onBack }: {
  questions: QuizQuestion[]
  answers: Answers
  score: number
  onRetry: () => void
  onBack: () => void
}) {
  const [showReview, setShowReview] = useState(false)
  const percent = Math.round(score / questions.length * 100)
  const wrongCount = questions.length - score

  return (
    <section className="space-y-4">
      <div className="panel space-y-4 text-center">
        <Trophy className="mx-auto size-12 rounded-2xl bg-blue-50 p-2 text-blue-600 dark:bg-blue-950 dark:text-blue-400" />
        <h1 className="text-2xl font-extrabold">Kết quả làm bài</h1>
        <p className="text-4xl font-extrabold text-blue-700 dark:text-blue-400">{score}/{questions.length}</p>
        <p className="muted">{percent}% đúng · {percent === 100 ? 'Bạn đã trả lời đúng tất cả các câu.' : 'Xem lại lời giải để củng cố kiến thức.'}</p>
        {wrongCount > 0 && <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">Đã lưu {wrongCount} câu sai hoặc bỏ trống để ôn lại.</p>}
        <div className="grid gap-2 sm:grid-cols-3">
          <button className="primary" onClick={onRetry}>Làm lại bài này</button>
          <button className="secondary" aria-expanded={showReview} onClick={() => setShowReview(!showReview)}>{showReview ? 'Ẩn chi tiết' : 'Xem lại từng câu'}</button>
          <button className="secondary" onClick={onBack}>Về chủ đề</button>
        </div>
      </div>
      {showReview && questions.map((question, index) => (
        <QuizCard key={question.id} question={question} number={index + 1} answer={answers[question.id]} reveal />
      ))}
    </section>
  )
}
