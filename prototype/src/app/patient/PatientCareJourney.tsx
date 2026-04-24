import { useEffect, useMemo, useState } from 'react'
import { fmtDate } from '../../lib/time'
import { Card, PrimaryButton, SecondaryButton } from '../../components/ui'
import type { Action } from '../../store/state'
import type { CareJourney, ConsultSnap, JourneyStepId, JourneyStepStatus, PurchaseSnap } from '../../store/types'

const STEP_ORDER: JourneyStepId[] = ['consult', 'purchase', 'medication', 'refill']

const STEP_LABEL: Record<JourneyStepId, string> = {
  consult: '问诊',
  purchase: '购药',
  medication: '用药',
  refill: '续方',
}

function focusStep(journey: CareJourney): JourneyStepId {
  for (const id of STEP_ORDER) {
    if (journey[id] !== '已完成') return id
  }
  return 'refill'
}

function pillClass(step: JourneyStepId, journey: CareJourney, focus: JourneyStepId) {
  const st = journey[step]
  const isFocus = step === focus && st !== '已完成'
  if (st === '已完成') return 'border-emerald-200 bg-emerald-50 text-emerald-900'
  if (isFocus) return 'border-sky-300 bg-sky-50 text-sky-950'
  return 'border-zinc-200 bg-white text-zinc-800'
}

export function PatientCareJourney({
  journey,
  consult,
  purchase,
  dispatch,
  pushUndo,
  medicationHint,
}: {
  journey: CareJourney
  consult: ConsultSnap
  purchase: PurchaseSnap
  dispatch: React.Dispatch<Action>
  pushUndo: (label: string, undo: () => void) => void
  medicationHint: string
}) {
  const focus = useMemo(() => focusStep(journey), [journey])
  const [draftNote, setDraftNote] = useState(consult.note)

  useEffect(() => {
    setDraftNote(consult.note)
  }, [consult.note])

  const setStep = (step: JourneyStepId, status: JourneyStepStatus, label: string) => {
    const prev = { ...journey }
    dispatch({ type: 'SET_JOURNEY_STEP', step, status })
    pushUndo(label, () => dispatch({ type: 'SET_JOURNEY', journey: prev }))
  }

  const togglePurchase = (key: 'hasPrescription' | 'medsAtHome' | 'understoodHowToTake', label: string) => {
    const prev = { ...purchase }
    dispatch({ type: 'UPDATE_PURCHASE', patch: { [key]: !purchase[key] } })
    pushUndo(label, () => dispatch({ type: 'UPDATE_PURCHASE', patch: { [key]: prev[key] } }))
  }

  const scrollToFollowUps = () => {
    document.getElementById('follow-ups')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <Card title="连贯服务：问诊 → 购药 → 用药 → 续方">
      <div className="space-y-4">
        <div className="text-base leading-relaxed text-zinc-700">
          你可以按自己的节奏推进。每一步都不需要一次做完，我们更在意你是否感到安心、清楚下一步。
        </div>

        <div className="flex flex-wrap gap-3">
          {STEP_ORDER.map((step) => (
            <div
              key={step}
              className={`inline-flex min-h-12 items-center rounded-2xl border px-4 py-2 text-base font-semibold shadow-sm ${pillClass(step, journey, focus)}`}
            >
              {STEP_LABEL[step]} · {journey[step]}
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-base leading-relaxed text-zinc-800">
          <div className="text-lg font-semibold text-zinc-900">当前更建议你关注：{STEP_LABEL[focus]}</div>
          <div className="mt-2 text-zinc-700">
            {focus === 'consult' ? '把医生的嘱咐记下来，后面购药和用药会更踏实。' : null}
            {focus === 'purchase' ? '确认药已拿到、放在固定位置，并知道自己该怎么吃。' : null}
            {focus === 'medication' ? medicationHint : null}
            {focus === 'refill' ? '把复诊/续方时间记清楚，避免断药。下方可以添加提醒。' : null}
          </div>
        </div>

        {focus === 'consult' ? (
          <div className="space-y-3">
            <div className="text-base font-semibold text-zinc-900">问诊备忘（可选）</div>
            <textarea
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              rows={4}
              className="w-full rounded-2xl border border-zinc-200 bg-white p-4 text-base leading-relaxed text-zinc-900 shadow-sm outline-none focus:border-sky-300"
              placeholder="例如：医生说要饭后吃；下次复查要带化验单……"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex min-h-12 flex-1 items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 text-base text-zinc-900 shadow-sm">
                <span className="shrink-0 text-zinc-700">最近一次问诊日期</span>
                <input
                  type="date"
                  className="min-h-12 flex-1 rounded-xl border border-zinc-200 bg-white px-3 text-base outline-none focus:border-sky-300"
                  value={consult.lastVisitAt ? consult.lastVisitAt.slice(0, 10) : ''}
                  onChange={(e) => {
                    const v = e.target.value
                    const prev = consult.lastVisitAt
                    dispatch({ type: 'UPDATE_CONSULT', patch: { lastVisitAt: v ? new Date(`${v}T00:00:00`).toISOString() : undefined } })
                    pushUndo('已更新问诊日期', () => dispatch({ type: 'UPDATE_CONSULT', patch: { lastVisitAt: prev } }))
                  }}
                />
              </label>
            </div>
            <SecondaryButton
              onClick={() => {
                const prev = { ...consult, note: consult.note }
                dispatch({ type: 'UPDATE_CONSULT', patch: { note: draftNote } })
                pushUndo('已保存问诊备忘', () => dispatch({ type: 'UPDATE_CONSULT', patch: { note: prev.note } }))
              }}
            >
              保存备忘（30 秒内可撤销）
            </SecondaryButton>
            <PrimaryButton
              tone="green"
              disabled={journey.consult === '已完成'}
              onClick={() => setStep('consult', '已完成', '已标记：问诊完成')}
            >
              这一步我先记好了
            </PrimaryButton>
          </div>
        ) : null}

        {focus === 'purchase' ? (
          <div className="space-y-3">
            <div className="text-base font-semibold text-zinc-900">购药核对（点一下就能勾选）</div>
            <div className="grid grid-cols-1 gap-3">
              {(
                [
                  ['hasPrescription', '我已拿到医生开的药或处方要点', purchase.hasPrescription],
                  ['medsAtHome', '药已经带回家，并放在固定、好找的位置', purchase.medsAtHome],
                  ['understoodHowToTake', '我清楚每种药大致怎么吃（时间/饭前饭后）', purchase.understoodHowToTake],
                ] as const
              ).map(([key, label, checked]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePurchase(key, `已更新：${label.slice(0, 8)}…`)}
                  className={`min-h-14 rounded-2xl border px-5 py-4 text-left text-base font-medium shadow-sm transition active:scale-[0.98] ${
                    checked ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  <span className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-base">
                    {checked ? '✓' : ''}
                  </span>
                  {label}
                </button>
              ))}
            </div>
            <PrimaryButton
              tone="green"
              disabled={journey.purchase === '已完成'}
              onClick={() => setStep('purchase', '已完成', '已标记：购药完成')}
            >
              购药相关我先理清了
            </PrimaryButton>
          </div>
        ) : null}

        {focus === 'medication' ? (
          <div className="space-y-3">
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-base leading-relaxed text-sky-950">
              用药这一步不用着急“打卡给别人看”。你只要按下面的时间，一次次确认就好。
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SecondaryButton onClick={() => setStep('medication', '进行中', '已标记：用药进行中')}>我还在按计划用药</SecondaryButton>
              <PrimaryButton tone="blue" onClick={() => setStep('medication', '已完成', '已标记：用药完成（今日）')}>
                今天用药安排我已清楚
              </PrimaryButton>
            </div>
          </div>
        ) : null}

        {focus === 'refill' ? (
          <div className="space-y-3">
            <div className="text-base leading-relaxed text-zinc-700">
              续方与复诊是为了不断药、让医生了解你的变化。你可以先把时间记下来，我们会用温和的方式提醒你。
            </div>
            <SecondaryButton onClick={scrollToFollowUps}>去添加/查看复诊提醒</SecondaryButton>
            <PrimaryButton tone="green" disabled={journey.refill === '已完成'} onClick={() => setStep('refill', '已完成', '已标记：续方安排已记录')}>
              复诊/续方时间我已记好
            </PrimaryButton>
          </div>
        ) : null}

        <details className="rounded-2xl border border-zinc-200 bg-white p-4">
          <summary className="cursor-pointer text-base font-semibold text-zinc-900">我想调整某一步的进度</summary>
          <div className="mt-4 space-y-3 text-base text-zinc-700">
            <div className="text-zinc-600">如果你点错了，也可以用页面底部的撤销条回退 30 秒内的关键操作。</div>
            <div className="grid grid-cols-1 gap-3">
              {STEP_ORDER.map((step) => (
                <div key={step} className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="font-semibold text-zinc-900">{STEP_LABEL[step]}</div>
                  <div className="flex flex-wrap gap-2">
                    {(['未开始', '进行中', '已完成'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          const label = `已调整：${STEP_LABEL[step]} → ${st}`
                          setStep(step, st, label)
                        }}
                        className={`min-h-12 rounded-2xl border px-4 text-base font-medium shadow-sm transition active:scale-[0.98] ${
                          journey[step] === st ? 'border-sky-300 bg-sky-50 text-sky-950' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </details>

        {consult.lastVisitAt ? (
          <div className="text-base text-zinc-600">最近一次问诊记录：{fmtDate(consult.lastVisitAt)}</div>
        ) : null}
      </div>
    </Card>
  )
}
