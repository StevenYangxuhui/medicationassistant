import type { DoseEvent, DoseStatus, Settings } from './types'

export function isSnoozedActive(e: DoseEvent, now = new Date()) {
  if (e.status !== '稍后') return false
  if (!e.snoozedUntil) return false
  return now.getTime() < new Date(e.snoozedUntil).getTime()
}

export function effectiveStatus(e: DoseEvent, now = new Date()): DoseStatus {
  if (e.status !== '稍后') return e.status
  return isSnoozedActive(e, now) ? '稍后' : '未确认'
}

export function isAlert(e: DoseEvent, settings: Settings, now = new Date()) {
  const st = effectiveStatus(e, now)
  if (st === '不确定') return true
  if (st === '跳过') return true
  if (st === '未确认') {
    const due = new Date(e.scheduledAt).getTime()
    return now.getTime() > due + settings.overdueMinutes * 60 * 1000
  }
  return false
}

