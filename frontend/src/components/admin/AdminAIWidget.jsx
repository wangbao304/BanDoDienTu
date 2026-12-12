// Trợ lý AI phân tích kinh doanh (nút nổi góc phải trang Tổng quan admin)
import { useEffect, useRef, useState } from 'react'
import { Send, Loader2, Bot, User, X, Minimize2, BarChart2 } from 'lucide-react'
import api from '../../services/api'

const CHIPS = ['Doanh thu tháng này?', 'Sản phẩm bán chạy?', 'Hàng sắp hết?', 'Nhận xét tổng quan?']
const WELCOME_AI = { role: 'bot', text: 'Xin chào Admin! Tôi là trợ lý AI phân tích kinh doanh của TechParts.\nHãy hỏi tôi bất cứ điều gì về doanh thu, đơn hàng, sản phẩm hay khách hàng.' }

export default function AdminAIWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState([WELCOME_AI])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open && !minimized) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open, minimized])

  useEffect(() => {
    if (open && !minimized) setTimeout(() => inputRef.current?.focus(), 100)
  }, [open, minimized])

  const getHistory = () =>
    messages.filter(m => m !== WELCOME_AI).map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text }))

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setInput('')
    setLoading(true)
    try {
      const { data } = await api.post('/admin-ai', { message: msg, history: getHistory() }, { skipAuthModal: true })
      setMessages(prev => [...prev, { role: 'bot', text: data.reply }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: `⚠️ ${err?.response?.data?.message || 'Lỗi kết nối. Thử lại sau.'}` }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat window */}
      {open && (
        <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700/60 flex flex-col overflow-hidden transition-all duration-300 ${
          minimized ? 'h-14 w-72' : 'h-[520px] md:h-[560px]'
        }`}
          /* Trên mobile: chiều rộng = màn hình - padding; desktop: cố định */
          style={{ width: minimized ? 288 : 'min(calc(100vw - 2rem), 384px)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-primary-600 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <BarChart2 className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-none">TechParts AI Analytics</p>
                <p className="text-white/70 text-xs mt-0.5">Phân tích kinh doanh</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setMinimized(v => !v)}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white">
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => { setOpen(false); setMinimized(false) }}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-gray-50 dark:bg-gray-800/50">
                {messages.map((m, idx) => (
                  <div key={idx} className={`flex flex-col gap-1 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`flex items-end gap-2 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      {m.role === 'bot' && (
                        <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                          <Bot className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                      <div className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-primary-600 text-white rounded-br-sm'
                          : 'bg-white text-gray-800 dark:text-gray-200 shadow-sm border border-gray-100 dark:border-gray-700/60 rounded-bl-sm'
                      }`}>
                        {m.text}
                      </div>
                      {m.role === 'user' && (
                        <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                          <User className="w-3.5 h-3.5 text-gray-600" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-end gap-2">
                    <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      <Bot className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm border border-gray-100 dark:border-gray-700/60">
                      <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Chips gợi ý */}
              {messages.length === 1 && (
                <div className="px-3 pt-2 pb-1 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700/60 flex flex-wrap gap-1.5">
                  {CHIPS.map(c => (
                    <span key={c} onClick={() => send(c)}
                      className="rounded-full px-2.5 py-1 text-[11px] font-medium border border-[#c7d7fb]
                        bg-[#eff4ff] text-blue-600 cursor-pointer transition-all duration-150
                        hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-105 active:scale-95">
                      {c}
                    </span>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="px-3 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 flex-shrink-0">
                <div className="flex items-end gap-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2
                  focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100 transition-all">
                  <textarea ref={inputRef} rows={1} value={input}
                    onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
                    placeholder="Hỏi về doanh thu, đơn hàng, sản phẩm..."
                    className="flex-1 bg-transparent text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 resize-none focus:outline-none max-h-24"
                    style={{ minHeight: '22px' }} disabled={loading} />
                  <button onClick={() => send()} disabled={!input.trim() || loading}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary-600 text-white
                      disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex-shrink-0">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-1.5">Dữ liệu thực · Powered by Groq</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Toggle button */}
      {!open && (
        <button onClick={() => { setOpen(true); setMinimized(false) }}
          className="w-12 h-12 md:w-14 md:h-14 bg-primary-600 rounded-full shadow-lg hover:shadow-xl
            flex items-center justify-center transition-all duration-300 hover:scale-105 relative">
          <BarChart2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full" />
        </button>
      )}
    </div>
  )
}
