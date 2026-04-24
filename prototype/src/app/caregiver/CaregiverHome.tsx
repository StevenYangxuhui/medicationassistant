import { fmtTime } from '../../lib/time'
import type { Action } from '../../store/state'
import type { DoseEvent, State } from '../../store/types'
import { effectiveStatus } from '../../store/rules'
import { Badge, Card } from '../../components/ui'
import { CaregiverCourseReport } from './CaregiverCourseReport'
import { CaregiverFeedbackForm } from './CaregiverFeedbackForm'
import { CaregiverPurchasePanel } from './CaregiverPurchasePanel'

export const defaultCaregiverHomeSections = {
  header: true,
  purchase: true,
  courseReport: true,
  alertList: true,
  feedback: true,
} as const

export type CaregiverHomeSections = Partial<{ [K in keyof typeof defaultCaregiverHomeSections]: boolean }>

export function CaregiverHome({
  state,
  alertsCount,
  list,
  onSetOverdue,
  onSetVisibility,
  onOpenEvent,
  dispatch,
  sections,
}: {
  state: State
  alertsCount: number
  list: Array<{ e: DoseEvent; effective: ReturnType<typeof effectiveStatus>; alert: boolean }>
  onSetOverdue: (v: 30 | 60) => void
  onSetVisibility: (v: State['settings']['visibility']) => void
  onOpenEvent: (eventId: string) => void
  dispatch: React.Dispatch<Action>
  sections?: CaregiverHomeSections
}) {
  const { caregiverName, settings } = state
  const sec = { ...defaultCaregiverHomeSections, ...sections }

  return (
    <div className="space-y-4">
      {sec.header ? (
      <Card title={`家属端 · ${caregiverName}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="text-base text-zinc-700">
            当前需要处理 <span className="font-semibold text-zinc-900">{alertsCount}</span> 条异常
          </div>
          <Badge tone={alertsCount ? 'warn' : 'good'}>异常唤醒</Badge>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-base leading-relaxed text-zinc-700">
            默认只在异常时提醒你。你可以选择“只看异常”或“查看全部”。
          </div>

          <label className="grid gap-2 text-base text-zinc-800">
            <span className="font-semibold text-zinc-900">联系电话（用于长辈一键拨号）</span>
            <input
              value={settings.caregiverPhone}
              onChange={(e) => dispatch({ type: 'PATCH_SETTINGS', patch: { caregiverPhone: e.target.value } })}
              inputMode="tel"
              className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-base outline-none focus:border-emerald-300"
              placeholder="例如：13800138000"
            />
          </label>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-base text-zinc-700">
            长辈端「药品就位」状态：
            <span className="ml-2 font-semibold text-zinc-900">{state.medsReceivedConfirmed ? '已确认' : '未确认'}</span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-base font-semibold text-zinc-900">异常阈值（到点后）</div>
              <div className="flex gap-3">
                {[30, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSetOverdue(m as 30 | 60)}
                    className={`min-h-12 rounded-full border px-5 text-base font-medium shadow-sm transition active:scale-[0.98] ${
                      settings.overdueMinutes === m
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                    }`}
                  >
                    {m} 分钟
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="text-base font-semibold text-zinc-900">列表可见性</div>
              <div className="flex gap-3">
                {(['只看异常', '查看全部'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onSetVisibility(v)}
                    className={`min-h-12 rounded-full border px-5 text-base font-medium shadow-sm transition active:scale-[0.98] ${
                      settings.visibility === v
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>
      ) : null}

      {sec.purchase ? <CaregiverPurchasePanel state={state} dispatch={dispatch} /> : null}

      {sec.courseReport ? <CaregiverCourseReport state={state} /> : null}

      {sec.alertList ? (
      <Card title="异常列表（点击进入处理页）" tone={alertsCount ? 'warn' : 'plain'}>
        <div className="space-y-3">
          {list.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-base text-zinc-700">现在没有需要你处理的异常。</div>
          ) : (
            list.map(({ e, effective, alert }) => (
              <button
                key={e.id}
                type="button"
                onClick={() => onOpenEvent(e.id)}
                className={`w-full rounded-2xl border px-5 py-4 text-left shadow-sm transition hover:bg-zinc-50 active:scale-[0.98] ${
                  alert ? 'border-amber-200 bg-amber-50/50' : 'border-zinc-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-semibold text-zinc-900">{e.medName}</div>
                    <div className="mt-2 text-base text-zinc-700">
                      {e.doseText} · {fmtTime(e.scheduledAt)}
                      {effective === '跳过' && e.skipReason ? `（跳过：${e.skipReason}）` : ''}
                      {effective === '不确定' ? '（患者：不确定）' : ''}
                    </div>
                  </div>
                  <Badge tone={alert ? 'warn' : effective === '已服用' || effective === '已介入' ? 'good' : 'neutral'}>
                    {alert ? '需要介入' : effective === '已服用' || effective === '已介入' ? '已完成' : '待观察'}
                  </Badge>
                </div>
              </button>
            ))
          )}
        </div>
      </Card>
      ) : null}

      {sec.feedback ? <CaregiverFeedbackForm state={state} dispatch={dispatch} /> : null}
    </div>
  )
}
