import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { api, isAuthed } from '../api'
import { useAuth } from '../hooks/useAuth'
import { useFeatures } from '../hooks/useFeatures'
import Modal from '../components/Modal'
import UpgradeGate from '../components/UpgradeGate'
import DynamicBackground from '../components/DynamicBackground'
import { Helmet } from 'react-helmet-async'
import { FiveElementsRadar } from '../components/Charts'

const Field = ({ label, children }) => (
  <label className="block mb-3">
    <div className="text-cyan-200 text-sm mb-1">{label}</div>
    {children}
  </label>
)

export default function BaziPage(){
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const { aiEngines, trial, can } = useFeatures()
  const [countdown, setCountdown] = useState('')
  const [vipOpen, setVipOpen] = useState(false)
  useEffect(()=>{
    if (!trial?.until) return
    const end = new Date(trial.until).getTime()
    const iv = setInterval(()=>{
      const now = Date.now(); let diff = Math.max(0, Math.floor((end - now)/1000))
      const d = Math.floor(diff/86400); diff%=86400
      const h = Math.floor(diff/3600); diff%=3600
      const m = Math.floor(diff/60); const s = diff%60
      setCountdown(d>0? `${d}天${h}小时` : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`)
    }, 1000)
    return ()=> clearInterval(iv)
  }, [trial?.until])
  const [form, setForm] = useState({
    name: '', gender: 'male', calendar: 'gregorian', is_leap_month: false,
    year: '', month: '', day: '', hour: '',
    longitude: '', latitude: '', timezone_offset: '8', use_true_solar_time: true,
    lang: i18n.language || 'zh',
  })
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [ai, setAi] = useState(null)
  const [yr, setYr] = useState({ start:'', end:'' })
  const [engine, setEngine] = useState('openai')
  const [dossier, setDossier] = useState({ unlocked: false, content: '', loading: false, msg:'', readonly:false })
  const [pay, setPay] = useState({ provider:'alipay', symbol:'USDT' })
  const [order, setOrder] = useState(null)

  const onChange = (k) => (e) => {
    const v = e?.target?.type === 'checkbox' ? e.target.checked : e?.target?.value ?? e
    setForm((s) => ({ ...s, [k]: v }))
  }

  const submit = async () => {
    setLoading(true); setError(''); setData(null); setAi(null)
    try {
      const payload = {
        ...form,
        year: Number(form.year), month: Number(form.month), day: Number(form.day), hour: Number(form.hour),
        longitude: form.longitude === '' ? null : Number(form.longitude),
        latitude: form.latitude === '' ? null : Number(form.latitude),
        timezone_offset: form.timezone_offset === '' ? null : Number(form.timezone_offset),
      }
      const res = await api.computeBazi(payload)
      setData(res)
    } catch (e) { setError(String(e)) } finally { setLoading(false) }
  }

  const doAi = async () => {
    if (!data) return
    try { const r = await api.aiAnalyze(data.id, yr.start?Number(yr.start):undefined, yr.end?Number(yr.end):undefined, engine); setAi(r.result) } catch(e){ setError(String(e)) }
  }

  const unlockDossier = async () => {
    if (!data) return
    try{
      const r = await api.unlockDossier(data.id)
      if (r.unlocked){ setDossier(s=>({ ...s, unlocked:true, readonly:true, msg:'已解锁（VIP自动解锁）' })) }
      else { setDossier(s=>({ ...s, unlocked:false, msg:`需支付 ${r.price_usd} USD 解锁（可一键下单支付）` })) }
    }catch(e){ setDossier(s=>({ ...s, msg:String(e) })) }
  }

  const oneClickPay = async () => {
    try {
      // 创建“档案解锁”订单并支付
      const o = await api.createOrder('dossier', 20.0, null)
      setOrder(o)
      const intent = await api.createPaymentIntent(o.id, pay.provider, pay.symbol)
      window.open(intent.pay_url, '_blank')
      setDossier(s=>({ ...s, msg:'已创建支付意向，请在新窗口完成支付；支付成功后本页会自动检测状态并提示生成档案' }))
      // 轮询订单支付状态
      const iv = setInterval(async ()=>{
        try{
          const d = await api.getOrder(o.id)
          if (d.status==='paid'){
            clearInterval(iv)
            setDossier(s=>({ ...s, unlocked:true, msg:'支付成功，已自动解锁，请生成档案' }))
          }
        }catch(e){}
      }, 3000)
      setTimeout(()=>clearInterval(iv), 60000)
    } catch(e){ setDossier(s=>({ ...s, msg:String(e) })) }
  }

  const generateDossier = async () => {
    if (!data) return
    if (!dossier.unlocked) { setDossier(s=>({ ...s, msg:'请先解锁' })); return }
    if (dossier.content) {
      const ok = confirm('档案已生成，是否重新生成？这将覆盖现有版本。')
      if (!ok) return
    }
    setDossier(s=>({ ...s, loading:true, msg:'' }))
    try{
      const r = await api.generateDossier(data.id)
      setDossier({ unlocked:true, content:r.dossier, loading:false, msg:'生成完成', readonly:true })
    }catch(e){ setDossier(s=>({ ...s, loading:false, msg:String(e) })) }
  }

  const structured = data?.classified?.['Structured/结构化'] || {}

  return (
    <div className="grid lg:grid-cols-2 gap-6 relative">
      <Helmet>
        <title>命盘排盘 · Bazi</title>
        <meta name="description" content="专业八字排盘与AI分析，结构化展示四柱与大运" />
      </Helmet>
      <DynamicBackground/>
      <section className="cyber-card p-6">
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('form.name')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.name} onChange={onChange('name')} /></Field>
          <Field label={t('form.gender')}><select className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.gender} onChange={onChange('gender')}><option value="male">{t('form.male')}</option><option value="female">{t('form.female')}</option></select></Field>
          <Field label={t('form.calendar')}><select className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.calendar} onChange={onChange('calendar')}><option value="gregorian">{t('form.gregorian')}</option><option value="lunar">{t('form.lunar')}</option></select></Field>
          <Field label={t('form.leap')}><input type="checkbox" checked={form.is_leap_month} onChange={onChange('is_leap_month')} /></Field>
          <Field label={t('form.year')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.year} onChange={onChange('year')} /></Field>
          <Field label={t('form.month')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.month} onChange={onChange('month')} /></Field>
          <Field label={t('form.day')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.day} onChange={onChange('day')} /></Field>
          <Field label={t('form.hour')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.hour} onChange={onChange('hour')} /></Field>
          <Field label={t('form.lng')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.longitude} onChange={onChange('longitude')} /></Field>
          <Field label={t('form.lat')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.latitude} onChange={onChange('latitude')} /></Field>
          <Field label={t('form.tz')}><input className="w-full px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={form.timezone_offset} onChange={onChange('timezone_offset')} /></Field>
          <Field label={t('form.tst')}><input type="checkbox" checked={form.use_true_solar_time} onChange={onChange('use_true_solar_time')} /></Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 items-center">
          <button className="btn-primary" onClick={submit} disabled={loading}>{loading?'...':t('form.submit')}</button>
          {trial && <span className="text-xs opacity-70">试用黄金会员（不含AI）剩余：{countdown}</span>}
          {isAuthed() && data && <>
            <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="起年" value={yr.start} onChange={e=>setYr(s=>({...s, start:e.target.value}))} />
            <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="止年" value={yr.end} onChange={e=>setYr(s=>({...s, end:e.target.value}))} />
            <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={engine} onChange={e=>setEngine(e.target.value)}>
              {aiEngines.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
            <UpgradeGate feature="ai_yearly" onAllowed={doAi}>
              <button className="btn-primary">{trial?.ai_disabled? '试用期不含AI':'AI 分析'}</button>
            </UpgradeGate>
          </>}
        </div>
        {error && <div className="text-red-400 mt-2 text-sm whitespace-pre-wrap">{error}</div>}
      </section>
      <Modal open={vipOpen} onClose={()=>setVipOpen(false)} title="升级会员">
        <div>当前功能需要更高等级会员。黄金会员可开启更多分析功能，钻石/至尊享受更强引擎与更大年限。</div>
        <div className="mt-2 text-xs opacity-70">你也可以前往商城购买对应会员产品。</div>
        <div className="mt-3 flex gap-2">
          <a href="#/shop" className="btn-primary">前往商城</a>
          <button className="btn-primary" onClick={()=>setVipOpen(false)}>关闭</button>
        </div>
      </Modal>

      <section className="cyber-card p-6 space-y-6">
        {!data ? (
          <div className="opacity-60">{t('result.raw')} / {t('result.basic')} / {t('result.meta')}</div>
        ) : (
          <>
            <div>
              <div className="text-cyan-200 mb-1">{t('result.meta')}</div>
              <pre className="text-xs bg-black/40 p-3 rounded border border-cyan-300/10 overflow-auto">{JSON.stringify(data.meta, null, 2)}</pre>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="cyber-card p-3">
            <div className="text-cyan-200 mb-1">四柱</div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {['year','month','day','time'].map(k => <div key={k} className="bg-black/40 rounded p-2">{structured?.pillars?.[k]||'-'}</div>)}
                </div>
              </div>
              <div className={`cyber-card p-3 ${user?.role==='diamond' || user?.role==='supreme' ? 'ring-1 ring-yellow-400/40' : ''}`}>
                <div className="text-cyan-200 mb-1">五行雷达</div>
                <FiveElementsRadar data={structured?.five_elements} />
              </div>
            </div>
            <div>
              <div className="text-cyan-200 mb-1">大运简表</div>
              <div className="overflow-auto">
                <table className="min-w-full text-sm">
                  <thead><tr className="text-cyan-200"><th className="text-left pr-4">起岁</th><th className="text-left pr-4">年份</th><th className="text-left pr-4">干支</th><th className="text-left">原文</th></tr></thead>
                  <tbody>
                    {(structured?.dayun||[]).map((r,i)=> (
                      <tr key={i}><td className="pr-4 py-1">{r.start_age}</td><td className="pr-4">{r.year}</td><td className="pr-4">{r.ganzhi}</td><td className="opacity-70">{r.text}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
            <div className="text-cyan-200 mb-1">Analysis / 分析（额度：登录用户才可调用AI）</div>
              {ai ? (
                <pre className="text-xs bg-black/40 p-3 rounded border border-cyan-300/10 overflow-auto max-h-[280px]">{ai}</pre>
              ) : (
                <pre className="text-xs bg-black/40 p-3 rounded border border-cyan-300/10 overflow-auto">{JSON.stringify((data.classified||{})['Analysis/分析']||{}, null, 2)}</pre>
              )}
            </div>
            <div>
              <div className="text-cyan-200 mb-1">命理档案</div>
              <div className="flex flex-wrap gap-2 mb-2 items-center">
                <button className="btn-primary" onClick={unlockDossier}>解锁档案</button>
                <button className="btn-primary" onClick={generateDossier} disabled={!dossier.unlocked || dossier.loading}>{dossier.loading?'生成中...':'生成档案'}</button>
                {(!dossier.unlocked) && (
                  <>
                    <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={pay.provider} onChange={e=>setPay(s=>({...s, provider:e.target.value}))}>
                      <option value="alipay">支付宝</option>
                      <option value="wechat">微信支付</option>
                      <option value="paypal">PayPal</option>
                      <option value="crypto">加密货币</option>
                    </select>
                    {pay.provider==='crypto' && (
                      <select className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" value={pay.symbol} onChange={e=>setPay(s=>({...s, symbol:e.target.value}))}>
                        <option value="USDT">USDT</option>
                        <option value="SOL">SOL</option>
                      </select>
                    )}
                    <button className="btn-primary" onClick={oneClickPay}>一键下单并支付</button>
                  </>
                )}
                {dossier.msg && <span className="text-xs opacity-70">{dossier.msg}</span>}
              </div>
              {dossier.content && (
                <div className="bg-gradient-to-br from-black/50 to-cyan-900/20 rounded-xl border border-cyan-300/20">
                  <div className="px-3 py-2 border-b border-cyan-300/10 flex items-center justify-between">
                    <div className="text-sm opacity-80">档案预览</div>
                    <button className="btn-primary" onClick={()=>{
                      const dlg = document.getElementById('dlg-dossier');
                      if (dlg) dlg.showModal();
                    }}>全屏阅读</button>
                  </div>
                  <div className="p-3 max-h-[240px] overflow-auto text-xs whitespace-pre-wrap">{dossier.content}</div>
                </div>
              )}
              <dialog id="dlg-dossier" className="backdrop:bg-black/60 rounded-xl">
                <div className="cyber-card p-4 max-w-4xl mx-auto">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-lg">命理档案</div>
                    <form method="dialog"><button className="btn-primary">关闭</button></form>
                  </div>
                  <div className="text-sm opacity-70 mb-2">温馨提示：档案已锁定为只读版本，如需覆盖请点击“生成档案”进行重算。</div>
                  <div className="prose prose-invert max-h-[60vh] overflow-auto text-sm whitespace-pre-wrap">{dossier.content}</div>
                </div>
              </dialog>
            </div>
            <div>
              <div className="text-cyan-200 mb-1">{t('result.raw')}</div>
              <pre className="text-xs bg-black/40 p-3 rounded border border-cyan-300/10 overflow-auto max-h-[220px]">{(data.raw||[]).join('\n')}</pre>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
