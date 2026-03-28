import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../hooks/useAuth'
import { useFeatures } from '../hooks/useFeatures'
import VipPerks from '../components/VipPerks'
import DynamicBackground from '../components/DynamicBackground'
import { Helmet } from 'react-helmet-async'

export default function ShopPage(){
  const { user } = useAuth()
  const { can, trial } = useFeatures()
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')
  const [provider, setProvider] = useState('alipay')
  const [symbol, setSymbol] = useState('USDT')
  useEffect(()=>{ api.listProducts().then(setItems).catch(e=>setMsg(String(e))) },[])

  const buy = async (id, price) => {
    try {
      const o = await api.createOrder(id, price)
      const intent = await api.createPaymentIntent(o.id, provider, symbol)
      // 跳转至第三方支付页面（演示）
      window.open(intent.pay_url, '_blank')
      setMsg(`已创建支付意向，打开支付页面完成付款，然后回到订单页查看状态`)
    }catch(e){ setMsg(String(e)) }
  }

  const add = async (id) => {
    try { await api.addCart(id); setMsg('已加入购物车') } catch(e){ setMsg(String(e)) }
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <Helmet>
        <title>商城 · Shop</title>
        <meta name="description" content="购买VIP与商品，创建支付意向并完成支付" />
      </Helmet>
      <div className="sm:col-span-2 lg:col-span-3 cyber-card p-6 relative overflow-hidden">
        <DynamicBackground/>
        <div className="text-lg mb-2">VIP 权益说明</div>
        <VipPerks/>
      </div>
      <div className="sm:col-span-2 lg:col-span-3 cyber-card p-4 flex flex-wrap gap-3 items-center relative overflow-hidden">
        <DynamicBackground/>
        <div>支付方式：</div>
        <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={provider} onChange={e=>setProvider(e.target.value)}>
          <option value="alipay">支付宝</option>
          <option value="wechat">微信支付</option>
          <option value="paypal">PayPal</option>
          <option value="crypto">加密货币</option>
        </select>
        {provider==='crypto' && (
          <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={symbol} onChange={e=>setSymbol(e.target.value)}>
            <option value="USDT">USDT</option>
            <option value="SOL">SOL</option>
          </select>
        )}
        <div className="opacity-70 text-xs">创建支付后将跳转至第三方页面，回到订单页可刷新或轮询查看支付状态</div>
      </div>
      {items.map(it => (
        <div key={it.id} className={`cyber-card p-5 ${user?.role==='diamond' || user?.role==='supreme' ? 'ring-1 ring-yellow-400/40' : ''}`}>
          <div className="text-lg">{it.name}</div>
          <div className="opacity-70 text-sm mt-1">{it.description}</div>
          <div className="mt-2">USDT {it.price_usdt} · {it.category}</div>
          <div className="mt-4 flex gap-2">
            <button className="btn-primary" onClick={()=>buy(it.id, it.price_usdt)}>购买（创建支付意向）</button>
            <button className="btn-primary" onClick={()=>add(it.id)}>加入购物车</button>
          </div>
          {trial?.role==='gold' && trial?.ai_disabled && <div className="mt-2 text-xs opacity-70">你正在体验黄金会员（不含AI）</div>}
        </div>
      ))}
      {msg && <div className="sm:col-span-2 lg:col-span-3 text-cyan-200">{msg}</div>}
    </div>
  )
}
