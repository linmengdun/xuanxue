import React from 'react'

const MAP = {
  free: 'ring-gray-400/30',
  gold: 'ring-amber-400/50',
  diamond: 'ring-cyan-400/50',
  supreme: 'ring-fuchsia-400/50',
  admin: 'ring-red-400/50',
}

export default function AvatarFrame({ role='free', src, letter='', size=36 }){
  const cls = MAP[role] || MAP.free
  return (
    <div className={`inline-flex items-center justify-center rounded-full ring-2 ${cls}`} style={{ width:size, height:size }}>
      {src ? <img alt="avatar" src={src} className="w-full h-full rounded-full"/> : <span className="text-xs opacity-80">{letter || '🙂'}</span>}
    </div>
  )
}


