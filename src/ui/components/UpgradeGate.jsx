import React, { useState } from 'react'
import { useFeatures } from '../hooks/useFeatures'
import Modal from './Modal'

export default function UpgradeGate({ feature, onAllowed, children, title='升级会员', tip='当前功能需要更高等级会员。' }){
  const { can, trial } = useFeatures()
  const [open, setOpen] = useState(false)
  const blockedByTrial = trial?.ai_disabled && String(feature||'').startsWith('ai_')
  const allowed = can(feature) && !blockedByTrial
  const onClick = ()=>{ if (allowed) onAllowed && onAllowed(); else setOpen(true) }
  return (
    <>
      {typeof children === 'function' ? children({ onClick, allowed }) : React.cloneElement(children, { onClick })}
      <Modal open={open} onClose={()=>setOpen(false)} title={title}>
        <div>{tip}</div>
        <div className="mt-2 text-xs opacity-70">前往商城购买对应会员产品以解锁更多功能。</div>
        <div className="mt-3"><a href="#/shop" className="btn-primary">前往商城</a></div>
      </Modal>
    </>
  )
}


