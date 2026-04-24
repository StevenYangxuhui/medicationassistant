说明：本仓库在协作开发过程中使用到的 **所有 Prompt** 均已统一归档在 `prompt.md`（按时间/条目整理，便于复盘与复用）。

# MedicationAssistant（用药守护小管家 / 慢病用药协作 Demo）

本仓库是一个**以网页原型为主**的项目：用可交互 Demo 讲清楚「问诊 → 购药 → 用药 → 续方/复诊」的协作闭环，并配套沉淀 PRD、技术规格、竞品研究与迭代记录。

## 你将看到什么（给观看者的一句话）

- **可运行 Demo**：`prototype/`（React + Vite + TypeScript + Tailwind）
- **产品/技术文档**：根目录若干 `.md` + `docs/` 版本化归档
- **过程记录**：`prompt.md`、`process-log.md`

## 项目架构（仓库结构）

```text
MedicationAssistant/
  prototype/                 # 前端交互演示（Vite SPA）
    src/                     # 页面、演示导航、状态机、规则计算
    public/                  # 静态资源（如需放对外可访问的附件，可放这里）
    dist/                    # 构建产物（不要提交；用于 Netlify Drop 等静态部署）
    README.md                # Demo 观演脚本（按“环节 × 角色”讲解）
  docs/                      # 文档中心：版本化命名（v1.0）
  resources/                 # 设计资源/截图等（如后续补充）
  requirements.txt           # 以 pip 可解析格式承载“运行说明”（本项目 Python 依赖为空）
  *.md                       # 根目录：过程稿/主文档入口（与 docs/ 可能互为拷贝）
```

### Demo 的“信息架构”怎么读

Demo 采用二维导航：

- **左侧（宽屏）/ 顶部横向（窄屏）**：演示环节（从开场到反馈）
- **顶部**：角色视角（患者 / 家属 / 医生）

更细的观演路线请看 `prototype/README.md`。

## 如何运行（本地）

详见仓库根目录 `requirements.txt` 的注释（按你的约束，它同时是“安装说明入口”）。

最常见的本地启动方式：

```bash
cd prototype
npm install
npm run dev
```

生产构建：

```bash
cd prototype
npm run build
```

构建产物在 `prototype/dist/`，可用于 Netlify Drop 等静态托管。

### GitHub 仓库入口按钮（可选）

在 `prototype/.env` 配置（推荐）：

```env
VITE_GITHUB_REPO_URL=https://github.com/<owner>/<repo>
```

然后重新 `npm run build`（静态托管上传的是构建后的 `dist`）。

## 文档地图：每个 `.md` 文件是干什么的

> 说明：根目录部分文件与 `docs/` 可能是**同一内容的“工作稿 vs 归档稿”**。一般以 `docs/` 的版本化文件作为长期索引入口（见 `docs/README.md`）。

### 根目录（高频阅读）

| 文件 | 作用 |
| --- | --- |
| `README.md` | 本文件：仓库导览、架构说明、文档地图、运行入口 |
| `prd_simple.md` | **MVP/原型施工版 PRD**：范围、P0 功能、用户路径、非功能底线（强约束原型） |
| `technical_spec.md` | **技术规格说明书**：推荐架构（静态站点 + BaaS）、数据模型草案、API 清单、风险 |
| `competitive_research.md` | **竞品与演化路径研究**：市场与对手拆解（研究输入） |
| `alignment_dialogue.md` | **多轮对齐记录**：价值观/定位收敛过程（为什么做成“尊严优先 + 异常接管”） |
| `prompt.md` | **Prompt 归档**：你与 AI 的关键提示词与任务拆分记录（可复盘的协作过程） |
| `process-log.md` | **过程日志/里程碑**：偏执行层面的进展记录（若你持续更新） |

### `docs/`（版本化归档中心）

| 文件 | 作用 |
| --- | --- |
| `docs/README.md` | 文档中心索引与命名规范 |
| `docs/PRD_med-guardian_v1.0.md` | PRD 归档版（v1.0） |
| `docs/TECHSPEC_med-guardian_v1.0.md` | 技术规格归档版（v1.0） |
| `docs/RESEARCH_competitive_v1.0.md` | 竞品研究归档版（v1.0） |
| `docs/ALIGNMENT_dialogue_v1.0.md` | 对齐记录归档版（v1.0） |
| `docs/TODO_devplan_v1.0.md` | 分阶段开发 Todo（从工程化到上线） |

### `prototype/README.md`（给“观看 Demo 的人”）

| 文件 | 作用 |
| --- | --- |
| `prototype/README.md` | **Demo 观演脚本**：每一步切换哪个环节/角色、看什么、如何重置演示 |

## 合规边界（观看者提示）

本仓库的交互演示用于说明协作与信息结构：**不构成医疗建议**；不含真实处方流转、真实下单与外呼能力。具体边界以 Demo 页说明与 PRD 为准。
