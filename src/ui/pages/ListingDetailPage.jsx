import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { useParams } from 'react-router-dom'
import UpgradeGate from '../components/UpgradeGate'

export default function ListingDetailPage(){
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [msg, setMsg] = useState('')
  const [provider, setProvider] = useState('alipay')
  const [orders, setOrders] = useState({ count: 0, recent: [] })
  const [comment, setComment] = useState('')
  const [report, setReport] = useState('')

  useEffect(()=>{ api.communityDetail(id).then(setData).catch(e=>setMsg(String(e))); api.request(`api/community/${id}/orders`).then(setOrders).catch(()=>{}) },[id])
  const buy = async ()=>{
    try{ const r = await api.communityBuy(id, provider); window.open(r.pay_url, '_blank') }catch(e){ setMsg(String(e)) }
  }
  const submitComment = async ()=>{
    try{ await api.request(`api/community/${id}/comment`, { method:'POST', body: JSON.stringify({ content: comment }) }); setComment(''); api.request(`api/community/${id}/orders`).then(setOrders).catch(()=>{}) }catch(e){ setMsg(String(e)) }
  }
  const doReport = async ()=>{
    try{ await api.request(`api/community/${id}/report`, { method:'POST', body: JSON.stringify({ reason: report }) }); setReport(''); alert('已提交举报') }catch(e){ setMsg(String(e)) }
  }
  if (!data) return <div className="cyber-card p-6">加载中...</div>
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="cyber-card p-6">
        <div className="text-lg mb-1">商品贴 #{data.id}</div>
        <div className="text-xs opacity-70">作者: {data.seller_id} · {new Date(data.created_at).toLocaleString()}</div>
        <div className="mt-3 whitespace-pre-wrap">{data.content}</div>
        {data.locked ? (
          <div className="mt-3 text-sm opacity-80">媒体内容锁定，请购买解锁</div>
        ) : (
          Array.isArray(data.media) && data.media.length>0 && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              {data.media.map((m,i)=>( m.kind==='audio'? (
                <audio key={i} src={`data:audio/*;base64,${m.data}`} controls className="w-full" />
              ):(
                <img key={i} src={`data:image/*;base64,${m.data}`} alt="m" className="w-full h-32 object-cover rounded border border-cyan-300/20"/>
              ))) }
            </div>
          )
        )}
        {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
      </section>
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">购买</div>
        <div className="text-sm">价格：USDT {data.price_usdt ?? '-'}</div>
        <div className="mt-2 flex items-center gap-2">
          <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={provider} onChange={e=>setProvider(e.target.value)}>
            <option value="alipay">支付宝</option>
            <option value="wechat">微信支付</option>
            <option value="paypal">PayPal</option>
            <option value="crypto">加密货币</option>
          </select>
          <button className="btn-primary" onClick={buy}>立即购买</button>
        </div>
        <div className="mt-4">
          <div className="text-sm opacity-80">交易记录（最近10条） · 总笔数 {orders.count}</div>
          <div className="mt-2 max-h-48 overflow-auto text-xs">
            <table className="min-w-full">
              <thead><tr className="text-cyan-200"><th className="text-left pr-3">订单</th><th className="text-left pr-3">买家</th><th className="text-left pr-3">金额</th><th className="text-left">时间</th></tr></thead>
              <tbody>
                {(orders.recent||[]).map(r => (
                  <tr key={r.id} className="border-b border-cyan-300/10"><td className="pr-3 py-1">{r.id}</td><td className="pr-3">{r.buyer}</td><td className="pr-3">{r.amount_usdt}</td><td>{new Date(r.created_at).toLocaleString()}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-4">
          <div className="text-sm opacity-80 mb-1">售后 / 维权</div>
          <a className="btn-primary" href="#/support">提交工单</a>
        </div>
        <div className="mt-4">
          <div className="text-sm opacity-80 mb-1">买家评价</div>
          <ul className="text-xs space-y-1">
            {(orders.comments||[]).map(c => (
              <li key={c.id} className="border-b border-cyan-300/10 pb-1">{c.user_id}: {c.content} <span className="opacity-60">· {new Date(c.created_at).toLocaleString()}</span></li>
            ))}
            {(orders.comments||[]).length===0 && <li className="opacity-60">暂无评价</li>}
          </ul>
          <div className="mt-2 flex gap-2">
            <input className="flex-1 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="写下你的评价（禁止外链）" value={comment} onChange={e=>setComment(e.target.value)} />
            <button className="btn-primary" onClick={submitComment}>提交</button>
          </div>
          <div className="mt-4">
            <div className="text-sm opacity-80 mb-1">举报</div>
            <div className="flex gap-2">
              <input className="flex-1 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="举报理由" value={report} onChange={e=>setReport(e.target.value)} />
              <button className="btn-primary" onClick={doReport}>提交举报</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}


