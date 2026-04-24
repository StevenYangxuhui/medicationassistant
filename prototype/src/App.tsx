import { useEffect, useMemo, useReducer, useState } from 'react'
import { DemoStageContent } from './app/demo/DemoStageContent'
import { DEMO_STAGES, type DemoStageId } from './app/demo/demoNav'
import { effectiveStatus, isAlert } from './store/rules'
import { STORAGE_KEY, loadState, makeDemoState, reducer } from './store/state'
import type { Tab } from './store/types'
import { ViewerBriefingCard } from './app/demo/ViewerBriefingCard'
import { Icon, type UndoItem, UndoBar } from './components/ui'
import { ReminderDemo } from './components/ReminderDemo'
import { useUndoBar } from './store/hooks/useUndoBar'

export default function App() {
  const repoUrl = (import.meta.env.VITE_GITHUB_REPO_URL ?? import.meta.env.VITE_REPO_URL ?? '').trim()

  const initial = useMemo(() => loadState() ?? makeDemoState(), [])
  const [state, dispatch] = useReducer(reducer, initial)
  const [tab, setTab] = useState<Tab>('patient')
  const [demoStage, setDemoStage] = useState<DemoStageId>('intro')
  const [activePatientEventId, setActivePatientEventId] = useState<string | null>(null)
  const [activeCareEventId, setActiveCareEventId] = useState<string | null>(null)
  const [reminderEventId, setReminderEventId] = useState<string | null>(null)
  const { undoItem, pushUndo, clearUndo } = useUndoBar()

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore
    }
  }, [state])

  const now = new Date()
  const enriched = state.events
    .map((e) => ({ e, effective: effectiveStatus(e, now), alert: isAlert(e, state.settings, now) }))
    .sort((a, b) => new Date(a.e.scheduledAt).getTime() - new Date(b.e.scheduledAt).getTime())

  const alerts = enriched.filter((x) => x.alert)
  const caregiverList = state.settings.visibility === '只看异常' ? alerts : enriched

  const resetDemo = () => {
    dispatch({ type: 'RESET_DEMO' })
    setDemoStage('intro')
    setTab('patient')
    setActivePatientEventId(null)
    setActiveCareEventId(null)
    setReminderEventId(null)
    clearUndo()
  }

  return (
    <div className="min-h-dvh bg-stone-50 text-zinc-900">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="text-lg font-semibold text-zinc-900">用药守护小管家 · Demo</div>
              <div className="text-base text-zinc-700">左侧：演示环节 · 上方：角色视角（患者 / 家属 / 医生）</div>
              {repoUrl ? (
                <div className="mt-2">
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center rounded-2xl border border-zinc-200 bg-white px-4 text-base font-semibold text-sky-800 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98]"
                  >
                    打开 GitHub 仓库（源码与文档）
                  </a>
                </div>
              ) : (
                <div className="mt-2 text-base text-zinc-600">
                  提示：在 <span className="font-mono text-zinc-800">prototype/.env</span> 配置{' '}
                  <span className="font-mono text-zinc-800">VITE_GITHUB_REPO_URL</span>（推荐）或{' '}
                  <span className="font-mono text-zinc-800">VITE_REPO_URL</span>
                  后重新 build，即可显示仓库入口按钮。
                  <div className="mt-2 text-base text-zinc-600">
                    若你已配置但仍跳到占位链接：检查 Windows 是否设置了同名系统环境变量（会覆盖 <span className="font-mono text-zinc-800">.env</span>）。
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden text-base text-zinc-600 sm:inline">视角</span>
              <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:min-w-[22rem]">
                <button
                  type="button"
                  onClick={() => {
                    setTab('patient')
                    setActiveCareEventId(null)
                  }}
                  className={`min-h-12 rounded-2xl px-3 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                    tab === 'patient' ? 'bg-sky-600 text-white' : 'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  患者端
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('caregiver')
                    setActivePatientEventId(null)
                  }}
                  className={`min-h-12 rounded-2xl px-3 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                    tab === 'caregiver' ? 'bg-emerald-600 text-white' : 'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  家属端
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('doctor')
                    setActivePatientEventId(null)
                    setActiveCareEventId(null)
                  }}
                  className={`min-h-12 rounded-2xl px-3 text-base font-semibold shadow-sm transition active:scale-[0.98] ${
                    tab === 'doctor' ? 'bg-indigo-700 text-white' : 'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  医生端
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={resetDemo}
              className="min-h-12 w-full shrink-0 rounded-2xl border border-zinc-200 bg-white px-4 text-base font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98] lg:w-auto"
            >
              <span className="inline-flex items-center justify-center gap-3">
                <Icon name="undo" />
                重置演示
              </span>
            </button>
          </div>

          <ViewerBriefingCard />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1">
        <aside className="hidden w-80 shrink-0 border-r border-zinc-200 bg-white md:block md:sticky md:top-36 md:max-h-[calc(100dvh-9rem)] md:overflow-y-auto">
          <div className="border-b border-zinc-100 px-4 py-4 text-base font-semibold text-zinc-900">演示环节</div>
          <nav className="flex-1 space-y-2 overflow-y-auto p-3">
            {DEMO_STAGES.map((s) => {
              const active = demoStage === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDemoStage(s.id)}
                  className={`w-full rounded-2xl border px-4 py-4 text-left text-base shadow-sm transition active:scale-[0.98] ${
                    active ? 'border-sky-300 bg-sky-50 text-sky-950' : 'border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  <div className="font-semibold leading-snug">{s.title}</div>
                  <div className="mt-2 text-base leading-relaxed text-zinc-600">{s.watchFor}</div>
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="border-b border-zinc-200 bg-white px-4 py-3 md:hidden">
            <div className="text-sm font-semibold text-zinc-900">环节（横向滑动）</div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {DEMO_STAGES.map((s) => {
                const active = demoStage === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setDemoStage(s.id)}
                    className={`shrink-0 rounded-full border px-4 py-2 text-base font-semibold shadow-sm ${
                      active ? 'border-sky-300 bg-sky-50 text-sky-950' : 'border-zinc-200 bg-white text-zinc-900'
                    }`}
                  >
                    {s.title.replace(/^\d+\.\s*/, '')}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mx-auto max-w-3xl px-4 py-6 pb-32">
            <DemoStageContent
              stage={demoStage}
              tab={tab}
              state={state}
              dispatch={dispatch}
              enriched={enriched}
              caregiverList={caregiverList}
              alerts={alerts}
              pushUndo={pushUndo}
              activePatientEventId={activePatientEventId}
              setActivePatientEventId={setActivePatientEventId}
              activeCareEventId={activeCareEventId}
              setActiveCareEventId={setActiveCareEventId}
              setTab={setTab}
              setReminderEventId={setReminderEventId}
            />
          </div>
        </main>
      </div>

      <UndoBar item={undoItem as UndoItem | null} onClose={clearUndo} />

      <ReminderDemo
        event={state.events.find((x) => x.id === reminderEventId) ?? null}
        onClose={() => setReminderEventId(null)}
        onTaken={(ev) => {
          const prev = { ...ev }
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '已服用', snoozedUntil: undefined } })
          pushUndo('已标记：已服用', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setReminderEventId(null)
        }}
        onSnooze20={(ev) => {
          const prev = { ...ev }
          const until = new Date(Date.now() + 20 * 60 * 1000).toISOString()
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '稍后', snoozedUntil: until } })
          pushUndo('已标记：稍后提醒', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setReminderEventId(null)
        }}
        onUncertain={(ev) => {
          const prev = { ...ev }
          dispatch({ type: 'UPDATE_EVENT', id: ev.id, patch: { status: '不确定' } })
          pushUndo('已标记：我不确定', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
          setReminderEventId(null)
          setActivePatientEventId(ev.id)
        }}
      />
    </div>
  )
}
