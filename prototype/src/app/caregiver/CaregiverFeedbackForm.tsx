import { useState } from 'react'
import type { Action } from '../../store/state'
import type { State } from '../../store/types'
import { Card, PrimaryButton, SecondaryButton } from '../../components/ui'

export function CaregiverFeedbackForm({ state, dispatch }: { state: State; dispatch: React.Dispatch<Action> }) {
  const [reminderOk, setReminderOk] = useState(state.caregiverFeedback.reminderOk)
  const [easyOk, setEasyOk] = useState(state.caregiverFeedback.easyOk)
  const [helped, setHelped] = useState(state.caregiverFeedback.helped)
  const [comment, setComment] = useState(state.caregiverFeedback.comment)

  const submit = () => {
    dispatch({
      type: 'SUBMIT_CAREGIVER_FEEDBACK',
      value: { reminderOk, easyOk, helped, comment },
    })
  }

  return (
    <Card title="使用反馈（疗程后 · 演示）">
      <div className="space-y-4 text-base text-zinc-700">
        <div>用于优化提醒策略与交互（不用于评判家人）。</div>

        <div className="space-y-2">
          <div className="font-semibold text-zinc-900">提醒是否及时？</div>
          <div className="flex flex-wrap gap-2">
            {(['是', '一般', '否'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setReminderOk(v)}
                className={`min-h-12 rounded-2xl border px-4 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                  reminderOk === v ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold text-zinc-900">操作是否顺手？</div>
          <div className="flex flex-wrap gap-2">
            {(['是', '一般', '否'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setEasyOk(v)}
                className={`min-h-12 rounded-2xl border px-4 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                  easyOk === v ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold text-zinc-900">是否帮助你更好照护长辈？</div>
          <div className="flex flex-wrap gap-2">
            {(['是', '一般', '否'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setHelped(v)}
                className={`min-h-12 rounded-2xl border px-4 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                  helped === v ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <label className="grid gap-2">
          <span className="font-semibold text-zinc-900">补充说明（可选）</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-zinc-200 bg-white p-4 text-base outline-none focus:border-emerald-300"
            placeholder="例如：希望增加短信提醒；希望购药状态更清晰……"
          />
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <PrimaryButton tone="green" className="sm:max-w-xs" onClick={submit}>
            提交反馈
          </PrimaryButton>
          <SecondaryButton
            className="sm:max-w-xs"
            onClick={() => {
              setReminderOk(undefined)
              setEasyOk(undefined)
              setHelped(undefined)
              setComment('')
            }}
          >
            清空
          </SecondaryButton>
        </div>

        {state.caregiverFeedback.submittedAt ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-base text-emerald-950">
            已提交（演示）：{new Date(state.caregiverFeedback.submittedAt).toLocaleString('zh-CN')}
          </div>
        ) : null}
      </div>
    </Card>
  )
}
