import { ChevronLeft, ChevronRight } from 'lucide-react'

// Số trang hiển thị: luôn có trang đầu, trang cuối và các trang cạnh trang hiện tại, chỗ trống thay bằng "..."
function pageNumbers(page, totalPages) {
  return Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
    .reduce((acc, n, i, arr) => {
      if (i > 0 && n - arr[i - 1] > 1) acc.push('...')
      acc.push(n)
      return acc
    }, [])
}

const arrowClass = `w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
  hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-gray-200 bg-white`

export default function Pagination({ page, pageSize, total, unit, onChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
      <span className="text-xs text-gray-400">
        Hiển thị {Math.min((page - 1) * pageSize + 1, total)}–{Math.min(page * pageSize, total)} / {total} {unit}
      </span>
      <div className="flex items-center gap-1">
        <button disabled={page <= 1} onClick={() => onChange(page - 1)} className={arrowClass}>
          <ChevronLeft size={14} />
        </button>
        {pageNumbers(page, totalPages).map((n, i) => n === '...'
          ? <span key={`d${i}`} className="px-1 text-gray-400 text-xs">···</span>
          : (
            <button key={n} onClick={() => onChange(n)}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-150
                ${page === n ? 'bg-[color:var(--accent)] text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
              {n}
            </button>
          ))}
        <button disabled={page >= totalPages} onClick={() => onChange(page + 1)} className={arrowClass}>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
