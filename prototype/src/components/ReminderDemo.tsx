import { fmtTime } from '../lib/time'
import type { DoseEvent } from '../store/types'
import { PrimaryButton, ReminderModal, SecondaryButton } from './ui'

export function ReminderDemo({
  event,
  onClose,
  onTaken,
  onSnooze20,
  onUncertain,
}: {
  event: DoseEvent | null
  onClose: () => void
  onTaken: (ev: DoseEvent) => void
  onSnooze20: (ev: DoseEvent) => void
  onUncertain: (ev: DoseEvent) => void
}) {
  return (
    <ReminderModal
      open={!!event}
      title="到时间了，我来温柔提醒你"
      body={
        event ? (
          <div className="space-y-2">
            <div className="text-base text-zinc-900">
              现在需要：<span className="font-semibold">{event.medName}</span>（{event.doseText}）
            </div>
            <div className="text-base text-zinc-700">计划时间：{fmtTime(event.scheduledAt)}</div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-base leading-relaxed text-zinc-700">
              你可以按自己的节奏来。如果你现在不方便，可以选择稍后提醒。
            </div>
          </div>
        ) : (
          '（找不到对应事件）'
        )
      }
      onClose={onClose}
      actions={
        event ? (
          <>
            <PrimaryButton tone="blue" onClick={() => onTaken(event)}>
              我已服用
            </PrimaryButton>
            <SecondaryButton onClick={() => onSnooze20(event)}>稍后提醒我（20分钟）</SecondaryButton>
            <SecondaryButton onClick={() => onUncertain(event)}>我不确定（更安全）</SecondaryButton>
          </>
        ) : null
      }
    />
  )
}

