import React, { useState } from 'react'
import { api } from '../api'
import UpgradeGate from '../components/UpgradeGate'

export default function FinancePage(){
  const [txt, setTxt] = useState('')
  const [res, setRes] = useState('')
  const run = async ()=>{
    try{ const r = await api.request('api/ai/finance', { method:'POST', body: JSON.stringify({ market_text: txt }) }); setRes(r.result) }catch(e){ setRes(String(e)) }
  }
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">财经方向建议（非投资建议）</div>
        <textarea className="w-full h-48 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="粘贴市场简报/新闻摘要..." value={txt} onChange={e=>setTxt(e.target.value)} />
        <div className="mt-3">
          <UpgradeGate feature="ai_finance" title="升级会员以使用财务建议" tip="财务建议功能需要黄金及以上会员。">
            <button className="btn-primary">生成建议</button>
          </UpgradeGate>
          {/* 通过函数子组件可以传递回调，这里简化直接在按钮点击后统一弹升级模态；若要执行 run，可将 children 改为函数并在 allowed 时 run */}
        </div>
      </section>
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">结果</div>
        <pre className="text-xs bg-black/40 p-3 rounded border border-cyan-300/10 overflow-auto min-h-[12rem]">{res}</pre>
      </section>
    </div>
  )
}


