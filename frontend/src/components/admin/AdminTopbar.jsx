import { Search, Sun, Moon, Bell } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function AdminTopbar() {
  const { dark, toggle } = useTheme()
  return (
    <header className="admin-topbar bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 h-[54px] flex items-center gap-[14px] flex-shrink-0 transition-colors duration-200">
      <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 h-9 w-[280px] transition-colors duration-200">
        <Search size={13} className="text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          placeholder="Tìm kiếm..."
          className="border-none bg-transparent outline-none text-[13px] text-gray-500 dark:text-gray-300 w-full placeholder-gray-400 dark:placeholder-gray-600"
        />
        <span className="text-[10px] text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-[5px] py-px transition-colors duration-200">⌘K</span>
      </div>
      <div className="ml-auto flex items-center gap-[10px]">
        <button
          onClick={toggle}
          className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          title={dark ? 'Chế độ sáng' : 'Chế độ tối'}
        >
          {dark
            ? <Sun size={15} className="text-amber-400" />
            : <Moon size={15} className="text-gray-400" />
          }
        </button>
        <button className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 relative">
          <Bell size={15} className="text-gray-400 dark:text-gray-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-800" />
        </button>
        <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-orange-400 to-cyan-400 flex items-center justify-center text-xs font-semibold text-white cursor-pointer hover:scale-105 transition-transform">
          QT
        </div>
      </div>
    </header>
  )
}
