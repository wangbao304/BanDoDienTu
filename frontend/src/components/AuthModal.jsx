import { useState, useEffect, useRef } from 'react'
import { X, Mail, Lock, User, Eye, EyeOff, Cpu, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { nguoiDungAPI } from '../services/api'

export default function AuthModal() {
  const { modalOpen, modalTab, setModalTab, closeModal, login, register } = useAuth()
  const navigate = useNavigate()

  const [loginForm, setLoginForm] = useState({ email: '', mat_khau: '' })
  const [registerForm, setRegisterForm] = useState({ ho_ten: '', email: '', mat_khau: '', xac_nhan: '' })
  const [forgotEmail, setForgotEmail] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showPassReg, setShowPassReg] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const backdropRef = useRef(null)
  const mouseDownOnBackdrop = useRef(false)

  // Reset state khi đổi tab hoặc đóng
  useEffect(() => {
    setError('')
    setSuccess('')
    setShowPass(false)
    setShowPassReg(false)
  }, [modalTab, modalOpen])

  // Đóng khi nhấn Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') closeModal() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [closeModal])

  // Khóa scroll body khi modal mở
  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [modalOpen])

  if (!modalOpen) return null

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const userData = await login(loginForm.email, loginForm.mat_khau)
      setSuccess('Đăng nhập thành công!')
      setTimeout(() => {
        closeModal()
        if (userData.vai_tro === 'nhan_vien' || userData.vai_tro === 'staff') {
          navigate('/nhan-vien', { replace: true })
        } else if (userData.vai_tro === 'admin') {
          navigate('/admin', { replace: true })
        }
      }, 800)
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await nguoiDungAPI.quenMatKhau(forgotEmail)
      setSuccess('Nếu email tồn tại, bạn sẽ nhận được hướng dẫn trong vài phút.')
    } catch {
      setError('Có lỗi xảy ra. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    if (registerForm.mat_khau !== registerForm.xac_nhan) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }
    if (registerForm.mat_khau.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.')
      return
    }
    setLoading(true)
    try {
      await register(registerForm.ho_ten, registerForm.email, registerForm.mat_khau)
      setSuccess('Đăng ký thành công! Chào mừng bạn.')
      setTimeout(() => closeModal(), 800)
    } catch (err) {
      setError(err.response?.data?.message || 'Email đã được sử dụng hoặc có lỗi xảy ra.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onMouseDown={(e) => { mouseDownOnBackdrop.current = e.target === backdropRef.current }}
      onClick={(e) => { if (mouseDownOnBackdrop.current && e.target === backdropRef.current) closeModal() }}
    >
      {/* Backdrop blur */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />

      {/* Modal card */}
      <div className="relative w-full max-w-md animate-scale-in">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header gradient */}
          <div className="bg-gradient-to-r from-orange-500 to-cyan-500 p-6 text-white relative">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold">TechParts</span>
            </div>

            {/* Tabs */}
            <div className="flex bg-white/20 rounded-xl p-1">
              <button
                onClick={() => setModalTab('login')}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                  modalTab === 'login' ? 'bg-white text-orange-600 shadow' : 'text-white hover:bg-white/10'
                }`}
              >
                Đăng nhập
              </button>
              <button
                onClick={() => setModalTab('register')}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                  modalTab === 'register' ? 'bg-white text-cyan-600 shadow' : 'text-white hover:bg-white/10'
                }`}
              >
                Đăng ký
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6">
            {/* Alert */}
            {error && (
              <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-xl mb-4 text-sm text-red-600 animate-slide-up">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-xl mb-4 text-sm text-green-600 animate-slide-up">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* ── LOGIN FORM ── */}
            {modalTab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      required
                      autoFocus
                      value={loginForm.email}
                      onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="email@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"
                    />
                  </div>
                </div>

                {/* Mật khẩu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={loginForm.mat_khau}
                      onChange={(e) => setLoginForm((f) => ({ ...f, mat_khau: e.target.value }))}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" className="accent-orange-500 w-3.5 h-3.5" />
                    <span className="text-gray-600">Ghi nhớ đăng nhập</span>
                  </label>
                  <button type="button" onClick={() => setModalTab('forgot')} className="text-orange-600 hover:text-orange-700 font-medium">
                    Quên mật khẩu?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-[1.02] shadow-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <span className="flex items-center justify-center space-x-2">
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>Đang đăng nhập...</span>
                    </span>
                  ) : 'Đăng nhập'}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Chưa có tài khoản?{' '}
                  <button
                    type="button"
                    onClick={() => setModalTab('register')}
                    className="text-cyan-600 hover:text-cyan-700 font-semibold"
                  >
                    Đăng ký ngay
                  </button>
                </p>
              </form>
            )}

            {/* ── FORGOT PASSWORD FORM ── */}
            {modalTab === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <button
                  type="button"
                  onClick={() => setModalTab('login')}
                  className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 mb-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại đăng nhập</span>
                </button>

                <p className="text-sm text-gray-600 leading-relaxed">
                  Nhập email của bạn. Chúng tôi sẽ gửi link đặt lại mật khẩu (hiệu lực 15 phút).
                </p>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      required
                      autoFocus
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-cyan-600 transition-all transform hover:scale-[1.02] shadow-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <span className="flex items-center justify-center space-x-2">
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>Đang gửi...</span>
                    </span>
                  ) : 'Gửi link đặt lại mật khẩu'}
                </button>
              </form>
            )}

            {/* ── REGISTER FORM ── */}
            {modalTab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                {/* Họ tên */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Họ và tên</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      required
                      autoFocus
                      value={registerForm.ho_ten}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, ho_ten: e.target.value }))}
                      placeholder="Nguyễn Văn A"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 transition-all"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      required
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="email@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 transition-all"
                    />
                  </div>
                </div>

                {/* Mật khẩu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPassReg ? 'text' : 'password'}
                      required
                      value={registerForm.mat_khau}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, mat_khau: e.target.value }))}
                      placeholder="Ít nhất 6 ký tự"
                      className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassReg((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassReg ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {/* Strength indicator */}
                  {registerForm.mat_khau && (
                    <div className="flex space-x-1 mt-1.5">
                      {[1, 2, 3].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            registerForm.mat_khau.length >= level * 3
                              ? level === 1 ? 'bg-red-400' : level === 2 ? 'bg-orange-400' : 'bg-green-400'
                              : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Xác nhận mật khẩu */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Xác nhận mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPassReg ? 'text' : 'password'}
                      required
                      value={registerForm.xac_nhan}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, xac_nhan: e.target.value }))}
                      placeholder="Nhập lại mật khẩu"
                      className={`w-full pl-10 pr-4 py-3 border rounded-xl text-sm focus:outline-none transition-all ${
                        registerForm.xac_nhan && registerForm.xac_nhan !== registerForm.mat_khau
                          ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                          : 'border-gray-200 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100'
                      }`}
                    />
                  </div>
                  {registerForm.xac_nhan && registerForm.xac_nhan !== registerForm.mat_khau && (
                    <p className="text-xs text-red-500 mt-1">Mật khẩu không khớp</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-orange-500 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-orange-600 transition-all transform hover:scale-[1.02] shadow-lg disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <span className="flex items-center justify-center space-x-2">
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>Đang tạo tài khoản...</span>
                    </span>
                  ) : 'Tạo tài khoản'}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Đã có tài khoản?{' '}
                  <button
                    type="button"
                    onClick={() => setModalTab('login')}
                    className="text-orange-600 hover:text-orange-700 font-semibold"
                  >
                    Đăng nhập
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
