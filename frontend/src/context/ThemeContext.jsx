import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

function getSystemDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try { return localStorage.getItem('admin_theme') || 'system' } catch { return 'system' }
  })

  const dark = theme === 'dark' || (theme === 'system' && getSystemDark())

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('admin_theme', theme)
  }, [theme, dark])

  // Theo dõi thay đổi system preference khi đang dùng 'system'
  useEffect(() => {
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e) => document.documentElement.classList.toggle('dark', e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [theme])

  const setTheme = (value) => setThemeState(value)
  const toggle = () => setThemeState(t => t === 'dark' ? 'light' : 'dark')

  return (
    <ThemeContext.Provider value={{ theme, dark, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
