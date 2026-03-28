import React from 'react'

const MAP = {
  free: 'border-gray-400/30',
  gold: 'border-amber-400/40 shadow-[0_0_20px_rgba(245,197,24,.15)]',
  diamond: 'border-cyan-400/40 shadow-[0_0_24px_rgba(34,211,238,.18)]',
  supreme: 'border-fuchsia-400/40 shadow-[0_0_28px_rgba(217,70,239,.20)]',
  admin: 'border-red-400/40 shadow-[0_0_24px_rgba(248,113,113,.18)]',
}

export default function VipFrame({ role='free', className='', children }){
  const cls = MAP[role] || MAP.free
  return (
    <div className={`rounded-xl border ${cls} ${className}`}>{children}</div>
  )
}


