import { fmtTime, isoNow } from '../../lib/time'
import type { DoseEvent, Settings } from '../../store/types'
import { effectiveStatus, isAlert } from '../../store/rules'
import { Badge, Card, Icon, PrimaryButton, SecondaryButton } from '../../components/ui'

export function CaregiverEvent({
  patientName,
  settings,
  event,
  onBack,
  onCall,
  onProxyMarkTaken,
  onRescheduleMinutes,
  onConfirmByCall,
  onKeepWatch,
}: {
  patientName: string
  settings: Settings
  event: DoseEvent
  onBack: () => void
  onCall: () => void
  onProxyMarkTaken: () => void
  onRescheduleMinutes: (minutes: number) => void
  onConfirmByCall: () => void
  onKeepWatch: () => void
}) {
  const eff = effectiveStatus(event, new Date())
  const alert = isAlert(event, settings, new Date())

  const script =
    eff === '不确定'
      ? '我看到你点了“不确定”，不用不好意思，我们一起确认一下：你刚才有没有吃这次的药？'
      : eff === '跳过'
        ? '我看到你这次选择了“跳过”，我不是在责备你，我只是想确认你现在感觉怎么样，需要我帮你一起调整提醒时间吗？'
        : '我看到你这次还没确认服药。我不是催你，只是关心一下：你现在方便确认一下吗？'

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
        <Badge tone={alert ? 'warn' : 'neutral'}>{alert ? '需要介入' : '不需要介入'}</Badge>
      </div>

      <Card title="异常处理 + 接管动作（护栏）" tone={alert ? 'warn' : 'plain'}>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-lg font-semibold text-zinc-900">
            {patientName} · {event.medName}
          </div>
          <div className="mt-2 text-base text-zinc-700">
            {event.doseText} · 计划时间 {fmtTime(event.scheduledAt)}
            {eff === '跳过' && event.skipReason ? `（跳过：${event.skipReason}）` : ''}
            {eff === '不确定' ? '（患者：不确定）' : ''}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
          <div className="flex gap-3">
            <div className="text-emerald-700">
              <Icon name="info" />
            </div>
            <div>
              <div className="text-base font-semibold text-zinc-900">建议话术（关怀式确认）</div>
              <div className="mt-2 text-base leading-relaxed text-zinc-800">{script}</div>
              <div className="mt-2 text-base text-zinc-600">提示：这只是沟通建议，不构成医疗建议。</div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <Card title="代操作（演示）">
            <div className="space-y-3 text-base leading-relaxed text-zinc-700">
              <div>对应 PRD：家属可代为完成购药相关确认外的「用药确认/提醒时间」协助（仍需尊重长辈意愿）。</div>
              <PrimaryButton tone="blue" onClick={onProxyMarkTaken} disabled={eff === '已服用' || eff === '已介入'}>
                代长辈确认：本次已服用
              </PrimaryButton>
              <div className="grid grid-cols-2 gap-3">
                <SecondaryButton onClick={() => onRescheduleMinutes(30)} disabled={eff === '已服用' || eff === '已介入'}>
                  提醒延后 30 分钟
                </SecondaryButton>
                <SecondaryButton onClick={() => onRescheduleMinutes(120)} disabled={eff === '已服用' || eff === '已介入'}>
                  提醒延后 2 小时
                </SecondaryButton>
              </div>
            </div>
          </Card>

          <SecondaryButton onClick={onCall}>
            <span className="inline-flex items-center gap-3">
              <span className="text-emerald-700">
                <Icon name="phone" />
              </span>
              一键拨打电话确认
            </span>
          </SecondaryButton>

          <PrimaryButton tone="green" onClick={onConfirmByCall}>
            已通过通话确认
          </PrimaryButton>

          <SecondaryButton onClick={onKeepWatch}>需要继续关注</SecondaryButton>
        </div>
      </Card>

      <Card title="逻辑标注（可折叠）">
        <details className="rounded-2xl border border-zinc-200 bg-white p-4">
          <summary className="cursor-pointer text-base font-semibold text-zinc-900">查看：异常触发条件与阶梯逻辑</summary>
          <div className="mt-3 space-y-2 text-base leading-relaxed text-zinc-700">
            <div>异常阶梯：患者端到点提醒 → 超时仍未确认 → 家属端出现异常列表。</div>
            <div>异常触发：未确认超时 / 患者点“不确定” / 患者选择“跳过”。</div>
            <div>家属接管动作：已通过通话确认 / 需要继续关注（形成可追溯记录）。</div>
            <div>更新时间：{fmtTime(isoNow())}</div>
          </div>
        </details>
      </Card>
    </div>
  )
}

