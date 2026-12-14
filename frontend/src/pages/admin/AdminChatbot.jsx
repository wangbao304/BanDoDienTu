// Quản lý chatbot: duyệt yêu cầu hoàn tiền do chatbot ghi nhận + xem nhật ký từng lượt chat
import { useState, useEffect, useCallback } from 'react'
import { Bot, RefreshCw, Check, X } from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import { useToast } from '../../components/admin/Toast'
import api from '../../services/api'
import { formatDateTime, formatVND } from '../../utils/format'

const TRANG_THAI = {
  cho_duyet: ['Chờ duyệt', 'bg-amber-50 text-amber-700'],
  da_duyet: ['Đã duyệt', 'bg-green-50 text-green-700'],
  tu_choi: ['Từ chối', 'bg-red-50 text-red-700'],
}
const CANH_BAO = {
  cau_lenh_la: 'Câu lệnh lạ', lo_bi_mat: 'Lộ bí mật', hua_hoan_tien: 'Hứa hoàn tiền',
  lien_he_la: 'Liên hệ lạ', ma_don_la: 'Mã đơn lạ',
}
const Badge = ({ text, cls }) => <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-medium ${cls}`}>{text}</span>
const Card = ({ title, children }) => (
  <div className="admin-card bg-white rounded-[10px] border border-gray-200 shadow-sm mb-5 overflow-x-auto">
    <h2 className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-800">{title}</h2>
    {children}
  </div>
)

function HoanTien({ items, onXuLy }) {
  if (!items.length) return <p className="p-4 text-sm text-gray-400">Chưa có yêu cầu nào.</p>
  return (
    <table className="w-full text-sm">
      <thead className="text-xs text-gray-500 bg-gray-50">
        <tr>{['Thời gian', 'Khách', 'Đơn', 'Số tiền', 'Lý do', 'Trạng thái', ''].map((h) => <th key={h} className="px-4 py-2 text-left font-medium">{h}</th>)}</tr>
      </thead>
      <tbody>
        {items.map((yc) => (
          <tr key={yc._id} className="border-t border-gray-100">
            <td className="px-4 py-2 whitespace-nowrap">{formatDateTime(yc.createdAt)}</td>
            <td className="px-4 py-2">{yc.nguoi_dung_id?.ho_ten || '—'}</td>
            <td className="px-4 py-2 font-mono text-xs">{yc.ma_don_hang}</td>
            <td className="px-4 py-2">{formatVND(yc.so_tien)}</td>
            <td className="px-4 py-2 max-w-xs">{yc.ly_do}</td>
            <td className="px-4 py-2"><Badge text={TRANG_THAI[yc.trang_thai][0]} cls={TRANG_THAI[yc.trang_thai][1]} /></td>
            <td className="px-4 py-2 whitespace-nowrap">
              {yc.trang_thai === 'cho_duyet' && <>
                <button onClick={() => onXuLy(yc, 'da_duyet')} className="inline-flex items-center gap-1 text-xs text-green-700 hover:underline mr-3"><Check size={12} /> Duyệt</button>
                <button onClick={() => onXuLy(yc, 'tu_choi')} className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"><X size={12} /> Từ chối</button>
              </>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function NhatKy({ items }) {
  if (!items.length) return <p className="p-4 text-sm text-gray-400">Chưa có lượt chat nào.</p>
  return (
    <ul className="divide-y divide-gray-100 text-sm">
      {items.map((l) => (
        <li key={l._id} className="px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-1">
            <span>{formatDateTime(l.createdAt)}</span>
            <span>· {l.nguoi_dung_id?.ho_ten || 'Khách vãng lai'}</span>
            <span>· {l.y_dinh}</span>
            <span>· {l.tu_cache ? 'cache' : l.model || 'trả lời sẵn'}</span>
            {l.token?.vao > 0 && <span>· {l.token.vao} token vào ({l.token.cache} từ cache), {l.token.ra} ra</span>}
            <span>· {l.thoi_gian_ms} ms</span>
            {l.canh_bao.map((c) => <Badge key={c} text={CANH_BAO[c] || c} cls="bg-red-50 text-red-700" />)}
            {l.loi && <Badge text={`Lỗi: ${l.loi}`} cls="bg-red-50 text-red-700" />}
          </div>
          <p><b>Khách:</b> {l.cau_hoi}</p>
          {l.cong_cu.map((c, i) => (
            <p key={i} className="text-xs text-gray-500 font-mono break-all">🔧 {c.ten}({JSON.stringify(c.tham_so)}) → {c.ket_qua}</p>
          ))}
          <p className="whitespace-pre-line"><b>Bot:</b> {l.tra_loi}</p>
        </li>
      ))}
    </ul>
  )
}

export default function AdminChatbot() {
  const [hoanTien, setHoanTien] = useState([])
  const [nhatKy, setNhatKy] = useState([])
  const [chiCanhBao, setChiCanhBao] = useState(false)
  const { toast, showToast } = useToast()

  const load = useCallback(async () => {
    try {
      const [ht, nk] = await Promise.all([
        api.get('/chatbot/hoan-tien'),
        api.get('/chatbot/nhat-ky', { params: chiCanhBao ? { co_canh_bao: true } : {} }),
      ])
      setHoanTien(ht.data)
      setNhatKy(nk.data)
    } catch (err) {
      showToast(err.response?.data?.message || 'Không tải được dữ liệu', 'error')
    }
  }, [chiCanhBao, showToast])

  useEffect(() => { load() }, [load])

  const xuLy = async (yc, trang_thai) => {
    const ghi_chu = trang_thai === 'tu_choi' ? window.prompt('Lý do từ chối (gửi cho khách):') : ''
    if (ghi_chu === null) return
    try {
      await api.patch(`/chatbot/hoan-tien/${yc._id}`, { trang_thai, ghi_chu })
      showToast(trang_thai === 'da_duyet' ? `Đã duyệt, nhớ chuyển ${formatVND(yc.so_tien)} cho khách` : 'Đã từ chối')
      load()
    } catch (err) {
      showToast(err.response?.data?.message || 'Lỗi xử lý', 'error')
    }
  }

  return (
    <AdminLayout role="admin" overlay={toast}>
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-9 h-9 rounded-[10px] bg-blue-50 flex items-center justify-center"><Bot size={18} color="#2563eb" /></div>
        <div className="flex-1">
          <h1 className="text-[22px] font-semibold text-gray-900 leading-tight">Chatbot</h1>
          <p className="text-xs text-gray-400">Duyệt hoàn tiền và xem từng lượt chat để tìm chỗ bot trả lời sai</p>
        </div>
        <button onClick={load} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-[7px] px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100">
          <RefreshCw size={12} /> Làm mới
        </button>
      </div>

      <Card title="Yêu cầu hoàn tiền (chờ quản lý duyệt)">
        <HoanTien items={hoanTien} onXuLy={xuLy} />
      </Card>

      <Card title={
        <label className="flex items-center gap-2">
          Nhật ký chat
          <span className="ml-auto flex items-center gap-1 text-xs font-normal text-gray-500">
            <input type="checkbox" checked={chiCanhBao} onChange={(e) => setChiCanhBao(e.target.checked)} /> Chỉ lượt có cảnh báo/lỗi
          </span>
        </label>
      }>
        <NhatKy items={nhatKy} />
      </Card>
    </AdminLayout>
  )
}
