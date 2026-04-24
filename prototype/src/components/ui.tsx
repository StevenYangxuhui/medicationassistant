import { useEffect, useState } from 'react'

export function Icon({
  name,
  className,
}: {
  name: 'patient' | 'caregiver' | 'info' | 'phone' | 'undo' | 'check'
  className?: string
}) {
  const cls = className ?? 'h-6 w-6'
  if (name === 'patient') {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 21s-7-4.4-9.5-8.5C.6 9.1 2.7 6 6 6c1.8 0 3.2 1 4 2 0 0 1.4-2 4-2 3.3 0 5.4 3.1 3.5 6.5C19 16.6 12 21 12 21z" />
      </svg>
    )
  }
  if (name === 'caregiver') {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 2l8 4v6c0 5-3.6 9.4-8 10-4.4-.6-8-5-8-10V6l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    )
  }
  if (name === 'info') {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    )
  }
  if (name === 'phone') {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1.8.3 1.6.6 2.4a2 2 0 0 1-.5 2.1L9.6 10.4a16 16 0 0 0 4 4l1.2-1.5a2 2 0 0 1 2.1-.5c.8.3 1.6.5 2.4.6A2 2 0 0 1 22 16.9z" />
      </svg>
    )
  }
  if (name === 'undo') {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M3 7v6h6" />
        <path d="M21 17a9 9 0 0 0-15-6l-3 2" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

export function Card({
  title,
  children,
  tone,
}: {
  title?: string
  children: React.ReactNode
  tone?: 'plain' | 'warn'
}) {
  const base = 'rounded-2xl border bg-white shadow-sm'
  const border = tone === 'warn' ? 'border-amber-200' : 'border-zinc-200'
  return (
    <section className={`${base} ${border}`}>
      {title ? <div className="border-b border-zinc-100 px-5 py-4 text-lg font-semibold text-zinc-900">{title}</div> : null}
      <div className="px-5 py-4">{children}</div>
    </section>
  )
}

export function PrimaryButton(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'blue' | 'green' | 'amber' },
) {
  const tone = props.tone ?? 'blue'
  const cls =
    tone === 'green'
      ? 'border-emerald-600 bg-emerald-600 hover:bg-emerald-500'
      : tone === 'amber'
        ? 'border-amber-500 bg-amber-500 hover:bg-amber-400'
        : 'border-sky-600 bg-sky-600 hover:bg-sky-500'
  return (
    <button
      {...props}
      className={`min-h-12 w-full rounded-2xl border px-5 text-base font-medium text-white shadow-sm transition active:scale-[0.98] disabled:opacity-50 ${cls} ${props.className ?? ''}`}
    />
  )
}

export function SecondaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`min-h-12 w-full rounded-2xl border border-zinc-200 bg-white px-5 text-base font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98] disabled:opacity-50 ${props.className ?? ''}`}
    />
  )
}

export function Badge({ children, tone }: { children: React.ReactNode; tone: 'neutral' | 'good' | 'warn' }) {
  const cls =
    tone === 'good'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : tone === 'warn'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-zinc-200 bg-zinc-50 text-zinc-700'
  return <span className={`inline-flex min-h-12 items-center rounded-full border px-4 py-2 text-base font-medium ${cls}`}>{children}</span>
}

export type UndoItem = { label: string; expiresAt: number; undo: () => void }

export function UndoBar({ item, onClose }: { item: UndoItem | null; onClose: () => void }) {
  const [left, setLeft] = useState(0)
  useEffect(() => {
    if (!item) return
    const t = window.setInterval(() => {
      const ms = Math.max(0, item.expiresAt - Date.now())
      setLeft(Math.ceil(ms / 1000))
      if (ms <= 0) onClose()
    }, 250)
    return () => window.clearInterval(t)
  }, [item, onClose])
  if (!item) return null
  return (
    <div className="fixed inset-x-0 bottom-24 z-50 px-4">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:max-w-lg">
        <div className="min-w-0">
          <div className="text-base font-semibold text-zinc-900">{item.label}</div>
          <div className="mt-1 text-base text-zinc-600">可在 {left} 秒内撤销</div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              item.undo()
              onClose()
            }}
            className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-5 text-base font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98]"
          >
            撤销
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-2xl border border-transparent bg-transparent px-4 text-base font-medium text-zinc-700 transition hover:bg-zinc-100 active:scale-[0.98]"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}

export function ReminderModal({
  open,
  title,
  body,
  onClose,
  actions,
}: {
  open: boolean
  title: string
  body: React.ReactNode
  onClose: () => void
  actions: React.ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-zinc-900/30" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-md px-4 pb-6 sm:max-w-lg">
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-lg font-semibold text-zinc-900">{title}</div>
          <div className="mt-3 text-base leading-relaxed text-zinc-700">{body}</div>
          <div className="mt-5 space-y-3">{actions}</div>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full min-h-12 rounded-2xl border border-transparent bg-transparent px-4 text-base font-medium text-zinc-700 transition hover:bg-zinc-100 active:scale-[0.98]"
          >
            先不处理，关闭
          </button>
        </div>
      </div>
    </div>
  )
}

