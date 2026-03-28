import React, { useEffect, useState } from 'react'
import { api } from '../api'
import Badge from './Badge'
import AvatarFrame from './AvatarFrame'

export default function UserInfo(){
  const [me, setMe] = useState(null)
  const [perks, setPerks] = useState(null)
  useEffect(()=>{ api.me().then(setMe).catch(()=>{}); api.vipPerks().then(setPerks).catch(()=>{}) },[])
  const [editing, setEditing] = useState(false)
  const [avatar, setAvatar] = useState('')
  const save = async ()=>{ try{ await api.request('api/profile/avatar', { method:'POST', body: JSON.stringify({ avatar_url: avatar }) }); const m = await api.me(); setMe(m); setEditing(false) }catch(e){} }
  if (!me) return null
  const used = me.ai_quota_used||0
  const total = me.ai_quota_monthly||0
  const pct = total>0 ? Math.min(100, Math.round(used/total*100)) : 0
  return (
    <div className="flex items-center gap-3">
      <AvatarFrame role={me.role} src={me.avatar_url||''} letter={(me.username||'')[0]?.toUpperCase()||''} />
      <Badge role={me.role}/>
      <div className="w-40 h-2 bg-black/40 rounded overflow-hidden border border-cyan-300/20">
        <div className="h-full bg-cyan-400" style={{width: `${pct}%`}}/>
      </div>
      <div className="text-xs opacity-60">{used}/{total}</div>
      {perks?.[me.role] && (
        <div className="hidden md:block text-xs opacity-70 ml-2">{perks[me.role].features.join(' / ')}</div>
      )}
      <button className="btn-primary" onClick={()=>{ setEditing(true); setAvatar(me.avatar_url||'') }}>头像</button>
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={()=>setEditing(false)}></div>
          <div className="relative cyber-card p-5 w-[min(520px,92vw)]">
            <div className="text-lg mb-2">设置头像URL</div>
            <input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="https://..." value={avatar} onChange={e=>setAvatar(e.target.value)} />
            <div className="mt-3 flex gap-2 justify-end">
              <button className="btn-primary" onClick={save}>保存</button>
              <button className="btn-primary" onClick={()=>setEditing(false)}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
