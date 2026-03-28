import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { Link } from 'react-router-dom'
import DynamicBackground from '../components/DynamicBackground'
import { useAuth } from '../hooks/useAuth'
import { useFeatures } from '../hooks/useFeatures'

export default function CommunityPage(){
  const [zone, setZone] = useState('peace')
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')
  const [form, setForm] = useState({ type:'discussion', content:'', media:[], price_usdt:'' })
  const { user } = useAuth()
  const { isGoldPlus } = useFeatures()

  const load = ()=> api.request(`api/community?zone=${zone}`).then(r=>setItems(r.items||[])).catch(e=>setMsg(String(e)))
  useEffect(()=>{ load() },[zone])
  const openDetail = async (id) => {
    try{
      const d = await api.request(`api/community/${id}`)
      alert(d.locked? '内容已锁，购买后可查看媒体':'可访问媒体内容，稍后可做详情页展示')
    }catch(e){ alert(String(e)) }
  }

  const addMedia = async (e) => {
    const f = e.target.files[0]; if (!f) return
    const reader = new FileReader(); reader.onload = ()=>{
      const b64 = String(reader.result).split(',')[1]
      setForm(s=>({ ...s, media:[...(s.media||[]), { kind: f.type.startsWith('audio')?'audio':'image', data: b64 }] }))
    }; reader.readAsDataURL(f)
  }
  const submit = async () => {
    try{
      if (form.type==='listing' && !isGoldPlus) { alert('发布商品仅限黄金VIP及以上'); return }
      if (/https?:\/\//i.test(form.content)) { alert('禁止外部链接'); return }
      const payload = { zone, type: form.type, content: form.content, media: form.media, price_usdt: form.type==='listing'? Number(form.price_usdt||0): null }
      await api.request('api/community', { method:'POST', body: JSON.stringify(payload) })
      setForm({ type:'discussion', content:'', media:[], price_usdt:'' })
      load()
    }catch(e){ setMsg(String(e)) }
  }
  const buy = async (pid) => {
    try{
      const r = await api.request(`api/community/${pid}/buy`, { method:'POST' })
      window.open(r.pay_url, '_blank')
    }catch(e){ alert(String(e)) }
  }

  return (
    <div className="space-y-6 relative">
      <DynamicBackground/>
      <section className="cyber-card p-6">
        <div className="flex gap-2 items-center flex-wrap">
          <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={zone} onChange={e=>setZone(e.target.value)}>
            <option value="male">男性交流区</option>
            <option value="female">女性交流区</option>
            <option value="peace">和平交流区</option>
          </select>
          <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.type} onChange={e=>setForm(s=>({ ...s, type:e.target.value }))}>
            <option value="discussion">讨论帖</option>
            <option value="listing">商品贴</option>
          </select>
          {form.type==='listing' && (
            <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="价格 USDT" value={form.price_usdt} onChange={e=>setForm(s=>({ ...s, price_usdt:e.target.value }))} />
          )}
          <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded flex-1" placeholder="说点什么（禁止外链）" value={form.content} onChange={e=>setForm(s=>({ ...s, content:e.target.value }))} />
          <input type="file" accept="image/*,audio/*" onChange={addMedia} />
          <button className="btn-primary" onClick={submit}>发布</button>
        </div>
        {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
      </section>

      <section className="space-y-3">
        {items.map(p => (
          <div key={p.id} className="cyber-card p-5">
            <div className="text-sm opacity-70">{p.zone} · {p.type} · {new Date(p.created_at).toLocaleString()}</div>
            <div className="mt-2 whitespace-pre-wrap cursor-pointer" onClick={()=>openDetail(p.id)}>{p.content}</div>
            {p.type==='listing' && <div className="mt-1 text-xs"><Link className="text-cyan-300 hover:underline" to={`/listing/${p.id}`}>进入详情</Link></div>}
            {Array.isArray(p.media) && p.media.length>0 && (
              <div className="grid grid-cols-3 gap-2 mt-2">
                {p.media.map((m,i)=>( m.kind==='audio' ? (
                  <audio key={i} src={`data:audio/*;base64,${m.data}`} controls className="w-full" />
                ):(
                  <img key={i} src={`data:image/*;base64,${m.data}`} alt="m" className="w-full h-32 object-cover rounded border border-cyan-300/20"/>
                ))) }
              </div>
            )}
            {p.type==='listing' && (
              <div className="mt-3 flex items-center gap-3">
                <div>USDT {p.price_usdt}</div>
                <button className="btn-primary" onClick={()=>buy(p.id)}>购买</button>
              </div>
            )}
          </div>
        ))}
        {items.length===0 && <div className="cyber-card p-6 opacity-60">暂无内容</div>}
      </section>
    </div>
  )
}


