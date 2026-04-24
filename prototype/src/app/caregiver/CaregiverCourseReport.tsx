import { courseCompliance } from '../../lib/compliance'
import { fmtDateTime } from '../../lib/time'
import type { State } from '../../store/types'
import { Card } from '../../components/ui'

export function CaregiverCourseReport({ state }: { state: State }) {
  const s = courseCompliance(state.events, new Date())
  const marks = state.events.filter((e) => e.caregiverMark)

  return (
    <Card title="疗程概要（给复诊准备 · 演示聚合）">
      <div className="space-y-4 text-base leading-relaxed text-zinc-700">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="text-base text-zinc-600">完成率</div>
            <div className="mt-2 text-2xl font-semibold text-zinc-900">{s.ratePct}%</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="text-base text-zinc-600">已完成 / 总次数</div>
            <div className="mt-2 text-2xl font-semibold text-zinc-900">
              {s.completed}/{s.total}
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="text-base text-zinc-600">不确定</div>
            <div className="mt-2 text-2xl font-semibold text-zinc-900">{s.uncertain}</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="text-base text-zinc-600">跳过</div>
            <div className="mt-2 text-2xl font-semibold text-zinc-900">{s.skipped}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="text-base font-semibold text-zinc-900">家属介入记录</div>
          <div className="mt-2 text-base text-zinc-700">共 {s.interventions} 条（来自“已通过通话确认/需要继续关注”）</div>
          {marks.length ? (
            <ul className="mt-3 space-y-2">
              {marks.map((e) => (
                <li key={e.id} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-zinc-800">
                  <span className="font-semibold text-zinc-900">{e.medName}</span> · {e.caregiverMark?.type} ·{' '}
                  {e.caregiverMark?.at ? fmtDateTime(e.caregiverMark.at) : ''}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3 text-base text-zinc-600">暂无记录。</div>
          )}
        </div>

        <div className="text-base text-zinc-600">
          提示：复诊时可将此概要提供给医生参考；具体诊疗仍以医生判断为准。
        </div>
      </div>
    </Card>
  )
}
