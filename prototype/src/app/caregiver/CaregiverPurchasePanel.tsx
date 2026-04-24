import { fmtDate } from '../../lib/time'
import type { Action } from '../../store/state'
import type { PurchaseOrderStatus, RxMedication, State } from '../../store/types'
import { Badge, Card, PrimaryButton, SecondaryButton } from '../../components/ui'

const FLOW: PurchaseOrderStatus[] = ['未开始', '待支付', '已下单', '配送中', '已送达']

function nextStatus(cur: PurchaseOrderStatus): PurchaseOrderStatus {
  if (cur === '异常') return '待支付'
  const i = FLOW.indexOf(cur)
  if (i < 0 || i >= FLOW.length - 1) return '已送达'
  return FLOW[i + 1]!
}

export function CaregiverPurchasePanel({ state, dispatch }: { state: State; dispatch: React.Dispatch<Action> }) {
  const byRx = new Map(state.purchaseOrders.map((o) => [o.rxMedId, o]))

  const copyLine = (m: RxMedication) => {
    const o = byRx.get(m.id)
    const line = [
      m.genericName,
      m.spec,
      m.manufacturer ? `厂家：${m.manufacturer}` : '',
      `数量：${m.quantityText}`,
      m.insuranceNote ? `医保：${m.insuranceNote}` : '',
      o?.status ? `购药状态：${o.status}` : '',
      m.rxValidUntil ? `处方有效期至：${fmtDate(m.rxValidUntil)}` : '',
    ]
      .filter(Boolean)
      .join('；')
    navigator.clipboard.writeText(line).catch(() => {
      // ignore
    })
  }

  return (
    <Card title="购药清单（家属协作 · 演示）">
      <div className="space-y-4 text-base leading-relaxed text-zinc-700">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          说明：真实环境可对接合规平台做处方校验与状态回传。原型仅演示清单字段与状态流转，不提供真实下单。
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-semibold text-zinc-900">一键跳转（占位）</div>
          <div className="flex flex-wrap gap-3">
            <SecondaryButton
              className="sm:max-w-[12.5rem]"
              onClick={() => {
                copyLine(state.rxMedications[0] ?? ({} as RxMedication))
              }}
            >
              复制第一条清单
            </SecondaryButton>
            <SecondaryButton
              className="sm:max-w-[12.5rem]"
              onClick={() => window.alert('演示占位：此处可跳转合规购药平台（不在原型内真实下单）。')}
            >
              跳转购药平台（演示）
            </SecondaryButton>
          </div>
        </div>

        <div className="space-y-3">
          {state.rxMedications.map((m) => {
            const o = byRx.get(m.id) ?? { rxMedId: m.id, status: '未开始' as const, updatedAt: '' }
            const tone = o.status === '异常' ? 'warn' : o.status === '已送达' ? 'good' : 'neutral'
            return (
              <div key={m.id} className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-lg font-semibold text-zinc-900">{m.displayName}</div>
                    <div className="mt-2 text-base text-zinc-700">
                      通用名：{m.genericName} · 规格：{m.spec}
                      {m.manufacturer ? ` · 厂家：${m.manufacturer}` : ''}
                    </div>
                    <div className="mt-2 text-base text-zinc-700">
                      数量：{m.quantityText}
                      {m.insuranceNote ? ` · ${m.insuranceNote}` : ''}
                    </div>
                    {m.rxValidUntil ? <div className="mt-2 text-base text-zinc-600">处方有效期至：{fmtDate(m.rxValidUntil)}</div> : null}
                    {o.statusNote ? <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-base text-amber-950">{o.statusNote}</div> : null}
                  </div>
                  <Badge tone={tone === 'warn' ? 'warn' : tone === 'good' ? 'good' : 'neutral'}>{o.status}</Badge>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <PrimaryButton
                    tone="green"
                    className="sm:max-w-xs"
                    onClick={() =>
                      dispatch({
                        type: 'PATCH_PURCHASE_ORDER',
                        rxMedId: m.id,
                        patch: { status: nextStatus(o.status), statusNote: undefined },
                      })
                    }
                  >
                    模拟：推进下一状态
                  </PrimaryButton>
                  <SecondaryButton
                    className="sm:max-w-xs"
                    onClick={() =>
                      dispatch({
                        type: 'PATCH_PURCHASE_ORDER',
                        rxMedId: m.id,
                        patch: { status: '异常', statusNote: '缺货/配送异常（演示）' },
                      })
                    }
                  >
                    标记异常（演示）
                  </SecondaryButton>
                  <SecondaryButton className="sm:max-w-xs" onClick={() => copyLine(m)}>
                    复制本条购药信息
                  </SecondaryButton>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
