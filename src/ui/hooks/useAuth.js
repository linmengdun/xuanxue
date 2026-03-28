import { useEffect, useState } from 'react'
import { api, clearToken, isAuthed } from '../api'

export function useAuth(){
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(()=>{
    let mounted = true
    if (isAuthed()){
      api.me().then(u=>{ if(mounted) setUser(u) }).catch(()=>{ clearToken(); if(mounted) setUser(null) }).finally(()=>{ if(mounted) setLoading(false) })
    }else{ setLoading(false) }
    return ()=>{ mounted=false }
  },[])
  const logout = ()=>{ clearToken(); setUser(null) }
  return { user, loading, logout }
}
