import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function CartPage(){
  const [items, setItems] = useState([])
  const [addr, setAddr] = useState([])
  const [selAddr, setSelAddr] = useState('')
  const [msg, setMsg] = useState('')
  const load = () => { api.listCart().then(setItems).catch(e=>setMsg(String(e))); api.listAddress().then(setAddr).catch(()=>{}) }
  useEffect(()=>{ load() },[])
  const remove = async (id) => { try { await api.request(`api/cart/${id}`, { method:'DELETE' }); load() } catch(e){ setMsg(String(e)) } }
  const checkout = async () => {
    try {
      if (!items.length) return
      const first = items[0]
      const prod = first.product_id
      const order = await api.createOrder(prod, 1, selAddr ? Number(selAddr) : null)
      await api.payOrder(order.id)
      await api.activateOrder(order.id)
      setMsg(`订单 ${order.id} 已支付并激活`)
      load()
    } catch(e){ setMsg(String(e)) }
  }
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">购物车</div>
        <div className="space-y-2">
          {items.map(x => (
            <div key={x.id} className="flex items-center justify-between bg-black/40 border border-cyan-300/10 rounded p-3">
              <div>商品: {x.product_id} · 数量 {x.quantity}</div>
              <button className="btn-primary" onClick={()=>remove(x.id)}>移除</button>
            </div>
          ))}
          {items.length===0 && <div className="opacity-60">购物车为空</div>}
        </div>
      </section>
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">结算</div>
        <div className="mb-3">
          <select className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={selAddr} onChange={e=>setSelAddr(e.target.value)}>
            <option value="">不使用地址</option>
            {addr.map(a => <option key={a.id} value={a.id}>{a.consignee} · {a.phone}</option>)}
          </select>
        </div>
        <button className="btn-primary" onClick={checkout}>下单并支付</button>
        {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
      </section>
    </div>
  )
}
