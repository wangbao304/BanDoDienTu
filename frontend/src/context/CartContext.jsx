import { createContext, useContext, useState, useEffect, useRef } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart') || '[]')
    } catch {
      return []
    }
  })
  const [cartToast, setCartToast] = useState(null) // { ten, hinh_anh }
  const toastTimer = useRef(null)

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items))
  }, [items])

  // Lắng nghe sự kiện đăng xuất / đăng nhập để xóa giỏ hàng
  useEffect(() => {
    const handler = () => setItems([])
    window.addEventListener('cart:clear', handler)
    return () => window.removeEventListener('cart:clear', handler)
  }, [])

  const themVaoGio = (sanPham, soLuong = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i._id === sanPham._id)
      if (existing) {
        return prev.map((i) =>
          i._id === sanPham._id ? { ...i, soLuong: i.soLuong + soLuong } : i
        )
      }
      return [...prev, { ...sanPham, soLuong }]
    })
    // Hiển thị toast
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setCartToast({ ten: sanPham.ten_san_pham, hinh_anh: sanPham.hinh_anh })
    toastTimer.current = setTimeout(() => setCartToast(null), 2500)
  }

  const xoaKhoiGio = (id) => {
    setItems((prev) => prev.filter((i) => i._id !== id))
  }

  const capNhatSoLuong = (id, soLuong) => {
    if (soLuong <= 0) return xoaKhoiGio(id)
    setItems((prev) => prev.map((i) => (i._id === id ? { ...i, soLuong } : i)))
  }

  const xoaGioHang = () => setItems([])

  const tongSoLuong = items.reduce((sum, i) => sum + i.soLuong, 0)
  const tongTien = items.reduce((sum, i) => sum + i.gia_ban * i.soLuong, 0)

  return (
    <CartContext.Provider
      value={{ items, themVaoGio, xoaKhoiGio, capNhatSoLuong, xoaGioHang, tongSoLuong, tongTien, cartToast }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
