import { useMemo } from 'react'
import type { Action } from '../../store/state'
import type { DoseEvent, State } from '../../store/types'
import { effectiveStatus } from '../../store/rules'
import { CaregiverEvent } from './CaregiverEvent'
import { CaregiverHome, type CaregiverHomeSections } from './CaregiverHome'

export function CaregiverFlow({
  state,
  caregiverList,
  alertsCount,
  activeEventId,
  setActiveEventId,
  dispatch,
  pushUndo,
  homeSections,
}: {
  state: State
  caregiverList: Array<{ e: DoseEvent; effective: ReturnType<typeof effectiveStatus>; alert: boolean }>
  alertsCount: number
  activeEventId: string | null
  setActiveEventId: (id: string | null) => void
  dispatch: React.Dispatch<Action>
  pushUndo: (label: string, undo: () => void) => void
  homeSections?: CaregiverHomeSections
}) {
  const eventsById = useMemo(() => new Map(state.events.map((e) => [e.id, e])), [state.events])

  if (activeEventId) {
    const ev = eventsById.get(activeEventId)
    if (!ev) {
      setActiveEventId(null)
      return null
    }

    return (
      <CaregiverEvent
        patientName={state.patientName}
        settings={state.settings}
        event={ev}
        onBack={() => setActiveEventId(null)}
        onProxyMarkTaken={() => {
          const prev = { ...ev }
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '已服用', snoozedUntil: undefined } })
          pushUndo('家属代确认：已服用', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setActiveEventId(null)
        }}
        onRescheduleMinutes={(minutes) => {
          const prev = { ...ev }
          const d = new Date(ev.scheduledAt)
          d.setMinutes(d.getMinutes() + minutes)
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { scheduledAt: d.toISOString() } })
          pushUndo(`已调整提醒时间：+${minutes} 分钟`, () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
        }}
        onCall={() => {
          const p = state.settings.caregiverPhone.trim()
          window.location.href = p ? `tel:${p}` : 'tel:'
        }}
        onConfirmByCall={() => {
          const prev = { ...ev }
          dispatch({
            type: 'UPDATE_EVENT',
            id: ev.id,
            patch: { status: '已介入', caregiverMark: { type: '已通过通话确认', at: new Date().toISOString() } },
          })
          pushUndo('已标记：已通过通话确认', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setActiveEventId(null)
        }}
        onKeepWatch={() => {
          const prev = { ...ev }
          dispatch({
            type: 'UPDATE_EVENT',
            id: ev.id,
            patch: { status: '已介入', caregiverMark: { type: '需要继续关注', at: new Date().toISOString() } },
          })
          pushUndo('已标记：需要继续关注', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setActiveEventId(null)
        }}
      />
    )
  }

  return (
    <CaregiverHome
      state={state}
      alertsCount={alertsCount}
      list={caregiverList}
      onSetOverdue={(v) => dispatch({ type: 'SET_OVERDUE', value: v })}
      onSetVisibility={(v) => dispatch({ type: 'SET_VISIBILITY', value: v })}
      onOpenEvent={(id) => setActiveEventId(id)}
      dispatch={dispatch}
      sections={homeSections}
    />
  )
}

