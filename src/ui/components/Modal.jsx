import React from 'react'

export default function Modal({ open, onClose, title, children, actions }){
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
      <div className="relative cyber-card p-5 w-[min(560px,92vw)]">
        <div className="text-lg mb-3">{title}</div>
        <div className="text-sm mb-4 max-h-[50vh] overflow-auto">{children}</div>
        <div className="flex gap-2 justify-end">
          {actions}
        </div>
      </div>
    </div>
  )
}


