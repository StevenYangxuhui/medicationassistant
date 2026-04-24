import { useMemo } from 'react'
import type { Action } from '../../store/state'
import type { DoseEvent, State } from '../../store/types'
import { effectiveStatus } from '../../store/rules'
import { PatientEvent } from './PatientEvent'
import { PatientHome, type PatientHomeSections } from './PatientHome'
import { PatientSimpleHome } from './PatientSimpleHome'

export function PatientFlow({
  state,
  enriched,
  activeEventId,
  setActiveEventId,
  dispatch,
  pushUndo,
  onAskCaregiverConfirm,
  onTriggerReminderDemo,
  homeSections,
}: {
  state: State
  enriched: Array<{ e: DoseEvent; effective: ReturnType<typeof effectiveStatus>; alert: boolean }>
  activeEventId: string | null
  setActiveEventId: (id: string | null) => void
  dispatch: React.Dispatch<Action>
  pushUndo: (label: string, undo: () => void) => void
  onAskCaregiverConfirm: (eventId: string) => void
  onTriggerReminderDemo: (eventId: string) => void
  homeSections?: PatientHomeSections
}) {
  const eventsById = useMemo(() => new Map(state.events.map((e) => [e.id, e])), [state.events])

  if (activeEventId) {
    const ev = eventsById.get(activeEventId)
    if (!ev) {
      setActiveEventId(null)
      return null
    }

    return (
      <PatientEvent
        event={ev}
        onBack={() => setActiveEventId(null)}
        onMarkTaken={() => {
          const prev = { ...ev }
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '已服用', snoozedUntil: undefined } })
          pushUndo('已标记：已服用', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setActiveEventId(null)
        }}
        onSnooze20={() => {
          const prev = { ...ev }
          const until = new Date(Date.now() + 20 * 60 * 1000).toISOString()
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '稍后', snoozedUntil: until } })
          pushUndo('已标记：稍后提醒', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setActiveEventId(null)
        }}
        onUncertain={() => {
          const prev = { ...ev }
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '不确定' } })
          pushUndo('已标记：我不确定', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
        }}
        onSkip={(reason) => {
          const prev = { ...ev }
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '跳过', skipReason: reason, snoozedUntil: undefined } })
          pushUndo('已标记：今天跳过', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setActiveEventId(null)
        }}
        onAskCaregiverConfirm={() => onAskCaregiverConfirm(ev.id)}
      />
    )
  }

  if (state.settings.patientSimpleMode) {
    return <PatientSimpleHome state={state} enriched={enriched} dispatch={dispatch} pushUndo={pushUndo} />
  }

  return (
    <PatientHome
      state={state}
      enriched={enriched}
      onOpenEvent={(id) => setActiveEventId(id)}
      onTriggerReminderDemo={(id) => onTriggerReminderDemo(id)}
      dispatch={dispatch}
      pushUndo={pushUndo}
      sections={homeSections}
    />
  )
}

