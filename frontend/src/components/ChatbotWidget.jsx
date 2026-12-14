import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, X, Send, Bot, User, Loader2, Minimize2, ShoppingCart, Package } from 'lucide-react'
import api from '../services/api'
import { useCart } from '../context/CartContext'
import { formatVND } from '../utils/format'

const WELCOME_MESSAGE = {
  role: 'bot',
  text: 'Xin chào! Mình là trợ lý AI của TechParts 🤖\nMình giúp bạn tìm linh kiện, tư vấn kỹ thuật, tra đơn hàng và giải đáp đổi trả, hoàn tiền. Bạn cần gì nè?',
  products: [],
}

function ProductCard({ product }) {
  const { themVaoGio } = useCart()
  const discount = product.gia_goc
    ? Math.round(((product.gia_goc - product.gia_ban) / product.gia_goc) * 100)
    : 0

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex gap-2.5 p-2.5 hover:shadow-md transition-shadow">
      {/* Ảnh */}
      <Link to={`/san-pham/${product._id}`} className="flex-shrink-0 relative">
        <div className="w-16 h-16 rounded-lg bg-primary-50 flex items-center justify-center overflow-hidden">
          {product.hinh_anh ? (
            <img src={product.hinh_anh} alt={product.ten_san_pham} className="w-full h-full object-cover" />
          ) : (
            <Package className="w-7 h-7 text-primary-300" />
          )}
        </div>
        {discount > 0 && (
          <span className="absolute -top-1 -left-1 px-1 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full">
            -{discount}%
          </span>
        )}
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <Link to={`/san-pham/${product._id}`}>
            <p className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight hover:text-primary-600 transition-colors">
              {product.ten_san_pham}
            </p>
          </Link>
          <p className="text-[10px] text-gray-400 font-mono mt-0.5">#{product.ma_san_pham}</p>
        </div>
        <div className="flex items-center justify-between mt-1.5 gap-1">
          <div>
            <p className="text-sm font-bold text-primary-600 leading-none">{formatVND(product.gia_ban)}</p>
            {product.gia_goc && (
              <p className="text-[10px] text-gray-400 line-through">{formatVND(product.gia_goc)}</p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Link
              to={`/san-pham/${product._id}`}
              className="px-2 py-1 text-[10px] font-medium border border-primary-400 text-primary-500 rounded-full hover:bg-primary-50 transition-colors whitespace-nowrap"
            >
              Xem
            </Link>
            <button
              onClick={() => product.so_luong_ton > 0 && themVaoGio(product)}
              disabled={product.so_luong_ton === 0}
              className="w-6 h-6 flex items-center justify-center bg-primary-600 text-white rounded-full disabled:opacity-40 hover:opacity-90 transition-opacity flex-shrink-0"
              title="Thêm vào giỏ"
            >
              <ShoppingCart className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Hiển thị câu trả lời của bot: khối ```code``` thành ô code riêng, **chữ** thành chữ đậm
function ChatText({ text = '' }) {
  return text.split(/```(?:[\w+-]*\n)?([\s\S]*?)```/g).map((part, i) =>
    i % 2 === 1 ? (
      <pre key={i} className="my-1.5 p-2 rounded-lg bg-gray-900 text-gray-100 text-xs overflow-x-auto whitespace-pre">
        <code>{part.trim()}</code>
      </pre>
    ) : (
      <span key={i}>
        {part.split(/\*\*(.+?)\*\*/g).map((t, j) => (j % 2 === 1 ? <strong key={j}>{t}</strong> : t))}
      </span>
    ),
  )
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open && !minimized) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, open, minimized])

  useEffect(() => {
    if (open && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open, minimized])

  // Ô nhập tự giãn theo nội dung (tối đa ~5 dòng, quá thì cuộn) để thấy được các dòng đã gõ
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`
  }, [input, open, minimized])

  const getHistory = () =>
    messages
      .filter((m) => m !== WELCOME_MESSAGE)
      .map((m) => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text }))

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    setMessages((prev) => [...prev, { role: 'user', text, products: [] }])
    setInput('')
    setLoading(true)

    try {
      const { data } = await api.post('/chatbot', {
        message: text,
        history: getHistory(),
      })
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: data.reply, products: data.products || [] },
      ])
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.'
      setMessages((prev) => [...prev, { role: 'bot', text: `⚠️ ${msg}`, products: [] }])
    } finally {
      setLoading(false)
      inputRef.current?.focus() // giữ con trỏ trong ô chat (kể cả khi bấm nút gửi)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3 max-w-[calc(100vw-2rem)]">
      {/* Chat window */}
      {open && (
        <div
          className={`bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 ${
            minimized ? 'h-14 w-64 sm:w-72' : 'w-full sm:w-96 h-[80vh] sm:h-[560px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-primary-600 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-none">TechParts AI</p>
                <p className="text-white/70 text-xs mt-0.5">Tư vấn sản phẩm</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMinimized((v) => !v)}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => { setOpen(false); setMinimized(false) }}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-gray-50">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {/* Bubble */}
                    <div className={`flex items-end gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      {msg.role === 'bot' && (
                        <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                          <Bot className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                      <div
                        className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'user'
                            ? 'bg-primary-600 text-white rounded-br-sm'
                            : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm'
                        }`}
                      >
                        {msg.role === 'bot' ? <ChatText text={msg.text} /> : msg.text}
                      </div>
                      {msg.role === 'user' && (
                        <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                          <User className="w-3.5 h-3.5 text-gray-600" />
                        </div>
                      )}
                    </div>

                    {/* Product cards */}
                    {msg.role === 'bot' && msg.products?.length > 0 && (
                      <div className="w-full pl-9 space-y-2">
                        {msg.products.map((p) => (
                          <ProductCard key={p._id} product={p} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-end gap-2">
                    <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      <Bot className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm border border-gray-100">
                      <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="px-3 py-3 bg-white border-t border-gray-100 flex-shrink-0">
                <div className="flex items-end gap-2 bg-gray-50 rounded-xl border border-gray-200 px-3 py-2 focus-within:border-primary-400 focus-within:ring-1 focus-within:ring-primary-100 transition-all">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    maxLength={500}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Nhập tin nhắn..."
                    className="flex-1 bg-transparent text-sm leading-[22px] text-gray-800 placeholder-gray-400 resize-none focus:outline-none overflow-y-auto"
                    style={{ minHeight: '22px', maxHeight: '112px' }}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!input.trim() || loading}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary-600 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex-shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-center text-xs text-gray-400 mt-1.5">Powered by Groq AI</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Toggle button */}
      {!open && (
        <button
          onClick={() => { setOpen(true); setMinimized(false) }}
          className="w-14 h-14 bg-primary-600 rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105 relative"
        >
          <MessageCircle className="w-6 h-6 text-white" />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full" />
        </button>
      )}
    </div>
  )
}
