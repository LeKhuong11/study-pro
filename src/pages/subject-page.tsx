import { useSearchParams } from 'react-router'
import { ChevronLeft, CircleAlert, CircleCheck, ListChecks } from 'lucide-react'
import type { Subject, Topic } from '../types'
import { TheoryContent } from '../components/theory-content'
import { maxQuestionsPerAttempt } from '../utils/shuffle'
import { SubjectIcon } from '../components/subject-icon'
import { useQuestionCount } from '../hooks/use-question-count'
import { QuestionCountPicker } from '../components/question-count-picker'

function topicSummary(topic: Topic) {
  return topic.openQuestions.length > 0 && !topic.questions.length && !topic.ungradedQuestions?.length
    ? `${topic.openQuestions.length} câu tự luận`
    : `${topic.theory.length ? `${topic.theory.length} mục lý thuyết` : 'Chưa có lý thuyết'} · ${topic.questions.length + (topic.ungradedQuestions?.length ?? 0)} câu trắc nghiệm`
}

export function SubjectPage({ subject, wrongCount, allQuestionCount, onBack, onQuiz, onQuizAll, onReview }: {
  subject: Subject
  wrongCount: number
  allQuestionCount: number
  onBack: () => void
  onQuiz: (topic: Topic) => void
  onQuizAll: (count: number) => void
  onReview: () => void
}) {
  const maxCount = Math.min(allQuestionCount, maxQuestionsPerAttempt)
  const { choices, count, selectCount } = useQuestionCount(maxCount)
  const [searchParams, setSearchParams] = useSearchParams()
  const selected = subject.topics.find(topic => topic.id === searchParams.get('topic')) ?? subject.topics[0]
  return (
    <section className="space-y-5">
      <button className="back" onClick={onBack}><ChevronLeft size={17} /> Danh sách môn học</button>
      <div className="flex items-center gap-3">
        <SubjectIcon icon={subject.icon} />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{subject.name}</h1>
          <p className="muted mt-1">{subject.shortDesc}</p>
        </div>
      </div>
      {subject.topics.length === 0 && (
        <section className="panel">
          <h2 className="font-bold">Chưa có tài liệu</h2>
          <p className="muted mt-1">Lý thuyết và bài trắc nghiệm của khóa học này sẽ được bổ sung sau.</p>
        </section>
      )}
      {wrongCount > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl bg-linear-to-r from-amber-700 to-orange-700 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-bold"><CircleAlert size={21} className="shrink-0" /> Ôn lại các câu hay sai ({wrongCount} câu)</p>
          <button className="secondary border-white bg-white text-orange-800 dark:border-white dark:bg-white dark:hover:bg-orange-50" onClick={onReview}>Ôn ngay</button>
        </div>
      )}
      {allQuestionCount > 0 && (
        <article className="panel flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-bold"><ListChecks size={20} className="shrink-0 text-blue-500" /> Trắc nghiệm tất cả chủ đề</h2>
            <p className="muted mt-1">
              {count} câu ngẫu nhiên từ {allQuestionCount} câu · Không giới hạn thời gian
            </p>
            <QuestionCountPicker choices={choices} value={count} onChange={selectCount} />
          </div>
          <button className="primary shrink-0 motion-safe:transition-[background-color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]" onClick={() => onQuizAll(count)}>Bắt đầu ôn tổng hợp</button>
        </article>
      )}
      {selected && (
        <div className="grid items-start gap-5 md:grid-cols-[3fr_7fr]">
          <nav aria-label="Chủ đề" className="panel space-y-1 p-2 md:sticky md:top-20">
            {subject.topics.map(topic => {
              const active = topic.id === selected.id
              return (
                <button key={topic.id} aria-current={active ? 'true' : undefined}
                  onClick={() => setSearchParams({ topic: topic.id }, { replace: true })}
                  className={'block w-full rounded-xl px-3 py-2.5 text-left transition-colors ' +
                    (active ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'hover:bg-slate-100 dark:hover:bg-slate-800')}>
                  <span className="block text-sm font-semibold">{topic.title}</span>
                  <span className="muted mt-0.5 block text-xs">{topicSummary(topic)}</span>
                </button>
              )
            })}
          </nav>
          <article className="panel min-w-0 space-y-5" key={selected.id}>
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="font-bold sm:text-lg">{selected.title}</h2>
                <p className="muted mt-1">{topicSummary(selected)}</p>
              </div>
              {selected.questions.length > 0 && (
                <button className="primary ml-auto" onClick={() => onQuiz(selected)}>
                  <CircleCheck size={16} /> Làm trắc nghiệm
                </button>
              )}
            </header>
            <TheoryContent items={selected.theory} />
            {!!selected.ungradedQuestions?.length && (
              <details className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <summary className="text-sm font-semibold">Xem câu hỏi trắc nghiệm</summary>
                <p className="muted mt-2">Tài liệu này chưa có đáp án để tính điểm.</p>
                <ol className="mt-3 space-y-4">
                  {selected.ungradedQuestions.map((question, index) => (
                    <li key={question.id} className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
                      <p className="whitespace-pre-wrap"><strong>Câu {index + 1}.</strong> {question.prompt}</p>
                      <ol type="A" className="list-[upper-alpha] space-y-1 pl-6 text-sm">
                        {question.options.map((option, optionIndex) => <li key={optionIndex} className="whitespace-pre-wrap">{option}</li>)}
                      </ol>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            {selected.openQuestions.map((question, index) => (
              <details key={question.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <summary className="text-sm font-semibold">Câu tự luận{selected.openQuestions.length > 1 ? ` ${index + 1}` : ''}</summary>
                <div className="mt-3 space-y-3">
                  <p className="whitespace-pre-wrap">{question.prompt}</p>
                  {question.code && <pre className="code-block" tabIndex={0}><code>{question.code}</code></pre>}
                  {question.answer ? (
                    <details>
                      <summary className="text-sm font-semibold text-blue-700 dark:text-blue-400">Xem đáp án</summary>
                      <p className="my-2 whitespace-pre-wrap font-mono text-sm">{question.answer}</p>
                      {question.explanation && <p className="explanation">{question.explanation}</p>}
                    </details>
                  ) : <p className="muted">Chưa có đáp án mẫu.</p>}
                </div>
              </details>
            ))}
          </article>
        </div>
      )}
    </section>
  )
}
