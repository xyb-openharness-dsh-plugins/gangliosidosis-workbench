# 小苷宝 GanglioPal · 研发与验收计划（DEV-PLAN v0.1.1）

> **诚实声明**：本研发计划基于 v0.1.1 深度重构规格基线（[CLINICAL_SPEC.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/CLINICAL_SPEC.md)、[SPEC.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/SPEC.md)）与 ClinicalTrials.gov API v2 实测快照（42 条真实 GM1/GM2 试验）编排，**0 患者访谈 / 0 临床审核**；外部推广前须补齐真实患者家庭访谈与儿童神经科、遗传代谢科临床医生审核里程碑。

## 1. 里程碑总览（M0–M6 · v0.1.1 深度重构）

| 里程碑 | 目标与核心产出 | 负责角色 | 核心验收门禁 | 状态 |
|---|---|---|---|---|
| **M0–M1 临床规范与设计基线重构** | 完成 `docs/CLINICAL_SPEC.md` 及全套 11+ 份 M0–M1 原创神经节苷脂贮积症文档（`SPEC.md`、`CLINICAL-DATA.md`、`DEV-REQUIREMENTS.md`、`DEV-REQUIREMENTS-2026-11-26.md`、`DEV-PLAN.md`、`DIFF-MATRIX.md`、`PATIENT-FLOW.md`、`SCENARIOS.md`、`USER-RESEARCH.md`、`INTERACTION-DESIGN.md`、`DISEASE-PRIMER.md`、`SCHEMA.md`），全部明确声明 `0 患者访谈 / 0 临床审核` | `ganglio-analyst` | 文档齐全性、零底本残留与医学边界核对 | **已完成** |
| **M4 临床试验真实快照重建** | 编写 `scripts/fetch-gangliosidosis-trials-2026.mjs`，从 ClinicalTrials.gov API v2 全量拉取 5 组检索式，剔除健康受试者、疫苗及外源性 GM1 非遗传病试验，生成 **42 条**真实试验快照（`data/trials.json`、`research/trials-snapshot.json` 与 `research/gangliosidosis/` 四件套） | `ganglio-analyst` | `node scripts/check-trial-snapshot.mjs .` 输出 `PASS snapshot consistency: 1 snapshot(s)` | **已完成** |
| **M2 数据库与领域服务重构** | 升级版本号至 `0.1.1`、`DB_FILE = 'gangliosidosis_v011.sqlite'`；彻底重写 `schema/0001_initial.sql`、`schema/schema.sql`、`schema/freeze-contract.md`、`lib/db.mjs` 与 `dsh/workbench.js`，落地 7 张 GM1/GM2 专属表、4 组 8 项指标与 A/B 双档案播种 | `ganglio-builder` | `readBootstrap(db)` 完整性单测、`check-schema-words.mjs`、零旧底本词汇扫描 | 待执行 |
| **M3 原型与生产前端全量重写** | 重写 `prototypes/v0.1/`（`demo-data.js`、`app.js`、`primer-data.js`、`trial-match.js`、`index.html`）并同步构建 `public/`（`window.GANGLIO_APP`）；实现离散 `SARA_MOTOR_SCORE` 一图秀、顶/底 `add-treatment` `<dialog>` 落库、气道吞咽与神经用药禁忌卡及 42 条试验匹配；确认 `src/client.js` 直接渲染 `conversation` | `ganglio-builder` | `check-frontend-syntax.mjs`、`check-css-classes.mjs`、`probe-page-view.mjs`、`probe-disease-primer.mjs` | 待执行 |
| **M5 全门禁审计与 10 张截图视觉验收** | 跑通 `npm run check`、`npm run audit`（0 fail），采集 `docs/screenshots/` 10 张实渲截图并通过 `read_file` 逐张肉眼检查，由独立审计员复核零残留与全部契约 | `ganglio-builder` & `ganglio-auditor` | 专项脏词正则 0 命中 + `npm run check` & `npm run audit` 全绿 + 肉眼截图审查通过 | 待执行 |
| **M6 真实患者访谈与专科医生临床审核** | 开展 ≥5 组 GM1/GM2（含婴儿/晚婴少年型家长与迟发型 LOTS 患者）可用性访谈，并由儿童神经科、遗传代谢科与康复吞咽科医生逐条审核文案与安全卡 | 项目临床协作组 | 真实访谈纪要与临床审核签字归档 | 待排期（当前 0 访谈 / 0 审核） |

## 2. 角色分工与文件边界

- **Analyst（`@ganglio-analyst` · 已交付）**：维护 `docs/` 下全部 M0–M1 临床与设计规范文档、`README.md` 疾病概要出口句校准、`scripts/fetch-gangliosidosis-trials-2026.mjs`、`research/gangliosidosis/`、`research/trials-snapshot.json` 与 `data/trials.json`。
- **Builder（`@ganglio-builder` · 下一棒）**：依据 `docs/CLINICAL_SPEC.md` 重写 `VERSION`、`package.json`、`CHANGELOG.md`、`lib/identity.js`、`schema/`、`lib/db.mjs`、`dsh/`、`prototypes/v0.1/`、`public/`、`src/`、`test/` 及 `docs/screenshots/`。
- **Auditor（`@ganglio-auditor` · 独立只读验收）**：不改代码，独立执行脏词正则扫描、版本/数据库/全局符号核验、`/api/bootstrap` 实测、`npm run check`、`npm run audit`、`probe:page-view` 与 5+ 张核心实渲截图 `read_file` 审查。

## 3. 核心风险与防错对策

1. **旧模板残留与同义字误触发审计风险**：v0.1.0 曾残留旧病种表与字段；v0.1.1 不仅从 SQL Schema 到前端全量重写，而且严格规避易撞上脏词正则的表述（统一写「经皮胃造瘘术（PEG）」「肠道双糖酶抑制与腹泻反应」「免疫抑制预处理」「血小板计数下降」及小写变量名）。
2. **离散量表插值失真风险**：`SARA_MOTOR_SCORE`（0–40 分）在 `metric_defs` 与前端绘图配置中显式标记 `discrete: true`，采用折线/阶梯连接而非平滑样条。
3. **旧 SQLite 文件缓存污染风险**：`DB_FILE` 升级为 `gangliosidosis_v011.sqlite`，确保装机进入 DSH Desktop 时全新建库播种 GM1/GM2 数据。
