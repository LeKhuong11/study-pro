import type { TheoryItem } from '../types'

export function TheoryContent({ items }: { items: TheoryItem[] }) {
  return items.map((item, index) => (
    <details key={item.id ?? index} className="border-t border-slate-200 pt-2 dark:border-slate-800">
      <summary className="cursor-pointer rounded-lg py-3 font-bold">
        {item.heading}
        {item.difficulty && <span className="badge ml-2">{item.difficulty}</span>}
      </summary>
      <div className="mt-3 space-y-4 text-sm">
        {item.summary && <p className="font-semibold whitespace-pre-wrap">{item.summary}</p>}
        <p className="muted whitespace-pre-wrap">{item.content}</p>
        {!!item.keyPoints?.length && (
          <div>
            <h4 className="font-semibold">Cần nhớ</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {item.keyPoints.map(point => <li key={point}>{point}</li>)}
            </ul>
          </div>
        )}
        {item.code && (
          <div className="space-y-2">
            <h4 className="font-semibold">Ví dụ</h4>
            <pre className="code-block" tabIndex={0}><code>{item.code}</code></pre>
          </div>
        )}
        {item.output !== undefined && (
          <div className="space-y-2">
            <h4 className="font-semibold">Kết quả</h4>
            <pre className="code-block" tabIndex={0}>{item.output}</pre>
          </div>
        )}
        {!!item.commonMistakes?.length && (
          <div>
            <h4 className="font-semibold">Lỗi thường gặp</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {item.commonMistakes.map(mistake => <li key={mistake}>{mistake}</li>)}
            </ul>
          </div>
        )}
      </div>
    </details>
  ))
}
