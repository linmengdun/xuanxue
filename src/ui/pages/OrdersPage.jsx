import React, { useEffect, useState } from 'react'
import { api } from '../api'
import DynamicBackground from '../components/DynamicBackground'
import { Helmet } from 'react-helmet-async'

export default function OrdersPage(){
  const [items, setItems] = useState([])
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const [detail, setDetail] = useState(null)
  const [notis, setNotis] = useState([])
  const [support, setSupport] = useState({ open:false, order_id:'', reason:'' })
  const [polling, setPolling] = useState(false)
  const load = ()=> api.listOrders().then(setItems).catch(e=>setMsg(String(e)))
  useEffect(()=>{ load() },[])

  const bind = async (oid) => {
    try { const r = await api.bindInvite(oid, code); setMsg(`佣金：${r.commission}`); load() } catch(e){ setMsg(String(e)) }
  }
  const view = async (oid) => { try { const d = await api.getOrder(oid); setDetail(d) } catch(e){ setMsg(String(e)) } }
  const notifications = async () => { try { const ns = await api.notifications('all'); setNotis(ns) } catch(e){ setMsg(String(e)) } }
  const markRead = async (nid) => { try { await api.markNotificationRead(nid); notifications() } catch(e){ setMsg(String(e)) } }
  const refreshOrder = async (oid) => { try { const d = await api.getOrder(oid); setDetail(d) } catch(e){ setMsg(String(e)) } }
  const startPolling = (oid) => {
    if (polling) return; setPolling(true)
    const iv = setInterval(async ()=>{
      try { const d = await api.getOrder(oid); setDetail(d); if (d.status==='paid'){ clearInterval(iv); setPolling(false); setMsg('支付完成，已自动刷新'); } }
      catch(e){ /* ignore */ }
    }, 3000)
    setTimeout(()=>{ clearInterval(iv); setPolling(false) }, 60000)
  }

  return (
    <div className="relative">
      <Helmet>
        <title>我的订单 · Orders</title>
        <meta name="description" content="查看订单、支付状态与售后工单" />
      </Helmet>
      <DynamicBackground/>
      <div className="mb-3 flex gap-2">
        <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="邀请码" value={code} onChange={e=>setCode(e.target.value)} />
        <button className="btn-primary" onClick={notifications}>查看通知</button>
        <button className="btn-primary" onClick={()=>setNotis([])}>隐藏通知</button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(o => (
          <div key={o.id} className="cyber-card p-5">
            <div>订单 {o.id}</div>
            <div className="opacity-70 text-sm">产品: {o.product_id}</div>
            <div>状态: {o.status}</div>
            <div>金额: {o.amount_usdt}</div>
            <div className="mt-3 flex gap-2">
              <button className="btn-primary" onClick={()=>bind(o.id)}>绑定邀请码</button>
              <button className="btn-primary" onClick={()=>view(o.id)}>详情</button>
            </div>
          </div>
        ))}
      </div>
      {detail && (
        <div className="cyber-card p-6 mt-4">
          <div className="text-lg mb-2">订单详情 #{detail.id}</div>
          <div>状态: {detail.status} · 金额: {detail.amount_usdt}</div>
          <div className="opacity-80 text-sm mt-2">项:</div>
          <ul className="list-disc pl-5 opacity-80 text-sm">
            {detail.items.map((it,i)=>(<li key={i}>{it.product_id} · {it.price_usdt} x {it.quantity}</li>))}
          </ul>
          <div className="mt-3 flex gap-2">
            <button className="btn-primary" onClick={()=>refreshOrder(detail.id)}>刷新状态</button>
            {detail.status!=='paid' && <button className="btn-primary" onClick={()=>startPolling(detail.id)} disabled={polling}>{polling?'轮询中...':'开始轮询回调'}</button>}
            <button className="btn-primary" onClick={()=>setSupport({ open:true, order_id: String(detail.id), reason:'' })}>售后/维权</button>
          </div>
        </div>
      )}
      {support.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={()=>setSupport({ open:false, order_id:'', reason:'' })}></div>
          <div className="relative cyber-card p-5 w-[min(520px,92vw)]">
            <div className="text-lg mb-2">售后/维权工单</div>
            <div className="text-sm mb-2">订单ID：{support.order_id}</div>
            <textarea className="w-full h-32 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="原因" value={support.reason} onChange={e=>setSupport(s=>({ ...s, reason:e.target.value }))} />
            <div className="mt-3 flex gap-2 justify-end">
              <button className="btn-primary" onClick={async()=>{ try{ await api.supportCreate({ type:'refund', order_id: Number(support.order_id), post_id: null, reason: support.reason }); setSupport({ open:false, order_id:'', reason:'' }) }catch(e){ setMsg(String(e)) } }}>提交</button>
              <button className="btn-primary" onClick={()=>setSupport({ open:false, order_id:'', reason:'' })}>关闭</button>
            </div>
          </div>
        </div>
      )}
      {notis.length>0 && (
        <div className="cyber-card p-6 mt-4">
          <div className="text-lg mb-2">通知</div>
          <div className="mb-2 flex gap-2">
            <button className="btn-primary" onClick={()=>api.notifications('false').then(setNotis)}>只看未读</button>
            <button className="btn-primary" onClick={()=>api.notifications('true').then(setNotis)}>只看已读</button>
            <button className="btn-primary" onClick={notifications}>全部</button>
          </div>
          <ul className="opacity-80 text-sm space-y-1">
            {notis.map(n => (
              <li key={n.id} className="flex items-center justify-between">
                <span>{n.created_at} · {n.message} {n.read? '· 已读':''}</span>
                {!n.read && <button className="btn-primary" onClick={()=>markRead(n.id)}>标记已读</button>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {msg && <div className="mt-3 text-cyan-200">{msg}</div>}
    </div>
  )
}
