import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function VipPerks(){
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  useEffect(()=>{ api.vipPerks().then(setData).catch(e=>setErr(String(e))) },[])
  if (err) return <div className="text-red-400 text-sm">{err}</div>
  if (!data) return <div className="text-sm opacity-60">加载权益...</div>
  const tiers = Object.keys(data)
  return (
    <div className="overflow-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-cyan-200">
            <th className="text-left pr-4 py-1">等级</th>
            <th className="text-left pr-4">月度AI额度</th>
            <th className="text-left">权益</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map(t => (
            <tr key={t}>
              <td className="pr-4 py-1">{t}</td>
              <td className="pr-4">{data[t].ai_quota_monthly}</td>
              <td className="opacity-80">{(data[t].features||[]).join(' / ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


