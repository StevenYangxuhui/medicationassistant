import { isoDateToday, isoNow, todayAt } from '../lib/time'
import type {
  CareJourney,
  CaregiverFeedback,
  ConsultSnap,
  DoctorReportFeedback,
  DoseEvent,
  FollowUpItem,
  JourneyStepId,
  JourneyStepStatus,
  PurchaseOrder,
  PurchaseOrderStatus,
  PurchaseSnap,
  RxMedication,
  Settings,
  State,
} from './types'

export type Action =
  | { type: 'RESET_DEMO' }
  | { type: 'SET_OVERDUE'; value: 30 | 60 }
  | { type: 'SET_VISIBILITY'; value: Settings['visibility'] }
  | { type: 'PATCH_SETTINGS'; patch: Partial<Settings> }
  | { type: 'UPDATE_EVENT'; id: string; patch: Partial<DoseEvent> }
  | { type: 'RESTORE_EVENT'; event: DoseEvent }
  | { type: 'SET_JOURNEY_STEP'; step: JourneyStepId; status: JourneyStepStatus }
  | { type: 'SET_JOURNEY'; journey: CareJourney }
  | { type: 'UPDATE_CONSULT'; patch: Partial<ConsultSnap> }
  | { type: 'UPDATE_PURCHASE'; patch: Partial<PurchaseSnap> }
  | { type: 'ADD_FOLLOW_UP'; item: FollowUpItem }
  | { type: 'PATCH_FOLLOW_UP'; id: string; patch: Partial<FollowUpItem> }
  | { type: 'REMOVE_FOLLOW_UP'; id: string }
  | { type: 'RESTORE_FOLLOW_UPS'; items: FollowUpItem[] }
  | { type: 'PATCH_PURCHASE_ORDER'; rxMedId: string; patch: Partial<PurchaseOrder> }
  | { type: 'SET_MEDS_RECEIVED_CONFIRMED'; value: boolean }
  | { type: 'SUBMIT_CAREGIVER_FEEDBACK'; value: CaregiverFeedback }
  | { type: 'SUBMIT_DOCTOR_FEEDBACK'; value: DoctorReportFeedback }

export const STORAGE_KEY = 'med-guardian:new-prototype:v3'

function mergePurchaseOrder(prev: PurchaseOrder | undefined, rxMedId: string, patch: Partial<PurchaseOrder>, updatedAt: string): PurchaseOrder {
  const base: PurchaseOrder = prev ?? { rxMedId, status: '未开始', updatedAt }
  return {
    ...base,
    ...patch,
    rxMedId,
    updatedAt,
    status: patch.status ?? base.status,
  }
}

function defaultJourney(): CareJourney {
  return {
    consult: '进行中',
    purchase: '未开始',
    medication: '未开始',
    refill: '未开始',
  }
}

function defaultPurchase(): PurchaseSnap {
  return {
    hasPrescription: false,
    medsAtHome: false,
    understoodHowToTake: false,
    note: '',
  }
}

function defaultFollowUps(): FollowUpItem[] {
  const d = new Date()
  d.setDate(d.getDate() + 14)
  d.setHours(10, 0, 0, 0)
  return [
    {
      id: 'fu-demo-1',
      title: '心内科复诊（示例）',
      dueAt: d.toISOString(),
      place: '社区卫生中心',
      note: '带上最近的血压记录即可',
      completed: false,
    },
  ]
}

function rxValidUntil(days: number) {
  const v = new Date()
  v.setDate(v.getDate() + days)
  v.setHours(23, 59, 59, 999)
  return v.toISOString()
}

export function defaultRxMedications(): RxMedication[] {
  const valid = rxValidUntil(7)
  return [
    {
      id: 'rx1',
      displayName: '二甲双胍片',
      genericName: '二甲双胍',
      doseText: '0.5g',
      spec: '0.5g×20片',
      manufacturer: '示例制药',
      quantityText: '2盒',
      howToTake: '饭后温水送服',
      timeLabels: '早/晚',
      courseDays: 28,
      insuranceNote: '医保目录以当地结算为准（演示）',
      rxValidUntil: valid,
    },
    {
      id: 'rx2',
      displayName: '缬沙坦胶囊',
      genericName: '缬沙坦',
      doseText: '80mg',
      spec: '80mg×7粒',
      manufacturer: '示例制药',
      quantityText: '1盒',
      howToTake: '晨起空腹或遵医嘱',
      timeLabels: '早',
      courseDays: 28,
      insuranceNote: '医保目录以当地结算为准（演示）',
      rxValidUntil: valid,
    },
    {
      id: 'rx3',
      displayName: '阿托伐他汀钙片',
      genericName: '阿托伐他汀',
      doseText: '20mg',
      spec: '20mg×7片',
      manufacturer: '示例制药',
      quantityText: '1盒',
      howToTake: '晚餐后',
      timeLabels: '晚',
      courseDays: 28,
      insuranceNote: '医保目录以当地结算为准（演示）',
      rxValidUntil: valid,
    },
    {
      id: 'rx4',
      displayName: '维生素D软胶囊',
      genericName: '维生素D',
      doseText: '1粒',
      spec: '400IU×30粒',
      manufacturer: '示例保健',
      quantityText: '1瓶',
      howToTake: '随餐',
      timeLabels: '午',
      courseDays: 60,
      insuranceNote: '以门店结算为准（演示）',
      rxValidUntil: valid,
    },
    {
      id: 'rx5',
      displayName: '硝苯地平缓释片',
      genericName: '硝苯地平',
      doseText: '30mg',
      spec: '30mg×7片',
      manufacturer: '示例制药',
      quantityText: '1盒',
      howToTake: '整片吞服，勿掰开',
      timeLabels: '晚',
      courseDays: 28,
      insuranceNote: '医保目录以当地结算为准（演示）',
      rxValidUntil: valid,
    },
  ]
}

function defaultPurchaseOrders(rx: RxMedication[]): PurchaseOrder[] {
  const t = isoNow()
  const statuses: PurchaseOrderStatus[] = ['配送中', '已下单', '待支付', '已送达', '异常']
  const notes: (string | undefined)[] = [undefined, undefined, undefined, undefined, '可咨询线下药店或同通用名替代（演示）']
  return rx.map((m, i) => ({
    rxMedId: m.id,
    status: statuses[i] ?? '未开始',
    statusNote: notes[i],
    updatedAt: t,
  }))
}

function defaultCaregiverFeedback(): CaregiverFeedback {
  return { comment: '' }
}

function defaultDoctorReport(): DoctorReportFeedback {
  return { note: '' }
}

export function makeDemoState(): State {
  const now = new Date()
  const soon = new Date(now.getTime() + 3 * 60 * 1000)
  soon.setSeconds(0, 0)

  const rx = defaultRxMedications()
  const mapRx = new Map(rx.map((m) => [m.id, m]))

  const mk = (
    id: string,
    rxMedId: string,
    medName: string,
    doseText: string,
    scheduledAt: string,
  ): DoseEvent => ({
    id,
    medName,
    doseText,
    scheduledAt,
    status: '未确认',
    updatedAt: isoNow(),
    rxMedId,
    howToTake: mapRx.get(rxMedId)?.howToTake,
  })

  return {
    patientName: '王阿姨',
    caregiverName: '小王（女儿）',
    settings: {
      overdueMinutes: 30,
      visibility: '只看异常',
      caregiverPhone: '',
      patientSimpleMode: false,
    },
    events: [
      mk('e1', 'rx1', '二甲双胍片', '0.5g', todayAt(8, 0)),
      mk('e2', 'rx2', '缬沙坦胶囊', '80mg', todayAt(13, 0)),
      mk('e3', 'rx3', '阿托伐他汀钙片', '20mg', todayAt(20, 0)),
      mk('e4', 'rx4', '维生素D软胶囊', '1粒', soon.toISOString()),
      mk('e5', 'rx5', '硝苯地平缓释片', '30mg', todayAt(22, Math.max(0, now.getMinutes() - 10))),
    ],
    journey: defaultJourney(),
    consult: {
      note: '医生提醒：按时吃药，不要自己停药；如有不适先联系医生。',
      lastVisitAt: isoDateToday(),
    },
    purchase: defaultPurchase(),
    followUps: defaultFollowUps(),
    rxMedications: rx,
    purchaseOrders: defaultPurchaseOrders(rx),
    medsReceivedConfirmed: false,
    caregiverFeedback: defaultCaregiverFeedback(),
    doctorReport: defaultDoctorReport(),
  }
}

export function normalizeState(input: unknown): State {
  const demo = makeDemoState()
  if (!input || typeof input !== 'object') return demo
  const s = input as Partial<State>
  const settings: Settings = { ...demo.settings, ...(s.settings ?? {}) }
  const journey: CareJourney = { ...demo.journey, ...((s.journey as Partial<CareJourney>) ?? {}) }
  const consult: ConsultSnap = { ...demo.consult, ...(s.consult ?? {}) }
  const purchase: PurchaseSnap = { ...demo.purchase, ...(s.purchase ?? {}) }
  const followUps = Array.isArray(s.followUps) ? (s.followUps as FollowUpItem[]) : demo.followUps
  const events = Array.isArray(s.events) && s.events.length ? (s.events as DoseEvent[]) : demo.events
  const rxMedications = Array.isArray(s.rxMedications) && s.rxMedications.length ? (s.rxMedications as RxMedication[]) : demo.rxMedications
  const purchaseOrders = Array.isArray(s.purchaseOrders) && s.purchaseOrders.length ? (s.purchaseOrders as PurchaseOrder[]) : demo.purchaseOrders
  const medsReceivedConfirmed = typeof s.medsReceivedConfirmed === 'boolean' ? s.medsReceivedConfirmed : demo.medsReceivedConfirmed
  const caregiverFeedback: CaregiverFeedback = { ...demo.caregiverFeedback, ...(s.caregiverFeedback ?? {}) }
  const doctorReport: DoctorReportFeedback = { ...demo.doctorReport, ...(s.doctorReport ?? {}) }

  return {
    patientName: typeof s.patientName === 'string' ? s.patientName : demo.patientName,
    caregiverName: typeof s.caregiverName === 'string' ? s.caregiverName : demo.caregiverName,
    settings,
    events,
    journey,
    consult,
    purchase,
    followUps,
    rxMedications,
    purchaseOrders,
    medsReceivedConfirmed,
    caregiverFeedback,
    doctorReport,
  }
}

export function loadState(): State | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return normalizeState(JSON.parse(raw))
  } catch {
    return null
  }
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'RESET_DEMO':
      return makeDemoState()
    case 'SET_OVERDUE':
      return { ...state, settings: { ...state.settings, overdueMinutes: action.value } }
    case 'SET_VISIBILITY':
      return { ...state, settings: { ...state.settings, visibility: action.value } }
    case 'PATCH_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.patch } }
    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map((e) => (e.id === action.id ? { ...e, ...action.patch, updatedAt: isoNow() } : e)),
      }
    case 'RESTORE_EVENT':
      return {
        ...state,
        events: state.events.map((e) => (e.id === action.event.id ? { ...action.event, updatedAt: isoNow() } : e)),
      }
    case 'SET_JOURNEY_STEP':
      return {
        ...state,
        journey: { ...state.journey, [action.step]: action.status },
      }
    case 'SET_JOURNEY':
      return { ...state, journey: action.journey }
    case 'UPDATE_CONSULT':
      return { ...state, consult: { ...state.consult, ...action.patch } }
    case 'UPDATE_PURCHASE':
      return { ...state, purchase: { ...state.purchase, ...action.patch } }
    case 'ADD_FOLLOW_UP':
      return { ...state, followUps: [action.item, ...state.followUps] }
    case 'PATCH_FOLLOW_UP':
      return {
        ...state,
        followUps: state.followUps.map((x) => (x.id === action.id ? { ...x, ...action.patch } : x)),
      }
    case 'REMOVE_FOLLOW_UP':
      return { ...state, followUps: state.followUps.filter((x) => x.id !== action.id) }
    case 'RESTORE_FOLLOW_UPS':
      return { ...state, followUps: action.items }
    case 'PATCH_PURCHASE_ORDER': {
      const t = isoNow()
      const exists = state.purchaseOrders.some((o) => o.rxMedId === action.rxMedId)
      const next = exists
        ? state.purchaseOrders.map((o) =>
            o.rxMedId === action.rxMedId ? mergePurchaseOrder(o, action.rxMedId, action.patch, t) : o,
          )
        : [...state.purchaseOrders, mergePurchaseOrder(undefined, action.rxMedId, action.patch, t)]
      return { ...state, purchaseOrders: next }
    }
    case 'SET_MEDS_RECEIVED_CONFIRMED':
      return { ...state, medsReceivedConfirmed: action.value }
    case 'SUBMIT_CAREGIVER_FEEDBACK':
      return {
        ...state,
        caregiverFeedback: { ...state.caregiverFeedback, ...action.value, submittedAt: isoNow() },
      }
    case 'SUBMIT_DOCTOR_FEEDBACK':
      return {
        ...state,
        doctorReport: { ...state.doctorReport, ...action.value, submittedAt: isoNow() },
      }
    default:
      return state
  }
}
