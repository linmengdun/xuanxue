import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function SupportPage(){
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')
  const [f, setF] = useState({ type:'refund', order_id:'', post_id:'', reason:'' })
  const load = ()=> api.supportList().then(setItems).catch(e=>setMsg(String(e)))
  useEffect(()=>{ load() },[])
  const submit = async ()=>{
    try{
      const payload = { type:f.type, reason:f.reason, order_id: f.order_id? Number(f.order_id): null, post_id: f.post_id? Number(f.post_id): null }
      await api.supportCreate(payload); setF({ type:'refund', order_id:'', post_id:'', reason:'' }); load()
    }catch(e){ setMsg(String(e)) }
  }
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">申请售后 / 维权</div>
        <div className="flex flex-col gap-2">
          <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={f.type} onChange={e=>setF(s=>({ ...s, type:e.target.value }))}>
            <option value="refund">退款</option>
            <option value="dispute">纠纷</option>
          </select>
          <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="订单ID(可选)" value={f.order_id} onChange={e=>setF(s=>({ ...s, order_id:e.target.value }))} />
          <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="帖子ID(可选)" value={f.post_id} onChange={e=>setF(s=>({ ...s, post_id:e.target.value }))} />
          <textarea className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" rows={4} placeholder="原因" value={f.reason} onChange={e=>setF(s=>({ ...s, reason:e.target.value }))} />
          <div><button className="btn-primary" onClick={submit}>提交</button></div>
        </div>
        {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
      </section>
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">我的工单</div>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead><tr className="text-cyan-200"><th className="text-left pr-4">ID</th><th className="text-left pr-4">类型</th><th className="text-left pr-4">订单</th><th className="text-left pr-4">帖子</th><th className="text-left pr-4">状态</th><th className="text-left">时间</th></tr></thead>
            <tbody>
              {items.map(x => (
                <tr key={x.id} className="border-b border-cyan-300/10">
                  <td className="pr-4 py-1">{x.id}</td>
                  <td className="pr-4">{x.type}</td>
                  <td className="pr-4">{x.order_id ?? '-'}</td>
                  <td className="pr-4">{x.post_id ?? '-'}</td>
                  <td className="pr-4">{x.status}</td>
                  <td>{new Date(x.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {items.length===0 && <div className="opacity-60">暂无工单</div>}
      </section>
    </div>
  )
}


