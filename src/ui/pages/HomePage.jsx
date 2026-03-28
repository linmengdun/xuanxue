import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import VipPerks from '../components/VipPerks'
import { useTranslation } from 'react-i18next'
import DynamicBackground from '../components/DynamicBackground'

export default function HomePage(){
  const { t } = useTranslation()
  useEffect(()=>{
    const root = document.querySelector('main')
    if (!root) return
    const mouse = (e)=>{
      const r = root.getBoundingClientRect()
      const x = (e.clientX - r.left) / (r.width)
      root.style.setProperty('--glow-x', `${Math.round(x*100)}%`)
    }
    window.addEventListener('mousemove', mouse)
    return ()=> window.removeEventListener('mousemove', mouse)
  },[])
  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden cyber-card p-10">
        <DynamicBackground/>
        <div className="absolute inset-0 opacity-30 pointer-events-none animate-pulse">
          <div className="absolute -right-20 -top-20 w-[380px] h-[380px] bg-cyan-500/20 rounded-full blur-3xl"/>
          <div className="absolute left-20 bottom-0 w-[420px] h-[420px] bg-purple-500/20 rounded-full blur-3xl"/>
        </div>
        <motion.h2 initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="text-3xl font-semibold">{t('home.heroTitle')}</motion.h2>
        <p className="mt-3 opacity-80">{t('home.heroSub')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="btn-primary" to="/bazi">{t('nav.bazi')}</Link>
          <Link className="btn-primary" to="/shop">{t('nav.shop')}</Link>
          <Link className="btn-primary" to="/orders">{t('nav.orders')}</Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="cyber-card p-6">
          <div className="text-lg mb-2">{t('home.sections.product.title')}</div>
          <ul className="opacity-80 text-sm space-y-1">
            <li>· {t('home.sections.product.a')}</li>
            <li>· {t('home.sections.product.b')}</li>
            <li>· {t('home.sections.product.c')}</li>
          </ul>
        </div>
        <div className="cyber-card p-6">
          <div className="text-lg mb-2">{t('home.sections.culture.title')}</div>
          <ul className="opacity-80 text-sm space-y-1">
            <li>· {t('home.sections.culture.a')}</li>
            <li>· {t('home.sections.culture.b')}</li>
            <li>· {t('home.sections.culture.c')}</li>
          </ul>
        </div>
        <div className="cyber-card p-6">
          <div className="text-lg mb-2">{t('home.sections.cases.title')}</div>
          <p className="opacity-80 text-sm mb-3">...</p>
          <button className="btn-primary">{t('home.sections.cases.cta')}</button>
        </div>
      </section>

      <section className="cyber-card p-6">
        <div className="text-lg mb-2">VIP 权益一览</div>
        <VipPerks/>
      </section>

      <section className="cyber-card p-6">
        <div className="text-lg mb-2">{t('home.sections.contact.title')}</div>
        <div className="grid md:grid-cols-2 gap-3">
          <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="Email" />
          <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="Subject" />
          <textarea className="md:col-span-2 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" rows={4} placeholder="Message" />
        </div>
        <div className="mt-3"><button className="btn-primary">{t('home.sections.contact.cta')}</button></div>
      </section>
    </div>
  )
}
