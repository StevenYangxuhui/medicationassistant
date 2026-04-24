## 《技术规格说明书》｜用药守护小管家（MVP）

参考：`prd_simple.md`（MVP 功能与用户路径）、`prototype/`（原型交互与界面）。

目标：一个链接同时承载**患者端 + 家属端**的 Web 应用；尽量“零运维”、国内可用、低成本、上手友好。

---

## 1) 核心架构图（文字版）

**整体形态：前端静态站点 + BaaS（云开发）后端能力**

- **客户端（Web / PWA）**
  - React（Hooks）单页应用
  - 同一站点内通过“角色切换/路由”提供患者端与家属端
  - 调用后端 API（HTTPS）
  - 本地缓存（localStorage）用于“离线/弱网兜底”

- **后端（BaaS：腾讯云 CloudBase 云开发）**
  - **鉴权**：匿名/手机号登录（后续按合规逐步开）
  - **云函数（API 层）**：承载 REST 风格接口（创建计划、生成用药事件、确认、异常、撤销）
  - **数据库（NoSQL）**：保存用户、绑定关系、计划、事件、介入记录、审计
  - **定时触发（可选）**：生成每日事件、计算异常队列（MVP 也可由前端按规则实时算）

- **通知通道（MVP 不强依赖，后续演进）**
  - MVP：站内提醒（Web）+ “触发事件演示”
  - 后续：短信/企业微信/公众号模板消息（需要主体与审核，且成本增加）

数据流（关键闭环）：
1) 计划创建 → 2) 生成用药事件 → 3) 患者确认/跳过/不确定 → 4) 异常规则计算 → 5) 家属介入标记 → 6) 形成可追溯记录/摘要导出

---

## 2) 技术栈推荐（结合你的四条约束）

### 2.1 客户端框架
- **React + Hooks + TypeScript + Vite**
  - **原因（上手/生态）**：文档完善、示例多、国内社区资料丰富
  - **原因（成本/部署）**：前端可纯静态部署，成本极低
- **Tailwind CSS**
  - **原因（效率/一致性）**：适老化与双端一致风格更容易规范化

### 2.2 后端服务（零运维优先）
- **首推：腾讯云 CloudBase（云开发）**
  - **为什么适合你**
    - **零运维**：不用自建服务器，不用管 Nginx、证书续期、扩容
    - **国内可用**：腾讯云国内访问稳定，合规路径清晰
    - **低成本**：有免费/低价档，按量计费适合 MVP
    - **上手**：官方文档与示例较全，适合独立开发者快速落地

> 备选（同类思路）：阿里云 FC + 表格存储/数据库 + OSS 静态托管（也可行，但拼装感更强，上手成本略高）。

### 2.3 数据库选型
- **CloudBase Database（NoSQL）**
  - **原因**：与云函数/鉴权天然集成、少运维、适合 MVP 快速迭代

---

## 3) 数据库设计（Table Schema / Collections）

> CloudBase 为 NoSQL，这里用“集合/文档”描述；若未来迁移到关系型数据库，也能直接映射成表。

### 3.1 `users`
记录用户基础信息（患者/家属都在这里）
- `_id`: string
- `role`: `'patient' | 'caregiver'`（一个账号可多角色时改为数组）
- `displayName`: string
- `phoneMasked`: string（展示用，可空；避免存明文手机号）
- `createdAt`, `updatedAt`: ISO datetime

### 3.2 `bindings`
患者与家属绑定关系与授权范围
- `_id`
- `patientUserId`
- `caregiverUserId`
- `visibility`: `'only_alerts' | 'all'`（与 PRD 一致）
- `status`: `'active' | 'revoked'`
- `createdAt`, `updatedAt`

### 3.3 `med_plans`
用药计划（可由家属代建）
- `_id`
- `patientUserId`
- `createdByUserId`（家属代建/患者自建）
- `name`: string（例如“王阿姨的长期用药”）
- `items`: array
  - `itemId`
  - `medName`
  - `doseText`
  - `schedule`: 结构化频次（如：每日/每周、时段/具体时间）
  - `notes`: string（注意事项）
- `startDate`, `endDate?`
- `createdAt`, `updatedAt`

### 3.4 `dose_events`
每日/每次“需要确认”的事件（核心）
- `_id`
- `patientUserId`
- `planId`
- `planItemId`
- `medName`, `doseText`
- `scheduledAt`: ISO datetime
- `status`: `'pending'|'taken'|'snoozed'|'skipped'|'uncertain'|'caregiver_confirmed'`
- `snoozedUntil?`
- `skipReason?`: `'忘带药'|'身体不适'|'不想吃'|'其他'`
- `caregiverMark?`:
  - `type`: `'confirmed_by_call'|'keep_watch'`
  - `note?`
  - `at`
- `updatedAt`, `createdAt`

### 3.5 `audit_logs`（建议有）
关键操作可追溯（满足 PRD “审计与可追溯”）
- `_id`
- `actorUserId`
- `patientUserId`
- `eventId`
- `action`: `'MARK_TAKEN'|'SNOOZE'|'SKIP'|'UNCERTAIN'|'CARE_MARK'|'UNDO'`
- `payload`: object（变更前后快照/原因等）
- `createdAt`

---

## 4) API 接口清单（REST 风格）

统一约定：
- Base URL：`/api`
- 鉴权：CloudBase 登录态（cookie/token）
- 返回：`{ ok: boolean, data?: any, error?: { code, message } }`

### 4.1 绑定与授权
- `POST /api/bindings`：创建绑定（患者扫码/验证码）
- `GET /api/bindings/me`：查询我的绑定关系
- `PATCH /api/bindings/:id`：修改授权范围（only_alerts/all）或解除绑定

### 4.2 计划与事件
- `POST /api/plans`：创建/代建用药计划
- `GET /api/plans/:patientId`：获取患者计划
- `POST /api/events/generate`：生成某日 dose events（定时任务或手动触发）
- `GET /api/events?patientId=&date=`：按天拉取事件列表

### 4.3 患者确认（核心闭环）
- `POST /api/events/:id/taken`
- `POST /api/events/:id/snooze`（body: `{ minutes }`）
- `POST /api/events/:id/skip`（body: `{ reason }`）
- `POST /api/events/:id/uncertain`

### 4.4 家属介入（护栏接管）
- `GET /api/alerts?patientId=&date=`：异常列表（后端计算或返回事件让前端计算）
- `POST /api/events/:id/caregiver-mark`（body: `{ type, note? }`）

### 4.5 撤销（30 秒）
- `POST /api/events/:id/undo`（body: `{ snapshotId }` 或直接传回滚版本号）
  - MVP 也可以只在前端做撤销；上线后建议在后端做“可审计的撤销”

### 4.6 摘要导出（可选 P0-5）
- `GET /api/reports/adherence?patientId=&range=7d|30d`：依从概览
- `GET /api/reports/visit-summary?patientId=&range=30d`：复诊摘要（文本/JSON，后续再做 PDF）

---

## 5) 项目目录结构（建议）

```
MedicationAssistant/
  prototype/                 # 前端（React + Vite）
    src/
      app/                   # 页面与路由（患者端/家属端）
      components/            # 轻量通用组件（Button/Card/Modal）
      store/                 # 状态管理（Context + reducer）
      lib/                   # 工具函数（时间、规则计算、权限）
      assets/
    package.json
    vite.config.ts
  backend/                   # CloudBase 云函数（可选；MVP 先无）
    functions/
      api/
        index.ts
  docs/
    prd_simple.md
    technical_spec.md
  requirements.txt           # 环境/运行说明（本文）
```

---

## 6) 风险评估（提前告知可能的坑）

### 6.1 “提醒可靠性”在 Web 上天然不稳
- **坑**：纯 Web 推送在 iOS/部分国产浏览器上受限
- **应对（MVP）**：原型先用站内提醒与触发事件演示；正式版再逐步接短信/微信等通道（合规+成本评估）

### 6.2 合规边界（医疗建议 vs 行为建议）
- **坑**：文案容易越界成“医疗决策”
- **应对**：所有提示保持“建议级”，避免剂量/处方判断；全局固定免责声明；关键页面避免强刺激弹窗

### 6.3 数据隐私与家庭协作的“监控感”
- **坑**：家属端如果信息过全，会让患者感到被监控
- **应对**：默认 only_alerts；所有话术以“关怀确认”为中心；提供授权范围与解除绑定

### 6.4 NoSQL 结构演进与数据一致性
- **坑**：计划结构改动可能影响历史事件
- **应对**：事件落地时冗余 `medName/doseText`；计划变更不回写历史事件；用版本字段做迁移

### 6.5 成本不可控点
- **坑**：短信/语音/外部消息通道一接入就开始烧钱
- **应对**：先做“异常列表+一键拨打电话+话术模板”，把成本留给真正需要的用户再开通

