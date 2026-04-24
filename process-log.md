## Process Log（项目进度日志）

## 1. 当前阶段（Current Phase）
- 阶段：对外 Demo 化（环节侧边栏 × 顶部三端视角 + 演示脚本 README）
- 目标：让首次打开演示的人无需引导也能按「环节 0→6 × 患者/家属/医生」完成一次完整观看与验证。

## 2. 最近一次完成的任务（Last Completed Tasks）
- 已按 `prd_complete.md` 扩展原型能力，并将用户指令归档到 `prompt.md`（条目 9）。
- 数据层：`STORAGE_KEY` 升级到 `med-guardian:new-prototype:v3`（含 `rxMedications`、`purchaseOrders`、`medsReceivedConfirmed`、双端反馈、设置项等）；此前 v2 的旅程/复诊能力仍保留并兼容 `normalizeState`。
- 患者端：大字处方清单、到货确认、语音播报（Web Speech）、一键拨号、极简两键首页；旅程与今日任务联动逻辑保持不变。
- 家属端：购药清单/状态模拟/占位跳转、疗程概要、反馈问卷、异常处理「代确认/改时间」、联系电话配置。
- 医生端：底部导航第三入口「医生」——数据概要 + 报告有效性反馈（演示）。
- 更新 `requirements.txt` 验收步骤；`useUndoBar` 继续覆盖关键操作撤销。

## 3. 待解决的问题 / 下一步计划
- 下一步（建议迭代顺序）：
  1. 对接真实外呼/短信/推送与合规购药平台 API（当前均为占位与手动模拟）。
  2. 将 `rxMedications` / `purchaseOrders` / 依从性事件与 `technical_spec.md` 集合结构对齐，准备云数据库与审计日志。
  3. 医生端与院内/互联网医院系统授权同步（OIDC/单点登录等）与脱敏导出。
- 说明：本地若仍为更旧 key（v1/v2），首次打开可能以全新演示数据为准；需要可先点「重置演示」或清理站点存储。

## 4. 关键技术决策备忘（Tech Decisions）
- 原型阶段仍以 localStorage 为唯一持久化；旅程与复诊数据与用药事件并列存储，通过 `normalizeState` 兼容缺字段的旧 JSON。
- UI 继续遵守：`prompt.md` 第 5 条（适老化、蓝/绿主色、琥珀提示、30 秒撤销、免责声明固定展示）。
