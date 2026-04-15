import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('auth_user') || 'null') }
    catch { return null }
  })

  // Lắng nghe token hết hạn từ axios interceptor
  useEffect(() => {
    const handler = () => {
      setUser(null)
      setModalOpen(true)
      setModalTab('login')
    }
    window.addEventListener('auth:expired', handler)
    return () => window.removeEventListener('auth:expired', handler)
  }, [])

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTab, setModalTab] = useState('login') // 'login' | 'register'

  const openLogin = useCallback(() => { setModalTab('login'); setModalOpen(true) }, [])
  const openRegister = useCallback(() => { setModalTab('register'); setModalOpen(true) }, [])
  const closeModal = useCallback(() => setModalOpen(false), [])

  const login = async (email, mat_khau) => {
    // Chỉ xóa giỏ hàng khi đang đổi tài khoản (đã đăng nhập sẵn)
    // Khách vãng lai đăng nhập lần đầu → giữ nguyên giỏ hàng đã thêm
    if (user) {
      localStorage.removeItem('cart')
      window.dispatchEvent(new Event('cart:clear'))
    }
    const res = await api.post('/nguoi-dung/dang-nhap', { email, mat_khau })
    const userData = res.data
    setUser(userData)
    localStorage.setItem('auth_user', JSON.stringify(userData))
    setModalOpen(false)
    return userData
  }

  const register = async (ho_ten, email, mat_khau) => {
    const res = await api.post('/nguoi-dung', { ho_ten, email, mat_khau, vai_tro: 'customer' })
    const userData = res.data
    setUser(userData)
    localStorage.setItem('auth_user', JSON.stringify(userData))
    setModalOpen(false)
    return userData
  }

  const updateUser = async (id, data) => {
    const res = await api.put(`/nguoi-dung/${id}`, data)
    const updated = { ...user, ...res.data }
    setUser(updated)
    localStorage.setItem('auth_user', JSON.stringify(updated))
    return updated
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('auth_user')
    localStorage.removeItem('cart') // Xóa giỏ hàng khi đăng xuất
    window.dispatchEvent(new Event('cart:clear')) // Reset state trong memory
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, modalOpen, modalTab, setModalTab, openLogin, openRegister, closeModal }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
