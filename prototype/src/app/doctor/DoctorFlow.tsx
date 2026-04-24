import type { Action } from '../../store/state'
import type { State } from '../../store/types'
import { DoctorHome, type DoctorHomeSections } from './DoctorHome'

export function DoctorFlow({
  state,
  dispatch,
  sections,
}: {
  state: State
  dispatch: React.Dispatch<Action>
  sections?: DoctorHomeSections
}) {
  return <DoctorHome state={state} dispatch={dispatch} sections={sections} />
}
