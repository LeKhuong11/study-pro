import { Link } from 'react-router'

export function NotFound() {
  return (
    <section className="panel space-y-3">
      <h1 className="text-xl font-bold">Không tìm thấy trang</h1>
      <Link className="primary" to="/">Về danh sách môn học</Link>
    </section>
  )
}
