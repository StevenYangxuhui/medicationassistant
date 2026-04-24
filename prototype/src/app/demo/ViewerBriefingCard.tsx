function ViewerBriefingDetails() {
  return (
    <div className="space-y-5 text-base leading-relaxed text-zinc-800">
      <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4 text-zinc-900">
        <div className="text-lg font-semibold text-zinc-900">一句话</div>
        <div className="mt-2">
          我们面向<strong className="font-semibold">独居/半独居、需长期用药的中老年患者</strong>及其家属，做一款
          <strong className="font-semibold">院外用药执行与协作</strong>产品：让长辈<strong className="font-semibold">愿意用、少羞耻</strong>，让子女在<strong className="font-semibold">异常时</strong>能温和介入，并把疗程信息沉淀为复诊可用的<strong className="font-semibold">结构化摘要（演示）</strong>。
        </div>
      </div>

      <section className="space-y-2">
        <div className="text-lg font-semibold text-zinc-900">价值观导向</div>
        <ul className="list-disc space-y-2 pl-5 text-zinc-700">
          <li>
            <span className="font-semibold text-zinc-900">尊严优先：</span>
            患者端极简、低打扰；避免羞辱式措辞与刺激性视觉；「不确定」是保护性路径而非问责。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">安全可接管：</span>
            提醒可以做得更友好，但<strong className="font-semibold">最后一道护栏</strong>应在家属协作侧可确认、可追溯（演示中为异常列表与介入记录）。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">边界清晰：</span>
            产品提供提醒与协作，<strong className="font-semibold">不构成医疗决策</strong>；具体用药遵循医生指导。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">隐私与可持续：</span>
            接受去标识化依从数据用于改进体验，但须保护隐私；当前版本不以「卖药/供应链变现」为目标（与早期对齐一致）。
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <div className="text-lg font-semibold text-zinc-900">致力于解决的痛点</div>
        <ul className="list-disc space-y-2 pl-5 text-zinc-700">
          <li>
            <span className="font-semibold text-zinc-900">购药难：</span>
            线上流程复杂、易买错/断供；需要「给家属的清单字段」与状态可见（演示为手工推进的购药状态）。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">用药乱：</span>
            漏服、错服、忘服；需要大字清单、可理解的节奏与温和提醒（演示含语音播报占位）。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">反馈断：</span>
            子女难以及时知道执行层异常；需要「异常才唤醒」与可协作处理（非 24 小时监控）。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">复诊盲：</span>
            医生缺少客观依从信息；需要疗程概要聚合（演示），未来对接合规系统。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">协作羞耻与误判（关键）：</span>
            长辈羞于求助、可能误判自身状态；用「我不确定」与家属侧话术建议降低心理成本，同时守住安全。
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <div className="text-lg font-semibold text-zinc-900">从产品角度：需求拆解 → 本 Demo 对应的迭代闭环</div>
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-zinc-700">
          左侧「环节 0→6」本质是把需求拆成可验收的<strong className="font-semibold text-zinc-900">用户旅程切片</strong>；每个切片在<strong className="font-semibold text-zinc-900">患者/家属/医生</strong>三端呈现不同界面，用来讲清分工。
        </div>
        <ol className="list-decimal space-y-2 pl-5 text-zinc-700">
          <li>
            <span className="font-semibold text-zinc-900">清单层：</span>
            处方解析 → 患者大字清单 + 家属购药清单（同一数据源，不同呈现）。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">协同层：</span>
            购药状态（模拟回传）→ 患者「药品就位」确认 → 提升用药执行可信度。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">执行层：</span>
            今日任务、提醒弹窗、极简模式、语音试听、30 秒撤销。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">护栏层：</span>
            不确定/超时等异常 → 家属介入、代操作、改时间、通话确认记录。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">复盘层：</span>
            复诊提醒 + 疗程概要（家属/医生演示聚合）。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">沉淀层：</span>
            家属问卷 + 医生对数据报告有效性的反馈 → 驱动下一轮产品迭代（演示表单）。
          </li>
        </ol>
      </section>

      <section className="space-y-2">
        <div className="text-lg font-semibold text-zinc-900">从 Demo 到上线的规划（路线示意）</div>
        <ul className="list-disc space-y-2 pl-5 text-zinc-700">
          <li>
            <span className="font-semibold text-zinc-900">阶段 A · 交互验证（当前）：</span>
            本地/静态演示，验证信息架构、适老化交互、三端分工与叙事；不含真实交易与真实处方流转。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">阶段 B · 可登录与可审计：</span>
            账号体系、家庭成员绑定、权限与操作日志；数据上云（如 BaaS），满足最小合规与安全基线。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">阶段 C · 可靠触达：</span>
            在合规前提下接入短信/推送/语音外呼等通道（按地区与资质分步），补齐「到点提醒」可靠性。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">阶段 D · 处方与购药合规对接（可选）：</span>
            与合规互联网医院/平台对接处方校验与状态回传；不做超出资质的医疗行为。
          </li>
          <li>
            <span className="font-semibold text-zinc-900">阶段 E · 发布与运营：</span>
            静态站点托管、监控告警、隐私政策与用户协议、灰度发布与关键指标（依从改善、异常处理时效等）。
          </li>
        </ul>
      </section>

      <details className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
        <summary className="cursor-pointer text-base font-semibold text-zinc-900">演示边界（点击展开）</summary>
        <div className="mt-3 text-base leading-relaxed text-zinc-700">
          本页面用于<strong className="font-semibold">展示协作逻辑与交互原则</strong>：外接购药、真实处方流转、真实消息通道、院内系统对接等均以占位或模拟数据呈现；不作为诊疗依据。
        </div>
      </details>
    </div>
  )
}

/**
 * 顶栏「给观看者」：默认一句话；鼠标悬停（或键盘聚焦）展开价值观、痛点、闭环与上线规划。
 */
export function ViewerBriefingCard() {
  return (
    <div className="group/brief relative z-30 w-full outline-none" tabIndex={0}>
      <section
        className="rounded-2xl border border-zinc-200 bg-white shadow-sm transition group-hover/brief:rounded-b-none group-hover/brief:border-b-0 group-hover/brief:shadow-md group-focus-within/brief:rounded-b-none group-focus-within/brief:border-b-0 group-focus-within/brief:shadow-md"
        aria-label="给观看者的一句话，悬停或聚焦查看完整说明"
      >
        <div className="px-5 py-4">
          <div className="text-lg font-semibold text-zinc-900">给观看者的一句话</div>
          <p className="mt-3 text-base leading-relaxed text-zinc-700">
            这不是真实医疗产品：无真实下单、无真实处方流转。演示目标是让决策者快速理解「清单 → 购药 → 用药 → 异常 → 复诊数据 → 反馈」如何分工协作。
          </p>
          <p className="mt-3 text-base text-zinc-600">
            <span className="font-medium text-zinc-800">提示：</span>
            将鼠标移入此区域（或按 Tab 聚焦），可查看我们的价值观、痛点、迭代闭环与 Demo→上线 路线。
          </p>
        </div>
      </section>

      <div
        className="invisible absolute left-0 right-0 top-full z-50 max-h-[min(75vh,40rem)] -mt-px overflow-y-auto rounded-b-2xl border border-t-0 border-zinc-200 bg-white px-5 py-4 opacity-0 shadow-lg transition duration-150 group-hover/brief:visible group-hover/brief:opacity-100 group-focus-within/brief:visible group-focus-within/brief:opacity-100"
        role="region"
        aria-label="给观看者的完整说明"
      >
        <ViewerBriefingDetails />
      </div>
    </div>
  )
}
