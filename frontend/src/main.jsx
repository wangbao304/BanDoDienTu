import { StrictMode } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { PostsProvider } from './context/PostsContext'
import { ThemeProvider } from './context/ThemeContext'
import AuthModal from './components/AuthModal'
import ScrollToTop from './components/ScrollToTop'
import CartToast from './components/CartToast'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <PostsProvider>
            <CartProvider>
              <ScrollToTop />
              <App />
              <AuthModal />
              <CartToast />
              <Analytics />
              <SpeedInsights />
            </CartProvider>
          </PostsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
