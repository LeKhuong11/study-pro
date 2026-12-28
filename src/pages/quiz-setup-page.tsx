import { useState } from 'react'
import { ChevronLeft, CircleCheck, Shuffle, Timer } from 'lucide-react'
import type { Mode } from '../types'
import { secondsPerQuestion } from '../utils/quiz-session'
import { useQuestionCount } from '../hooks/use-question-count'
import { QuestionCountPicker } from '../components/question-count-picker'

export function QuizSetupPage({ title, count, onBack, onStart }: {
  title: string
  count: number
  onBack: () => void
  onStart: (mode: Mode, randomize: boolean, count: number) => void
}) {
  const { choices, count: limit, selectCount } = useQuestionCount(count)
  const [randomize, setRandomize] = useState(true)
  return (
    <section className="space-y-5">
      <button className="back" onClick={onBack}><ChevronLeft size={17} /> Chủ đề</button>
      <div>
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="muted mt-1">{count} câu trắc nghiệm · Chọn chế độ làm bài</p>
      </div>
      <QuestionCountPicker choices={choices} value={limit} onChange={selectCount} />
      <label className="panel flex cursor-pointer items-center gap-3">
        <Shuffle size={20} className="shrink-0 text-blue-500" />
        <span className="flex-1 font-semibold">Trộn câu hỏi &amp; đáp án</span>
        <input type="checkbox" role="switch" className="size-5 accent-blue-600"
          checked={randomize} onChange={event => setRandomize(event.target.checked)} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <button className="panel space-y-2 text-left hover:border-emerald-500" onClick={() => onStart('Ôn luyện', randomize, limit)}>
          <CircleCheck className="text-emerald-600" />
          <span className="block text-lg font-bold">Chế độ Ôn luyện</span>
          <span className="muted block">Xem đáp án và giải thích ngay. Không giới hạn thời gian.</span>
        </button>
        <button className="panel space-y-2 text-left hover:border-blue-500" onClick={() => onStart('Thi thử', randomize, limit)}>
          <Timer className="text-blue-600 dark:text-blue-400" />
          <span className="block text-lg font-bold">Chế độ Thi thử</span>
          <span className="muted block">{limit * secondsPerQuestion / 60} phút. Xem đáp án sau khi nộp bài.</span>
        </button>
      </div>
    </section>
  )
}
