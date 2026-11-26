# 小苷宝 GanglioPal · 临床参考数据与试验快照说明（CLINICAL-DATA）

> **诚实声明**：**0 患者访谈 / 0 临床审核**。本工作台所含遗传代谢分类参考、指标区间与临床试验快照仅用于患者家庭日常信息整理与多学科复诊沟通准备，**所有临床试验登记状态一律标为「未核实」，不是入组资格，请以官方登记页及主诊医生评估为准**。完整临床与数据规格同步见 [CLINICAL_SPEC.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/CLINICAL_SPEC.md)。

## 1. 临床参考规范清单

| 机构 / 来源 | 文件名 | 版本 / 年份 | 原件获取状态 | 本台用途与边界 |
|---|---|---|---|---|
| 国家卫生健康委罕见病诊疗与保障专家委员会 | 《罕见病诊疗指南》第 168 号：神经节苷脂贮积症（Gangliosidosis） | 2019 版 | **未取得原件**（据国家第一批罕见病目录公开条目与二次学术摘要整理） | 对齐中国国家目录 #168 病名口径、GM1/GM2 分型框架、酶学初筛与多学科对症支持分类，不引用未核实原文条号 |
| NCBI GeneReviews® | *GLB1-Related Disorders* & *Hexosaminidase A Deficiency* | 2020–2025 公开修订版 | **已核对 NCBI Bookshelf 公开文献摘要** | 校准 `GLB1`、`HEXA`、`HEXB`、`GM2A` 基因与残余酶活性特征、B1/AB 变异型防漏诊提示、眼底樱桃红斑、气道防误吸及 LOTS 药物警戒红线 |
| Orphanet & MetabERN | *Gangliosidosis (ORPHA:309152 / 354 / 845 / 796 / 309288)* 疾病综述与溶酶体病照护共识 | 2023–2025 公开版 | **已核对 Orphanet 公开词条摘要** | 统一国际孤儿病编码、`Lyso-GM1/GM2` 与 `sNfL` 生物标志物记录结构、IDDSI 吞咽分级与经皮胃造瘘术（PEG）营养支持维度 |
| International Gangliosidosis Consortium | PRONTO 自然史研究与 IB1001（N-乙酰-L-亮氨酸）II 期研究公开文献 | 2022–2025 公开学术文献 | **已核对 PubMed / ClinicalTrials 公开结果摘要** | 确立 `SARA_MOTOR_SCORE`（0–40 分离散量表）作为运动共济追踪指标，明确 N-乙酰-L-亮氨酸排斥外消旋 DL-亮氨酸同服规则 |
| ClinicalTrials.gov | API v2 真实检索快照（`research/gangliosidosis/` 与 `data/trials.json`） | 快照日期 `2026-11-26` | **已取得真实 API 快照** | 支撑本台离线临床试验检索（实测 **42 条**真实遗传性 GM1/GM2 试验，0 健康受试者、0 疫苗）、三要素+`.tc-score` 符合度方块展示与收藏 |

## 2. 4 组 8 项核心指标参考口径（仅供记录对照，不作诊断依据）

| 组别 | 指标代码 | 指标名称 | 单位 | 性质 | 参考口径说明（以各检测机构报告单为准） |
|---|---|---|---|---|---|
| 酶学缺陷与底物贮积 | `ENZYME_ACTIVITY_PCT` | 残余溶酶体酶活性（β-Gal / Hex A） | `%` | 连续 | 健康对照均值 `50 – 150 %`；婴儿型常 `< 1%`，晚婴/少年型常 `1%–5%`，迟发/成人型常 `5%–15%`；`GM2A`（AB 变异型）体外酶活性可正常 |
| 酶学缺陷与底物贮积 | `LYSO_GM_BIOMARKER` | 血浆 Lyso-GM1 / Lyso-GM2 标志物 | `ng/mL` | 连续 | 健康参考 `< 2.0 ng/mL`（LC-MS/MS）；反映溶酶体鞘糖脂底物负荷，用于追踪 SRT 与基因治疗前后动态 |
| 轴突损伤与体液标志 | `SERUM_NFL` | 血清神经丝轻链（sNfL） | `pg/mL` | 连续 | 儿童/青年常见参考 `< 10.0 pg/mL`；升高反映有髓神经轴突损伤速率，需纵向观察个体自身基线趋势 |
| 轴突损伤与体液标志 | `AST_CSF_MARK` | 天门冬氨酸氨基转移酶（AST 酶学联动） | `U/L` | 连续 | 常见参考 `8 – 40 U/L`；GM1/GM2 常因神经肌肉释放呈孤立性 AST 升高（ALT 正常），若与 ALT 同步跃升需请医生排查药物/载体相关肝损伤 |
| 运动共济与吞咽气道 | `SARA_MOTOR_SCORE` | SARA 运动与共济失调评分 | `分` | **离散**（`0–40`） | `0 分` 为无共济障碍，分值越高代表步态、坐立、构音与肢体共济受限越明显；前端严禁平滑过冲插值 |
| 运动共济与吞咽气道 | `SWALLOW_SPO2` | 进食/静息指脉氧饱和度（SpO₂） | `%` | 连续 | 正常 `95 – 100 %`；进食时 `< 94%` 或较餐前下降 `≥ 3%` 提示警惕球麻痹隐匿性误吸，`≤ 90%` 需立即停喂清理气道并就医 |
| 惊吓癫痫与营养生长 | `MONTHLY_SEIZURES` | 月度肌阵挛/癫痫发作次数 | `次/月` | 连续 | 统计声音惊吓诱发肌阵挛及癫痫发作月度频次；单次发作 `> 5 分钟` 属急症需立即按医嘱急救送医 |
| 惊吓癫痫与营养生长 | `WEIGHT_Z_SCORE` | 体重/BMI 年龄 Z 评分 | `SD` | 连续 | 理想营养维持 `-1.0 ~ +1.0 SD`；`< -2.0 SD` 提示需联合评估吞咽摄入不足、麦格司他渗透性腹泻或经皮胃造瘘术（PEG）营养支持 |

## 3. 临床试验快照实测统计（2026-11-26）

通过 `node scripts/fetch-gangliosidosis-trials-2026.mjs` 从 ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）全量实测拉取，于入库阶段 100% 剔除健康受试者研究（`healthyVolunteers === true`）、预防性疫苗研究及外源性单唾液酸神经节苷脂注射液非遗传病试验，并经 `node scripts/check-trial-snapshot.mjs .` 校验通过（`CHECK .../research/gangliosidosis: records=42/42 sourceStatuses=5` → `PASS snapshot consistency: 1 snapshot(s)`）：

- **快照日期**：`2026-11-26`（拉取时间 UTC：`2026-11-26T02:15:07.670Z`）
- **去重并严格过滤后总条数**：**42 条**（JSONL、SQLite、`research/trials-snapshot.json` 与 `data/trials.json` 均为 42 条，5 条检索式状态均 `ok`）
- **研究类型分布**：干预性研究（`INTERVENTIONAL`）**24 条**、观察性/自然史研究（`OBSERVATIONAL`）**18 条**
- **招募状态分布**：`COMPLETED` 15 条、`RECRUITING` 8 条、`ACTIVE_NOT_RECRUITING` 5 条、`TERMINATED` 5 条、`NOT_YET_RECRUITING` 4 条、`UNKNOWN` 3 条、`WITHDRAWN` 2 条
- **中国/港澳台中心参与**：当前 ClinicalTrials.gov 遗传性 GM1/GM2 试验中显式登记中国大陆/港澳台网点为 **0 条**（已剔除 1 条乳腺癌脑转移放疗外源性 GM1 注射假阳性试验 `NCT04395339`，保证 42 条 100% 为真实遗传性神经节苷脂贮积症研究）
- **健康受试者/预防性疫苗排除**：入库阶段已过滤为 0 条，匹配引擎同时对健康受试者与预防性疫苗研究执行硬性排除守卫（`pct: 0, tier: '硬性条件不满足'`）

### 3.1 五组检索式全量命中明细

| `source_id` | 检索条件（`query.cond`） | API `totalCount` | 本次拉取 | 状态 |
|---|---|---:|---:|---|
| `ctgov-gm-all` | `Gangliosidosis` | 51 | 51 | `ok` |
| `ctgov-gm1` | `GM1 Gangliosidosis` | 32 | 32 | `ok` |
| `ctgov-gm2` | `GM2 Gangliosidosis` | 40 | 40 | `ok` |
| `ctgov-taysachs` | `Tay-Sachs Disease` | 39 | 39 | `ok` |
| `ctgov-sandhoff` | `Sandhoff Disease` | 27 | 27 | `ok` |

### 3.2 快照产物与 SHA-256 完整性校验

- `data/trials.json`（42 条真实试验）
- `research/trials-snapshot.json`（42 条真实试验）
- `research/gangliosidosis/trials.jsonl`（SHA-256: `7a1f3b937884940e228da4a5d9c6b529b98797f5b2eb92b845647cf37484d4dd`）
- `research/gangliosidosis/trials.sqlite`（SHA-256: `c33deb325cd532976b6dbb0ce7b6d7a73defe2bfee20f7bf095521ea672a8b61`）
- `research/gangliosidosis/manifest.json`
- `research/gangliosidosis/SUMMARY.md`

## 4. 刷新与过期策略

- 建议每 30–90 天重新运行 `node scripts/fetch-gangliosidosis-trials-2026.mjs` 与 `node scripts/check-trial-snapshot.mjs .` 刷新快照；
- 快照距今超过 90 天时，界面在「临床试验」与「设置 · 临床参考数据包」中温和提示快照日期已较久，建议点击官方 `https://clinicaltrials.gov/study/<NCT_ID>` 核对最新招募状态。
