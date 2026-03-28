import { useAuth } from './useAuth'

export function useFeatures(){
  const { user } = useAuth()
  const role = user?.role || 'free'
  const trial = user?.trial || null
  const aiEngines = user?.ai_engines || ['spark']
  const isGoldPlus = ['gold','diamond','supreme','admin'].includes(role)
  const can = (feat) => {
    if (trial && trial.ai_disabled && feat.startsWith('ai_')) return false
    // 简化：根据角色粗略判断；更精细可从后端返回 features 列表
    const map = {
      bazi_compute: true,
      ai_yearly: true,
      ai_summarize: role !== 'free',
      ai_finance: isGoldPlus,
      fengshui_text: isGoldPlus,
      fengshui_image: isGoldPlus,
      automation: role !== 'free',
      admin: role === 'admin',
    }
    return !!map[feat]
  }
  return { role, trial, aiEngines, can, isGoldPlus }
}


