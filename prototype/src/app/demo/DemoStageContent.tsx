import { Card, PrimaryButton, SecondaryButton } from '../../components/ui'
import { effectiveStatus } from '../../store/rules'
import type { Action } from '../../store/state'
import type { DoseEvent, State, Tab } from '../../store/types'
import { CaregiverFlow } from '../caregiver/CaregiverFlow'
import { DoctorFlow } from '../doctor/DoctorFlow'
import { PatientFlow } from '../patient/PatientFlow'
import { DEMO_STAGES, type DemoStageId } from './demoNav'

function roleLabel(tab: Tab) {
  if (tab === 'patient') return '患者端'
  if (tab === 'caregiver') return '家属端'
  return '医生端'
}

function IntroBody({ tab }: { tab: Tab }) {
  if (tab === 'patient') {
    return (
      <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-zinc-700">
        <li>建议先浏览左侧环节 1→6；本页是“长辈视角”。</li>
        <li>重点看：大字清单、到货确认、今日用药、极简模式与「我不确定」。</li>
        <li>一键拨号需要先让家属填写电话（环节 2/4 切到家属端即可）。</li>
      </ul>
    )
  }
  if (tab === 'caregiver') {
    return (
      <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-zinc-700">
        <li>建议先填写「联系电话」，再体验购药状态模拟与异常处理。</li>
        <li>重点看：购药清单字段、状态推进、疗程概要、反馈问卷。</li>
        <li>异常列表默认“只看异常”；可切换“查看全部”对比。</li>
      </ul>
    )
  }
  return (
    <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-zinc-700">
      <li>医生端为演示聚合：复诊前可浏览依从性统计与处方摘要。</li>
      <li>重点看：完成率/不确定/跳过/介入次数；以及“报告有效性”反馈。</li>
      <li>真实环境需对接院内/互联网医院与合规授权，此处不含真实诊疗结论。</li>
    </ul>
  )
}

function DoctorNudge({ children }: { children: React.ReactNode }) {
  return (
    <Card title="医生端 · 本环节提示">
      <div className="text-base leading-relaxed text-zinc-700">{children}</div>
    </Card>
  )
}

function PatientNudge({ children }: { children: React.ReactNode }) {
  return (
    <Card title="患者端 · 本环节提示">
      <div className="text-base leading-relaxed text-zinc-700">{children}</div>
    </Card>
  )
}

function CaregiverNudge({ children }: { children: React.ReactNode }) {
  return (
    <Card title="家属端 · 本环节提示">
      <div className="text-base leading-relaxed text-zinc-700">{children}</div>
    </Card>
  )
}

export function DemoStageContent({
  stage,
  tab,
  state,
  dispatch,
  enriched,
  caregiverList,
  alerts,
  pushUndo,
  activePatientEventId,
  setActivePatientEventId,
  activeCareEventId,
  setActiveCareEventId,
  setTab,
  setReminderEventId,
}: {
  stage: DemoStageId
  tab: Tab
  state: State
  dispatch: React.Dispatch<Action>
  enriched: Array<{ e: DoseEvent; effective: ReturnType<typeof effectiveStatus>; alert: boolean }>
  caregiverList: Array<{ e: DoseEvent; effective: ReturnType<typeof effectiveStatus>; alert: boolean }>
  alerts: typeof enriched
  pushUndo: (label: string, undo: () => void) => void
  activePatientEventId: string | null
  setActivePatientEventId: (id: string | null) => void
  activeCareEventId: string | null
  setActiveCareEventId: (id: string | null) => void
  setTab: (t: Tab) => void
  setReminderEventId: (id: string | null) => void
}) {
  const meta = DEMO_STAGES.find((s) => s.id === stage)!

  const simulateUncertain = () => {
    const now = new Date()
    const next =
      enriched.find((x) => x.effective === '未确认' && new Date(x.e.scheduledAt).getTime() <= now.getTime()) ??
      enriched.find((x) => x.effective === '未确认')
    if (!next) return
    const prev = { ...next.e }
    dispatch({ type: 'UPDATE_EVENT', id: next.e.id, patch: { status: '不确定' } })
    pushUndo('演示：已标记不确定', () => dispatch({ type: 'RESTORE_EVENT', event: prev }))
  }

  const jumpCareForActiveUncertain = () => {
    const ev = enriched.find((x) => x.effective === '不确定')?.e
    if (!ev) return
    setTab('caregiver')
    setActiveCareEventId(ev.id)
  }

  return (
    <div className="space-y-4">
      <Card title={`当前环节：${meta.title} · ${roleLabel(tab)}`}>
        <div className="space-y-3 text-base leading-relaxed text-zinc-700">
          <div>
            <span className="font-semibold text-zinc-900">观看焦点：</span>
            {meta.watchFor}
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-zinc-800">
            提示：可随时点击右上角「重置演示」回到初始数据；关键操作支持底部 <span className="font-semibold">30 秒撤销</span>。
          </div>
        </div>
      </Card>

      {stage === 'intro' ? (
        <>
          <Card title="产品定位（PRD / prd_complete）">
            <div className="space-y-3 text-base leading-relaxed text-zinc-700">
              <div>
                我们是谁：患者 + 家属双端协同的院外用药执行与协作原型，并逐步补齐「处方清单 → 购药状态 → 用药监督 → 复诊数据概要」闭环。
              </div>
              <div>核心价值主张：在不打扰与不羞辱的前提下，把用药风险变得可见且可接管；外接平台与推送能力在此为演示占位。</div>
            </div>
          </Card>
          <Card title={`${roleLabel(tab)} · 怎么开始演示`}>
            <IntroBody tab={tab} />
          </Card>
        </>
      ) : null}

      {stage === 'rx' && tab === 'patient' ? (
        <PatientFlow
          state={state}
          enriched={enriched}
          activeEventId={activePatientEventId}
          setActiveEventId={setActivePatientEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          onAskCaregiverConfirm={(eventId) => {
            setTab('caregiver')
            setActiveCareEventId(eventId)
          }}
          onTriggerReminderDemo={(eventId) => setReminderEventId(eventId)}
          homeSections={{
            journey: false,
            rxList: true,
            medsReceived: false,
            greeting: false,
            planSummary: false,
            followUps: false,
            todayList: false,
          }}
        />
      ) : null}

      {stage === 'rx' && tab === 'caregiver' ? (
        <CaregiverFlow
          state={state}
          caregiverList={caregiverList}
          alertsCount={alerts.length}
          activeEventId={activeCareEventId}
          setActiveEventId={setActiveCareEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          homeSections={{ header: true, purchase: true, courseReport: false, alertList: false, feedback: false }}
        />
      ) : null}

      {stage === 'rx' && tab === 'doctor' ? (
        <DoctorFlow state={state} dispatch={dispatch} sections={{ overview: true, feedback: false }} />
      ) : null}

      {stage === 'purchase' && tab === 'patient' ? (
        <>
          <PatientNudge>请聚焦「到货确认」按钮；可与家属端「购药状态推进」对照观看。</PatientNudge>
          <PatientFlow
            state={state}
            enriched={enriched}
            activeEventId={activePatientEventId}
            setActiveEventId={setActivePatientEventId}
            dispatch={dispatch}
            pushUndo={pushUndo}
            onAskCaregiverConfirm={(eventId) => {
              setTab('caregiver')
              setActiveCareEventId(eventId)
            }}
            onTriggerReminderDemo={(eventId) => setReminderEventId(eventId)}
            homeSections={{
              journey: false,
              rxList: false,
              medsReceived: true,
              greeting: false,
              planSummary: false,
              followUps: false,
              todayList: false,
            }}
          />
        </>
      ) : null}

      {stage === 'purchase' && tab === 'caregiver' ? (
        <CaregiverFlow
          state={state}
          caregiverList={caregiverList}
          alertsCount={alerts.length}
          activeEventId={activeCareEventId}
          setActiveEventId={setActiveCareEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          homeSections={{ header: true, purchase: true, courseReport: false, alertList: false, feedback: false }}
        />
      ) : null}

      {stage === 'purchase' && tab === 'doctor' ? (
        <DoctorNudge>本环节的主操作在「患者端：到货确认」与「家属端：购药清单状态」；医生端在真实产品中可接收脱敏状态用于随访管理（此处不展开）。</DoctorNudge>
      ) : null}

      {stage === 'medication' && tab === 'patient' ? (
        <PatientFlow
          state={state}
          enriched={enriched}
          activeEventId={activePatientEventId}
          setActiveEventId={setActivePatientEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          onAskCaregiverConfirm={(eventId) => {
            setTab('caregiver')
            setActiveCareEventId(eventId)
          }}
          onTriggerReminderDemo={(eventId) => setReminderEventId(eventId)}
          homeSections={{
            journey: false,
            rxList: false,
            medsReceived: false,
            greeting: true,
            planSummary: true,
            followUps: false,
            todayList: true,
          }}
        />
      ) : null}

      {stage === 'medication' && tab === 'caregiver' ? (
        <>
          <CaregiverNudge>本环节重点看：异常阈值、列表可见性、以及长辈端「药品就位」状态。</CaregiverNudge>
          <CaregiverFlow
            state={state}
            caregiverList={caregiverList}
            alertsCount={alerts.length}
            activeEventId={activeCareEventId}
            setActiveEventId={setActiveCareEventId}
            dispatch={dispatch}
            pushUndo={pushUndo}
            homeSections={{ header: true, purchase: false, courseReport: false, alertList: false, feedback: false }}
          />
        </>
      ) : null}

      {stage === 'medication' && tab === 'doctor' ? (
        <DoctorNudge>医生端不直接操作「每日提醒」交互；此处建议切到患者端体验提醒弹窗与语音播报演示。</DoctorNudge>
      ) : null}

      {stage === 'exception' && tab === 'patient' ? (
        <>
          <Card title="演示快捷操作（异常入口）">
            <div className="space-y-3 text-base leading-relaxed text-zinc-700">
              <div>你可以点下面按钮一键模拟「我不确定」，再切换到家属端看异常列表如何唤醒。</div>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <PrimaryButton tone="amber" className="sm:max-w-xs" onClick={simulateUncertain}>
                  一键模拟：下一笔 → 不确定
                </PrimaryButton>
                <SecondaryButton className="sm:max-w-xs" onClick={jumpCareForActiveUncertain}>
                  跳到家属端处理（如有不确定）
                </SecondaryButton>
              </div>
            </div>
          </Card>
          <PatientFlow
            state={state}
            enriched={enriched}
            activeEventId={activePatientEventId}
            setActiveEventId={setActivePatientEventId}
            dispatch={dispatch}
            pushUndo={pushUndo}
            onAskCaregiverConfirm={(eventId) => {
              setTab('caregiver')
              setActiveCareEventId(eventId)
            }}
            onTriggerReminderDemo={(eventId) => setReminderEventId(eventId)}
            homeSections={{
              journey: false,
              rxList: false,
              medsReceived: false,
              greeting: true,
              planSummary: false,
              followUps: false,
              todayList: true,
            }}
          />
        </>
      ) : null}

      {stage === 'exception' && tab === 'caregiver' ? (
        <CaregiverFlow
          state={state}
          caregiverList={caregiverList}
          alertsCount={alerts.length}
          activeEventId={activeCareEventId}
          setActiveEventId={setActiveCareEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          homeSections={{ header: true, purchase: false, courseReport: false, alertList: true, feedback: false }}
        />
      ) : null}

      {stage === 'exception' && tab === 'doctor' ? (
        <DoctorNudge>异常处理主要由家属端完成：通话确认、代确认、改时间与介入记录；医生端在真实产品中可查看审计与脱敏摘要（此处不展开）。</DoctorNudge>
      ) : null}

      {stage === 'followup' && tab === 'patient' ? (
        <PatientFlow
          state={state}
          enriched={enriched}
          activeEventId={activePatientEventId}
          setActiveEventId={setActivePatientEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          onAskCaregiverConfirm={(eventId) => {
            setTab('caregiver')
            setActiveCareEventId(eventId)
          }}
          onTriggerReminderDemo={(eventId) => setReminderEventId(eventId)}
          homeSections={{
            journey: false,
            rxList: false,
            medsReceived: false,
            greeting: false,
            planSummary: false,
            followUps: true,
            todayList: false,
          }}
        />
      ) : null}

      {stage === 'followup' && tab === 'caregiver' ? (
        <CaregiverFlow
          state={state}
          caregiverList={caregiverList}
          alertsCount={alerts.length}
          activeEventId={activeCareEventId}
          setActiveEventId={setActiveCareEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          homeSections={{ header: true, purchase: false, courseReport: true, alertList: false, feedback: false }}
        />
      ) : null}

      {stage === 'followup' && tab === 'doctor' ? (
        <DoctorFlow state={state} dispatch={dispatch} sections={{ overview: true, feedback: false }} />
      ) : null}

      {stage === 'feedback' && tab === 'patient' ? (
        <PatientNudge>
          原型未强制患者填写问卷（避免增加长辈负担）。真实产品中可用极简二选一收集体验；本演示请重点看家属端与医生端反馈入口。
        </PatientNudge>
      ) : null}

      {stage === 'feedback' && tab === 'caregiver' ? (
        <CaregiverFlow
          state={state}
          caregiverList={caregiverList}
          alertsCount={alerts.length}
          activeEventId={activeCareEventId}
          setActiveEventId={setActiveCareEventId}
          dispatch={dispatch}
          pushUndo={pushUndo}
          homeSections={{ header: false, purchase: false, courseReport: false, alertList: false, feedback: true }}
        />
      ) : null}

      {stage === 'feedback' && tab === 'doctor' ? (
        <DoctorFlow state={state} dispatch={dispatch} sections={{ overview: false, feedback: true }} />
      ) : null}

      <footer className="rounded-2xl border border-zinc-200 bg-white p-4 text-base leading-relaxed text-zinc-700 shadow-sm">
        免责声明：本应用仅提供用药提醒与协作功能，不构成医疗建议，具体用药请遵循医生指导。
      </footer>
    </div>
  )
}
