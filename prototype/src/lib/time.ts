export function isoNow() {
  return new Date().toISOString()
}

export function todayAt(h: number, m: number) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

export function fmtTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

export function groupSlot(iso: string) {
  const h = new Date(iso).getHours()
  if (h < 11) return '早'
  if (h < 16) return '中'
  if (h < 21) return '晚'
  return '睡前'
}

export function isoDateToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export function fmtDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function fmtDateTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

