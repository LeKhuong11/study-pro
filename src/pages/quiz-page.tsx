import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Timer } from 'lucide-react'
import { QuizCard } from '../components/quiz-card'
import type { Mode } from '../types'
import type { QuizQuestion } from '../utils/shuffle'
import type { Answers } from '../utils/quiz-session'

export function QuizPage({ title, questions, mode, deadline, initialIndex, initialAnswers, onProgress, onExit, onFinish }: {
  title: string
  questions: QuizQuestion[]
  mode: Mode
  deadline: number | null
  initialIndex: number
  initialAnswers: Answers
  onProgress: (index: number, answers: Answers) => void
  onExit: () => void
  onFinish: (answers: Answers) => void
}) {
  const [index, setIndex] = useState(initialIndex)
  const [answers, setAnswers] = useState(initialAnswers)
  const latestAnswers = useRef(initialAnswers)
  const completed = useRef(false)
  const [remaining, setRemaining] = useState(() => deadline === null ? 0 : Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
  const question = questions[index]
  const answered = Object.keys(answers).length

  function finish() {
    if (completed.current) return
    completed.current = true
    onFinish(latestAnswers.current)
  }

  const expire = useEffectEvent(finish)

  useEffect(() => {
    if (deadline === null) return
    function tick() {
      const seconds = Math.max(0, Math.ceil((deadline! - Date.now()) / 1000))
      setRemaining(seconds)
      if (seconds === 0) expire()
    }
    tick()
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [deadline])

  function choose(text: string) {
    if (completed.current) return
    if (deadline !== null && Date.now() >= deadline) {
      finish()
      return
    }
    if (mode === 'Ôn luyện' && latestAnswers.current[question.id] !== undefined) return
    const next = { ...latestAnswers.current, [question.id]: text }
    latestAnswers.current = next
    setAnswers(next)
    onProgress(index, next)
  }

  function move(next: number) {
    setIndex(next)
    onProgress(next, latestAnswers.current)
    window.scrollTo(0, 0)
  }

  const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button className="back" onClick={onExit}><ChevronLeft size={17} /> Thoát</button>
        {deadline === null ? <span className="badge">{mode}</span> : (
          <span className="badge inline-flex items-center gap-1 tabular-nums" role="timer" aria-label="Thời gian còn lại"><Timer size={16} /> {time}</span>
        )}
      </div>
      <h1 className="text-xl font-extrabold">{title}</h1>
      <div className="flex justify-between gap-2 muted">
        <span>Câu {index + 1}/{questions.length}</span><span>Đã trả lời {answered}/{questions.length}</span>
      </div>
      <progress className="block h-2 w-full overflow-hidden rounded-full accent-blue-600" value={answered} max={questions.length} aria-label="Tiến độ làm bài" />
      <QuizCard key={question.id} question={question} number={index + 1} answer={answers[question.id]}
        reveal={mode === 'Ôn luyện' && answers[question.id] !== undefined} onAnswer={choose} />
      <div className="flex flex-wrap gap-2">
        <button className="secondary" disabled={index === 0} onClick={() => move(index - 1)}><ChevronLeft size={17} /> Câu trước</button>
        {index + 1 < questions.length && <button className="primary flex-1" onClick={() => move(index + 1)}>Câu tiếp <ChevronRight size={17} /></button>}
        <button className={index + 1 === questions.length ? 'primary flex-1' : 'secondary'} onClick={finish}>Nộp bài</button>
      </div>
    </section>
  )
}
