import { fmtTime } from '../../lib/time'
import { speakMedicationReminder } from '../../lib/speech'
import type { Action } from '../../store/state'
import type { DoseEvent, State } from '../../store/types'
import { effectiveStatus } from '../../store/rules'
import { Card, PrimaryButton, SecondaryButton } from '../../components/ui'

export function PatientSimpleHome({
  state,
  enriched,
  dispatch,
  pushUndo,
}: {
  state: State
  enriched: Array<{ e: DoseEvent; effective: ReturnType<typeof effectiveStatus> }>
  dispatch: React.Dispatch<Action>
  pushUndo: (label: string, undo: () => void) => void
}) {
  const now = new Date()
  const next =
    enriched.find((x) => x.effective === '未确认' && new Date(x.e.scheduledAt).getTime() <= now.getTime()) ??
    enriched.find((x) => x.effective === '未确认')

  const phone = state.settings.caregiverPhone.trim()

  const callCaregiver = () => {
    if (!phone) return
    window.location.href = `tel:${phone}`
  }

  const onTaken = (ev: DoseEvent) => {
    const prev = { ...ev }
    dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '已服用', snoozedUntil: undefined } })
    pushUndo('已标记：已服用', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
  }

  const onSnooze = (ev: DoseEvent) => {
    const prev = { ...ev }
    const until = new Date(Date.now() + 20 * 60 * 1000).toISOString()
    dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '稍后', snoozedUntil: until } })
    pushUndo('已标记：稍后提醒', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
  }

  return (
    <div className="space-y-4">
      <Card title="极简首页（更适合一眼看懂）">
        <div className="space-y-4 text-base leading-relaxed text-zinc-700">
          <div>这一页只保留最关键的两个按钮。需要更多选择（例如“我不确定”）时，可以切换到完整首页。</div>
          <SecondaryButton
            onClick={() => {
              const prev = state.settings.patientSimpleMode
              dispatch({ type: 'PATCH_SETTINGS', patch: { patientSimpleMode: false } })
              pushUndo('已切换回完整首页', () => dispatch({ type: 'PATCH_SETTINGS', patch: { patientSimpleMode: prev } }))
            }}
          >
            切换到完整首页
          </SecondaryButton>
        </div>
      </Card>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        {!next ? (
          <div className="text-xl font-semibold text-zinc-900">太好了，当前没有需要马上确认的药。</div>
        ) : (
          <div className="space-y-5">
            <div className="text-base font-semibold text-zinc-700">现在最需要你确认的一次</div>
            <div className="text-2xl font-semibold leading-snug text-zinc-900">{next.e.medName}</div>
            <div className="text-lg text-zinc-800">
              <div>剂量：{next.e.doseText}</div>
              <div className="mt-2">时间：{fmtTime(next.e.scheduledAt)}</div>
              {next.e.howToTake ? <div className="mt-2">方式：{next.e.howToTake}</div> : null}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <PrimaryButton tone="blue" className="min-h-14 text-lg" onClick={() => onTaken(next.e)}>
                我已服用
              </PrimaryButton>
              <SecondaryButton className="min-h-14 text-lg" onClick={() => onSnooze(next.e)}>
                稍后再服（20 分钟）
              </SecondaryButton>
            </div>

            <SecondaryButton
              onClick={() => {
                const text = `到时间了：${next.e.medName}，剂量${next.e.doseText}。${next.e.howToTake ? `服用方式：${next.e.howToTake}。` : ''}`
                speakMedicationReminder(text)
              }}
            >
              试听语音提醒（本机播报）
            </SecondaryButton>
          </div>
        )}
      </section>

      <PrimaryButton
        tone="green"
        className="min-h-14 text-lg"
        disabled={!phone}
        onClick={callCaregiver}
      >
        一键联系家属
      </PrimaryButton>
      {!phone ? <div className="text-base text-zinc-600">请让家属在「家属端」填写联系电话，再使用一键拨号。</div> : null}
    </div>
  )
}
