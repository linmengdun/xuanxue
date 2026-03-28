import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function AddressPage(){
  const [items, setItems] = useState([])
  const [f, setF] = useState({ consignee:'', phone:'', detail:'' })
  const [msg, setMsg] = useState('')
  const load = ()=> api.listAddress().then(setItems).catch(e=>setMsg(String(e)))
  useEffect(()=>{ load() },[])
  const onChange = k => e => setF(s=>({ ...s, [k]: e.target.value }))
  const submit = async () => { try { await api.createAddress(f); setF({consignee:'',phone:'',detail:''}); load(); setMsg('已添加') } catch(e){ setMsg(String(e)) } }
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">新增地址</div>
        <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="收件人" value={f.consignee} onChange={onChange('consignee')} />
        <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="电话" value={f.phone} onChange={onChange('phone')} />
        <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="详细地址" value={f.detail} onChange={onChange('detail')} />
        <button className="btn-primary" onClick={submit}>添加</button>
        {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
      </section>
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">地址列表</div>
        <div className="space-y-3">
          {items.map(x => (
            <div key={x.id} className="bg-black/40 rounded p-3 border border-cyan-300/10">
              <div>{x.consignee} · {x.phone}</div>
              <div className="opacity-70 text-sm">{x.detail}</div>
            </div>
          ))}
          {items.length===0 && <div className="opacity-60">暂无地址</div>}
        </div>
      </section>
    </div>
  )
}
