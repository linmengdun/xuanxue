import React, { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../hooks/useAuth'
import { useFeatures } from '../hooks/useFeatures'
import UpgradeGate from '../components/UpgradeGate'

export default function AutomationPage(){
  const { user } = useAuth()
  const { can } = useFeatures()
  const [items, setItems] = useState([])
  const [f, setF] = useState({ name:'每日运势提醒', description:'每天早上8点推送', conditions:{ cron:'0 8 * * *' }, actions:{ notify:'根据当日干支与行运给出建议' } })
  const [msg, setMsg] = useState('')
  const [guideStep, setGuideStep] = useState(1)
  const [stepShots, setStepShots] = useState({ 1:[], 2:[], 3:[], 4:[] })
  const minByStep = { 1:2, 2:3, 3:1, 4:0 }
  const load = ()=> api.listAutomation().then(setItems).catch(e=>setMsg(String(e)))
  useEffect(()=>{ load() },[])
  const onChange = k => e => setF(s=>({ ...s, [k]: e.target.value }))
  const submit = async ()=>{ try { await api.createAutomation(f); setMsg('已创建'); load() } catch(e){ setMsg(String(e)) } }
  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      const v = document.getElementById('fs-video')
      if (v) { v.srcObject = stream; v.play() }
    } catch(e){ alert(String(e)) }
  }

  const takeSnapshot = () => {
    const v = document.getElementById('fs-video')
    if (!v) return
    const canvas = document.createElement('canvas')
    canvas.width = v.videoWidth; canvas.height = v.videoHeight
    const ctx = canvas.getContext('2d'); ctx.drawImage(v, 0, 0)
    const dataUrl = canvas.toDataURL('image/png')
    return dataUrl
  }

  const analyzeSnapshot = async () => {
    try {
      const dataUrl = takeSnapshot()
      if (!dataUrl) { alert('请先打开摄像头'); return }
      const b64 = dataUrl.split(',')[1]
      const res = await api.request('api/ai/fengshui/image', { method:'POST', body: JSON.stringify({ image_b64: b64, provider:'openai' }) })
      alert(res.result)
    } catch (e) { alert(String(e)) }
  }

  const takeAndStore = () => {
    const dataUrl = takeSnapshot()
    if (!dataUrl) { alert('请先打开摄像头'); return }
    setStepShots(s => ({ ...s, [guideStep]: [...s[guideStep], dataUrl] }))
  }

  const analyzeAll = async () => {
    try {
      // 校验各步骤最少张数
      const lack = Object.entries(minByStep).filter(([k, min]) => (stepShots[k]?.length||0) < min)
      if (lack.length>0) {
        const txt = lack.map(([k,min]) => `第${k}步至少${min}张`).join('、')
        alert(`采集不足：${txt}`); return
      }
      const list = Object.values(stepShots).flat().map(x => x.split(',')[1])
      const r = await api.aiFengshuiImages(list, 'openai')
      alert(r.result)
    } catch (e){ alert(String(e)) }
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">创建自动化</div>
        <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="名称" value={f.name} onChange={onChange('name')} />
        <input className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="描述" value={f.description} onChange={onChange('description')} />
        <div className="text-sm opacity-70 mb-1">条件(JSON)</div>
        <textarea className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" rows={4} value={JSON.stringify(f.conditions)} onChange={e=>setF(s=>({ ...s, conditions: JSON.parse(e.target.value||'{}') }))} />
        <div className="text-sm opacity-70 mb-1">动作(JSON)</div>
        <textarea className="w-full mb-3 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" rows={4} value={JSON.stringify(f.actions)} onChange={e=>setF(s=>({ ...s, actions: JSON.parse(e.target.value||'{}') }))} />
        <button className="btn-primary" onClick={submit}>保存</button>
        {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
      </section>
      <section className="cyber-card p-6">
        <div className="text-lg mb-3">规则列表</div>
        <div className="space-y-2">
          {items.map(x => (
            <div key={x.id} className="bg-black/40 rounded p-3 border border-cyan-300/10">
              <div>{x.name}</div>
              <div className="opacity-70 text-sm">{x.description}</div>
              <div className="opacity-60 text-xs">{JSON.stringify(x.conditions)} {'->'} {JSON.stringify(x.actions)}</div>
            </div>
          ))}
          {items.length===0 && <div className="opacity-60">暂无规则</div>}
        </div>
      </section>
      <section className="cyber-card p-6 md:col-span-2">
        <div className="text-lg mb-3">风水视频导览（多图与分步引导）</div>
        <ol className="list-decimal pl-6 opacity-80 text-sm space-y-1">
          {[1,2,3,4].map(st => (
            <li key={st} className={(guideStep===st?'text-cyan-300 ':'')+"flex items-center gap-2"}>
              <span>{st===1?'站在房间中央，面向大门，缓慢环视一周': st===2?'分别采集：大门、窗户、床/书桌/厨房灶台等关键点': st===3?'如有镜子/梁/尖角/杂物，单独拍摄':'完成后点击“一键合并分析”获取整体建议'}</span>
              <span className={`text-xs px-2 py-0.5 rounded ${ (stepShots[st]?.length||0) >= minByStep[st] ? 'bg-green-500/20 text-green-300 border border-green-400/30' : 'bg-yellow-500/10 text-yellow-200 border border-yellow-400/20' }`}>
                {stepShots[st]?.length||0}/{minByStep[st]}
              </span>
              {(stepShots[st]?.length||0) >= minByStep[st] && <span className="text-green-300 text-xs">已完成</span>}
            </li>
          ))}
        </ol>
        {/* 进度条 */}
        <div className="mt-3">
          {(() => { const done = [1,2,3,4].filter(st => (stepShots[st]?.length||0) >= minByStep[st]).length; const pct = Math.round(done/4*100); return (
            <div className="w-full h-2 bg-black/40 rounded border border-cyan-300/20 overflow-hidden">
              <div className="h-full bg-cyan-400 transition-all" style={{ width: pct+'%' }} />
            </div>
          ) })()}
        </div>
        <div className="mt-3 flex gap-2 flex-wrap items-center">
          <button className="btn-primary" onClick={openCamera}>打开摄像头</button>
          <button className="btn-primary" onClick={()=>setGuideStep(s=>Math.min(4, s+1))}>下一步</button>
          <button className="btn-primary" onClick={takeAndStore}>拍照并加入列表</button>
          <UpgradeGate feature="fengshui_image" onAllowed={analyzeSnapshot}>
            <button className="btn-primary">拍照并即时分析</button>
          </UpgradeGate>
          <UpgradeGate feature="fengshui_image" onAllowed={analyzeAll}>
            <button className="btn-primary">一键合并分析</button>
          </UpgradeGate>
        </div>
        <video id="fs-video" className="mt-3 w-full max-w-xl bg-black/40 rounded" autoPlay muted playsInline></video>
        {Object.values(stepShots).some(arr=>arr.length>0) && (
          <div className="mt-4">
            <div className="text-sm opacity-80 mb-2">已采集：</div>
            {[1,2,3,4].map(st => (
              (stepShots[st]?.length>0) && (
                <div key={st} className="mb-3">
                  <div className="opacity-70 text-xs mb-1">第{st}步 · {stepShots[st].length} 张</div>
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                    {stepShots[st].map((s, i)=>(
                      <img key={i} src={s} alt={"shot"+st+'-'+i} className="w-full h-24 object-cover rounded border border-cyan-300/20" />
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
