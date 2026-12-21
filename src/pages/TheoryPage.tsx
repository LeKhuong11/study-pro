import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import type { Topic } from '../types'

export function TheoryPage({ topic, onBack, onQuiz }: {
  topic: Topic
  onBack: () => void
  onQuiz: () => void
}) {
  const [flashcards, setFlashcards] = useState(false)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const card = topic.theory[index]

  function move(step: number) {
    setIndex(index + step)
    setFlipped(false)
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <button className="back" onClick={onBack}><ChevronLeft size={17} /> Chủ đề</button>
        {topic.questions.length > 0 && <button className="back" onClick={onQuiz}>Làm trắc nghiệm <ChevronRight size={17} /></button>}
      </div>
      <h1 className="text-2xl font-extrabold">{topic.title}</h1>
      {!card ? (
        <div className="panel">
          <h2 className="font-bold">Chưa có lý thuyết</h2>
          <p className="muted mt-1">Nội dung lý thuyết của chủ đề này sẽ được bổ sung sau.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Cách học lý thuyết">
            <button className={flashcards ? 'secondary' : 'primary'} aria-pressed={!flashcards} onClick={() => setFlashcards(false)}>Mục thu gọn</button>
            <button className={flashcards ? 'primary' : 'secondary'} aria-pressed={flashcards} onClick={() => setFlashcards(true)}>Thẻ lật</button>
          </div>
          {flashcards ? (
            <>
              <div className="flashcard">
                <div className={`flashcard-inner motion-safe:transition-transform motion-safe:duration-500 ${flipped ? 'flashcard-flipped' : ''}`}>
                  <div aria-hidden={flipped} className="flashcard-face panel grid min-h-52 place-items-center text-center text-xl font-bold">{card.flashcard?.front ?? card.heading}</div>
                  <div aria-hidden={!flipped} className="flashcard-face flashcard-answer grid min-h-52 place-items-center rounded-3xl bg-linear-to-br from-indigo-700 to-blue-700 p-6 text-white">
                    <p className="whitespace-pre-wrap">{card.flashcard?.back ?? card.content}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button className="secondary" disabled={index === 0} onClick={() => move(-1)} aria-label="Thẻ trước"><ChevronLeft size={18} /></button>
                <span className="muted">{index + 1}/{topic.theory.length}</span>
                <button className="secondary" onClick={() => setFlipped(!flipped)}><RotateCcw size={16} /> Lật thẻ</button>
                <button className="secondary" disabled={index === topic.theory.length - 1} onClick={() => move(1)} aria-label="Thẻ tiếp theo"><ChevronRight size={18} /></button>
              </div>
            </>
          ) : topic.theory.map((item, position) => (
            <details className="panel" key={item.id ?? position}>
              <summary className="font-bold">
                {item.heading}
                {item.difficulty && <span className="badge ml-2">{item.difficulty}</span>}
              </summary>
              <div className="mt-3 space-y-4 text-sm">
                {item.summary && <p className="font-semibold whitespace-pre-wrap">{item.summary}</p>}
                <p className="muted whitespace-pre-wrap">{item.content}</p>
                {!!item.keyPoints?.length && (
                  <div>
                    <h2 className="font-semibold">Cần nhớ</h2>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {item.keyPoints.map(point => <li key={point}>{point}</li>)}
                    </ul>
                  </div>
                )}
                {item.code && (
                  <div className="space-y-2">
                    <h2 className="font-semibold">Ví dụ</h2>
                    <pre className="code-block" tabIndex={0}><code>{item.code}</code></pre>
                  </div>
                )}
                {item.output !== undefined && (
                  <div className="space-y-2">
                    <h2 className="font-semibold">Kết quả</h2>
                    <pre className="code-block" tabIndex={0}>{item.output}</pre>
                  </div>
                )}
                {!!item.commonMistakes?.length && (
                  <div>
                    <h2 className="font-semibold">Lỗi thường gặp</h2>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {item.commonMistakes.map(mistake => <li key={mistake}>{mistake}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </details>
          ))}
        </>
      )}
    </section>
  )
}
