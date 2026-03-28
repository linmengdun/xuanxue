import React, { useState } from 'react'
import { api } from '../api'

export default function InvitePage(){
  const [rate, setRate] = useState('0.05')
  const [info, setInfo] = useState(null)
  const gen = async () => {
    try { const r = await api.createInvite(parseFloat(rate)); setInfo(r) } catch(e){ alert(e) }
  }
  return (
    <div className="cyber-card p-6 max-w-md">
      <div className="text-lg mb-3">邀请码</div>
      <div className="mb-3">
        <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={rate} onChange={e=>setRate(e.target.value)} />
      </div>
      <button className="btn-primary" onClick={gen}>生成</button>
      {info && <div className="mt-3">Code: {info.code} · Rate: {info.reward_rate}</div>}
    </div>
  )
}
