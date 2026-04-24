import { useState } from 'react'
import { courseCompliance } from '../../lib/compliance'
import { fmtDate } from '../../lib/time'
import type { Action } from '../../store/state'
import type { State } from '../../store/types'
import { Card, PrimaryButton, SecondaryButton } from '../../components/ui'

export const defaultDoctorHomeSections = { overview: true, feedback: true } as const
export type DoctorHomeSections = Partial<{ [K in keyof typeof defaultDoctorHomeSections]: boolean }>

export function DoctorHome({
  state,
  dispatch,
  sections,
}: {
  state: State
  dispatch: React.Dispatch<Action>
  sections?: DoctorHomeSections
}) {
  const sec = { ...defaultDoctorHomeSections, ...sections }
  const s = courseCompliance(state.events, new Date())
  const [helpful, setHelpful] = useState<boolean | undefined>(state.doctorReport.dataHelpful)
  const [note, setNote] = useState(state.doctorReport.note)

  return (
    <div className="space-y-4">
      {sec.overview ? (
      <Card title="医生端 · 复诊数据概要（演示）">
        <div className="space-y-4 text-base leading-relaxed text-zinc-700">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            说明：真实环境可由互联网医院/院内系统同步处方与依从性数据。此处仅聚合原型内的演示数据，不构成诊疗结论。
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="text-base text-zinc-600">用药完成率</div>
              <div className="mt-2 text-2xl font-semibold text-zinc-900">{s.ratePct}%</div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="text-base text-zinc-600">不确定 / 跳过</div>
              <div className="mt-2 text-2xl font-semibold text-zinc-900">
                {s.uncertain} / {s.skipped}
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="text-base text-zinc-600">家属介入次数</div>
              <div className="mt-2 text-2xl font-semibold text-zinc-900">{s.interventions}</div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="text-base text-zinc-600">处方药品行数</div>
              <div className="mt-2 text-2xl font-semibold text-zinc-900">{state.rxMedications.length}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="text-lg font-semibold text-zinc-900">处方清单（摘要）</div>
            <ul className="mt-3 space-y-2">
              {state.rxMedications.map((m) => (
                <li key={m.id} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-zinc-800">
                  <span className="font-semibold text-zinc-900">{m.displayName}</span> · {m.doseText} · {m.timeLabels} · {m.howToTake}
                  {m.rxValidUntil ? <span className="block text-base text-zinc-600">有效期至 {fmtDate(m.rxValidUntil)}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
      ) : null}

      {sec.feedback ? (
      <Card title="数据报告有效性反馈（演示）">
        <div className="space-y-4 text-base text-zinc-700">
          <div className="font-semibold text-zinc-900">这份概要对本次复诊是否有帮助？</div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setHelpful(true)}
              className={`min-h-12 rounded-2xl border px-5 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                helpful === true ? 'border-sky-600 bg-sky-600 text-white' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
              }`}
            >
              有帮助
            </button>
            <button
              type="button"
              onClick={() => setHelpful(false)}
              className={`min-h-12 rounded-2xl border px-5 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                helpful === false ? 'border-sky-600 bg-sky-600 text-white' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
              }`}
            >
              帮助有限
            </button>
          </div>

          <label className="grid gap-2">
            <span className="font-semibold text-zinc-900">希望补充的维度（可选）</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              className="w-full rounded-2xl border border-zinc-200 bg-white p-4 text-base outline-none focus:border-sky-300"
              placeholder="例如：希望增加血压/血糖曲线；希望标注漏服原因分布……"
            />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <PrimaryButton
              tone="blue"
              className="sm:max-w-xs"
              disabled={helpful === undefined}
              onClick={() => {
                if (helpful === undefined) return
                dispatch({ type: 'SUBMIT_DOCTOR_FEEDBACK', value: { dataHelpful: helpful, note } })
              }}
            >
              提交医生反馈
            </PrimaryButton>
            <SecondaryButton className="sm:max-w-xs" onClick={() => setNote('')}>
              清空说明
            </SecondaryButton>
          </div>

          {state.doctorReport.submittedAt ? (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-base text-sky-950">
              已提交（演示）：{new Date(state.doctorReport.submittedAt).toLocaleString('zh-CN')}
            </div>
          ) : null}
        </div>
      </Card>
      ) : null}
    </div>
  )
}
