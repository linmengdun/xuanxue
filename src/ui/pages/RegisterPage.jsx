import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api, setToken } from '../api'

export default function RegisterPage(){
  const { t } = useTranslation()
  const nav = useNavigate()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [e, setE] = useState('')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const send = async () => {
    try{ const r = await api.emailCode(e); setMsg(`验证码已发送（演示模式返回：${r.code}）`) }catch(ex){ setErr(String(ex)) }
  }
  const register = async () => {
    try{
      const res = await api.register(u,p,e,code)
      setToken(res.access_token)
      nav('/')
    }catch(ex){ setErr(String(ex)) }
  }
  return (
    <div className="cyber-card p-6 max-w-md mx-auto">
      <h3 className="text-xl mb-4">{t('auth.register')}</h3>
      <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder={t('auth.username')} value={u} onChange={e=>setU(e.target.value)} />
      <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder={t('auth.password')} type="password" value={p} onChange={e=>setP(e.target.value)} />
      <div className="flex gap-2 mb-3">
        <input className="flex-1 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="邮箱" value={e} onChange={e=>setE(e.target.value)} />
        <button className="btn-primary" onClick={send}>获取验证码</button>
      </div>
      <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="验证码" value={code} onChange={e=>setCode(e.target.value)} />
      <button className="btn-primary" onClick={register}>{t('auth.register')}</button>
      {msg && <div className="text-cyan-200 mt-2 text-sm">{msg}</div>}
      {err && <div className="text-red-400 mt-2 text-sm">{err}</div>}
    </div>
  )
}
