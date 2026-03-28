import React, { useEffect, useRef } from 'react'

export default function DynamicBackground({ className='' }){
  const ref = useRef(null)
  useEffect(()=>{
    const c = ref.current; if (!c) return
    const ctx = c.getContext('2d')
    let raf
    const dpr = window.devicePixelRatio || 1
    const resize = ()=>{ c.width = c.clientWidth*dpr; c.height = c.clientHeight*dpr }
    const particles = Array.from({length: 40}).map(()=>({ x: Math.random(), y: Math.random(), vx:(Math.random()-.5)/300, vy:(Math.random()-.5)/300 }))
    const loop = ()=>{
      const w=c.width, h=c.height
      ctx.clearRect(0,0,w,h)
      ctx.save(); ctx.globalAlpha=.6
      particles.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy; if(p.x<0||p.x>1) p.vx*=-1; if(p.y<0||p.y>1) p.vy*=-1
        const x=p.x*w, y=p.y*h
        const r=2*dpr
        const g=ctx.createRadialGradient(x,y,0,x,y,r*4)
        g.addColorStop(0,'rgba(34,211,238,.6)')
        g.addColorStop(1,'rgba(34,211,238,0)')
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*4,0,Math.PI*2); ctx.fill()
      })
      ctx.restore()
      raf=requestAnimationFrame(loop)
    }
    resize(); loop();
    window.addEventListener('resize', resize)
    return ()=>{ cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  },[])
  return <canvas ref={ref} className={`absolute inset-0 -z-10 ${className}`}/>
}


