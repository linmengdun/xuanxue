import React, { useState } from 'react'
import { api } from '../api'
import UpgradeGate from '../components/UpgradeGate'

export default function FengshuiPage(){
  const [txt, setTxt] = useState('')
  const [res, setRes] = useState('')
  const run = async ()=>{
    try{ const r = await api.request('api/ai/fengshui', { method:'POST', body: JSON.stringify({ context: txt }) }); setRes(r.result) }catch(e){ setRes(String(e)) }
  }
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">风水文本引导</div>
        <textarea className="w-full h-48 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="描述你的场景、方位、家具布局..." value={txt} onChange={e=>setTxt(e.target.value)} />
        <div className="mt-3">
          <UpgradeGate feature="fengshui_text" title="升级会员以使用风水文本引导" tip="风水功能需要黄金及以上会员。">
            <button className="btn-primary">生成引导</button>
          </UpgradeGate>
        </div>
      </section>
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">结果</div>
        <pre className="text-xs bg-black/40 p-3 rounded border border-cyan-300/10 overflow-auto min-h-[12rem]">{res}</pre>
      </section>
    </div>
  )
}


