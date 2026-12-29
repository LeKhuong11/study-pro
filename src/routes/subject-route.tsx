import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { subjects } from '../data/subjects'
import { SubjectPage } from '../pages/subject-page'
import { QuizSetupPage } from '../pages/quiz-setup-page'
import { QuizPage } from '../pages/quiz-page'
import { ResultPage } from '../pages/result-page'
import { NotFound } from '../pages/not-found-page'
import type { Mode, Question, Subject } from '../types'
import { maxQuestionsPerAttempt } from '../utils/shuffle'
import { createSession, type Answers, type AttemptState, type QuizSource, type Session } from '../utils/quiz-session'
import { subjectPath } from './subject-path'

export type SubjectPageName = 'subject' | 'theory' | 'setup' | 'quiz' | 'result'

export function SubjectRoute({ page, reviewQuestions, onFinish }: {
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

  function start(source: QuizSource, mode: Mode, randomize: boolean, limit = maxQuestionsPerAttempt) {
    if (source.questions.length === 0) return
    const session = createSession(source, mode, randomize, limit)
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
      return <SubjectPage key={subject.id} subject={subject} wrongCount={questions.length} allQuestionCount={allQuestions.length}
        onBack={() => navigate('/')}
        onQuiz={item => navigate(topicPath(item.id) + '/setup')}
        onQuizAll={limit => start({
          title: 'Trắc nghiệm tất cả chủ đề',
          questions: allQuestions,
          topics: subject.topics.map(({ questions }) => ({ questions })),
        }, 'Ôn luyện', true, limit)}
        onReview={() => start({ title: 'Ôn lại các câu hay sai', questions }, 'Ôn luyện', true)} />
    }
    case 'theory':
      return topic
        ? <Navigate to={base + '?topic=' + encodeURIComponent(topic.id)} replace />
        : <NotFound />
    case 'setup':
      if (!topic) return <NotFound />
      if (topic.questions.length === 0) return <Navigate to={base} replace />
      return <QuizSetupPage key={topicPath(topic.id)} title={topic.title} count={Math.min(topic.questions.length, maxQuestionsPerAttempt)}
        onBack={() => navigate(base + '?topic=' + encodeURIComponent(topic.id))}
        onStart={(mode, randomize, limit) => start({ title: topic.title, questions: topic.questions }, mode, randomize, limit)} />
    case 'quiz':
    case 'result': {
      if (state?.subjectId !== subject.id || state?.session?.id !== attemptId ||
          !Array.isArray(state.session.questions) || !state.session.questions.length ||
          !state.answers || typeof state.answers !== 'object' ||
          !Number.isInteger(state.index) || state.index < 0 || state.index >= state.session.questions.length) {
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
          onRetry={() => start(session.source, session.mode, session.randomize, session.questions.length)}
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
