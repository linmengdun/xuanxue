import React, { useState } from 'react'
import { api } from '../api'

export default function AdminPage(){
  const [f, setF] = useState({ id:'gold', name:'黄金VIP', price_usdt:'50', category:'vip', description:'尊享VIP权益' })
  const [msg, setMsg] = useState('')
  const onChange = (k) => (e) => setF(s=>({ ...s, [k]: e.target.value }))
  const submit = async () => {
    try { await api.createProduct({ ...f, price_usdt: parseFloat(f.price_usdt) }); setMsg('已创建/更新'); } catch(e){ setMsg(String(e)) }
  }
  return (
    <div className="cyber-card p-6 max-w-xl">
      <div className="text-lg mb-3">创建商品</div>
      <div className="grid grid-cols-2 gap-3">
        <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="ID" value={f.id} onChange={onChange('id')} />
        <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="名称" value={f.name} onChange={onChange('name')} />
        <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="USDT价格" value={f.price_usdt} onChange={onChange('price_usdt')} />
        <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={f.category} onChange={onChange('category')}><option value="vip">vip</option><option value="goods">goods</option></select>
        <input className="col-span-2 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="描述" value={f.description} onChange={onChange('description')} />
      </div>
      <div className="mt-4"><button className="btn-primary" onClick={submit}>提交</button></div>
      {msg && <div className="mt-2 text-cyan-200">{msg}</div>}
    </div>
  )
}
