import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

// ── Request interceptor: gắn JWT token tự động ───────────────────────────────
api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null')
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`
    }
  } catch {}
  return config
})

// ── Response interceptor: token hết hạn → xóa session, reload ───────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const isAuthRoute = err.config?.url?.includes('dang-nhap')
      const skipModal = err.config?.skipAuthModal === true
      if (!isAuthRoute && !skipModal) {
        localStorage.removeItem('auth_user')
        window.dispatchEvent(new Event('auth:expired'))
      }
    }
    return Promise.reject(err)
  }
)

export const sanPhamAPI = {
  getAll: (params) => api.get('/san-pham', { params }),
  getById: (id) => api.get(`/san-pham/${id}`),
  create: (data) => api.post('/san-pham', data),
  update: (id, data) => api.put(`/san-pham/${id}`, data),
  delete: (id) => api.delete(`/san-pham/${id}`),
}

export const danhMucAPI = {
  getAll: () => api.get('/danh-muc'),
  getById: (id) => api.get(`/danh-muc/${id}`),
  create: (data) => api.post('/danh-muc', data),
  update: (id, data) => api.put(`/danh-muc/${id}`, data),
}

export const donHangAPI = {
  getAll: (params) => api.get('/don-hang', { params, skipAuthModal: true }),
  getById: (id) => api.get(`/don-hang/${id}`, { skipAuthModal: true }),
  create: (data) => api.post('/don-hang', data),
  updateTrangThai: (id, data) => api.put(`/don-hang/${id}/trang-thai`, data, { skipAuthModal: true }),
}

export const khuyenMaiAPI = {
  kiemTra: (ma) => api.get(`/khuyen-mai/kiem-tra/${ma}`),
  getAll: () => api.get('/khuyen-mai'),
  getById: (id) => api.get(`/khuyen-mai/${id}`),
  create: (data) => api.post('/khuyen-mai', data),
  update: (id, data) => api.put(`/khuyen-mai/${id}`, data),
  delete: (id) => api.delete(`/khuyen-mai/${id}`),
}

export const danhGiaAPI = {
  getAll: (params) => api.get('/danh-gia', { params }),
  create: (data) => api.post('/danh-gia', data),
}

export const nguoiDungAPI = {
  dangNhap: (data) => api.post('/nguoi-dung/dang-nhap', data),
  create: (data) => api.post('/nguoi-dung', data),
  getMe: () => api.get('/nguoi-dung/me'),
  getById: (id) => api.get(`/nguoi-dung/${id}`),
  update: (id, data) => api.put(`/nguoi-dung/${id}`, data),
  doiMatKhau: (id, data) => api.put(`/nguoi-dung/${id}/doi-mat-khau`, data),
  quenMatKhau: (email) => api.post('/nguoi-dung/quen-mat-khau', { email }),
  datLaiMatKhau: (token, mat_khau_moi) => api.post('/nguoi-dung/dat-lai-mat-khau', { token, mat_khau_moi }),
  // Admin-only — dùng skipAuthModal để không mở modal đăng nhập khách hàng
  getAll: () => api.get('/nguoi-dung', { skipAuthModal: true }),
  delete: (id) => api.delete(`/nguoi-dung/${id}`, { skipAuthModal: true }),
}

// Admin API tổng quát (mọi request đều skipAuthModal)
export const adminAPI = {
  get: (url, config) => api.get(url, { ...config, skipAuthModal: true }),
  post: (url, data, config) => api.post(url, data, { ...config, skipAuthModal: true }),
  put: (url, data, config) => api.put(url, data, { ...config, skipAuthModal: true }),
  delete: (url, config) => api.delete(url, { ...config, skipAuthModal: true }),
}

export const postAPI = {
  getAll: (params) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  create: (data) => api.post('/posts', data, { skipAuthModal: true }),
  update: (id, data) => api.put(`/posts/${id}`, data, { skipAuthModal: true }),
  delete: (id) => api.delete(`/posts/${id}`, { skipAuthModal: true }),
  like: (id) => api.put(`/posts/${id}/like`, {}),
  addComment: (id, text) => api.post(`/posts/${id}/comment`, { text }),
  deleteComment: (id, commentId) => api.delete(`/posts/${id}/comment/${commentId}`, { skipAuthModal: true }),
  getAllComments: () => api.get('/posts/admin/all-comments', { skipAuthModal: true }),
}

export const momoAPI = {
  create: (data) => api.post('/momo/create', data),
}

export default api
