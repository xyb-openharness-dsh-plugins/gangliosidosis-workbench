# 疾病概要 · 神经节苷脂贮积症（GM1 / GM2 Gangliosidosis）

> 本项目实例文件，遵守 `docs/36-DISEASE-PRIMER.md` 规范。**0 患者访谈 / 0 临床审核**。

- 项目 / 品牌：小苷宝 GanglioPal（`@xyb-community/gangliosidosis-workbench`）
- 病种：神经节苷脂贮积症（GM1 / GM2 Gangliosidosis：含 GM1、Tay-Sachs 病、Sandhoff 病及 GM2 激活蛋白缺乏症 AB 变异型；罕见病序列 #30 / 国家《第一批罕见病目录》#168）
- 最后更新：2026-11-26
- 数据文件：`prototypes/v0.1/primer-data.js`（`window.DISEASE_PRIMER`，构建同步至 `public/primer-data.js`）
- README 对应段：`## 疾病概要`

## 1 定义（`definition`）

神经节苷脂贮积症（Orphanet 编码 ORPHA:309152；ICD-10 编码 E75.0 / E75.1；中国《第一批罕见病目录》第 168 号）是一组常染色体隐性遗传的溶酶体鞘糖脂贮积病。其中 GM1 神经节苷脂贮积症（ORPHA:354）由 `GLB1` 基因双等位基因致病突变引起酸性 $\beta$-半乳糖苷酶（$\beta$-Gal）缺乏；GM2 神经节苷脂贮积症（ORPHA:309294）包含 `HEXA` 突变所致 Tay-Sachs 病（ORPHA:845）、`HEXB` 突变所致 Sandhoff 病（ORPHA:796）以及 `GM2A` 突变所致 GM2 激活蛋白缺乏症（AB 变异型，ORPHA:309288）。临床按起病年龄与残余溶酶体酶活性连续谱分为婴儿型（`< 6 月龄` 起病）、晚婴/少年型（`7 月龄至 10 岁` 起病）与成人/慢性迟发型（青少年至成年起病），主要累及中枢及周围神经系统，部分亚型合并骨骼多发性发育不良、眼底黄斑樱桃红斑或肝脾心肌受累。

**来源**：
- 国家卫生健康委罕见病诊疗与保障专家委员会 · 《罕见病诊疗指南》（第 168 号：神经节苷脂贮积症） · 2019 年版 · 未取得原件，据公开目录与学术摘要整理 · 页码待核
- Orphanet · *Gangliosidosis (ORPHA:309152 / ORPHA:354 / ORPHA:845 / ORPHA:796 / ORPHA:309288)* · 2024 现行词条 · 已核对官方公开网页（`https://www.orpha.net/en/disease/detail/309152`）
- NCBI GeneReviews® · *GLB1-Related Disorders* & *Hexosaminidase A Deficiency* · 2020–2025 修订版 · 已核对 NCBI 公开章节（`https://www.ncbi.nlm.nih.gov/books/NBK164500/`、`https://www.ncbi.nlm.nih.gov/books/NBK1218/`）

## 2 医学资料规范和指南情况（`evidence`）

| 机构 | 文件 | 版本 / 年份 | 原件 | 本台的用途 |
|---|---|---|---|---|
| 国家卫生健康委罕见病诊疗与保障专家委员会 | 《罕见病诊疗指南》第 168 号：神经节苷脂贮积症 | 2019 年版 | 未取得原件（据公开目录条目与二次摘要） | 对齐国家目录编号 #168、中文亚型名称与基础支持照护分类，不引用具体条文 |
| NCBI GeneReviews® | *GLB1-Related Disorders (GM1 Gangliosidosis and Morquio B Disease)* | 2021–2025 现行在线版 | 已核对 NCBI 公开全文 | 整理 `GLB1` 基因与残余 $\beta$-Gal 酶活性记录字段、GM1 I/IIa/IIb/III 型客观特征及多学科随访项目 |
| NCBI GeneReviews® | *Hexosaminidase A Deficiency (Tay-Sachs & Late-Onset Tay-Sachs)* | 2020–2025 现行在线版 | 已核对 NCBI 公开全文 | 整理 `HEXA` 酶学检测（含 MUGS 底物防 B1 变异型漏诊）、樱桃红斑、惊吓肌阵挛及迟发型 LOTS 用药警戒提示 |
| Orphanet & MetabERN | *GM1 / GM2 Gangliosidosis & AB Variant* 国际罕见病临床综述 | 2023–2025 现行版 | 已核对官方公开摘要 | 核对 `HEXB`（Sandhoff）与 `GM2A`（AB 变异型体外酶学正常陷阱）鉴别维度、吞咽气道与营养支持结构 |

**来源**：见上表逐行。

## 3 目前治疗全景概要（`landscape`）

按**受累器官与病情轻重**分组列举指南与文献中已记录的干预手段类别（不排序、不比优劣）：

### 3.1 气道保护、吞咽康复与营养支持（球麻痹与全身营养受累）
- 吞咽管理与营养通路支持：包括进食体位调整（`30°–45°` 半坐位）、IDDSI 分级增稠流食调配、视频吞咽造影（VFSS）评估、鼻胃管过渡及经皮胃造瘘术（PEG）管饲营养支持，配合居家吸痰与机械辅助排痰护理。取舍属于医生与康复营养团队判断。

### 3.2 抗癫痫、抗肌阵挛与运动/肌张力对症管理（中枢与锥体外系受累）
- 神经症状对症控制：包括左乙拉西坦、氯巴占、氯硝西泮、拉莫三嗪等控制听觉惊吓反射性肌阵挛与癫痫发作（需由专科医生避开可能加重肌阵挛的钠通道阻滞剂），巴氯芬或局部肉毒毒素等缓解肌张力障碍与痉挛，以及物理康复训练；迟发型合并精神症状时须由神经科与精神科会诊避开可加重溶酶体贮积与锥体外系危象的典型抗精神病药。取舍属于医生判断。

### 3.3 小分子细胞代谢调节与底物减少疗法（溶酶体底物与神经元代谢干预）
- 口服小分子药物与在研底物减少剂：包括改善细胞能量代谢与共济症状的左旋单一异构体 N-乙酰-L-亮氨酸（Levacetylleucine / Aqneursa / IB1001，服药期间禁与外消旋乙酰亮氨酸同服），以及葡萄糖神经酰胺合酶（GCS）/ GBA2 底物减少药物如麦格司他（Miglustat，须关注肠道双糖酶抑制所致渗透性腹泻与体重下降）、在研 Nizubaglustat（AZ-3102）与 Venglustat 等。取舍属于医生判断。

### 3.4 基因替代治疗与细胞干预临床研究（酶与基因缺陷根源探索）
- 在研基因与细胞临床试验：包括携带人源 `GLB1` 或 `HEXA/HEXB` 基因的重组腺相关病毒（AAV）静脉、小脑延髓池或鞘内基因替代临床研究（如 `AAV9-GLB1`、`PBGM01`、`TSHA-101`、`AXO-AAV-GM2`）及特定条件下的造血干细胞移植联合细胞治疗探索。取舍属于医生与临床试验研究者判断。

**固定出口句（非肿瘤慢性病种登记原话，一字不改）：**

> 以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。

**来源**：
- NCBI GeneReviews® · *GLB1-Related Disorders* & *Hexosaminidase A Deficiency* · 2020–2025 在线版
- Bremova-Ertl T et al. · *N-Acetyl-L-Leucine in GM2 Gangliosidosis (IB1001-202 Phase II Trial, NCT03759665)* · ClinicalTrials.gov & PubMed 公开文献

## 4 发展趋势（`trend`）

只记录带日期或登记编号的**已发生客观事实**（无展望、无预测、无优劣比较）：

1. **分类体系与国家目录收录**：2018-05-11 国家卫生健康委等五部门联合发布《第一批罕见病目录》，将「神经节苷脂贮积症（Gangliosidosis）」正式列入第 168 号；2022-01-01 生效的 WHO ICD-11 将 GM1 神经节苷脂贮积症（`5C56.00`）与 GM2 神经节苷脂贮积症（`5C56.01`）分列于溶酶体鞘脂贮积病条目下。
2. **相关小分子临床研究节点**：2023 年多中心 II 期临床试验 `NCT03759665`（IB1001-202）在 ClinicalTrials.gov 更新完成状态，记录口服 N-乙酰-L-亮氨酸在 Tay-Sachs 与 Sandhoff 病患者中的研究数据；2024-09-24 美国 FDA 批准左旋乙酰亮氨酸（Aqneursa）用于同属溶酶体贮积病的尼曼-匹克病 C 型（NPC），其在神经节苷脂贮积症中的扩展研究仍在随访登记中。
3. **全球临床试验在研登记规模（2026-11-26 快照）**：截至 2026-11-26，经 ClinicalTrials.gov API v2 以 `Gangliosidosis`、`GM1 Gangliosidosis`、`GM2 Gangliosidosis`、`Tay-Sachs Disease`、`Sandhoff Disease` 5 组检索式全量拉取去重并剔除健康受试者、预防性疫苗与非遗传病外源性 GM1 试验后，共收录 **42 条**真实研究（干预性研究 24 条、观察性与自然史研究 18 条；其中 I 期相关 10 条、II 期相关 14 条、III 期相关 7 条、IV 期 1 条），含口服 `Nizubaglustat (AZ-3102)` 全球多中心 III 期试验（`NCT07054515`、`NCT07082543`）及多项 AAV 基因治疗 I/II 期与长期随访研究。

**来源**：
- 国家卫生健康委等五部门 · 《第一批罕见病目录》（国卫医发〔2018〕10 号，第 168 号） · 2018-05-11
- WHO · *International Classification of Diseases 11th Revision (ICD-11): 5C56.0 Gangliosidosis* · 2022-01-01（`https://icd.who.int/`）
- ClinicalTrials.gov API v2 · 本仓离线快照 `research/gangliosidosis/`（42 条，检索日期 2026-11-26，`https://clinicaltrials.gov/search?cond=Gangliosidosis`）

## 5 22 节病种百科扩展索引

完整的 22 节神经节苷脂贮积症临床与居家照护百科章节大纲及国内外官方 URL 名录统一维护于 [CLINICAL_SPEC.md](file:///Users/qinxiaoqiang/Downloads/gangliosidosis-workbench/docs/CLINICAL_SPEC.md) §6。
