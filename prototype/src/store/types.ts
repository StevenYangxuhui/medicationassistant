export type Tab = 'patient' | 'caregiver' | 'doctor'

export type DoseStatus = '未确认' | '已服用' | '稍后' | '跳过' | '不确定' | '已介入'
export type SkipReason = '忘带药' | '身体不适' | '不想吃' | '其他'

export type DoseEvent = {
  id: string
  medName: string
  doseText: string
  scheduledAt: string // ISO
  status: DoseStatus
  snoozedUntil?: string // ISO
  skipReason?: SkipReason
  updatedAt: string // ISO
  caregiverMark?: { type: '已通过通话确认' | '需要继续关注'; note?: string; at: string }
  /** 关联处方药品行（用于清单/购药/报告） */
  rxMedId?: string
  /** 服用方式说明（可由处方同步） */
  howToTake?: string
}

/** 处方解析后的药品行（患者清单 + 家属购药清单共用数据源） */
export type RxMedication = {
  id: string
  displayName: string
  genericName: string
  doseText: string
  spec: string
  manufacturer?: string
  quantityText: string
  howToTake: string
  timeLabels: string
  courseDays?: number
  insuranceNote?: string
  rxValidUntil?: string // ISO
}

/** 外接平台购药状态（原型内手动推进，模拟回传） */
export type PurchaseOrderStatus = '未开始' | '待支付' | '已下单' | '配送中' | '已送达' | '异常'

export type PurchaseOrder = {
  rxMedId: string
  status: PurchaseOrderStatus
  statusNote?: string
  updatedAt: string
}

export type CaregiverFeedback = {
  reminderOk?: '是' | '一般' | '否'
  easyOk?: '是' | '一般' | '否'
  helped?: '是' | '一般' | '否'
  comment: string
  submittedAt?: string
}

export type DoctorReportFeedback = {
  dataHelpful?: boolean
  note: string
  submittedAt?: string
}

export type Settings = {
  overdueMinutes: 30 | 60
  visibility: '只看异常' | '查看全部'
  /** 一键联系家属（tel） */
  caregiverPhone: string
  /** 老人端极简首页：仅突出下一次用药的两个按钮 */
  patientSimpleMode: boolean
}

/** 连贯服务四步：问诊 → 购药 → 用药 → 续方 */
export type JourneyStepId = 'consult' | 'purchase' | 'medication' | 'refill'
export type JourneyStepStatus = '未开始' | '进行中' | '已完成'

export type CareJourney = Record<JourneyStepId, JourneyStepStatus>

export type ConsultSnap = {
  note: string
  lastVisitAt?: string // ISO date (date-only ok)
}

export type PurchaseSnap = {
  hasPrescription: boolean
  medsAtHome: boolean
  understoodHowToTake: boolean
  note: string
}

export type FollowUpItem = {
  id: string
  title: string
  dueAt: string // ISO
  place?: string
  note?: string
  completed: boolean
}

export type State = {
  patientName: string
  caregiverName: string
  settings: Settings
  events: DoseEvent[]
  journey: CareJourney
  consult: ConsultSnap
  purchase: PurchaseSnap
  followUps: FollowUpItem[]
  /** 线上复诊后的处方药品行（演示：由系统“解析”生成） */
  rxMedications: RxMedication[]
  /** 购药单状态（演示：模拟平台回传） */
  purchaseOrders: PurchaseOrder[]
  /** 药品已送达并就位（购药确认 → 用药提醒前置条件） */
  medsReceivedConfirmed: boolean
  caregiverFeedback: CaregiverFeedback
  doctorReport: DoctorReportFeedback
}

