import React from 'react'

const MAP = {
  free: { text: 'Free', cls: 'bg-gray-600/50 text-gray-200 border-gray-400/30' },
  gold: { text: 'GOLD', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/30' },
  diamond: { text: 'DIAMOND', cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30' },
  supreme: { text: 'SUPREME', cls: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/30' },
  admin: { text: 'ADMIN', cls: 'bg-red-500/20 text-red-300 border-red-400/30' },
}

export default function Badge({ role='free' }){
  const d = MAP[role] || MAP.free
  return (
    <span className={`px-2 py-0.5 rounded border text-xs tracking-wide ${d.cls}`}>{d.text}</span>
  )
}


