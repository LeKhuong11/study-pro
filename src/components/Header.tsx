import { BookOpen, GraduationCap, History, Moon, Sun, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { HistoryEntry } from '../types'

interface Props {
  theme: 'light' | 'dark'
  history: HistoryEntry[]
  onHome: () => void
  onTheme: () => void
  onClear: () => void
}

export function Header({ theme, history, onHome, onTheme, onClear }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [confirming, setConfirming] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-4">
        <button onClick={onHome} className="flex items-center gap-2 rounded-xl" aria-label="Study Pro, trang chủ">
          <span className="relative grid size-10 place-items-center rounded-xl bg-linear-to-br from-indigo-600 to-blue-500 text-white shadow-sm">
            <GraduationCap className="absolute top-1 size-5" />
            <BookOpen className="absolute bottom-1 size-5" />
          </span>
          <span className="text-xl font-extrabold">Study</span>
          <span className="rounded-lg bg-linear-to-r from-indigo-600 to-blue-500 px-2 py-0.5 text-[11px] font-extrabold text-white">PRO</span>
        </button>
        <div className="flex gap-1">
          <button className="back px-2" onClick={() => dialog.current?.showModal()} aria-label="Lịch sử làm bài">
            <History size={19} /> <span className="hidden sm:inline">Lịch sử</span>
          </button>
          <button className="back px-2" onClick={onTheme} aria-label={theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối'}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
      <dialog ref={dialog} onClose={() => setConfirming(false)} aria-labelledby="history-title"
        className="panel fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto text-slate-900 backdrop:bg-slate-950/60 dark:text-slate-100">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="history-title" className="flex items-center gap-2 text-lg font-bold"><History size={20} /> Lịch sử làm bài</h2>
          <button className="back px-2" onClick={() => dialog.current?.close()} aria-label="Đóng lịch sử"><X size={20} /></button>
        </div>
        {history.length === 0 ? <p className="muted">Bạn chưa có lượt làm bài nào.</p> : (
          <>
            <ul className="space-y-2">
              {history.map(entry => (
                <li key={entry.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
                  <div>
                    <p className="font-semibold">{entry.subjectName} · {entry.topicTitle}</p>
                    <p className="muted">{entry.mode} · {new Date(entry.timestamp).toLocaleString('vi-VN')}</p>
                  </div>
                  <span className="badge">{entry.score}/{entry.total}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {confirming ? <>
                <span className="muted">Xóa toàn bộ lịch sử điểm?</span>
                <button className="secondary" onClick={() => setConfirming(false)}>Hủy</button>
                <button className="primary bg-rose-700 hover:bg-rose-800" onClick={() => { onClear(); setConfirming(false) }}>Xóa luôn</button>
              </> : <button className="back text-rose-700 dark:text-rose-400" onClick={() => setConfirming(true)}>Xóa lịch sử</button>}
            </div>
          </>
        )}
      </dialog>
    </header>
  )
}
