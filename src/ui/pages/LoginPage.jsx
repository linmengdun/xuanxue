import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api, setToken } from '../api'

export default function LoginPage(){
  const { t } = useTranslation()
  const nav = useNavigate()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const login = async () => {
    try{
      const res = await api.login(u,p)
      setToken(res.access_token)
      nav('/')
    }catch(e){ setErr(String(e)) }
  }
  return (
    <div className="cyber-card p-6 max-w-md mx-auto">
      <h3 className="text-xl mb-4">{t('auth.login')}</h3>
      <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder={t('auth.username')} value={u} onChange={e=>setU(e.target.value)} />
      <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder={t('auth.password')} type="password" value={p} onChange={e=>setP(e.target.value)} />
      <button className="btn-primary" onClick={login}>{t('auth.login')}</button>
      {err && <div className="text-red-400 mt-2 text-sm">{err}</div>}
    </div>
  )
}
