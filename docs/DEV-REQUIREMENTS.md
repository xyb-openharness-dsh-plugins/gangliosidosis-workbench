# 小苷宝 GanglioPal · 开发需求基线（DEV-REQUIREMENTS）

> **诚实声明**：本需求基线由桌面研究与公开医学指南推演形成（**0 患者访谈 / 0 临床审核**），具体临床口径须在进入外部患者推广前经儿童神经科、遗传代谢科、康复吞咽科、临床营养科医生及真实患者家庭复核。强约束验收项同步冻结于 [DEV-REQUIREMENTS-2026-11-26.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/DEV-REQUIREMENTS-2026-11-26.md)，完整临床与数据规格见 [CLINICAL_SPEC.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/CLINICAL_SPEC.md)。

## 1. 产品范围与功能需求（FR）

### FR-01 患者与家庭档案、`GLB1`/`HEXA`/`HEXB`/`GM2A` 酶学基因与神经眼科原话
- 支持记录患者基础信息、临床与分子分型（`GM1 I型/IIa型/IIb型/III型`、`GM2 Tay-Sachs 婴儿型/少年型/迟发型LOTS`、`GM2 Sandhoff病`、`GM2 AB变异型`）、致病基因（`GLB1` / `HEXA` / `HEXB` / `GM2A`）、双等位基因突变 HGVS 原话、外周血白细胞残余酶活性数值与百分比（标注 MUG / MUGS 底物及 AB 变异型体外酶学正常特例）、眼底黄斑樱桃红斑状态、头颅 MRI（丘脑信号/髓鞘化/小脑萎缩）及气道吞咽通路状态。
- **A/B 双演示档案与新建档案**：内置两个 100% 神经节苷脂贮积症代表档案（**档案 A**：少年型 GM1 Type IIb，`GLB1 c.442C>T / c.602G>A`，残余 $\beta$-Gal `2.6%`，左乙拉西坦+氯巴占控制惊吓肌阵挛 + N-乙酰-L-亮氨酸随访 + IDDSI 增稠流食防误吸；**档案 B**：迟发型 Tay-Sachs / LOTS，`HEXA c.805G>A / c.1274_1277dupTATC`，残余 Hex A `6.8%`，麦格司他低双糖饮食耐受管理 + N-乙酰-L-亮氨酸步态共济随访 + 精神科用药警示卡），并支持「＋ 新建档案」。
- **专科报告原话照录区**：独立记录基因测序、酶学测定、眼底、头颅 MRI、ABR 听觉脑干诱发电位、EEG 与视频吞咽造影（VFSS）的医生书面原话，固定提示“仅逐字照录医生原话，工作台不做自动分型、严重度分级或疗效判定”。

### FR-02 4 组 8 项核心指标（194px 定高 3D 翻转卡）与双轨归一化一图秀
- 必须完整实现以下 4 组 8 项指标的录入、单位校验、194px 定高 3D 翻转卡展示（正面最新值+趋势、背面参考口径与历史，`.fc-ref` 行高充裕不裁切）与一图秀叠加对比：
  1. **酶学缺陷与底物贮积组**：
     - `ENZYME_ACTIVITY_PCT`：残余溶酶体酶活性（`%`，健康对照 `50 – 150 %`）。
     - `LYSO_GM_BIOMARKER`：血浆 Lyso-GM1 / Lyso-GM2 底物标志物（`ng/mL`，健康参考 `< 2.0 ng/mL`）。
  2. **轴突损伤与体液标志组**：
     - `SERUM_NFL`：血清神经丝轻链 sNfL（`pg/mL`，儿童/青年常见参考 `< 10.0 pg/mL`）。
     - `AST_CSF_MARK`：天门冬氨酸氨基转移酶 AST 酶学联动（`U/L`，常规参考 `8 – 40 U/L`，标注疾病本底孤立性 AST 升高与 ALT 联动鉴别说明）。
  3. **运动共济与吞咽气道组**：
     - `SARA_MOTOR_SCORE`：SARA 运动与共济失调评分（`分`，`0 – 40 分`，**强制标记 `discrete: true` 离散阶梯/折线绘制，严禁样条过冲插值**）。
     - `SWALLOW_SPO2`：进食/静息指脉氧饱和度 SpO₂（`%`，正常 `95 – 100 %`，`< 94%` 隐匿误吸警示，`≤ 90%` 低氧急症警戒）。
  4. **惊吓癫痫与营养生长组**：
     - `MONTHLY_SEIZURES`：月度肌阵挛/癫痫发作次数（`次/月`，追踪听觉惊吓诱发肌阵挛与癫痫频率）。
     - `WEIGHT_Z_SCORE`：体重/BMI 年龄 Z 评分（`SD`，正常 `-1.0 ~ +1.0 SD`，`< -2.0 SD` 提示排查吞咽摄入不足或麦格司他腹泻并评估 PEG 支持）。
- **多指标一图秀**：配备横向指标选择胶囊、顶部系列图例、曲线末点右侧数值标注、5 档日期刻度与底部治疗泳道图例（叠加 N-乙酰-L-亮氨酸、麦格司他、Nizubaglustat、AAV 基因治疗、抗惊厥方案与 PEG 营养通路区间），仅作客观视觉对照，严禁输出因果结论。

### FR-03 治疗历程顶/底双入口与 SQLite 持久化
- 治疗与用药页**顶部与底部均必须提供 `data-action="add-treatment"` 按钮**，点击弹出原生 `<dialog>` 专科模态框并实时持久化落库至 `gangliosidosis_v011.sqlite` 的 `treatment_courses` 表。
- 支持五类专科干预记录：
  - 小分子代谢与神经功能调节：N-乙酰-L-亮氨酸（Levacetylleucine / Aqneursa / IB1001，弹窗醒目提示严禁同服外消旋乙酰亮氨酸）。
  - 底物减少疗法（SRT）：麦格司他（Miglustat / Zavesca，提示配合低双糖/无乳糖饮食与监测体重）、Nizubaglustat（AZ-3102）、Venglustat。
  - 基因替代与细胞临床研究：`AAV9-GLB1`、`PBGM01`、`TSHA-101`、`AXO-AAV-GM2`、脐血/造血干细胞联合治疗（记录给药途径与免疫抑制预处理医嘱）。
  - 抗惊厥与肌张力对症管理：左乙拉西坦、氯巴占、氯硝西泮、拉莫三嗪、巴氯芬、肉毒毒素局部注射（提示警惕卡马西平/奥卡西平/苯妥英加重肌阵挛）。
  - 气道排痰与营养通路支持：IDDSI 增稠流食方案、鼻胃管过渡、经皮胃造瘘术（PEG）、居家吸痰/机械排痰辅助。

### FR-04 气道吞咽守护与神经/精神科用药禁忌专护中心
- **隐匿性误吸与 PEG 守护面板**：记录 `swallow_airway_logs` 与 `nutrition_peg_logs`，醒目提示球麻痹进食呛咳、脉氧下降与 `30°–45°` 半坐位防误吸要点。
- **离线大字医疗安全警示卡**：支持无网一键展开，清晰列出：①防隐匿性误吸与吸入性肺炎急症指征；②抗惊厥选药警戒（慎用卡马西平/奥卡西平/苯妥英以防加重肌阵挛，严禁骤停苯二氮䓬类）；③迟发型 GM2（LOTS）精神科用药红线（慎用氟哌啶醇等强效典型抗精神病药与三环类抗抑郁药以防诱发溶酶体脂质蓄积与肌张力危象）；④N-乙酰-L-亮氨酸严禁与外消旋乙酰亮氨酸同服。
- **家系隐性遗传与生育咨询台账**：记录父母双亲杂合携带验证、同胞筛查及 PGT-M 三代试管/产前诊断咨询状态。

### FR-05 发作/耐受日记与私密感受物理隔离
- 支持记录听觉惊吓肌阵挛发作日志（`seizure_myoclonus_logs`）及麦格司他排便频次/低双糖饮食日志（`srt_nall_safety_logs`）。
- **私密感受隔离区（`private_notes`）**：供父母或成年患者记录照护疲惫、退行焦虑与家庭生育心理压力；`bootstrapForExit('export')` 与复诊汇总导出强制彻底剥离私密记录。

### FR-06 临床试验 35 号四段链路（42 条真实快照）
- 严格实现 35 号规范四段链路：
  1. **建档**：仅将已确认的疾病分型（GM1 / GM2-Tay-Sachs / GM2-Sandhoff / GM2-AB）、致病基因（`GLB1`/`HEXA`/`HEXB`/`GM2A`）、起病分型（婴儿型/晚婴少年型/成人迟发型）与年龄纳入对照，待确认项按 `0` 计且不进分母。
  2. **检索**：离线检索 `research/gangliosidosis/` 与 `data/trials.json`（42 条真实快照），支持按关键词、GM1/GM2 亚型、招募状态、临床分期过滤。
  3. **对照**：展示卡片三要素（研究目的 / 给药方式 / 用药方案与关键入排）+ `.tc-score`「登记字段符合度」`pct%` 与 `n / m 项对得上` 分母行 + 四档分层（`字段都对得上` / `部分对得上` / `待确认` / `硬性条件不满足`）；可对照项 `< 2` 时 `pct = null`；健康受试者与预防性疫苗研究硬性排除（`pct: 0, tier: '硬性条件不满足'`）。
  4. **收藏**：支持收藏至 `saved_trials` 并带入复诊提问清单，全程标注「这不是入组资格 · 登记状态未核实 · 快照 2026-11-26」。

### FR-07 复诊准备与疾病概要唯一源
- 顶栏提供 `#btn-primer`（带 `data-primer-open`，无重复 `?`）打开整页「疾病概要」面板（`definition / evidence / landscape / trend` 四段均带 `sources`，`landscape` 末条为登记的非肿瘤固定出口句）。

## 2. 非功能与干净度红线需求（NFR）

- **100% 领域纯净与零旧模板残留**：`public/`、`prototypes/`、`lib/`、`dsh/`、`schema/` 中严禁出现任何非本病种旧底本词汇（含血液/血管畸形等历史模板词及连续大写 `LIC`/`BRBNS` 字符序列），`check-derivative-leftovers.mjs` 与专项正则扫描均须 0 命中。
- **双门禁前置**：`package.json` `check` 首两项固定为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 ≤ 2）。
- **宿主装配契约**：`VERSION = 0.1.1`，`DB_FILE = 'gangliosidosis_v011.sqlite'`，`window.GANGLIO_APP` 前后端构建一致，`src/client.js` 直接挂载 React `conversation` 节点。
