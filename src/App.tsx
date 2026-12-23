import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { Header } from './components/Header'
import { subjects } from './data/subjects'
import { HomePage, QuizSetupPage, secondsPerQuestion, SubjectPage } from './pages/StudyPages'
import { TheoryPage } from './pages/TheoryPage'
import { QuizPage, ResultPage } from './pages/QuizPages'
import type { Answers } from './pages/QuizPages'
import type { HistoryEntry, Mode, Question, Subject } from './types'
import { maxQuestionsPerAttempt, prepareQuestions } from './utils/shuffle'
import type { QuizQuestion } from './utils/shuffle'
import { readStorage, readTheme, writeStorage, writeTheme } from './utils/storage'

interface QuizSource {
  title: string
  questions: Question[]
}

interface Session {
  id: string
  source: QuizSource
  questions: QuizQuestion[]
  mode: Mode
  randomize: boolean
  deadline: number | null
}

type SubjectPageName = 'subject' | 'theory' | 'setup' | 'quiz' | 'result'

interface AttemptState {
  subjectId: string
  session: Session
  answers: Answers
  index: number
  score?: number
}

function subjectPath(subjectId: string) {
  return '/subjects/' + encodeURIComponent(subjectId)
}

function NotFound() {
  return (
    <section className="panel space-y-3">
      <h1 className="text-xl font-bold">Kh?ng t?m th?y trang</h1>
      <Link className="primary" to="/">V? danh s?ch m?n h?c</Link>
    </section>
  )
}

const historyKey = 'studypro_history'
const wrongKey = 'studypro_wrong_questions'

function createSession(source: QuizSource, mode: Mode, randomize: boolean): Session {
  const questions = prepareQuestions(source.questions, randomize)
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    source,
    questions,
    mode,
    randomize,
    deadline: mode === 'Thi thử' ? Date.now() + questions.length * secondsPerQuestion * 1000 : null,
  }
}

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

function SubjectRoute({ page, reviewQuestions, onFinish }: {
  page: SubjectPageName
  reviewQuestions: (subject: Subject) => Question[]
  onFinish: (subject: Subject, session: Session, answers: Answers) => number
}) {
  const { subjectId, topicId, attemptId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const subject = subjects.find(item => item.id === subjectId)

  if (!subject) return <NotFound />

  const currentSubjectId = subject.id
  const base = subjectPath(currentSubjectId)
  const topic = subject.topics.find(item => item.id === topicId)
  const state = location.state as AttemptState | null

  function start(source: QuizSource, mode: Mode, randomize: boolean) {
    if (source.questions.length === 0) return
    const session = createSession(source, mode, randomize)
    const next: AttemptState = { subjectId: currentSubjectId, session, answers: {}, index: 0 }
    navigate(base + '/quiz/' + session.id, { state: next })
  }

  function topicPath(id: string) {
    return base + '/topics/' + encodeURIComponent(id)
  }

  switch (page) {
    case 'subject': {
      const questions = reviewQuestions(subject)
      const allQuestions = subject.topics.flatMap(item => item.questions)
      return <SubjectPage subject={subject} wrongCount={questions.length} allQuestionCount={allQuestions.length}
        onBack={() => navigate('/')}
        onTheory={item => navigate(topicPath(item.id) + '/theory')}
        onQuiz={item => navigate(topicPath(item.id) + '/setup')}
        onQuizAll={() => start({ title: 'Trắc nghiệm tất cả chủ đề', questions: allQuestions }, 'Ôn luyện', true)}
        onReview={() => start({ title: 'Ôn lại các câu hay sai', questions }, 'Ôn luyện', true)} />
    }
    case 'theory':
      return topic
        ? <TheoryPage key={topicPath(topic.id)} topic={topic} onBack={() => navigate(base + '?topic=' + encodeURIComponent(topic.id))}
            onQuiz={() => navigate(topicPath(topic.id) + '/setup')} />
        : <NotFound />
    case 'setup':
      if (!topic) return <NotFound />
      if (topic.questions.length === 0) return <Navigate to={base} replace />
      return <QuizSetupPage key={topicPath(topic.id)} title={topic.title} count={Math.min(topic.questions.length, maxQuestionsPerAttempt)}
        onBack={() => navigate(base + '?topic=' + encodeURIComponent(topic.id))}
        onStart={(mode, randomize) => start({ title: topic.title, questions: topic.questions }, mode, randomize)} />
    case 'quiz':
    case 'result': {
      if (state?.subjectId !== subject.id || state?.session?.id !== attemptId || !state.session.questions.length) {
        return (
          <section className="panel space-y-3">
            <h1 className="text-xl font-bold">Không tìm thấy lượt làm bài</h1>
            <p className="muted">Hãy mở lại bài trong tab ban đầu hoặc bắt đầu một lượt mới.</p>
            <Link className="primary" to={base}>Về môn {subject.name}</Link>
          </section>
        )
      }

      const { session, answers, score } = state
      if (page === 'result') {
        if (score === undefined) return <Navigate to={base} replace />
        return <ResultPage key={session.id} questions={session.questions} answers={answers} score={score}
          onRetry={() => start(session.source, session.mode, session.randomize)}
          onBack={() => navigate(base)} />
      }

      return <QuizPage key={session.id} title={session.source.title} questions={session.questions}
        mode={session.mode} deadline={session.deadline} initialIndex={state.index} initialAnswers={answers}
        onProgress={(index, currentAnswers) => {
          navigate(location.pathname, { replace: true, state: { ...state, index, answers: currentAnswers } })
        }}
        onExit={() => navigate(base)}
        onFinish={finalAnswers => {
          const finalScore = onFinish(subject, session, finalAnswers)
          navigate(base + '/results/' + session.id, {
            replace: true,
            state: { ...state, answers: finalAnswers, score: finalScore },
          })
        }} />
    }
  }
}

export default App
