import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import CartProvider from './context/CartProvider.jsx'
import ProfileProvider from './context/ProfileProvider.jsx'
import WishlistProvider from './context/WishlistProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProfileProvider>
      <CartProvider>
      <WishlistProvider>
        <App />
      </WishlistProvider>
      </CartProvider>
    </ProfileProvider>
  </StrictMode>,
)
