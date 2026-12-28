import { ChevronRight } from 'lucide-react'
import type { HistoryEntry, Subject } from '../types'
import { SubjectIcon } from '../components/subject-icon'

export function HomePage({ subjects, history, wrongCounts, onSubject }: {
  subjects: Subject[]
  history: HistoryEntry[]
  wrongCounts: Record<string, number>
  onSubject: (subject: Subject) => void
}) {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Ôn tập</h1>
        <p className="muted mt-1">Ôn lý thuyết và luyện trắc nghiệm theo từng chủ đề.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {subjects.map(subject => {
          const hasTopics = subject.topics.length > 0
          const latest = history.find(entry => entry.subjectId === subject.id)
          const total = subject.topics.reduce((sum, topic) =>
            sum + topic.questions.length + topic.openQuestions.length + (topic.ungradedQuestions?.length ?? 0), 0)
          const wrong = wrongCounts[subject.id] ?? 0
          return (
            <button key={subject.id} disabled={!hasTopics} onClick={() => onSubject(subject)}
              className="panel flex h-full w-full flex-col text-left transition-shadow enabled:hover:border-blue-400 enabled:hover:shadow-md disabled:cursor-default disabled:opacity-60">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="badge">{subject.badge}</span>
                {hasTopics && <span className={latest ? 'badge' : 'muted'}>{latest ? `Gần nhất: ${latest.score}/${latest.total}` : 'Chưa làm bài'}</span>}
              </div>
              <span className="mb-4 flex items-center gap-3">
                <SubjectIcon icon={subject.icon} />
                <span>
                  <span className="block text-lg font-bold">{subject.name}</span>
                  <span className="muted mt-1 block">{subject.shortDesc}</span>
                </span>
              </span>
              <span className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3.5 text-xs font-semibold dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">
                  {hasTopics ? `${subject.topics.length} chủ đề · ${total} câu hỏi` : 'Chưa có đề'}
                  {wrong > 0 && <span className="text-amber-800 dark:text-amber-400"> · {wrong} câu cần ôn lại</span>}
                </span>
                {hasTopics ? (
                  <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400">
                    Vào ôn <ChevronRight size={16} />
                  </span>
                ) : <span className="text-slate-500">Sắp mở</span>}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
