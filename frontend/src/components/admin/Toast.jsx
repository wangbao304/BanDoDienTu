import { useEffect, useState, useCallback } from 'react'
import { Check, AlertTriangle, X } from 'lucide-react'

const COLORS = { success: 'bg-green-600', error: 'bg-red-600', info: 'bg-[color:var(--accent,#2563eb)]' }

// Thông báo nhỏ góc phải dưới, tự tắt sau 3 giây
export default function Toast({ msg, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl
      animate-slide-in-right text-white text-sm ${COLORS[type] || COLORS.info}`}>
      {type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
      {msg}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={14} /></button>
    </div>
  )
}

// Hook đi kèm: const { toast, showToast } = useToast() rồi render {toast}
export function useToast() {
  const [state, setState] = useState(null)
  const close = useCallback(() => setState(null), [])
  const showToast = useCallback((msg, type = 'success') => setState({ msg, type }), [])
  const toast = state && <Toast msg={state.msg} type={state.type} onClose={close} />
  return { toast, showToast }
}
