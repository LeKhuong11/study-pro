import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { Header } from './components/app-header'
import { subjects } from './data/subjects'
import { HomePage } from './pages/home-page'
import { NotFound } from './pages/not-found-page'
import { SubjectRoute, type SubjectPageName } from './routes/subject-route'
import { subjectPath } from './routes/subject-path'
import type { HistoryEntry, Subject } from './types'
import type { Answers, Session } from './utils/quiz-session'
import { readStorage, readTheme, writeStorage, writeTheme } from './utils/storage'

const historyKey = 'studypro_history'
const wrongKey = 'studypro_wrong_questions'

function App() {
  const [theme, setTheme] = useState(readTheme)
  const [history, setHistory] = useState(() => readStorage<HistoryEntry[]>(historyKey, []))
  const [wrong, setWrong] = useState(() => readStorage<Record<string, string[]>>(wrongKey, {}))
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    writeTheme(theme)
  }, [theme])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  function finish(subject: Subject, session: Session, answers: Answers) {
    const wrongIds = new Set(wrong[subject.id] ?? [])
    let score = 0
    for (const question of session.questions) {
      if (answers[question.id] === question.correctText) {
        score++
        wrongIds.delete(question.id)
      } else {
        wrongIds.add(question.id)
      }
    }

    const nextWrong = { ...wrong, [subject.id]: [...wrongIds] }
    const entry: HistoryEntry = {
      id: session.id,
      subjectId: subject.id,
      subjectName: subject.name,
      topicTitle: session.source.title,
      mode: session.mode,
      score,
      total: session.questions.length,
      timestamp: new Date().toISOString(),
    }
    const nextHistory = [entry, ...history].slice(0, 50)
    setHistory(nextHistory)
    setWrong(nextWrong)
    writeStorage(historyKey, nextHistory)
    writeStorage(wrongKey, nextWrong)
    return score
  }

  function reviewQuestions(subject: Subject) {
    const ids = new Set(wrong[subject.id] ?? [])
    return subject.topics.flatMap(topic => topic.questions.filter(question => ids.has(question.id)))
  }

  function subjectRoute(page: SubjectPageName) {
    return <SubjectRoute page={page} reviewQuestions={reviewQuestions} onFinish={finish} />
  }

  return (
    <>
      <Header theme={theme} history={history}
        onHome={() => navigate('/')}
        onTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        onClear={() => { setHistory([]); writeStorage(historyKey, []) }} />
      <main className="mx-auto w-full max-w-[1320px] px-4 pt-6 pb-20">
        <Routes>
          <Route path="/" element={<HomePage subjects={subjects} history={history}
            wrongCounts={Object.fromEntries(subjects.map(subject => [subject.id, reviewQuestions(subject).length]))}
            onSubject={subject => navigate(subjectPath(subject.id))} />} />
          <Route path="/subjects/:subjectId">
            <Route index element={subjectRoute('subject')} />
            <Route path="topics/:topicId/theory" element={subjectRoute('theory')} />
            <Route path="topics/:topicId/setup" element={subjectRoute('setup')} />
            <Route path="quiz/:attemptId" element={subjectRoute('quiz')} />
            <Route path="results/:attemptId" element={subjectRoute('result')} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}

export default App
