import { effectiveStatus } from '../store/rules'
import type { DoseEvent } from '../store/types'

export type CourseCompliance = {
  total: number
  completed: number
  ratePct: number
  uncertain: number
  skipped: number
  overdueOrPending: number
  interventions: number
}

/** 疗程/周期内依从性统计（原型：基于当前事件列表聚合） */
export function courseCompliance(events: DoseEvent[], now: Date = new Date()): CourseCompliance {
  const total = events.length
  let completed = 0
  let uncertain = 0
  let skipped = 0
  let overdueOrPending = 0
  let interventions = 0

  for (const e of events) {
    const eff = effectiveStatus(e, now)
    if (eff === '已服用' || eff === '已介入') completed += 1
    if (eff === '不确定') uncertain += 1
    if (eff === '跳过') skipped += 1
    if (eff === '未确认' || eff === '稍后') overdueOrPending += 1
    if (e.caregiverMark) interventions += 1
  }

  const ratePct = total ? Math.round((completed / total) * 100) : 0

  return { total, completed, ratePct, uncertain, skipped, overdueOrPending, interventions }
}
