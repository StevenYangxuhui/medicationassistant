import { useMemo, useState } from 'react'
import { fmtDate, fmtDateTime, fmtTime, groupSlot } from '../../lib/time'
import { speakMedicationReminder } from '../../lib/speech'
import type { Action } from '../../store/state'
import type { DoseEvent, FollowUpItem, State } from '../../store/types'
import { effectiveStatus } from '../../store/rules'
import { Badge, Card, PrimaryButton, SecondaryButton } from '../../components/ui'
import { PatientCareJourney } from './PatientCareJourney'

function newId(prefix: string) {
  try {
    return `${prefix}-${crypto.randomUUID()}`
  } catch {
    return `${prefix}-${Date.now()}`
  }
}

function rowAccent(effective: ReturnType<typeof effectiveStatus>) {
  if (effective === '已服用' || effective === '已介入') return 'border-l-4 border-l-emerald-400'
  if (effective === '不确定' || effective === '跳过') return 'border-l-4 border-l-amber-400'
  return 'border-l-4 border-l-sky-400'
}

export const defaultPatientHomeSections = {
  journey: true,
  rxList: true,
  medsReceived: true,
  greeting: true,
  planSummary: true,
  followUps: true,
  todayList: true,
} as const

export type PatientHomeSections = Partial<{ [K in keyof typeof defaultPatientHomeSections]: boolean }>

export function PatientHome({
  state,
  enriched,
  onOpenEvent,
  onTriggerReminderDemo,
  dispatch,
  pushUndo,
  sections,
}: {
  state: State
  enriched: Array<{ e: DoseEvent; effective: ReturnType<typeof effectiveStatus> }>
  onOpenEvent: (eventId: string) => void
  onTriggerReminderDemo: (eventId: string) => void
  dispatch: React.Dispatch<Action>
  pushUndo: (label: string, undo: () => void) => void
  sections?: PatientHomeSections
}) {
  const sec = { ...defaultPatientHomeSections, ...sections }
  const done = enriched.filter((x) => x.effective === '已服用' || x.effective === '已介入').length

  const nextPending = useMemo(() => {
    const now = new Date()
    return (
      enriched.find((x) => x.effective === '未确认' && new Date(x.e.scheduledAt).getTime() <= now.getTime()) ??
      enriched.find((x) => x.effective === '未确认')
    )?.e
  }, [enriched])

  const groups = useMemo(() => {
    return enriched.reduce<Record<string, typeof enriched>>((acc, x) => {
      const k = groupSlot(x.e.scheduledAt)
      acc[k] ||= []
      acc[k].push(x)
      return acc
    }, {})
  }, [enriched])

  const planMeds = useMemo(() => {
    if (state.rxMedications.length) {
      return state.rxMedications.map((m) => [m.displayName, m.doseText] as [string, string])
    }
    const m = new Map<string, string>()
    for (const { e } of enriched) {
      if (!m.has(e.medName)) m.set(e.medName, e.doseText)
    }
    return [...m.entries()]
  }, [enriched, state.rxMedications])

  const phone = state.settings.caregiverPhone.trim()

  const medicationHint =
    done === enriched.length && enriched.length > 0
      ? '今天的用药如果你都已确认完成，可以把这一步标为「已完成」，我们再去看看续方与复诊。'
      : '下方是今天的用药时间清单。你只要按顺序点进去确认就好，不必一次做完。'

  const sortedFollowUps = useMemo(() => {
    return [...state.followUps].sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
  }, [state.followUps])

  const [fuTitle, setFuTitle] = useState('社区复诊')
  const [fuDue, setFuDue] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    return d.toISOString().slice(0, 10)
  })
  const [fuPlace, setFuPlace] = useState('')
  const [fuNote, setFuNote] = useState('')

  const addFollowUp = () => {
    const item: FollowUpItem = {
      id: newId('fu'),
      title: fuTitle.trim() || '复诊提醒',
      dueAt: new Date(`${fuDue}T09:00:00`).toISOString(),
      place: fuPlace.trim() || undefined,
      note: fuNote.trim() || undefined,
      completed: false,
    }
    const prev = state.followUps
    dispatch({ type: 'ADD_FOLLOW_UP', item })
    pushUndo('已添加复诊提醒', () => dispatch({ type: 'RESTORE_FOLLOW_UPS', items: prev }))
  }

  const toggleFollowUpDone = (x: FollowUpItem) => {
    const prevDone = x.completed
    dispatch({ type: 'PATCH_FOLLOW_UP', id: x.id, patch: { completed: !x.completed } })
    pushUndo(prevDone ? '已恢复复诊提醒为未完成' : '已撤销：完成复诊', () =>
      dispatch({ type: 'PATCH_FOLLOW_UP', id: x.id, patch: { completed: prevDone } }),
    )
  }

  return (
    <div className="space-y-4">
      {sec.journey ? (
        <PatientCareJourney
          journey={state.journey}
          consult={state.consult}
          purchase={state.purchase}
          dispatch={dispatch}
          pushUndo={pushUndo}
          medicationHint={medicationHint}
        />
      ) : null}

      {sec.rxList ? (
      <Card title="用药清单（给老人看 · 大字版）">
        <div className="space-y-3 text-base leading-relaxed text-zinc-700">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            对应 PRD：线上复诊后自动解析处方，生成「给患者看」的极简清单（演示数据）。
          </div>
          <ul className="space-y-4">
            {state.rxMedications.map((m) => (
              <li key={m.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="text-2xl font-semibold leading-snug text-zinc-900">{m.displayName}</div>
                <div className="mt-3 text-lg text-zinc-800">
                  单次 {m.doseText} · {m.timeLabels}
                </div>
                <div className="mt-2 text-base text-zinc-700">服用方式：{m.howToTake}</div>
                {m.courseDays ? <div className="mt-2 text-base text-zinc-700">疗程参考：约 {m.courseDays} 天（以医生说明为准）</div> : null}
                {m.rxValidUntil ? <div className="mt-2 text-base text-zinc-600">处方有效期至：{fmtDate(m.rxValidUntil)}</div> : null}
              </li>
            ))}
          </ul>
        </div>
      </Card>
      ) : null}

      {sec.medsReceived ? (
      <Card title="购药确认：药品有没有送达到家？">
        <div className="space-y-4 text-base leading-relaxed text-zinc-700">
          <div>对应 PRD：药品送达后确认「已就位」，再进入更安心的用药提醒节奏（此处为演示状态，不是医疗结论）。</div>
          {!state.medsReceivedConfirmed ? (
            <PrimaryButton
              tone="green"
              onClick={() => {
                const prev = state.medsReceivedConfirmed
                dispatch({ type: 'SET_MEDS_RECEIVED_CONFIRMED', value: true })
                pushUndo('已确认药品就位', () => dispatch({ type: 'SET_MEDS_RECEIVED_CONFIRMED', value: prev }))
              }}
            >
              我确认药品已收到并就位
            </PrimaryButton>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-base text-emerald-950">你已确认：药品已就位（演示）。</div>
              <SecondaryButton
                onClick={() => {
                  const prev = state.medsReceivedConfirmed
                  dispatch({ type: 'SET_MEDS_RECEIVED_CONFIRMED', value: false })
                  pushUndo('已撤销：药品就位确认', () => dispatch({ type: 'SET_MEDS_RECEIVED_CONFIRMED', value: prev }))
                }}
              >
                撤销刚才的确认
              </SecondaryButton>
            </div>
          )}
        </div>
      </Card>
      ) : null}

      {sec.greeting ? (
      <Card title={`你好，${state.patientName}`}>
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-zinc-900">
                今日用药进度：<span className="text-sky-800">{done}</span> / {enriched.length} 次
              </div>
              <div className="mt-2 text-base leading-relaxed text-zinc-700">
                你只要按页面一步步来就好。我们会尽量少打扰你；需要时，也会温和地请家属一起确认。
              </div>
            </div>
            <Badge tone={done === enriched.length ? 'good' : 'neutral'}>今天</Badge>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <PrimaryButton
              tone="green"
              disabled={!phone}
              onClick={() => {
                if (!phone) return
                window.location.href = `tel:${phone}`
              }}
            >
              一键联系家属
            </PrimaryButton>
            <SecondaryButton
              onClick={() => {
                const prev = state.settings.patientSimpleMode
                dispatch({ type: 'PATCH_SETTINGS', patch: { patientSimpleMode: true } })
                pushUndo('已开启极简首页', () => dispatch({ type: 'PATCH_SETTINGS', patch: { patientSimpleMode: prev } }))
              }}
            >
              开启极简首页（两个大按钮）
            </SecondaryButton>
          </div>
          {!phone ? <div className="text-base text-zinc-600">提示：请家属在「家属端」填写联系电话后，再使用一键拨号。</div> : null}

          {nextPending ? (
            <SecondaryButton
              onClick={() => {
                const e = nextPending
                speakMedicationReminder(`到时间了：${e.medName}，剂量${e.doseText}。${e.howToTake ? `服用方式：${e.howToTake}。` : ''}`)
              }}
            >
              试听下一次用药语音（本机播报）
            </SecondaryButton>
          ) : null}

          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-base leading-relaxed text-zinc-700">
            如果你不确定有没有吃过药，点「我不确定」就好。你不用解释，也不用觉得麻烦别人。
          </div>

          <div className="grid grid-cols-1 gap-3">
            <PrimaryButton
              tone="blue"
              disabled={!nextPending}
              onClick={() => {
                if (!nextPending) return
                onOpenEvent(nextPending.id)
              }}
            >
              {nextPending ? '开始确认下一次用药' : '今天都确认完成了'}
            </PrimaryButton>

            <SecondaryButton
              onClick={() => {
                if (!nextPending) return
                onTriggerReminderDemo(nextPending.id)
              }}
              disabled={!nextPending}
            >
              演示：到点时我会怎么提醒你
            </SecondaryButton>
          </div>
        </div>
      </Card>
      ) : null}

      {sec.planSummary ? (
      <Card title="用药计划摘要（来自今日任务）">
        <div className="space-y-3 text-base leading-relaxed text-zinc-700">
          <div>这里把今天的药名汇总在一起，方便你对照药盒（仅为执行提醒，不替代医嘱）。</div>
          <ul className="space-y-3">
            {planMeds.map(([name, dose]) => (
              <li key={name} className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm">
                <div className="text-lg font-semibold text-zinc-900">{name}</div>
                <div className="mt-1 text-base text-zinc-700">单次：{dose}</div>
              </li>
            ))}
          </ul>
        </div>
      </Card>
      ) : null}

      {sec.followUps ? (
      <section id="follow-ups" className="scroll-mt-4">
        <Card title="复诊与续方提醒">
          <div className="space-y-4">
            <div className="text-base leading-relaxed text-zinc-700">
              把复诊时间写下来，就像把门钥匙放在固定位置一样：不是为了催你，是为了让你更安心。
            </div>

            {sortedFollowUps.length ? (
              <div className="space-y-3">
                {sortedFollowUps.map((x) => (
                  <div
                    key={x.id}
                    className={`rounded-2xl border bg-white p-4 shadow-sm ${x.completed ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200'}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="text-lg font-semibold text-zinc-900">{x.title}</div>
                          {x.completed ? (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-base font-medium text-emerald-900">已完成</span>
                          ) : (
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-base font-medium text-amber-950">待安排</span>
                          )}
                        </div>
                        <div className="mt-2 text-base text-zinc-700">{fmtDateTime(x.dueAt)}</div>
                        {x.place ? <div className="mt-1 text-base text-zinc-700">地点：{x.place}</div> : null}
                        {x.note ? <div className="mt-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-base text-zinc-800">{x.note}</div> : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFollowUpDone(x)}
                        className="min-h-12 w-full rounded-2xl border border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98] sm:w-auto"
                      >
                        {x.completed ? '标记为未完成' : '我已完成这次复诊安排'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-base text-zinc-700">当前还没有复诊提醒，你可以在下方添加一条。</div>
            )}

            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="text-base font-semibold text-zinc-900">添加一条提醒</div>
              <div className="mt-4 grid grid-cols-1 gap-3">
                <label className="grid gap-2 text-base text-zinc-800">
                  <span className="text-zinc-700">标题</span>
                  <input
                    value={fuTitle}
                    onChange={(e) => setFuTitle(e.target.value)}
                    className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-base outline-none focus:border-sky-300"
                    placeholder="例如：内分泌科复诊"
                  />
                </label>
                <label className="grid gap-2 text-base text-zinc-800">
                  <span className="text-zinc-700">日期</span>
                  <input
                    type="date"
                    value={fuDue}
                    onChange={(e) => setFuDue(e.target.value)}
                    className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-base outline-none focus:border-sky-300"
                  />
                </label>
                <label className="grid gap-2 text-base text-zinc-800">
                  <span className="text-zinc-700">地点（可选）</span>
                  <input
                    value={fuPlace}
                    onChange={(e) => setFuPlace(e.target.value)}
                    className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-base outline-none focus:border-sky-300"
                    placeholder="例如：××医院门诊楼"
                  />
                </label>
                <label className="grid gap-2 text-base text-zinc-800">
                  <span className="text-zinc-700">备忘（可选）</span>
                  <textarea
                    value={fuNote}
                    onChange={(e) => setFuNote(e.target.value)}
                    rows={3}
                    className="w-full rounded-2xl border border-zinc-200 bg-white p-4 text-base outline-none focus:border-sky-300"
                    placeholder="例如：带上化验单；提前挂号……"
                  />
                </label>
                <PrimaryButton tone="green" onClick={addFollowUp}>
                  保存提醒
                </PrimaryButton>
              </div>
            </div>
          </div>
        </Card>
      </section>
      ) : null}

      {sec.todayList ? (
      <section aria-label="今日用药一览">
        <div className="px-1">
          <div className="text-lg font-semibold text-zinc-900">今日用药一览</div>
          <div className="mt-2 text-base text-zinc-700">点一条任务进入确认页。时间、药名和状态都在这里，字号更大、更好点。</div>
        </div>

        <div className="mt-4 space-y-4">
          {Object.entries(groups).map(([slot, items]) => (
            <Card key={slot} title={`${slot}间 · 共 ${items.length} 次`}>
              <div className="space-y-4">
                {items.map(({ e, effective }) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onOpenEvent(e.id)}
                    className={`w-full rounded-2xl border border-zinc-200 bg-white px-5 py-5 text-left shadow-sm transition hover:bg-zinc-50 active:scale-[0.98] ${rowAccent(effective)}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="text-xl font-semibold leading-snug text-zinc-900">{e.medName}</div>
                        <div className="mt-3 space-y-1 text-base leading-relaxed text-zinc-700">
                          <div>
                            <span className="font-medium text-zinc-800">剂量：</span>
                            {e.doseText}
                          </div>
                          <div>
                            <span className="font-medium text-zinc-800">计划时间：</span>
                            {fmtTime(e.scheduledAt)}
                            {effective === '稍后' && e.snoozedUntil ? `（稍后到 ${fmtTime(e.snoozedUntil)}）` : ''}
                            {effective === '跳过' && e.skipReason ? `（跳过原因：${e.skipReason}）` : ''}
                          </div>
                        </div>
                      </div>
                      <Badge tone={effective === '已服用' || effective === '已介入' ? 'good' : effective === '不确定' || effective === '跳过' ? 'warn' : 'neutral'}>
                        {effective}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>
      ) : null}
    </div>
  )
}
