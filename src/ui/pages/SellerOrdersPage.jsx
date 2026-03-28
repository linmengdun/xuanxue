import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function SellerOrdersPage(){
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')
  const load = ()=> api.communitySellerOrders().then(setItems).catch(e=>setMsg(String(e)))
  useEffect(()=>{ load() },[])
  const raiseTicket = async (orderId) => {
    try{
      await api.supportCreate({ type:'dispute', order_id: orderId, post_id: null, reason: '卖家发起纠纷/售后' }); alert('已提交工单')
    }catch(e){ alert(String(e)) }
  }
  return (
    <div className="cyber-card p-6">
      <div className="text-lg mb-3">我的商品订单</div>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead><tr className="text-cyan-200"><th className="text-left pr-4">订单</th><th className="text-left pr-4">帖子</th><th className="text-left pr-4">状态</th><th className="text-left pr-4">金额</th><th className="text-left pr-4">平台分成</th><th className="text-left">操作</th></tr></thead>
          <tbody>
            {items.map(it => (
              <tr key={it.id} className="border-b border-cyan-300/10">
                <td className="pr-4 py-1">{it.id}</td>
                <td className="pr-4">{it.listing_post_id}</td>
                <td className="pr-4">{it.status}</td>
                <td className="pr-4">{it.amount_usdt}</td>
                <td className="pr-4">{it.commission_usdt ?? '-'}</td>
                <td><button className="btn-primary" onClick={()=>raiseTicket(it.id)}>售后/维权</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {items.length===0 && <div className="opacity-60">暂无订单</div>}
      {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
    </div>
  )
}


