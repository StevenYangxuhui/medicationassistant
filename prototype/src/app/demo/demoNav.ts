export type DemoStageId = 'intro' | 'rx' | 'purchase' | 'medication' | 'exception' | 'followup' | 'feedback'

export type DemoStageMeta = {
  id: DemoStageId
  title: string
  /** 环节说明：给观看者“看什么” */
  watchFor: string
}

export const DEMO_STAGES: DemoStageMeta[] = [
  {
    id: 'intro',
    title: '0. 开场与演示说明',
    watchFor: '了解产品定位、演示边界（非真实医疗/非真实下单），以及推荐浏览顺序。',
  },
  {
    id: 'rx',
    title: '1. 电子处方与双清单',
    watchFor: '患者端“大字用药清单”；家属端“购药字段”；医生端“同步后的处方摘要”。',
  },
  {
    id: 'purchase',
    title: '2. 购药协同与到货确认',
    watchFor: '家属端推进购药状态（模拟回传）；患者端确认“药品已就位”。',
  },
  {
    id: 'medication',
    title: '3. 每日用药与提醒',
    watchFor: '患者端进度、语音试听、弹窗提醒演示；家属端协作设置入口。',
  },
  {
    id: 'exception',
    title: '4. 异常与家人护栏',
    watchFor: '不确定/超时进入家属异常列表；代确认、改时间、通话确认与 30 秒撤销。',
  },
  {
    id: 'followup',
    title: '5. 复诊与疗程概要',
    watchFor: '患者端复诊提醒；家属端疗程统计；医生端依从性聚合（演示）。',
  },
  {
    id: 'feedback',
    title: '6. 反馈与沉淀',
    watchFor: '家属端问卷；医生端“报告有效性”反馈；患者端在真实产品中可极简收集体验。',
  },
]

export function demoStageTitle(id: DemoStageId) {
  return DEMO_STAGES.find((s) => s.id === id)?.title ?? id
}
