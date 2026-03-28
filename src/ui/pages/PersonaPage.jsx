import React, { useState } from 'react'
import { api } from '../api'

export default function PersonaPage(){
  const [f, setF] = useState({ style:'专业严谨', tone:'克制', likes:'' })
  const [msg, setMsg] = useState('')
  const [snippet, setSnippet] = useState('')
  const onChange = k => e => setF(s=>({ ...s, [k]: e.target.value }))
  const save = async () => { try{ await api.setPersona(f); setMsg('已保存') }catch(e){ setMsg(String(e)) } }
  const genSnippet = () => {
    const code = `// 简易网页脚本：选中文本 -> 发送到本系统AI总结\nasync function summarizeSelection(){\n  const token = localStorage.getItem('token');\n  const sel = window.getSelection().toString();\n  if(!sel){ alert('请先选择网页中的一段文字'); return }\n  const res = await fetch('/api/ai/summarize', {\n    method:'POST', headers:{ 'Content-Type':'application/json', ...(token?{Authorization:'Bearer '+token}:{}) },\n    body: JSON.stringify({ content: sel })\n  });\n  const data = await res.json();\n  alert(data.result)\n}\n// 可绑定至浏览器插件按钮或书签脚本`
    setSnippet(code)
  }
  return (
    <div>
      <div className="cyber-card p-6 max-w-xl">
        <div className="text-lg mb-3">命理智能体 Persona</div>
        <div className="grid grid-cols-2 gap-3">
          <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="风格" value={f.style} onChange={onChange('style')} />
          <input className="px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="口吻" value={f.tone} onChange={onChange('tone')} />
          <input className="col-span-2 px-3 py-2 bg-black/40 border border-cyan-300/20 rounded" placeholder="偏好/爱好" value={f.likes} onChange={onChange('likes')} />
        </div>
        <div className="mt-3"><button className="btn-primary" onClick={save}>保存</button></div>
        {msg && <div className="mt-2 text-cyan-200 text-sm">{msg}</div>}
      </div>
      <div className="cyber-card p-6 mt-4">
        <div className="text-lg mb-3">浏览器插件/JS SDK 简易示例</div>
        <div className="opacity-80 text-sm mb-2">选中文本发送至 /api/ai/summarize，结合Persona返回建议。</div>
        <button className="btn-primary" onClick={genSnippet}>生成示例代码</button>
        {snippet && <pre className="text-xs bg-black/40 p-3 rounded border border-cyan-300/10 overflow-auto mt-3">{snippet}</pre>}
      </div>
    </div>
  )
}
