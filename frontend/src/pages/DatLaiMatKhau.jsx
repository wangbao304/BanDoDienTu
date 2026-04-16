import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff, Cpu, CheckCircle, AlertCircle } from 'lucide-react'
import { nguoiDungAPI } from '../services/api'

export default function DatLaiMatKhau() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')

  const [form, setForm] = useState({ mat_khau_moi: '', xac_nhan: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!token) navigate('/', { replace: true })
  }, [token, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.mat_khau_moi !== form.xac_nhan) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }
    if (form.mat_khau_moi.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.')
      return
    }
    setLoading(true)
    try {
      await nguoiDungAPI.datLaiMatKhau(token, form.mat_khau_moi)
      setSuccess(true)
      setTimeout(() => navigate('/', { replace: true }), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Link không hợp lệ hoặc đã hết hạn.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-cyan-500 text-white px-5 py-2.5 rounded-2xl shadow-lg">
            <Cpu className="w-5 h-5" />
            <span className="font-bold text-lg">TechParts</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-cyan-500 p-6 text-white">
            <h1 className="text-xl font-bold">🔐 Đặt lại mật khẩu</h1>
            <p className="text-white/80 text-sm mt-1">Tạo mật khẩu mới cho tài khoản của bạn</p>
          </div>

          <div className="p-6">
            {success ? (
              <div className="text-center py-4">
                <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
                <h2 className="text-lg font-semibold text-gray-800 mb-2">Đặt lại thành công!</h2>
                <p className="text-gray-500 text-sm">Mật khẩu đã được cập nhật. Đang chuyển về trang chủ...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Mật khẩu mới</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      autoFocus
                      value={form.mat_khau_moi}
                      onChange={(e) => setForm((f) => ({ ...f, mat_khau_moi: e.target.value }))}
                      placeholder="Ít nhất 6 ký tự"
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
                  {form.mat_khau_moi && (
                    <div className="flex space-x-1 mt-1.5">
                      {[1, 2, 3].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            form.mat_khau_moi.length >= level * 3
                              ? level === 1 ? 'bg-red-400' : level === 2 ? 'bg-orange-400' : 'bg-green-400'
                              : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Xác nhận mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={form.xac_nhan}
                      onChange={(e) => setForm((f) => ({ ...f, xac_nhan: e.target.value }))}
                      placeholder="Nhập lại mật khẩu"
                      className={`w-full pl-10 pr-4 py-3 border rounded-xl text-sm focus:outline-none transition-all ${
                        form.xac_nhan && form.xac_nhan !== form.mat_khau_moi
                          ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                          : 'border-gray-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-100'
                      }`}
                    />
                  </div>
                  {form.xac_nhan && form.xac_nhan !== form.mat_khau_moi && (
                    <p className="text-xs text-red-500 mt-1">Mật khẩu không khớp</p>
                  )}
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
                      <span>Đang lưu...</span>
                    </span>
                  ) : 'Đặt lại mật khẩu'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
