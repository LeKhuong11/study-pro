export function QuestionCountPicker({ max, value, onChange }: {
  max: number
  value: number
  onChange: (value: number) => void
}) {
  const choices = [20, 30, 40, 50].filter(count => count < max).concat(max)
  return (
    <fieldset className="mt-4">
      <legend className="mb-1.5 text-sm font-medium">Số câu mỗi lượt</legend>
      <div className="relative isolate inline-flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        <span aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 w-12 rounded-lg bg-blue-600 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
          style={{ transform: `translateX(calc(${choices.indexOf(value)} * (100% + var(--spacing))))` }} />
        {choices.map(count => (
          <label key={count} className="relative cursor-pointer">
            <input type="radio" name="question-count" className="peer sr-only" checked={value === count}
              onChange={() => onChange(count)} value={count} />
            <span className="grid min-h-10 w-12 place-items-center rounded-lg text-sm font-semibold tabular-nums motion-safe:transition-colors peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-blue-500">
              {count}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
