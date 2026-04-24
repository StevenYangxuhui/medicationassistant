import { fmtTime, isoNow } from '../../lib/time'
import type { DoseEvent, SkipReason } from '../../store/types'
import { effectiveStatus } from '../../store/rules'
import { Badge, Card, Icon, PrimaryButton, SecondaryButton } from '../../components/ui'

export function PatientEvent({
  event,
  onBack,
  onMarkTaken,
  onSnooze20,
  onUncertain,
  onSkip,
  onAskCaregiverConfirm,
}: {
  event: DoseEvent
  onBack: () => void
  onMarkTaken: () => void
  onSnooze20: () => void
  onUncertain: () => void
  onSkip: (reason: SkipReason) => void
  onAskCaregiverConfirm: () => void
}) {
  const eff = effectiveStatus(event, new Date())

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-12 rounded-2xl border border-transparent bg-transparent px-4 text-base font-medium text-zinc-700 transition hover:bg-zinc-100 active:scale-[0.98]"
        >
          返回
        </button>
        <Badge tone={eff === '已服用' || eff === '已介入' ? 'good' : eff === '不确定' || eff === '跳过' ? 'warn' : 'neutral'}>{eff}</Badge>
      </div>

      <Card title="这一次用药，我们慢慢来">
        <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-5 shadow-sm">
          <div className="text-xl font-semibold leading-snug text-zinc-900">{event.medName}</div>
          <div className="mt-3 space-y-1 text-base leading-relaxed text-zinc-800">
            <div>
              <span className="font-medium text-zinc-900">剂量：</span>
              {event.doseText}
            </div>
            {event.howToTake ? (
              <div>
                <span className="font-medium text-zinc-900">服用方式：</span>
                {event.howToTake}
              </div>
            ) : null}
            <div>
              <span className="font-medium text-zinc-900">计划时间：</span>
              {fmtTime(event.scheduledAt)}
              {event.status === '稍后' && event.snoozedUntil ? `（稍后到 ${fmtTime(event.snoozedUntil)}）` : ''}
              {event.status === '跳过' && event.skipReason ? `（跳过原因：${event.skipReason}）` : ''}
            </div>
          </div>
        </div>

        {eff === '不确定' ? (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex gap-3">
              <div className="text-amber-700">
                <Icon name="info" />
              </div>
              <div className="text-base leading-relaxed text-zinc-800">
                没关系的，记不清很常见。你已经做得很对了：先停一下，别急着再吃。
                <div className="mt-3 rounded-2xl border border-amber-200 bg-white/70 p-4 text-zinc-900">
                  系统提示（建议级文案）：先不要再次服用；建议联系家属确认。如果你觉得身体不舒服，请及时联系医生或就近就医。
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              <SecondaryButton onClick={onAskCaregiverConfirm}>
                <span className="inline-flex items-center gap-3">
                  <span className="text-emerald-700">
                    <Icon name="phone" />
                  </span>
                  请家属帮我确认一下
                </span>
              </SecondaryButton>
            </div>
          </div>
        ) : null}

        <div className="mt-5 space-y-4">
          <PrimaryButton onClick={onMarkTaken} disabled={eff === '已服用' || eff === '已介入'} tone="blue">
            <span className="inline-flex items-center justify-center gap-3">
              <Icon name="check" />
              我已服用
            </span>
          </PrimaryButton>

          <div className="grid grid-cols-2 gap-3">
            <SecondaryButton onClick={onSnooze20} disabled={eff === '已服用' || eff === '已介入'}>
              稍后提醒（20分钟）
            </SecondaryButton>
            <SecondaryButton onClick={onUncertain} disabled={eff === '已服用' || eff === '已介入'}>
              我不确定
            </SecondaryButton>
          </div>

          <Card title="今天跳过（需要原因）" tone="warn">
            <div className="text-base leading-relaxed text-zinc-700">
              选择原因后再确认。提示：如果你经常想跳过，建议让家属帮你一起看看提醒时间是否需要调整（这是建议，不是医疗决策）。
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(['忘带药', '身体不适', '不想吃', '其他'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onSkip(r)}
                  className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-left text-base font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98]"
                >
                  {r}
                </button>
              ))}
            </div>
          </Card>

          <Card title="逻辑标注（可折叠）">
            <details className="rounded-2xl border border-zinc-200 bg-white p-4">
              <summary className="cursor-pointer text-base font-semibold text-zinc-900">查看：触发条件与状态切换规则</summary>
              <div className="mt-3 space-y-2 text-base leading-relaxed text-zinc-700">
                <div>状态词汇统一：未确认 / 已服用 / 稍后 / 跳过 / 不确定 / 已介入。</div>
                <div>“不确定”触发：患者点“我不确定”，系统进入保护性流程（不指示决策，只触发家属确认）。</div>
                <div>“稍后”有效期：到期后自动回到“未确认”（原型中用 effectiveStatus 计算）。</div>
                <div>更新时间：{fmtTime(isoNow())}</div>
              </div>
            </details>
          </Card>
        </div>
      </Card>
    </div>
  )
}

