import type { QuizQuestion } from '../utils/shuffle'

const difficultyColors: Record<string, string> = {
  'Dễ': 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  'Trung bình': 'border-amber-500/60 bg-amber-500/10 text-amber-800 dark:text-amber-400',
  'Khó': 'border-rose-500/60 bg-rose-500/10 text-rose-700 dark:text-rose-400',
}

interface Props {
  question: QuizQuestion
  number: number
  answer?: string
  reveal: boolean
  onAnswer?: (text: string) => void
}

export function QuizCard({ question, number, answer, reveal, onAnswer }: Props) {
  const correct = answer === question.correctText
  return (
    <article className="panel min-w-0 space-y-4">
      <h2 className="leading-relaxed">
        <span className="mr-2 font-bold text-indigo-600 dark:text-sky-400">Câu {number}.</span>
        {question.difficulty && (
          <span className={`mr-2 rounded-full border px-2 py-0.5 text-xs font-semibold ${difficultyColors[question.difficulty] ?? ''}`}>
            {question.difficulty}
          </span>
        )}
        <span className="font-semibold whitespace-pre-wrap">{question.prompt}</span>
      </h2>
      {question.code && <pre className="code-block" tabIndex={0}><code>{question.code}</code></pre>}
      <ul className="space-y-2">
        {question.choices.map((choice, index) => {
          const selected = answer === choice.text
          const style = reveal && choice.id === question.correctOptionIndex
            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            : reveal && selected
              ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-400'
              : selected
                ? 'border-indigo-500 bg-indigo-500/10'
                : 'border-slate-200 enabled:hover:border-indigo-400 dark:border-slate-700'

          return (
            <li key={choice.id}>
              <button type="button" disabled={reveal || !onAnswer} aria-pressed={selected}
                onClick={() => onAnswer?.(choice.text)}
                className={`flex min-h-11 w-full gap-2 rounded-xl border px-3 py-2.5 text-left text-sm ${style}`}>
                <span className="shrink-0 font-bold">{String.fromCharCode(97 + index)}.</span>
                <span className="min-w-0 whitespace-pre-wrap wrap-break-word">{choice.text}</span>
                {reveal && choice.id === question.correctOptionIndex && <span className="ml-auto shrink-0" aria-label="Đáp án đúng">✓</span>}
              </button>
            </li>
          )
        })}
      </ul>
      {reveal && (
        <div aria-live="polite" className="space-y-2">
          <p className={correct ? 'font-bold text-emerald-700 dark:text-emerald-400' : 'font-bold text-rose-700 dark:text-rose-400'}>
            {correct ? 'Đúng ✓' : answer === undefined ? 'Chưa trả lời' : 'Chưa đúng ✗'}
          </p>
          <p className="explanation">{question.explanation}</p>
        </div>
      )}
    </article>
  )
}
