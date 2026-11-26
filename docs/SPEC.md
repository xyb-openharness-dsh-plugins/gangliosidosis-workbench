# 小苷宝 GanglioPal · 神经节苷脂贮积症工作台（GM1/GM2）项目规格（SPEC v0.1.1）

> **状态与诚实声明**：草案 v0.1.1（2026-11-26）。**0 患者访谈 / 0 临床审核**——本文档中所有患者与照护者旅程、场景优先级、指标参考口径与页面字段均基于公开医学指南（GeneReviews *GLB1-Related Disorders* / *Hexosaminidase A Deficiency*、Orphanet、MetabERN 溶酶体病共识及中国《第一批罕见病目录》第 168 号诊疗指南）及桌面研究推演形成，尚未经过真实患者/家属访谈或儿童神经科、遗传代谢科临床医生逐条审核；任何涉及医疗判断的内容均不得替代主诊医生意见。详细临床与数据规格见 [CLINICAL_SPEC.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/CLINICAL_SPEC.md)。

---

## 1. 项目身份与定位

- **包名**：`@xyb-community/gangliosidosis-workbench`
- **品牌名**：小苷宝 GanglioPal · 神经节苷脂贮积症工作台（GM1 / GM2）
- **当前版本**：`0.1.1`（数据库文件：`gangliosidosis_v011.sqlite`，全局命名空间：`window.GANGLIO_APP`）
- **仓库**：`https://github.com/xyb-openharness-dsh-plugins/gangliosidosis-workbench`
- **病种归属**：神经节苷脂贮积症（Gangliosidosis；罕见病序列 **#30** / 中国《第一批罕见病目录》**#168**；ORPHA:309152 / ORPHA:354 / ORPHA:845 / ORPHA:796 / ORPHA:309288）
- **覆盖分子与临床亚型（仅原话照录医生诊断、酶学与基因报告）**：
  - **GM1 神经节苷脂贮积症**：`GLB1` 基因（3p22.3）常染色体隐性双等位基因突变致酸性 $\beta$-半乳糖苷酶（$\beta$-Gal）缺乏；涵盖 I 型（婴儿型）、IIa/IIb 型（晚婴型/少年型）及 III 型（成人慢性型，以肌张力障碍、构音吞咽障碍与共济失调为主）。
  - **GM2 · Tay-Sachs 病（B / B1 变异型）**：`HEXA` 基因（15q23）双等位基因突变致 $\beta$-氨基己糖苷酶 A（Hex A）缺乏（含需 MUGS 底物鉴别的 B1 变异型）；涵盖急性婴儿型、少年亚急性型与迟发型（Late-Onset Tay-Sachs, LOTS）。
  - **GM2 · Sandhoff 病（0 变异型）**：`HEXB` 基因（5q13.3）双等位基因突变致 Hex A 与 Hex B 双酶同时缺乏，伴神经退行表现及轻度内脏/尿寡糖改变。
  - **GM2 · AB 变异型（GM2 激活蛋白缺乏症）**：`GM2A` 基因（5q33.1）突变致 GM2 激活蛋白缺陷（体外人工底物测定 Hex A/B 活性可完全正常，须依赖 `GM2A` 测序与 `Lyso-GM2` 确诊）。
- **布局模式**：`business-first`（默认业务区宽度 `0.65`，DSH 原生 AI 对话面板可独立隐藏/重开/调宽，默认 `35%`，可拖区间 `25%–45%`）
- **目标用户**：GM1 与 GM2 神经节苷脂贮积症患儿父母、青少年/成人迟发型患者本人及家庭照护者；支持跨遗传代谢科、小儿/成人神经科、康复吞咽科、临床营养科、呼吸科与眼科的多学科随访整理。

## 2. 问题、用户与最小闭环

### 2.1 患者与照护家庭核心痛点（桌面研究假设，待访谈验证）
1. **酶学与双等位基因复合杂合报告专业门槛高、易混淆**：家属手里同时拿着白细胞酶活性报告（$\beta$-Gal 或 Total Hex / Hex A% / MUGS 底物）、全外显子家系三联基因报告（`GLB1` / `HEXA` / `HEXB` / `GM2A`）、血浆 `Lyso-GM1/GM2` 与 `sNfL` 报告，跨院就诊时极难快速说清分子亚型与残余酶比例。
2. **假性球麻痹“隐匿性误吸”与营养滑坡缺乏量化居家抓手**：进食耗时延长、饮稀水呛咳、进食时指脉氧（`SWALLOW_SPO2`）暗中下降与体重 Z 评分（`WEIGHT_Z_SCORE`）跌破 `-2.0 SD` 是诱发重症吸入性肺炎的核心前兆，亟需结构化的 IDDSI 增稠流食、体位防误吸与经皮胃造瘘术（PEG）护理台账。
3. **惊吓反射性肌阵挛、共济失调量表与特殊用药禁忌分散**：声音诱发的惊吓肌阵挛发作频次（`MONTHLY_SEIZURES`）、离散 `SARA_MOTOR_SCORE` 运动评分、麦格司他（Miglustat）腹泻低双糖饮食管理、N-乙酰-L-亮氨酸排斥外消旋乙酰亮氨酸铁律，以及迟发型 LOTS 禁用典型抗精神病药、慎用加重肌阵挛的钠通道抗癫痫药等安全红线，急需一处离线可随时出示的专护中心。
4. **全球基因治疗与新型透脑底物减少剂试验信息高度分散**：家属迫切希望追踪 `Nizubaglustat (AZ-3102)`、`Venglustat`、`N-Acetyl-L-Leucine (IB1001)`、`AAV9-GLB1`、`PBGM01`、`TSHA-101` 等真实临床试验登记信息，同时避免被非遗传病的外源性神经节苷脂注射试验误导。

### 2.2 最小闭环
1. **输入**：选择本机安全资料目录 → 建立或切换患者档案（照录医生确认的 GM1/GM2 分型、`GLB1`/`HEXA`/`HEXB`/`GM2A` 双等位基因位点、残余酶活性百分比、眼底樱桃红斑与头颅 MRI 原话）→ 录入或导入 4 组 8 项核心指标（`ENZYME_ACTIVITY_PCT`、`LYSO_GM_BIOMARKER`、`SERUM_NFL`、`AST_CSF_MARK`、`SARA_MOTOR_SCORE`、`SWALLOW_SPO2`、`MONTHLY_SEIZURES`、`WEIGHT_Z_SCORE`）。
2. **动作**：核对导入候选字段（`in_use=0` 确认后转正）→ 在「一图秀」中将连续生物标志物样条与离散 `SARA_MOTOR_SCORE` 阶梯线及底部治疗泳道（N-乙酰-L-亮氨酸、麦格司他、左乙拉西坦/氯巴占、PEG 营养支持等）同屏对照 → 维护吞咽脉氧、惊吓肌阵挛与低双糖饮食日志 → 离线检索 42 条真实 GM1/GM2 临床试验快照 → 汇总多学科复诊问题单。
3. **输出**：结构化本机 SQLite 病历时间轴、4 组 8 项 3D 翻转指标卡与一图秀趋势图、离线大字「气道防误吸与神经/精神科用药禁忌应急卡」、多学科复诊一页纸提纲，以及严格物理/导出隔离的「私密照护感受日记」。
4. **失败恢复**：本机断网或 AI/云解析不可用时，全部档案读写、一图秀绘制、应急安全卡与本地 42 条试验快照检索 100% 离线可用；云端 MinerU 解析须逐文件知情同意并支持一键回退纯本地手工录入。

## 3. 明确不做（边界清单）

为严守患者安全与合规边界，小苷宝 GanglioPal **明确禁止**以下行为与话术（由 `scripts/check-wording.mjs` 强制拦截）：
1. **不做疾病诊断与临床分型自动判定**：不根据酶活性数值、起病月龄或基因位点自动输出“确诊婴儿型 GM1 / Tay-Sachs”结论；所有分型字段仅照录医生书面诊断原话。
2. **不做病情严重度分级或活动度结论落库**：不在数据库或界面生成 `severity` / `riskLevel` / `judgment` 判定列，不输出“病情进入晚期/重度恶化”结论。
3. **不做预后预测或生存期估算**：严禁估算寿命、疾病进展速度或输出“预后较差/生存期约 X 年”等表述。
4. **不做因果归因**：不对“某次 `SARA_MOTOR_SCORE`、`Lyso-GM` 或 `MONTHLY_SEIZURES` 变化是否由某药起效/失效引起”下因果断言，仅客观并排展示时间轴。
5. **不推荐用药、调量或手术决策**：不建议启停或加减左乙拉西坦、氯巴占、麦格司他、N-乙酰-L-亮氨酸剂量，不替医生决定是否行经皮胃造瘘术（PEG），不替代急诊/120 救治。
6. **不宣称临床试验入组资格**：展示层 `pct%` 严格命名为「登记字段符合度」并附 `n / m 项对得上` 分母行与「这不是入组资格」声明，所有试验状态一律标注「未核实」。

## 4. 功能范围（9 大一级菜单与叶子路由）

| 一级菜单 | 核心子视图 / 叶子路由 | 核心职责 |
|---|---|---|
| 1. 首页总览 | 总览看板、近期复查待办、快捷记录 | 展示 GM1/GM2 基因酶学身份摘要、气道吞咽状态徽章、4 组 8 项最新快照与安全守护提醒 |
| 2. 资料与档案 | 患者与家庭档案、酶学/基因/眼底MRI原话、报告导入与核对 | 管理 A/B 双演示档案与新建档案、`GLB1`/`HEXA`/`HEXB`/`GM2A` 双等位基因与残余酶活性、樱桃红斑/MRI 原话归档及 MinerU 候选核对 |
| 3. 核心指标与一图秀 | 4 组 8 项翻转卡、多指标一图秀、化验与量表明细 | 194px 定高 3D 翻转卡与 5 刻度归一化一图秀（支持离散 `SARA_MOTOR_SCORE` 与连续标志物同屏叠加治疗泳道） |
| 4. 治疗与用药 | 小分子调节与底物减少(SRT)、抗惊厥与肌张力方案、基因治疗与营养手术、治疗历程时间轴 | 顶/底双 `data-action="add-treatment"` 按钮 + `<dialog>` 弹窗录入 N-乙酰-L-亮氨酸、麦格司他、Nizubaglustat、AAV 基因治疗、抗惊厥药与 PEG 事件并落库 SQLite |
| 5. 气道吞咽与神经专护 | 防误吸与PEG营养守护、惊吓肌阵挛与用药禁忌卡、家系遗传与PGT-M台账 | IDDSI 稠度与进食脉氧记录、离线大字安全卡（防隐匿误吸 + 慎用钠通道阻滞剂加重肌阵挛 + LOTS 禁典型抗精神病药 + 禁同服外消旋 DL-亮氨酸）、携带者筛查台账 |
| 6. 发作与照护日记 | 惊吓肌阵挛/癫痫日记、腹泻低双糖饮食与体重日志、私密感受（隔离区） | 记录声响诱发肌阵挛持续时间、麦格司他排便频次与低双糖饮食；私密照护压力日记严格与复诊导出隔离 |
| 7. 复诊准备 | 复诊提问清单、多学科随访核对单、复诊一页纸导出 | 汇聚神经科、遗传代谢科、康复吞咽科与临床营养科关注重点，导出纯净客观复诊摘要（默认剔除私密记录） |
| 8. 临床试验 | 试验检索、登记字段对照、我的收藏 | 基于 `research/gangliosidosis/` 与 `data/trials.json`（42 条真实快照）执行 35 号规范四段链路（三要素 + `.tc-score` 符合度方块 + 硬性排除健康受试者/疫苗） |
| 9. 设置与帮助 | 资料目录与迁移、MinerU 凭据与本地抽取、临床参考数据包与边界说明 | 安全目录切换、0600 密钥文件优先读取、试验快照 SHA-256 核验、免责声明与疾病概要入口 |

## 5. 数据、外部信息与疾病概要合同

- **数据架构**：详见 [SCHEMA.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/SCHEMA.md) 与 `schema/0001_initial.sql`，采用本机 SQLite（`gangliosidosis_v011.sqlite`）权威存储 + `candidate/confirmed` 严格分层。
- **外部信息合同**：临床试验数据来自 ClinicalTrials.gov API v2 快照（2026-11-26，实测 **42 条**，详见 [CLINICAL-DATA.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/CLINICAL-DATA.md)），记录精确检索式、拉取时点与文件 SHA-256；所有条目保持「未核实」状态。
- **疾病概要固定出口句登记（36 号规范 §2.2 L13）**：神经节苷脂贮积症属于非肿瘤遗传代谢慢性罕见病（无肿瘤 TNM 病期与化疗线序），本工作台在 `README.md` 与 `primer-data.js` 的 `landscape` 段末尾统一登记并使用标准非肿瘤出口句（原话一字不改）：
  > 以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。
- **DSH 原生 AI 对话入口与面板**：顶栏提供可见的「AI 对话」开关；`lib/layout.js` 开启 `customFrame: true`（`businessWidth: 0.65`，`AGENT_PANE` `25%–45%`）；`src/client.js` 直接挂载渲染宿主传入的 `conversation` React 节点（严禁 `h(conversation)`），并用 `display` 控制显隐以保留输入框状态与工作台滚动位置。

## 6. 方案选型与 ADR 摘要

- **ADR-01 本机优先 SQLite 持久化**：GM1/GM2 涉及未成年患儿医疗记录与父母双亲隐性致病基因携带信息，属极高敏家庭遗传隐私，故采用本机 SQLite（`node:sqlite`）+ 用户自选本地资料目录，确保 100% 离线可用且零隐私外泄。
- **ADR-02 临床试验四段完整链路（不裁剪）**：经 ClinicalTrials.gov API v2 实测，5 组检索式全量拉取去重并剔除健康受试者、疫苗及外源性非遗传病 GM1 试验后共获得 **42 条**真实 GM1/GM2 试验（含 `AZ-3102` III 期、`IB1001` II 期、`AAV9-GLB1`、`PBGM01`、`TSHA-101` 等），样本充足且临床参考价值高，故完整实现「建档 → 检索 → 对照 → 收藏」四段链路。
- **ADR-03 离散量表与连续生化双轨绘图**：`SARA_MOTOR_SCORE` 为 0–40 分等级评分，在一图秀与趋势组件中采用离散折线/阶梯点绘制，避免平滑样条产生非物理过冲假象；`LYSO_GM_BIOMARKER`、`SERUM_NFL` 等连续生化指标采用平滑趋势对照。

## 7. 交付与验证门禁

- 静态与契约门禁：`check-frontend-syntax.mjs`、`check-css-classes.mjs`（未定义类 ≤ 2）、`check-derivative-leftovers.mjs`、`check-wording.mjs`、`check-trial-snapshot.mjs`、`check-trial-chain.mjs`、`check-trial-matching.mjs`、`check-patient-create.mjs`、`check-conformance.mjs` 及零旧底本词汇扫描。
- 实渲与探针门禁：`probe-page-view.mjs`、`probe-disease-primer.mjs` 及 `docs/screenshots/` 10 张实渲截图肉眼视觉审查。
- 当前未验证项（诚实声明）：`0 患者访谈`、`0 临床审核`、尚未获得外部公开市场投稿授权。
