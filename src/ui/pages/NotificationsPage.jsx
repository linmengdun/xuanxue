import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function NotificationsPage(){
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')
  const [filter, setFilter] = useState({ read:'all', type:'all' })
  const [selected, setSelected] = useState({})
  const load = async (read='all', type='all') => { try { const ns = await api.request(`api/notifications?read=${read}&type=${type}`); setItems(ns) } catch(e){ setMsg(String(e)) } }
  useEffect(()=>{ load('all') },[])
  const mark = async (nid) => { try { await api.markNotificationRead(nid); load('false') } catch(e){ setMsg(String(e)) } }
  const toggleAll = (checked) => {
    const m = {}; items.forEach(n=>{ m[n.id] = checked }); setSelected(m)
  }
  const toggleOne = (id, checked) => { setSelected(s=>({ ...s, [id]: checked })) }
  const markBatch = async () => {
    try {
      const ids = Object.keys(selected).filter(k => selected[k]).map(Number)
      if (ids.length===0) return
      await api.notificationsReadBatch(ids)
      setSelected({}); load(filter.read, filter.type)
    }catch(e){ setMsg(String(e)) }
  }
  return (
    <div className="cyber-card p-6">
      <div className="text-lg mb-3">通知中心</div>
      <div className="mb-3 flex flex-wrap gap-2 items-center">
        <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={filter.read} onChange={e=>{ const v=e.target.value; setFilter(s=>({...s, read:v})); load(v, filter.type) }}>
          <option value="all">读/未读</option>
          <option value="false">未读</option>
          <option value="true">已读</option>
        </select>
        <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={filter.type} onChange={e=>{ const v=e.target.value; setFilter(s=>({...s, type:v})); load(filter.read, v) }}>
          <option value="all">全部类型</option>
          <option value="system">系统</option>
          <option value="order">订单</option>
          <option value="fengshui">风水</option>
          <option value="dossier">档案</option>
        </select>
        <button className="btn-primary" onClick={markBatch}>将选中标记为已读</button>
        <label className="text-sm opacity-80 flex items-center gap-2"><input type="checkbox" onChange={e=>toggleAll(e.target.checked)} /> 全选/全不选</label>
      </div>
      <ul className="opacity-80 text-sm space-y-2">
        {items.map((n)=>(
          <li key={n.id} className="flex items-center justify-between bg-black/40 p-3 rounded border border-cyan-300/10">
            <label className="flex items-center gap-2"><input type="checkbox" checked={!!selected[n.id]} onChange={e=>toggleOne(n.id, e.target.checked)} /><span>{n.created_at} · [{n.type}] · {n.message} {n.read?'· 已读':''}</span></label>
            {!n.read && <button className="btn-primary" onClick={()=>mark(n.id)}>标记已读</button>}
          </li>
        ))}
        {items.length===0 && <li className="opacity-60">暂无数据</li>}
      </ul>
      {msg && <div className="mt-3 text-cyan-200 text-sm">{msg}</div>}
    </div>
  )
}


