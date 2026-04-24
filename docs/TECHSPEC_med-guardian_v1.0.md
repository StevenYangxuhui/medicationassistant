## 《技术规格说明书》｜用药守护小管家（MVP）

参考：`PRD_med-guardian_v1.0.md`、`prototype/`。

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

> 备选：阿里云 FC + OSS 静态托管（可行，但拼装感更强，上手成本略高）。

### 2.3 数据库选型
- **CloudBase Database（NoSQL）**
  - **原因**：与云函数/鉴权天然集成、少运维、适合 MVP 快速迭代

---

## 3) 数据库设计（Collections / Table Schema）

### 3.1 `users`
- `_id`: string
- `role`: `'patient' | 'caregiver'`
- `displayName`: string
- `phoneMasked`: string
- `createdAt`, `updatedAt`: ISO datetime

### 3.2 `bindings`
- `_id`
- `patientUserId`
- `caregiverUserId`
- `visibility`: `'only_alerts' | 'all'`
- `status`: `'active' | 'revoked'`
- `createdAt`, `updatedAt`

### 3.3 `med_plans`
- `_id`
- `patientUserId`
- `createdByUserId`
- `name`
- `items[]`: `{ itemId, medName, doseText, schedule, notes }`
- `startDate`, `endDate?`
- `createdAt`, `updatedAt`

### 3.4 `dose_events`
- `_id`
- `patientUserId`
- `planId`
- `planItemId`
- `medName`, `doseText`
- `scheduledAt`
- `status`: `'pending'|'taken'|'snoozed'|'skipped'|'uncertain'|'caregiver_confirmed'`
- `snoozedUntil?`
- `skipReason?`
- `caregiverMark?`: `{ type, note?, at }`
- `createdAt`, `updatedAt`

### 3.5 `audit_logs`
- `_id`
- `actorUserId`
- `patientUserId`
- `eventId`
- `action`
- `payload`
- `createdAt`

---

## 4) API 接口清单（REST）

- `POST /api/bindings`
- `GET /api/bindings/me`
- `PATCH /api/bindings/:id`

- `POST /api/plans`
- `GET /api/plans/:patientId`
- `POST /api/events/generate`
- `GET /api/events?patientId=&date=`

- `POST /api/events/:id/taken`
- `POST /api/events/:id/snooze`
- `POST /api/events/:id/skip`
- `POST /api/events/:id/uncertain`

- `GET /api/alerts?patientId=&date=`
- `POST /api/events/:id/caregiver-mark`

- `POST /api/events/:id/undo`

- `GET /api/reports/adherence?patientId=&range=`
- `GET /api/reports/visit-summary?patientId=&range=`

---

## 5) 项目目录结构（预演）

见 `docs/TODO_devplan_v1.0.md` 的“基础搭建 → 目录结构”部分与根目录树。

---

## 6) 风险评估

- **Web 提醒可靠性天然不稳**：MVP 先站内提醒与演示；后续再评估短信/微信通道。
- **医疗建议边界**：所有提示保持“建议级”，全局固定免责声明。
- **家庭协作的监控感**：默认 only_alerts；强调关怀确认；随时可解除绑定。
- **数据结构演进成本**：事件冗余字段；版本化迁移。
- **外部消息通道成本**：先做“异常列表 + 一键拨打 + 话术模板”，再按量开通。

