import { useState, useEffect, useCallback } from 'react'
import { ArrowRight, Zap, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const slides = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&q=80',
    // Bảng mạch điện tử
    title: 'Linh Kiện Điện Tử',
    subtitle: 'Chất Lượng Cao',
    desc: 'Kho linh kiện đa dạng — Vi mạch, cảm biến, module, bo mạch và hơn thế nữa. Nguồn hàng chính hãng.',
    color: 'from-gray-900/70 via-gray-900/40 to-transparent',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=1600&q=80',
    // Arduino / microcontroller
    title: 'Vi Điều Khiển',
    subtitle: 'Arduino & ESP32',
    desc: 'Board phát triển Arduino, ESP32, STM32 chính hãng. Lý tưởng cho dự án IoT và tự động hóa.',
    color: 'from-gray-900/70 via-gray-900/40 to-transparent',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=1600&q=80',
    // Kỹ sư làm việc với linh kiện
    title: 'Cảm Biến & Module',
    subtitle: 'Đa Dạng Chủng Loại',
    desc: 'Hàng trăm loại cảm biến nhiệt độ, độ ẩm, khoảng cách, chuyển động. Giao hàng toàn quốc.',
    color: 'from-gray-900/70 via-gray-900/40 to-transparent',
  },
]

const INTERVAL = 5000 // 5 giây / slide

export default function Hero() {
  const [current, setCurrent] = useState(0)
  const [prev, setPrev] = useState(null)
  const [animating, setAnimating] = useState(false)
  const [paused, setPaused] = useState(false)

  const goTo = useCallback((idx) => {
    if (animating || idx === current) return
    setPrev(current)
    setAnimating(true)
    setCurrent(idx)
    setTimeout(() => {
      setPrev(null)
      setAnimating(false)
    }, 700)
  }, [animating, current])

  const next = useCallback(() => goTo((current + 1) % slides.length), [goTo, current])
  const back = useCallback(() => goTo((current - 1 + slides.length) % slides.length), [goTo, current])

  // Auto-play
  useEffect(() => {
    if (paused) return
    const timer = setInterval(next, INTERVAL)
    return () => clearInterval(timer)
  }, [next, paused])

  return (
    <section
      className="relative overflow-hidden h-[40vh] sm:h-[62vh] min-h-[320px] sm:min-h-[420px] max-h-[580px] mb-6 sm:mb-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ── Slides ── */}
      {slides.map((slide, idx) => {
        const isActive = idx === current
        const isPrev  = idx === prev

        return (
          <div
            key={slide.id}
            className="absolute inset-0 transition-none"
            style={{
              zIndex: isActive ? 2 : isPrev ? 1 : 0,
            }}
          >
            {/* Background image — trượt từ phải vào trái khi active */}
            <div
              className="absolute inset-0 bg-cover bg-center will-change-transform"
              style={{
                backgroundImage: `url(${slide.image})`,
                transform: isActive
                  ? animating ? 'translateX(0)' : 'translateX(0)'
                  : isPrev ? 'translateX(-8%)' : 'translateX(8%)',
                transition: isActive || isPrev
                  ? 'transform 700ms cubic-bezier(0.4,0,0.2,1)'
                  : 'none',
                opacity: isActive ? 1 : isPrev ? 1 : 0,
              }}
            />

            {/* Gradient overlay */}
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.color}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

            {/* Content — fade + slide up */}
            <div
              className="absolute inset-0 flex items-center"
              style={{
                opacity: isActive ? 1 : 0,
                transform: isActive ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 600ms ease 200ms, transform 600ms ease 200ms',
              }}
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 w-full">
                <div className="max-w-2xl">
                  {/* Badge */}
                  <div className="inline-flex items-center px-4 py-1.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full mb-5">
                    <Zap className="w-3.5 h-3.5 text-primary-300 mr-2" />
                    <span className="text-sm font-medium text-white/90">TechParts Store</span>
                  </div>

                  {/* Title */}
                  <h1 className="font-bold leading-tight mb-3 sm:mb-4 drop-shadow-lg">
                    <span className="block text-2xl sm:text-5xl lg:text-6xl xl:text-7xl text-primary-300">
                      {slide.title}
                    </span>
                    <span className="block text-xl sm:text-4xl lg:text-5xl xl:text-6xl text-white mt-1">
                      {slide.subtitle}
                    </span>
                  </h1>

                  {/* Description */}
                  <p className="text-white/80 text-sm sm:text-base lg:text-lg leading-relaxed mb-5 sm:mb-8 max-w-xl line-clamp-2 sm:line-clamp-none">
                    {slide.desc}
                  </p>

                  {/* Buttons */}
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    <Link
                      to="/san-pham"
                      className="group inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3.5 bg-primary-600 text-white font-semibold rounded-full hover:bg-primary-700 transition-all hover:scale-105 shadow-xl text-sm sm:text-base"
                    >
                      <span>Xem Sản Phẩm</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })}

      {/* ── Prev / Next buttons ── */}
      <button
        onClick={back}
        className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-white/20 hover:bg-white/40 backdrop-blur-sm border border-white/30 rounded-full flex items-center justify-center text-white transition-all hover:scale-110"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={next}
        className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-white/20 hover:bg-white/40 backdrop-blur-sm border border-white/30 rounded-full flex items-center justify-center text-white transition-all hover:scale-110"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* ── Dots + progress ── */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => goTo(idx)}
            className="relative h-1.5 rounded-full overflow-hidden transition-all duration-300"
            style={{ width: idx === current ? 36 : 12, background: 'rgba(255,255,255,0.35)' }}
          >
            {idx === current && (
              <div
                className="absolute inset-y-0 left-0 bg-white rounded-full"
                style={{
                  animation: paused
                    ? 'none'
                    : `progress ${INTERVAL}ms linear forwards`,
                  width: paused ? '100%' : undefined,
                }}
              />
            )}
          </button>
        ))}
      </div>


      {/* Slide number */}
      <div className="absolute top-6 right-6 z-10 text-white/50 text-sm font-mono hidden sm:block">
        {String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
      </div>

      <style>{`
        @keyframes progress {
          from { width: 0% }
          to   { width: 100% }
        }
      `}</style>
    </section>
  )
}
