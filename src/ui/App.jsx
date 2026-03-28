import React from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import BaziPage from './pages/BaziPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ShopPage from './pages/ShopPage'
import OrdersPage from './pages/OrdersPage'
import InvitePage from './pages/InvitePage'
import AdminPage from './pages/AdminPage'
import AddressPage from './pages/AddressPage'
import CartPage from './pages/CartPage'
import PersonaPage from './pages/PersonaPage'
import AutomationPage from './pages/AutomationPage'
import NotificationsPage from './pages/NotificationsPage'
import { useAuth } from './hooks/useAuth'
import UserInfo from './components/UserInfo'
import CommunityPage from './pages/CommunityPage'
import FinancePage from './pages/FinancePage'
import FengshuiPage from './pages/FengshuiPage'
import ListingDetailPage from './pages/ListingDetailPage'
import { useFeatures } from './hooks/useFeatures'
import VipFrame from './components/VipFrame'
import SellerOrdersPage from './pages/SellerOrdersPage'
import SupportPage from './pages/SupportPage'
import VipPerks from './components/VipPerks'

export default function App() {
  const { t, i18n } = useTranslation()
  const { user, loading, logout } = useAuth()
  const { role } = useFeatures()

  const menu = []
  menu.push({ key: 'home', to: '/' })
  menu.push({ key: 'bazi', to: '/bazi' })
  menu.push({ key: 'shop', to: '/shop' })
  if (user) {
    menu.push({ key: 'cart', to: '/cart' })
    menu.push({ key: 'address', to: '/address' })
    menu.push({ key: 'orders', to: '/orders' })
    menu.push({ key: 'notifications', to: '/notifications' })
    menu.push({ key: 'invite', to: '/invite' })
    menu.push({ key: 'community', to: '/community' })
    menu.push({ key: 'finance', to: '/finance' })
    menu.push({ key: 'fengshui', to: '/fengshui' })
    menu.push({ key: 'seller_orders', to: '/seller-orders' })
    menu.push({ key: 'support', to: '/support' })
    menu.push({ key: 'persona', to: '/persona' })
    menu.push({ key: 'automation', to: '/automation' })
  }
  if (user?.role === 'admin') {
    menu.push({ key: 'admin', to: '/admin' })
  }

  return (
    <div className="min-h-screen text-cyan-100">
      <header className="sticky top-0 z-50 bg-black/40 backdrop-blur border-b border-cyan-300/20">
        <VipFrame role={role} className="max-w-7xl mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-semibold tracking-widest text-xl"><span className="text-cyan-300">☯</span> {t('title')}</Link>
          <nav className="flex items-center gap-5">
            {menu.map(m => (
              <NavLink key={m.key} to={m.to} className={({isActive}) => `hover:text-cyan-300 transition ${isActive?'text-cyan-300':''}`}>{t(`nav.${m.key}`)}</NavLink>
            ))}
            {user && <UserInfo/>}
            {!user && (
              <>
                <NavLink to="/login" className={({isActive}) => `hover:text-cyan-300 transition ${isActive?'text-cyan-300':''}`}>{t('nav.login')}</NavLink>
                <NavLink to="/register" className={({isActive}) => `hover:text-cyan-300 transition ${isActive?'text-cyan-300':''}`}>{t('nav.register')}</NavLink>
              </>
            )}
            {user && (
              <button className="btn-primary" onClick={logout}>{t('nav.logout')||'注销'}</button>
            )}
            <button className="btn-primary ml-2" onClick={() => i18n.changeLanguage(i18n.language==='zh'?'en':'zh')}>{i18n.language==='zh'?'EN':'中文'}</button>
          </nav>
        </div>
        </VipFrame>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <motion.div initial={{opacity:0, y:12}} animate={{opacity:1, y:0}} transition={{duration:.4}}>
          <Routes>
            <Route path="/" element={<HomePage/>} />
            <Route path="/bazi" element={<BaziPage/>} />
            <Route path="/shop" element={<ShopPage/>} />
            <Route path="/cart" element={<CartPage/>} />
            <Route path="/address" element={<AddressPage/>} />
            <Route path="/orders" element={<OrdersPage/>} />
            <Route path="/invite" element={<InvitePage/>} />
            <Route path="/persona" element={<PersonaPage/>} />
            <Route path="/automation" element={<AutomationPage/>} />
            <Route path="/community" element={<CommunityPage/>} />
            <Route path="/listing/:id" element={<ListingDetailPage/>} />
            <Route path="/finance" element={<FinancePage/>} />
            <Route path="/fengshui" element={<FengshuiPage/>} />
            <Route path="/seller-orders" element={<SellerOrdersPage/>} />
            <Route path="/support" element={<SupportPage/>} />
            <Route path="/notifications" element={<NotificationsPage/>} />
            <Route path="/admin" element={<AdminPage/>} />
            <Route path="/login" element={<LoginPage/>} />
            <Route path="/register" element={<RegisterPage/>} />
            <Route path="/vip" element={<div className="cyber-card p-6"><div className="text-lg mb-3">VIP 权益说明</div><VipPerks/></div>} />
          </Routes>
        </motion.div>
      </main>

      <footer className="py-6 text-center opacity-60">
        <span className="text-cyan-400">☯</span> Cyberpunk + SolarPunk + Yi · Bazi Master
      </footer>
    </div>
  )
}
