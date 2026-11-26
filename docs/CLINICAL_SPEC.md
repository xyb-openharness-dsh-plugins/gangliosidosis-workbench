# 小苷宝 GanglioPal · 神经节苷脂贮积症（GM1/GM2）工作台 临床与数据规范（CLINICAL_SPEC v0.1.1）

> **诚实声明与边界原则**：
> - **0 患者访谈 / 0 临床审核**：本文档中所有患者与家庭旅程、酶学与生物标志物参考区间、量表定义、治疗路径、安全红线及 22 节病种百科均基于公开临床指南与权威遗传代谢文献（GeneReviews *GLB1-Related Disorders* / *Hexosaminidase A Deficiency*、Orphanet 罕见病临床综述、欧洲溶酶体病网络 MetabERN 专家共识、中国《第一批罕见病目录》第 168 号诊疗指南章节）及 ClinicalTrials.gov API v2 真实快照（42 条）整理，**尚未经过真实患者/家属访谈或儿童神经科、遗传代谢科临床医生逐条审核**。
> - **原话照录，绝不替代临床决策**：工作台仅用于本机优先的病历原话归档、4 组 8 项指标纵向对照、气道吞咽与抗惊厥居家看护核对及复诊问题准备；**不自动诊断、不自动做分型/严重度分级、不预测疾病进展或生存期、不作因果归因、不建议启停药或调量、不宣称临床试验入组资格**。

---

## 1. 疾病背景与权威临床指南参考体系

**神经节苷脂贮积症（Gangliosidosis；罕见病序列 #30 / 中国《第一批罕见病目录》#168；ORPHA:309152）** 是一组常染色体隐性遗传的溶酶体鞘糖脂贮积病（Lysosomal glycosphingolipid storage disorders），由于溶酶体特定水解酶或激活蛋白遗传缺陷，导致单唾液酸四己糖神经节苷脂（GM1）或双唾液酸三己糖神经节苷脂（GM2）在中枢及周围神经元溶酶体内进行性蓄积，引发神经元轴突损伤、胶质增生、脱髓鞘与进行性神经系统功能退化。临床主要分为 **GM1 神经节苷脂贮积症** 与 **GM2 神经节苷脂贮积症（Tay-Sachs 病、Sandhoff 病、GM2 激活蛋白缺乏症 AB 变异型）** 两大谱系。

### 1.1 核心指南、共识与权威数据库清单

| 机构 / 组织 | 指南 / 权威文献名称 | 版本 / 年份 | 核心临床覆盖域 | 官方 / 公开权威 URL |
|---|---|---|---|---|
| **国家卫生健康委罕见病诊疗与保障专家委员会** | 《罕见病诊疗指南》第 168 号：神经节苷脂贮积症（Gangliosidosis） | 2019 版及 2023–2025 遗传代谢多学科共识更新 | 中国人群 GM1（`GLB1`）与 GM2（`HEXA`/`HEXB`/`GM2A`）临床分型（婴儿型、晚婴/少年型、成人慢性型）、白细胞酶活性初筛与基因复合杂合验证、吞咽气道与抗惊厥支持管理 | `https://www.nhc.gov.cn/` |
| **NCBI GeneReviews®** | *GLB1-Related Disorders (GM1 Gangliosidosis and Morquio B Disease)*（Regier DS, Tifft CJ, Toro C） | 2013 首发 / 2021–2025 持续修订现行版 | `GLB1` 基因谱系与残余 $\beta$-半乳糖苷酶（$\beta$-Gal）活性阈值、GM1 I/IIa/IIb/III 型表型界定、骨骼多发性发育不良（Dysostosis multiplex）与心肌/气道监测时间表 | `https://www.ncbi.nlm.nih.gov/books/NBK164500/` |
| **NCBI GeneReviews®** | *Hexosaminidase A Deficiency (Tay-Sachs Disease & Late-Onset Tay-Sachs / LOTS)*（Toro C, Shirvan L, Tifft C） | 1999 首发 / 2020–2025 修订现行版 | `HEXA` 突变与 Hex A 同工酶（含 B1 变异型 MUGS 底物特异检测）、眼底黄斑樱桃红斑、听觉惊吓反射肌阵挛、迟发型 LOTS 下运动神经元肌萎缩与精神症状药物禁忌红线 | `https://www.ncbi.nlm.nih.gov/books/NBK1218/` |
| **Orphanet & MetabERN（欧洲遗传代谢参考网络）** | *GM1 Gangliosidosis (ORPHA:354) & GM2 Gangliosidosis: Tay-Sachs (ORPHA:845) / Sandhoff (ORPHA:796) / AB Variant (ORPHA:309288)* | 2023–2025 现行版 | 罕见病国际孤儿药编码、AB 变异型（`GM2A` 体外酶活性正常假阴性陷阱）、血浆/脑脊液 `Lyso-GM1`/`Lyso-GM2` 与 `sNfL` 生物标志物、多学科姑息与康复气道护理标准 | `https://www.orpha.net/en/disease/detail/309152` |
| **International Gangliosidosis Consortium / NTSAD** | *Consensus Recommendations & Natural History Trajectory (PRONTO / NIH Natural History)* & *IB1001 N-Acetyl-L-Leucine Clinical Studies* | 2022–2025（含 Bremova-Ertl T et al.） | SARA 运动共济评分离散追踪、N-乙酰-L-亮氨酸（Levacetylleucine / Aqneursa）代谢调节研究、底物减少疗法（Miglustat / Venglustat / Nizubaglustat AZ-3102）与 AAV 基因治疗终点设计 | `https://ntsad.org/` |

---

## 2. 分子遗传学、酶学机制与患者/家庭档案数据模型

### 2.1 GM1 与 GM2 四大分子亚型核心鉴别与防漏诊要点

| 谱系与分子亚型 | 致病基因与染色体定位 | 缺陷溶酶体酶 / 辅助蛋白 | 酶学检测特征与防漏诊陷阱 | 典型临床表型（I 型婴儿 / II 型晚婴少年 / III 型成人迟发） |
|---|---|---|---|---|
| **GM1 神经节苷脂贮积症**（ORPHA:354） | **`GLB1`**（`3p22.3`）常染色体隐性双等位基因突变 | 酸性 **$\beta$-半乳糖苷酶（$\beta$-Galactosidase，EC 3.2.1.23）** 缺乏 | 外周血白细胞或皮肤成纤维细胞 $\beta$-Gal 活性显著降低（婴儿型 `< 1%`，晚婴/少年型 `1%–5%`，成人型 `5%–15%`）；需注意与同一基因所致的黏多糖贮积症 IVB 型（Morquio B，纯骨骼型无中枢神经退化）及半乳糖唾液酸贮积症（`CTSA` 基因，伴神经氨酸酶共缺乏）鉴别 | **I 型（`<6月`）**：精神运动倒退、惊吓反射亢进、约 50% 黄斑樱桃红斑、肝脾肿大、粗陋面容、多发性骨发育不良、心肌病；**IIa/IIb 型（`7月–10岁`）**：步态不稳、言语丧失、癫痫肌阵挛、吞咽呛咳；**III 型（`>10岁–成年`）**：全身/口下颌肌张力障碍、构音吞咽困难、共济失调、椎体扁平 |
| **GM2 · Tay-Sachs 病（B / B1 变异型）**（ORPHA:845） | **`HEXA`**（`15q23`）常染色体隐性双等位基因突变 | $\beta$-氨基己糖苷酶 $\alpha$ 亚基缺陷 → **Hex A 同工酶（$\alpha\beta$）缺乏**，Hex B（$\beta\beta$）正常或升高 | 总氨基己糖苷酶（Total Hex）活性可正常，**必须检测 Hex A 占总酶百分比**；**B1 变异型**（如 `p.Arg178His`）对普通人工底物 MUG 活性可接近正常，**必须用硫酸化底物 MUGS 检测或直接做 `HEXA` 测序**，否则极易漏诊！ | **婴儿型**：3–6 月龄起肌无力、翻身独坐倒退、**`>90%` 双侧眼底黄斑樱桃红斑**、对声音极度敏感的惊吓肌阵挛、头围增大（巨脑症），**无肝脾肿大**；**迟发型（LOTS）**：青少年/青年下运动神经元股四头肌萎缩（常误诊为 SMA 或 ALS）、小脑共济失调、构音障碍，30%–50% 伴双相或精神病性症状 |
| **GM2 · Sandhoff 病（0 变异型）**（ORPHA:796） | **`HEXB`**（`5q13.3`）常染色体隐性双等位基因突变 | $\beta$-氨基己糖苷酶 $\beta$ 亚基缺陷 → **Hex A（$\alpha\beta$）与 Hex B（$\beta\beta$）双酶同时显著缺乏** | 总氨基己糖苷酶（Total Hex）与 Hex B 均极度降低（`< 5%`），Hex A 百分比单独看可能失真，须同时核对总酶活性与尿寡糖谱 | 神经退行过程、惊吓反射与黄斑樱桃红斑与 Tay-Sachs 相似，但因球糖苷（Globoside）及寡糖同时蓄积，常伴**轻度肝脾肿大、轻度骨发育改变及尿寡糖排泄升高** |
| **GM2 · AB 变异型（激活蛋白缺乏症）**（ORPHA:309288） | **`GM2A`**（`5q33.1`）常染色体隐性双等位基因突变 | **GM2 激活蛋白（GM2 Activator Protein）** 缺乏，无法将脂膜上的 GM2 呈递给 Hex A 水解 | **【最高酶学漏诊陷阱】体外人工水溶性底物检测白细胞 Hex A 与 Hex B 酶活性完全正常（`50%–100%+`）！** 临床高度疑似（樱桃红斑+惊吓肌阵挛+丘脑高密度/T2低信号）而酶学正常时，必须查 `GM2A` 基因与血浆 `Lyso-GM2`！ | 临床表型酷似经典婴儿型或晚婴型 Tay-Sachs 病（进行性运动倒退、樱桃红斑、难治性肌阵挛与球麻痹吞咽障碍） |

### 2.2 患者与家庭核心档案字段结构（`subjects` + `ganglio_enzyme_genetics` + `neuro_fundus_mri_assessments`）

| 所属表 | 字段键名 (`column`) | 中文名称 | 枚举 / 数据格式示例 | 临床意义与原话照录规范 |
|---|---|---|---|---|
| `subjects` | `disease_subtype` | 临床与分子分型（医生原话） | `GM1 I型(婴儿型)` / `GM1 IIa型(晚婴型)` / `GM1 IIb型(少年型)` / `GM1 III型(成人慢性型)` / `GM2 Tay-Sachs(婴儿型)` / `GM2 Tay-Sachs(少年亚急性型)` / `GM2 LOTS(迟发型Tay-Sachs)` / `GM2 Sandhoff病` / `GM2 AB变异型(GM2A)` | 仅逐字照录出院小结与遗传代谢门诊诊断原话，工作台不自行按年龄或酶活性推导分型 |
| `ganglio_enzyme_genetics` | `causal_gene` | 致病基因 | `GLB1 (3p22.3)` / `HEXA (15q23)` / `HEXB (5q13.3)` / `GM2A (5q33.1)` | 明确 GM1 或 GM2 三大分子亚型遗传学基础 |
| `ganglio_enzyme_genetics` | `allele_1_variant` / `allele_2_variant` | 双等位基因突变位点（HGVS 原话） | - GM1: `c.152T>C (p.Ile51Thr)` / `c.442C>T (p.Arg148Cys)` / `c.176G>A (p.Arg59His)`<br>- Tay-Sachs: `c.805G>A (p.Gly269Ser)` / `c.1274_1277dupTATC` / `c.533G>A (p.Arg178His)`<br>- Sandhoff: `c.1514G>A (p.Arg505Gln)` / `c.850C>T (p.Arg284Ter)` | 常染色体隐性遗传需确认父母双亲顺/反式（*in trans* 复合杂合或纯合）验证状态，支撑再生育 PGT-M 三代试管与产前诊断咨询 |
| `ganglio_enzyme_genetics` | `enzyme_name` & `residual_pct` | 测定酶名称、实测值与占正常均值百分比 | `β-半乳糖苷酶 (β-Gal): 2.8 nmol/h/mg (3.4%)` 或 `Hex A (MUGS底物): 6.2% (总Hex正常)` | 记录检验单原始酶活性数值、测定底物（MUG vs MUGS）及实验室参考区间 |
| `neuro_fundus_mri_assessments` | `cherry_red_spot` | 眼底黄斑樱桃红斑状态（眼科原话） | `双侧黄斑樱桃红斑阳性` / `未见典型樱桃红斑 (常见于晚发/成人型)` / `视神经萎缩伴黄斑改变` | 神经节苷脂在视网膜神经节细胞贮积使黄斑周围苍白、中心凹透出脉络膜红色的特征性眼科体征 |
| `neuro_fundus_mri_assessments` | `brain_mri_findings` | 头颅 MRI / MRS 影像原话 | `双侧丘脑对称性 T1 高信号/T2 低信号，髓鞘化延迟，脑白质弥漫信号异常` 或 `双侧小脑半球及蚓部萎缩（迟发型核心表现），壳核/尾状核 T2 高信号` | 逐字归档影像科书面结论，支撑复诊纵向对比 |
| `neuro_fundus_mri_assessments` | `bulbar_airway_status` | 吞咽与气道营养通路状态 | `经口全流食/半流食（正常）` / `IDDSI 增稠流食 + 30°–45°体位防误吸` / `鼻胃管饲过渡中` / `已完成经皮胃造瘘术（PEG）+ 居家吸痰备勤` | 置顶展示气道防误吸与营养通路基线 |

### 2.3 预置 A / B 双演示档案（Demo Profiles）

1. **档案 A（晚婴/少年型 GM1 神经节苷脂贮积症 Type IIb · `GLB1` 复合杂合突变 · 气道吞咽守护 + N-乙酰-L-亮氨酸与抗惊厥随访）**：
   - **患者信息**：小安（化名），6 岁男童，3 岁半起出现跑跳易摔倒、构音含糊与词句减少，外周血白细胞 $\beta$-半乳糖苷酶（$\beta$-Gal）残余活性 **`2.6%`**（正常参考 `50%–150%`），基因全外显子家系三联测序证实 **`GLB1` 复合杂合致病突变：`c.442C>T (p.Arg148Cys)`（父源） / `c.602G>A (p.Arg201His)`（母源）**，遗传代谢科与小儿神经科确诊为 **少年型 GM1 神经节苷脂贮积症（Type IIb）**。
   - **体征与影像原话**：眼底未见典型樱桃红斑；头颅 MRI 示双侧壳核后部 T2 略高信号伴轻度小脑脑沟增宽；脊柱正侧位片示轻度椎体前缘鸟嘴样改变；无明显肝脾肿大。
   - **当前治疗与居家照护**：规律口服 **左乙拉西坦口服溶液（Levetiracetam）500 mg BID + 氯巴占（Clobazam）5 mg QN** 控制听觉惊吓诱发肌阵挛发作（月度发作由 `14 次/月` 降至 `2 次/月`）；经专科评估记录使用 **N-乙酰-L-亮氨酸（Levacetylleucine / Aqneursa）** 随访共济与精细运动（离散 `SARA_MOTOR_SCORE` 稳定于 `16 → 14 分`，血浆 `Lyso-GM1` `18.4 → 14.2 ng/mL`，`SERUM_NFL` `96 → 68 pg/mL`，孤立性 `AST` `78 U/L` 而 ALT 正常）；针对饮稀水偶发呛咳（曾有一次进食时 `SWALLOW_SPO2` 降至 `92%`），康复科指导执行 **IDDSI 2–3 级增稠饮品 + 45° 半坐位进食**，进食脉氧恢复至 `97%`，`WEIGHT_Z_SCORE` 由 `-1.8 SD` 回升至 `-1.1 SD`，正在临床试验模块收藏关注 `Nizubaglustat (AZ-3102)` III 期研究（`NCT07054515`）。
2. **档案 B（迟发型 GM2 神经节苷脂贮积症 · 慢性型 Tay-Sachs / LOTS · `HEXA` 复合杂合 · 运动共济与底物减少耐受管理）**：
   - **患者信息**：陈青年（化名），24 岁男性，15 岁起出现上下楼梯股四头肌无力（早年曾被外院疑诊为不典型脊肌萎缩症 SMA）、言语断续（扫描样构音）与双手意向性震颤；21 岁复查外周血白细胞 **Hex A 同工酶活性为正常对照的 `6.8%`**（总 Hex 活性正常），家系验证 **`HEXA` 复合杂合致病突变：`c.805G>A (p.Gly269Ser)` / `c.1274_1277dupTATC`**，神经遗传门诊确诊为 **迟发型 Tay-Sachs 病（Late-Onset Tay-Sachs, LOTS / 慢性型 GM2）**。
   - **体征与影像原话**：眼科检查双侧黄斑樱桃红斑阴性，可见扫视眼动缓慢；头颅 MRI 示**显著小脑蚓部及双侧小脑半球萎缩**，大脑白质信号基本正常；肌电图示慢性神经源性损害（前角细胞受累表现）。
   - **当前治疗与随访**：既往接受口服底物减少药物 **麦格司他（Miglustat）200 mg TID** 联合严格低双糖/无乳糖饮食管理（早期曾因渗透性腹泻致 `WEIGHT_Z_SCORE` 跌至 `-1.6 SD`，经营养师调整低乳糖食谱与分餐后稳定在 `-0.7 SD`），并配合 **N-乙酰-L-亮氨酸** 与康复步态平衡训练（`SARA_MOTOR_SCORE` 近一年稳定在 `12 → 11 分`，血浆 `Lyso-GM2` `7.6 → 5.4 ng/mL`，`SERUM_NFL` `34 → 26 pg/mL`，`SWALLOW_SPO2` `98%`，`MONTHLY_SEIZURES` `0 次/月`）；随身携带 **LOTS 精神与神经科安全用药警示卡**（明确标注禁止盲目使用氟哌啶醇等强效典型抗精神病药）。

---

## 3. 4 组 × 8 项核心指标体系（Normal Ranges, Critical Thresholds & Discrete Scale Rules）

工作台严格围绕 GM1/GM2 神经节苷脂贮积症的四大病理生理监测主轴配置 **4 组 8 项核心指标**，支撑 194px 定高 3D 翻转指标卡与 5 刻度归一化「一图秀」：

| 组别 | 指标代码 (`key`) | 指标名称 | 单位 | 曲线类型 | 常见正常参考区间（以检验单为准） | 关键临床关注阈值 / 安全警戒线 | 临床意义与复诊解读口径（仅作客观对照，不作自动诊断） |
|---|---|---|---|---|---|---|---|
| **第一组：酶学缺陷与底物贮积** | `ENZYME_ACTIVITY_PCT` | **残余溶酶体酶活性（β-Gal / Hex A）** | `%` | 连续折线 | 健康人群 `50.0 – 150.0 %`<br>（杂合携带者常为 `25% – 60%`） | - **`< 1.0 %`**：常见于经典婴儿型（Type I）<br>- **`1.0 – 5.0 %`**：常见于晚婴/少年型（Type II）<br>- **`5.0 – 15.0 %`**：常见于慢性/成人迟发型（Type III / LOTS）<br>- **特例警示**：`GM2A`（AB 变异型）体外酶活性可完全正常；`HEXA` B1 变异型须核对 MUGS 底物 | 确诊基线及 AAV 基因治疗/造血干细胞移植后酶表达恢复追踪的核心指标。 |
| **第一组：酶学缺陷与底物贮积** | `LYSO_GM_BIOMARKER` | **血浆 Lyso-GM1 / Lyso-GM2 底物标志物** | `ng/mL` | 连续样条 | 健康参考 `< 2.0 ng/mL`（依 LC-MS/MS 实验室口径） | - **`> 2.0 – 10.0 ng/mL`**：轻中度底物蓄积（多见于迟发型或少年型稳定期）<br>- **`> 15.0 – 50.0+ ng/mL`**：显著溶酶体鞘糖脂蓄积负荷 | 脱酰基溶血神经节苷脂（Lyso-GM1 对应 GM1，Lyso-GM2 对应 GM2），直接反映溶酶体底物负荷，是底物减少疗法（Miglustat / Nizubaglustat / Venglustat）与基因治疗的关键药效学指标。 |
| **第二组：轴突损伤与体液标志** | `SERUM_NFL` | **血清神经丝轻链（sNfL）** | `pg/mL` | 连续样条 | 儿童/青年健康参考 `< 10.0 pg/mL`（随高龄轻度上升） | - **`10.0 – 30.0 pg/mL`**：轻度轴突周转升高（慢进展迟发型常见区间）<br>- **`> 50.0 – 200.0+ pg/mL`**：提示中枢/周围有髓神经轴突处于较快退行损伤期 | 神经元细胞骨架核心蛋白，跨血脑屏障释放入血，灵敏反映神经退行性病变的活动速率与新型疗法干预前后的纵向轨迹。 |
| **第二组：轴突损伤与体液标志** | `AST_CSF_MARK` | **天门冬氨酸氨基转移酶（AST 酶学联动）** | `U/L` | 连续样条 | `8.0 – 40.0 U/L` | - **`45 – 120 U/L` 且 ALT/GGT 正常**：GM1/GM2 经典疾病相关性孤立 AST 升高（源于中枢神经/骨骼肌释放，切勿误判为普通病毒性肝炎而盲目停药）<br>- **`> 120 U/L`（`> 3× ULN`）伴 ALT 同步升高**：警惕抗癫痫药（如丙戊酸）或 AAV 基因治疗免疫反应所致肝损伤，须及时复诊 | 兼具「疾病本底非肝源性 AST 持续偏高识别」与「口服抗惊厥药/基因治疗围期肝功能安全监测」双重临床价值。 |
| **第三组：运动共济与吞咽气道** | `SARA_MOTOR_SCORE` | **SARA 运动与共济失调评分（离散量表）** | `分` | **离散阶梯/折线（`isDiscrete: true`，整数/0.5 步进，严禁三次样条过冲插值）** | 无共济障碍 `0 分`（量表总分范围 `0 – 40 分`，越低越好） | - **`1 – 8 分`**：轻度步态/平衡障碍，多可独立行走<br>- **`9 – 20 分`**：中度共济失调与构音障碍，需助行器或扶行防跌倒<br>- **`> 20 – 40 分`**：重度运动与躯干控制受限，需轮椅与全面体位照护；短期内上升 `≥ 2 分` 需请神经科复核 | 国际公认 8 项共济失调评估量表（步态、站立、坐位、言语障碍、指追踪、指鼻、快复轮替、跟膝胫），是 N-乙酰-L-亮氨酸（IB1001 / Aqneursa）与 SRT 临床试验的核心临床终点。 |
| **第三组：运动共济与吞咽气道** | `SWALLOW_SPO2` | **进食/静息指脉氧饱和度（SpO₂）** | `%` | 连续样条 | `95.0 – 100.0 %` | - **进食时 `< 94.0 %` 或较餐前静息下降 `≥ 3%`**：高度警示球麻痹**隐匿性误吸（Silent aspiration）**或气道痰堵，需评估增稠流食/VFSS 吞咽造影<br>- **`≤ 90.0 %`**：**急性低氧血症警戒线**，立即停止经口喂食、侧卧吸痰清理口咽气道，未迅速恢复须立即急诊就医！ | 直接守护神经节苷脂贮积症患儿与晚期患者第一生命防线（防误吸与吸入性肺炎）。 |
| **第四组：惊吓癫痫与营养生长** | `MONTHLY_SEIZURES` | **月度肌阵挛/癫痫发作次数** | `次/月` | 连续/柱点 | 理想稳定控制 `0 – 2 次/月` | - **`3 – 10 次/月`**：发作欠平稳，需记录诱因（如突发声响惊吓、发热、漏服抗惊厥药）供复诊核对<br>- **`> 10 次/月` 或单次持续 `> 5 分钟`**：**癫痫持续状态风险**（单次发作 `> 5 分钟` 或连续发作间期意识未恢复须按医嘱急救并呼叫 120！） | 量化听觉惊吓反射性肌阵挛（Acoustic startle myoclonus）、强直阵挛与失张力发作频率，支撑抗癫痫药物日记复盘。 |
| **第四组：惊吓癫痫与营养生长** | `WEIGHT_Z_SCORE` | **体重/BMI 年龄 Z 评分（营养维持）** | `SD` | 连续样条 | 均衡营养区间 `-1.0 ~ +1.0 SD` | - **`-1.0 ~ -2.0 SD`**：轻度营养风险（排查进食耗时 `> 30 分钟` 或麦格司他腹泻）<br>- **`< -2.0 SD`** 或 3 个月内体重下降 `> 5%–10%`：显著营养不良，需营养科与康复科联合评估高能量配方或 **经皮胃造瘘术（PEG）** 支持 | 综合反映球麻痹摄入不足、肌张力障碍高能耗及底物减少药物（Miglustat）肠道双糖酶抑制所致体重减轻。 |

---

## 4. 治疗路径与多学科临床安全红线（Treatment Pathways & Safety Rules）

### 4.1 三条最高优先级临床安全铁律（CRITICAL SAFETY RULES）

> **【安全铁律一：气道保护与隐匿性误吸（Silent Aspiration）第一生命防线】**
> 1. 婴儿型与晚婴/少年型 GM1/GM2 患儿及晚期球麻痹患者，**最危及生命的急性事件是假性球麻痹导致的吞咽障碍、隐匿性误吸（部分患儿误吸时甚至无剧烈咳嗽反射！）、粘液栓窒息与重症吸入性肺炎**。
> 2. 居家照护出现以下任一信号：①单餐喂养耗时 `> 30–45 分钟`；②饮稀水呛咳、吞咽后声音变湿浊（“咕噜声”）；③进食指脉氧 `SWALLOW_SPO2 < 94%` 或较餐前下降 `≥ 3%`；④反复低热肺炎或 `WEIGHT_Z_SCORE < -2.0 SD`，**严禁强行平卧灌喂稀水或流食**！须保持 `30°–45°` 半坐卧位、按康复吞咽师意见使用 IDDSI 增稠剂，并及时与多学科团队评估视频吞咽造影（VFSS）、鼻胃管过渡或 **经皮胃造瘘术（PEG）** 及家庭吸痰/排痰设备配置。

> **【安全铁律二：抗癫痫与抗肌阵挛选药警示——警惕钠通道阻滞剂加重肌阵挛】**
> 1. GM1/GM2 的惊吓反射性肌阵挛与癫痫常用左乙拉西坦（Levetiracetam）、氯巴占（Clobazam）、氯硝西泮（Clonazepam）、拉莫三嗪（Lamotrigine）或丙戊酸（须监测肝酶与血氨）。
> 2. **临床药物警戒**：**卡马西平（Carbamazepine）、奥卡西平（Oxcarbazepine）及苯妥英（Phenytoin）等传统钠通道阻滞剂在进行性肌阵挛癫痫与神经节苷脂贮积症中可能诱发或显著加重肌阵挛与失神/失张力发作**！任何抗惊厥方案调整必须由熟悉遗传代谢病的小儿神经/癫痫专科医生执行，家属严禁自行突然停用苯二氮䓬类或抗癫痫药（以防诱发致命性癫痫持续状态）。

> **【安全铁律三：迟发型 GM2（LOTS）精神症状与 N-乙酰-L-亮氨酸同服禁忌红线】**
> 1. **LOTS 精神科用药红线**：迟发型 Tay-Sachs / Sandhoff 患者常伴发精神病性症状或双相情感波动；**传统强效多巴胺受体拮抗剂/典型抗精神病药（如氟哌啶醇 Haloperidol、氯丙嗪等吩噻嗪类）及三环类抗抑郁药（TCAs，如阿米替林、氯米帕明）在体外与临床报道中属于阳离子两亲性药物（CADs），可进一步诱发溶酶体磷脂/鞘脂蓄积并触发剧烈锥体外系肌张力危象或恶性综合征**！精神科就诊时必须主动出示本病诊断警示卡。
> 2. **N-乙酰-L-亮氨酸（Aqneursa / IB1001）对映体排斥铁律**：服用左旋单一异构体 **N-乙酰-L-亮氨酸** 期间，**严禁同时服用外消旋乙酰亮氨酸（N-acetyl-DL-leucine，如眩晕停 Tanganil）**——其中的 D-对映体会竞争性抢占高亲和力单羧酸转运体（MCT1），直接抵消 L-对映体进入中枢神经系统的药理作用！

### 4.2 核心治疗手段、研究性疗法与随访监测矩阵

| 治疗类别 | 药物 / 干预名称 | 适用场景与临床定位 | 常见参考记录维度（仅照录医嘱，不作推荐） | 核心不良反应与居家监测要点 |
|---|---|---|---|---|
| **小分子细胞代谢与神经调节** | **N-乙酰-L-亮氨酸（Levacetylleucine / N-acetyl-L-leucine / Aqneursa / IB1001）** | 改善小脑性共济失调、步态平衡、构音与精细运动功能（已完成 GM2 多国 II 期试验 `NCT03759665`，按体重分档口服混悬颗粒） | 记录每日分次口服剂量（g/d）、起止日期及同期离散 `SARA_MOTOR_SCORE` 评分 | - **严禁与外消旋 N-acetyl-DL-leucine 同服**<br>- 耐受性总体良好，偶见轻度胃部不适、头晕或短暂睡眠改变 |
| **底物减少疗法（SRT · 口服）** | **麦格司他（Miglustat / Zavesca）** | 葡萄糖神经酰胺合酶（GCS）可逆抑制剂，减少鞘糖脂合成前体（常用于慢性/少年型超说明书或临床研究随访，单用或联合生酮饮食 `Syner-G`） | 记录口服剂量（mg TID/BID）、是否同步执行低双糖/无乳糖饮食 | - **高频不良反应：肠道双糖酶抑制导致的渗透性腹泻、腹胀、肠鸣与体重明显下降**（必须定期追踪 `WEIGHT_Z_SCORE`，限制蔗糖/乳糖/麦芽糖摄入）<br>- **周围神经病变与手部生理性/意向性震颤加重**、**血小板计数下降**（每 3–6 个月复查血常规与神经查体） |
| **新一代脑渗透性底物减少剂（临床试验）** | **Nizubaglustat（AZ-3102）**<br>**Venglustat（Ibiglustat）** | - `AZ-3102`：GCS + GBA2 双靶点小分子抑制剂，正在开展晚婴型/少年型 GM1 与 GM2 全球随机双盲 III 期研究（`NCT07054515` / `NCT07082543`）<br>- `Venglustat`：强效透血脑屏障 GCS 抑制剂（迟发型 GM2 / GM1 研究） | 记录试验编号（NCT ID）、试验分组状态（盲态/开放延展期）与随访中心 | - 严格遵循临床试验中心访视日历，监测血浆/脑脊液 `Lyso-GM1/GM2`、肝肾功能、心电图及体重变化 |
| **AAV 基因替代与干细胞疗法（临床试验）** | - **GM1**：`AAV9-GLB1` 静脉基因治疗（`NCT03952637`）、`PBGM01` 小脑延髓池注射（`NCT04713475`）、`LYS-GM101`（`NCT04273269`）<br>- **GM2**：`TSHA-101` 鞘内双顺反子基因治疗（`NCT04798235`）、`AXO-AAV-GM2`（`NCT06614569` 长期随访）、脐血/造血干细胞联合鞘内细胞输注（`NCT02254863`） | 针对婴儿型或晚婴型患儿补充功能性 `GLB1` 或 `HEXA/HEXB` 基因表达（处于 I/II 期临床试验与长期安全性随访阶段） | 记录载体名称、给药途径（静脉 IV / 小脑延髓池 ICM / 鞘内 IT）、给药日期、抗 AAV 中和抗体基线与免疫抑制预处理医嘱 | - **围给药期免疫与器官监测**：严密监测转氨酶升高（药物/载体相关肝损伤，区分孤立性 AST 与 ALT 同步升高）、血小板与补体激活（警惕血栓性微血管病 TMA）、背根神经节（DRG）感觉神经毒性及免疫抑制期感染防护 |
| **抗惊厥与肌张力对症管理** | **左乙拉西坦（Levetiracetam）**、**氯巴占（Clobazam）**、**氯硝西泮（Clonazepam）**、**拉莫三嗪（Lamotrigine）**；肌张力障碍对症：**巴氯芬（Baclofen）**、**苯海索（Trihexyphenidyl）**、肉毒毒素局部注射 | 控制声音/触觉诱发的惊吓反射性肌阵挛、局灶或全面性癫痫发作，缓解痛性痉挛与口下颌/肢体肌张力障碍 | 记录药物名称、剂量（mg/kg/d）、早晚服药时间及发作急救预案（如咪达唑仑口颊粘膜溶液/地西泮直肠凝胶医嘱） | - 观察嗜睡、唾液/支气管分泌物增多（氯硝西泮/氯巴占剂量偏大时可能增加痰液潴留与呛咳风险，需与医生平衡抗惊厥与气道排痰！）<br>- **避免盲目选用卡马西平/奥卡西平/苯妥英以防加重肌阵挛** |
| **气道排痰与营养通路支持** | **IDDSI 增稠剂喂养**、**经皮胃造瘘术（PEG）**、**居家负压吸痰机 / 机械吸呼排痰机（CoughAssist MI-E）**、**高频胸壁振荡排痰背心**、抗胆碱控涎贴/格隆溴铵 | 贯穿婴儿型、晚婴少年型及晚期成人患者全病程的基础生命支持核心 | 记录流食 IDDSI 稠度等级、PEG 造瘘管型号与更换日期、每日管饲热量（kcal/d）、吸痰频次与进食前后 `SWALLOW_SPO2` | - PEG 造瘘口周围皮肤保持清洁干燥，预防肉芽增生与堵管（每次喂药喂奶前后温水冲管）<br>- 推荐按医嘱完成灭活流感疫苗与肺炎球菌结合疫苗常规接种以降低重症呼吸道感染风险 |

---

## 5. 数据库表结构规范（供 `@ganglio-builder` 实现 `schema/` 与 `lib/db.mjs`）

`lib/identity.js` 固定配置：
- `PLUGIN_ID = 'gangliosidosis-main'`
- `PACKAGE_NAME = '@xyb-community/gangliosidosis-workbench'`
- `API_PREFIX = 'gangliosidosis'`
- `HOME_DIR = 'gangliosidosis'`
- `DB_FILE = 'gangliosidosis_v011.sqlite'`（`VERSION = 0.1.1`）
- `UI_ENTRY = 'index.html'`

除平台基础表（`subjects`、`metric_defs`、`lab_results`、`hospitals`、`documents`、`import_batches`、`import_candidates`、`import_conflicts`、`followup_questions`、`saved_trials`、`private_notes`、`app_setting`）外，必须建立以下 **7 张 100% 神经节苷脂贮积症专属业务表**（彻底清除一切旧模板残余表名）：

1. **`ganglio_enzyme_genetics`**：存储 `profile_key`、`ganglio_type`（GM1 / GM2-Tay-Sachs / GM2-Sandhoff / GM2-AB）、`clinical_onset_form`（婴儿型 / 晚婴型 / 少年型 / 成人迟发型）、`causal_gene`（`GLB1` / `HEXA` / `HEXB` / `GM2A`）、`allele_1_variant`、`allele_2_variant`、`zygosity_note`、`enzyme_name`、`enzyme_substrate`（如 4-MU-β-Gal / MUG / MUGS）、`enzyme_value_text`、`residual_pct`、`tested_on`、`lab_org`、`doctor_verbatim`（医生与遗传报告原话）。
2. **`neuro_fundus_mri_assessments`**：存储眼科黄斑樱桃红斑、听觉脑干诱发电位（ABR）、脑电图（EEG）、头颅 MRI/MRS（丘脑信号、髓鞘化、小脑萎缩）、骨骼 X 线（Dysostosis multiplex）与视频吞咽造影（VFSS）结论原话（`profile_key`, `assessed_on`, `modality`, `cherry_red_spot`, `mri_cerebellar_thalamic`, `skeletal_cardiac_note`, `vfss_swallow_grade`, `doctor_verbatim`, `org`）。
3. **`treatment_courses`**：存储小分子代谢调节（N-乙酰-L-亮氨酸 Aqneursa）、底物减少疗法（麦格司他 Miglustat、Nizubaglustat AZ-3102、Venglustat）、AAV 基因治疗/造血干细胞移植、抗癫痫/抗肌张力药物及康复/气道营养手术事件（`profile_key`, `category`, `regimen_name`, `dose_schedule`, `route`, `started_on`, `ended_on`, `status`, `safety_check_note`, `doctor_note`），支撑治疗页顶/底 `data-action="add-treatment"` + `<dialog>` 实时落库 SQLite 与一图秀底部治疗泳道。
4. **`swallow_airway_logs`**：存储进食与气道安全守护日志（`profile_key`, `logged_on`, `iddsi_level`, `feeding_route`, `meal_duration_min`, `resting_spo2`, `feeding_spo2`, `cough_choke_flag`, `suction_count`, `note`）。
5. **`seizure_myoclonus_logs`**：存储听觉惊吓反射性肌阵挛与癫痫发作日志（`profile_key`, `occurred_on`, `seizure_type`, `acoustic_trigger_flag`, `duration_sec`, `rescue_med_used`, `note`）。
6. **`srt_nall_safety_logs`**：存储底物减少药物（Miglustat 等腹泻/震颤/低双糖饮食依从性）、N-乙酰-L-亮氨酸（排斥外消旋 DL-亮氨酸核对）及 AAV 免疫抑制期不良反应观察日志（`profile_key`, `logged_on`, `regimen_name`, `stool_freq_per_day`, `low_disaccharide_diet`, `tremor_neuropathy_note`, `dl_leucine_excluded_check`, `note`）。
7. **`nutrition_peg_logs`**：存储身高体重、`WEIGHT_Z_SCORE`、每日能量摄入与鼻胃管/经皮胃造瘘（PEG）护理日志（`profile_key`, `logged_on`, `weight_kg`, `height_cm`, `weight_z_score`, `kcal_per_day`, `peg_tube_status`, `stoma_skin_note`, `note`）。

---

## 6. 22 节病种百科大纲（22-Section Disease Primer Outline）

工作台除顶栏 `#btn-primer` 四段标准「疾病概要」整页面板（`definition` → `evidence` → `landscape` → `trend`）外，在知识与专护体系及 `docs/DISEASE-PRIMER.md` 中完整梳理 **22 节神经节苷脂贮积症（GM1/GM2）临床与家庭照护百科**：

### 第一部分：认识神经节苷脂贮积症与分子遗传学（第 1–5 节）
1. **第 1 节 · 什么是神经节苷脂贮积症（GM1 与 GM2）**：中国《第一批罕见病目录》第 168 号（罕见病序列 #30）——溶酶体“回收站”停摆后，为什么神经元会最先受伤？
2. **第 2 节 · GM1 神经节苷脂贮积症全景（`GLB1` 基因与 $\beta$-半乳糖苷酶缺乏）**：婴儿型（I 型）、晚婴/少年型（IIa/IIb 型）与成人慢性型（III 型）的连续谱，以及与同一基因黏多糖贮积症 IVB（Morquio B）的区分。
3. **第 3 节 · GM2 三兄弟拆解：Tay-Sachs 病（`HEXA`）、Sandhoff 病（`HEXB`）与 AB 变异型（`GM2A`）**：为什么 Tay-Sachs 没有肝脾肿大而 Sandhoff 常伴内脏与寡糖改变？
4. **第 4 节 · 酶学检验两大防漏诊陷阱（B1 变异型与 AB 变异型）**：为什么总氨基己糖苷酶正常不能排除 Tay-Sachs（须查 Hex A% 与 MUGS 底物）？为什么 `GM2A` 激活蛋白缺乏症连体外 Hex A 和 Hex B 都可以 100% 正常？
5. **第 5 节 · 容易被误诊为 SMA、脑瘫或精神障碍的“迟发型（LOTS / 成人型 GM1）”**：青少年股四头肌萎缩、口下颌肌张力障碍、小脑性共济失调与早发精神症状的识别线索。

### 第二部分：核心生物标志物、影像与量表解读（第 6–10 节）
6. **第 6 节 · 残余酶活性（`ENZYME_ACTIVITY_PCT`）与基因型-表型相关性**：`1%`、`3%` 与 `10%` 的微小残余酶活性差异如何决定起病早晚与进展斜率？
7. **第 7 节 · 血浆与脑脊液 `Lyso-GM1` / `Lyso-GM2`（`LYSO_GM_BIOMARKER`）**：如何用超高效液相串联质谱（LC-MS/MS）定量追踪溶酶体底物贮积负荷？
8. **第 8 节 · 血清神经丝轻链（`SERUM_NFL`）与“孤立性 AST 升高（`AST_CSF_MARK`）”之谜**：为什么许多 GM1/GM2 孩子 ALT 完全正常而 AST 长期在 60–100 U/L？何时才是真正的药物性肝损伤？
9. **第 9 节 · 头颅 MRI、眼底黄斑樱桃红斑与多发性骨发育不良**：婴儿型双侧丘脑对称信号改变 vs 迟发型显著小脑萎缩；眼底樱桃红斑形成的解剖原理。
10. **第 10 节 · SARA 运动共济失调评分（`SARA_MOTOR_SCORE`）与进食脉氧（`SWALLOW_SPO2`）**：为什么 SARA 是离散等级量表（0–40 分）？居家指脉氧如何捕捉无声的隐匿性误吸？

### 第三部分：气道吞咽、抗癫痫与精神运动安全红线（第 11–14 节）
11. **第 11 节 · 第一生命防线：球麻痹吞咽困难、IDDSI 增稠流食与防误吸体位**：从饮稀水呛咳到隐匿性误吸（Silent aspiration），视频吞咽造影（VFSS）与 `30°–45°` 进食法则。
12. **第 12 节 · 鼻胃管过渡与经皮胃造瘘术（PEG）的科学决策**：为什么 PEG 不是“放弃经口乐趣”，而是保住营养（`WEIGHT_Z_SCORE`）、减少反复重症肺炎住院的关键保护伞？
13. **第 13 节 · 听觉惊吓反射性肌阵挛与抗癫痫用药安全**：安静环境降噪护理、左乙拉西坦/氯巴占/氯硝西泮的痰液平衡，以及为什么卡马西平/奥卡西平/苯妥英可能加重肌阵挛？
14. **第 14 节 · 迟发型 GM2（LOTS）精神症状用药红线与肌张力障碍康复**：为什么必须向精神科医生提示慎用氟哌啶醇等强效典型抗精神病药与三环类抗抑郁药？巴氯芬、物理拉伸与防关节挛缩训练。

### 第四部分：小分子代谢调节、底物减少与基因治疗前沿（第 15–18 节）
15. **第 15 节 · N-乙酰-L-亮氨酸（Levacetylleucine / Aqneursa / IB1001）机制与用药铁律**：单羧酸转运体（MCT）跨血脑屏障改善神经元能量代谢，以及**严禁与外消旋乙酰亮氨酸（眩晕停）同服**的对映体竞争机制。
16. **第 16 节 · 底物减少疗法（SRT）：从麦格司他（Miglustat）到 Nizubaglustat（AZ-3102）与 Venglustat**：葡萄糖神经酰胺合酶（GCS）与 GBA2 双靶点抑制原理，以及麦格司他渗透性腹泻的“低双糖/无乳糖饮食”营养处方。
17. **第 17 节 · AAV 中枢基因替代治疗（`AAV9-GLB1`、`PBGM01`、`TSHA-101`、`AXO-AAV-GM2`）与造血干细胞研究**：静脉 vs 小脑延髓池/鞘内给药如何跨越血脑屏障？抗 AAV 中和抗体筛查与围期免疫监测要点。
18. **第 18 节 · 药理学分子伴侣（Pharmacological Chaperones）与联合策略探索**：针对错义突变残余酶折叠的伴侣研究历史（如乙胺嘧啶探索性研究教训）与新一代脑渗透小分子组合。

### 第五部分：多学科终身照护、家庭遗传阻断与权威资源（第 19–22 节）
19. **第 19 节 · 居家呼吸道排痰工作站：吸痰机、咳痰机（MI-E）与感染应急预案**：粘稠分泌物湿化、拍背排痰、血氧监测与发热/呼吸急促急诊就医指征。
20. **第 20 节 · 骨骼脊柱侧弯、髋关节脱位、心脏超声（GM1 心肌病）与口腔护理日历**：多学科（儿童神经、遗传代谢、临床营养、康复吞咽、呼吸、骨科、眼科、心内科）年度随访清单。
21. **第 21 节 · 常染色体隐性遗传（25% 复发概率）、家系携带者筛查与三代试管（PGT-M）**：父母双亲杂合位点验证、同胞携带者检测、胚胎植入前单基因遗传学检测（PGT-M）与产前绒毛/羊水基因诊断。
22. **第 22 节 · 国内外权威临床指南、注册登记库与患者家庭支持组织名录（Real Official URLs）**：
    - **Orphanet — Gangliosidosis (ORPHA:309152)**: `https://www.orpha.net/en/disease/detail/309152`
    - **Orphanet — GM1 Gangliosidosis (ORPHA:354)**: `https://www.orpha.net/en/disease/detail/354`
    - **Orphanet — Tay-Sachs Disease (ORPHA:845) & Sandhoff Disease (ORPHA:796)**: `https://www.orpha.net/en/disease/detail/845`
    - **NCBI GeneReviews — GLB1-Related Disorders**: `https://www.ncbi.nlm.nih.gov/books/NBK164500/`
    - **NCBI GeneReviews — Hexosaminidase A Deficiency**: `https://www.ncbi.nlm.nih.gov/books/NBK1218/`
    - **Cure GM1 Foundation（国际 GM1 神经节苷脂贮积症患者基金会）**: `https://curegm1.org/`
    - **NTSAD（National Tay-Sachs & Allied Diseases Association · 国际 Tay-Sachs/Sandhoff/GM1 联盟）**: `https://ntsad.org/`
    - **MetabERN（欧洲遗传代谢病参考网络 — 溶酶体贮积病工作组）**: `https://metab.ern-net.eu/`
    - **ClinicalTrials.gov — Gangliosidosis / Tay-Sachs / Sandhoff Registry**: `https://clinicaltrials.gov/search?cond=Gangliosidosis`

---

## 7. ClinicalTrials.gov API v2 真实临床试验快照统计（2026-11-26）

本工作台通过 `scripts/fetch-gangliosidosis-trials-2026.mjs` 从 ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）全量拉取 5 组官方检索式，**100% 硬性剔除健康受试者（`healthyVolunteers === true`）、预防性疫苗及外源性单唾液酸神经节苷脂注射液非遗传病试验（如乳腺癌放疗脑转移等）**，生成 `data/trials.json`、`research/gangliosidosis/` 四件套（`trials.jsonl`、`trials.sqlite`、`manifest.json`、`SUMMARY.md`）与 `research/trials-snapshot.json`：

- **快照日期**：`2026-11-26`（UTC: `2026-11-26T02:15:07.670Z`）
- **去重且严格过滤后真实遗传性 GM1/GM2 试验总数**：**42 条**（`0` 健康受试者、`0` 疫苗）
- **研究类型分布**：干预性临床试验（`INTERVENTIONAL`）**24 条**、观察性与自然史登记研究（`OBSERVATIONAL`）**18 条**
- **招募状态分布**：`COMPLETED` 15 条、`RECRUITING` 8 条、`ACTIVE_NOT_RECRUITING` 5 条、`TERMINATED` 5 条、`NOT_YET_RECRUITING` 4 条、`UNKNOWN` 3 条、`WITHDRAWN` 2 条
- **5 组检索式全量拉取明细**：
  1. `ctgov-gm-all` (`Gangliosidosis`): API `totalCount = 51`，拉取 51 条
  2. `ctgov-gm1` (`GM1 Gangliosidosis`): API `totalCount = 32`，拉取 32 条
  3. `ctgov-gm2` (`GM2 Gangliosidosis`): API `totalCount = 40`，拉取 40 条
  4. `ctgov-taysachs` (`Tay-Sachs Disease`): API `totalCount = 39`，拉取 39 条
  5. `ctgov-sandhoff` (`Sandhoff Disease`): API `totalCount = 27`，拉取 27 条
- **代表性核心在研/已完成试验**：
  - `NCT07054515` / `NCT07082543` / `NCT07885917` / `NCT07399704`：口服双靶点底物减少剂 `Nizubaglustat (AZ-3102)` 针对晚婴/少年型 GM1 与 GM2 的 II/III 期全球多中心试验
  - `NCT03759665`：`N-Acetyl-L-Leucine (IB1001)` 治疗 GM2（Tay-Sachs 与 Sandhoff 病）多国 II 期临床研究
  - `NCT03952637`（`AAV9-GLB1` 静脉基因治疗）、`NCT04713475`（`PBGM01` 小脑延髓池基因治疗）、`NCT04798235`（`TSHA-101` GM2 鞘内基因治疗）、`NCT06614569`（`AXO-AAV-GM2` 长期随访）
  - `NCT05109793`（PRONTO 晚婴/少年型 GM1/GM2 前瞻性轨迹研究）、`NCT00668187`（NIH Gangliosidoses 自然史研究）
- **快照一致性校验**：`node scripts/check-trial-snapshot.mjs .` → `CHECK .../research/gangliosidosis: records=42/42 sourceStatuses=5` → `PASS snapshot consistency: 1 snapshot(s)`。

---

## 8. 给 `@ganglio-builder` 的实现与红线交接清单（v0.1.1 深度重构必读）

1. **版本、数据库文件名与全局命名空间**：
   - 将 `VERSION` 与 `package.json` `"version"` 升级至 **`0.1.1`**，同步更新 `CHANGELOG.md` 并运行 `npm run build:version`。
   - `lib/identity.js` 中设置 **`DB_FILE = 'gangliosidosis_v011.sqlite'`**（避免旧版 `0.1.0` 脏库缓存污染）。
   - `scripts/migrate-public.mjs` 与 `public/app.js` 统一使用 **`window.GANGLIO_APP`**。
2. **【极重要】零旧模板词汇防误伤红线**：
   - 独立审计员将对 `public/ prototypes/ lib/ dsh/ schema/` 执行严苛的旧底本词汇零命中扫描（见任务面板 #183 第 1 条）——**必须 0 命中**！
   - **特别防踩坑提示**：在编写 `public/`、`prototypes/`、`lib/`、`dsh/`、`schema/` 中文文案与注释时：
     - 胃造瘘一律写 **「经皮胃造瘘术（PEG）」** 或 **「胃造瘘管饲」**（**严禁写含那两个字的「经皮X镜胃造瘘」**！）；
     - 麦格司他腹泻反应一律写 **「肠道双糖酶抑制与渗透性腹泻反应」** 或 **「胃肠耐受管理」**（**严禁写「X化道」**！）；
     - AAV 基因治疗围期用药一律写 **「免疫抑制预处理方案（糖皮质激素/利妥昔单抗等）」**（**严禁写「X罗莫司」**！）；
     - 血液学不良反应一律写 **「血小板或白细胞计数下降」**（**严禁写「X血」**！）；
     - 严禁出现 `LIC`、`BRBNS` 等缩写（注意英文单词如 `PUBLIC` / `CLINICAL` / `SLICE` 若不含 `-w` 边界：由于审计用的是无 `\b` 的 `LIC`，请确保 `public/ prototypes/ lib/ dsh/ schema/` 中连大写连续字母 `LIC` 如 `PUBLIC_DIR` / `CLINICAL` / `LICENSE` 都不出现，全部用小写 `publicDir`、`clinical`、`license`！这点极其关键！）。
3. **4 组 8 项核心指标键名与离散属性**：
   - 键名严格固定为：`ENZYME_ACTIVITY_PCT`、`LYSO_GM_BIOMARKER`、`SERUM_NFL`、`AST_CSF_MARK`、`SARA_MOTOR_SCORE`（**标记 `discrete: true` / `isDiscrete: true`**）、`SWALLOW_SPO2`、`MONTHLY_SEIZURES`、`WEIGHT_Z_SCORE`。
   - `readBootstrap(db)` 必须完整返回 `METRIC_DEFS`、`METRIC_GROUPS` 与包含全部 7 张专科子表数据的 `profiles`。
4. **疾病概要出口句与宿主装配红线**：
   - `README.md` 与 `prototypes/v0.1/primer-data.js` 的 `landscape` 段末尾必须一字不差使用已登记的非肿瘤固定出口句：
     `以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。`
   - `src/client.js` 直接渲染 React `conversation` 节点（严禁 `h(conversation)`）；治疗页顶部与底部均提供 `data-action="add-treatment"` + `<dialog>` 持久化落库 SQLite。
