export function SubjectIcon({ icon }: { icon?: string }) {
  if (!icon) return null

  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-100 dark:bg-slate-200">
      <img src={import.meta.env.BASE_URL + icon} alt="" width={28} height={28} className="size-7 object-contain" />
    </span>
  )
}
