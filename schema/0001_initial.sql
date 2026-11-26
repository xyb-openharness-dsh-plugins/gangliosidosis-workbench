/* 神经节苷脂贮积症 (GM1/GM2)（BRBNS · 小苷宝 GanglioPal · 罕见病 #30 / 国家目录 #168）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * BRBNS 数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分期推算类、危险度类或入选资格类列名；
 *   B. 皮肤三类经典静脉畸形分布、胃肠道各段病灶分布、病灶组织高深度 NGS/ddPCR TEK(TIE2) 体细胞顺式双突变及 VAF % 仅原话照录，工作台绝不推算；
 *   C. 血红蛋白、血清铁蛋白、D-二聚体、血浆纤维蛋白原、西罗莫司全血谷浓度、空腹甘油三酯、内镜可视病灶数与消化道出血评分仅存客观数值与自带参考区间，不作自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  age_group     TEXT,            -- pediatric / adult
  meta          TEXT,            -- 侧栏第二行（如 儿童多发小肠 BRBNS · TEK 双突变 · 西罗莫司随访）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 西罗莫司启动或小肠镜硬化/手术锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「西罗莫司靶向止血启动起点」「双气囊小肠镜硬化套扎起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- anemia_iron / lic_coag / sirolimus_tdm / gi_burden
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete_node（分类自评只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（相对百分比） / abs（绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE v5.0 条目（如 贫血 / 高甘油三酯血症），无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

/* 血常规、铁蛋白、凝血、TDM、血脂、内镜病灶计数与出血评分时序 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 基线评估期 / 西罗莫司靶向期 / 围内镜LMWH桥接期 / 铁剂随访期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本，与 value 可并存或二选一
  unit          TEXT,
  ref_low       REAL,            -- 本张检验/评估单自带参考下限
  ref_high      REAL,            -- 本张检验/评估单自带参考上限
  method        TEXT,            -- 血细胞分析仪 / 化学发光法 / 免疫比浊法FEU / Clauss法 / LC-MS/MS / 酶法 / 胶囊与小肠镜 / 自评量表
  org           TEXT,            -- 检验/内镜机构或「本人自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、BRBNS 专属临床实体（7） ---------- */

/* 1. BRBNS 皮肤/消化道受累分布与 TEK（TIE2）体细胞双突变原话照录 */
CREATE TABLE IF NOT EXISTS brbns_genetics (
  id                          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                 TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date               TEXT,            -- 分子检测报告日期
  sample_source               TEXT NOT NULL,   -- lesion_tissue_ngs / blood_neg_clinical / not_tested
  tek_variant_text            TEXT,            -- 如 TEK c.2690A>G (p.Tyr897Cys) + c.2743C>T (p.Arg915Cys) 顺式双突变
  vaf_pct                     REAL,            -- 等位基因突变频率 VAF %
  sequencing_method_text      TEXT,            -- 如 病灶组织高深度靶向 NGS（≥1000×） / ddPCR
  cutaneous_distribution_json TEXT,            -- JSON 对象：皮肤三类经典病灶形态与分布
  gi_segments_json            TEXT,            -- JSON 数组：受累胃肠道节段（stomach/duodenum/jejunum/ileum/colon_rectum）
  extra_gi_organs_json        TEXT,            -- JSON 数组：肠道外受累脏器（liver_spleen/cns_brain_spine/airway_larynx_pleura 等）
  transfusion_iron_json       TEXT,            -- JSON 对象：输血史、最低 Hb、补铁方案与肠套叠史
  lic_baseline_json           TEXT,            -- JSON 对象：基线 LIC 与静脉石状态
  genetics_org                TEXT,
  report_ref                  TEXT,
  is_private                  INTEGER NOT NULL DEFAULT 0,
  ver                         INTEGER NOT NULL DEFAULT 1,
  superseded_by               INTEGER,
  created_on                  TEXT
);

/* 2. 胃肠镜、小肠胶囊内镜（VCE）与双气囊小肠镜（DBE）病灶评估记录 */
CREATE TABLE IF NOT EXISTS gi_endoscopy_assessments (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on             TEXT NOT NULL,
  modality                TEXT NOT NULL,   -- capsule_vce / dbe_sbe / gastroscopy / colonoscopy / intraop_endoscopy
  gi_segments_json        TEXT,            -- JSON 数组：本次检出受累节段
  lesion_count            INTEGER,         -- 可视脉管病灶总数（个）
  largest_lesion_mm       REAL,            -- 最大病灶直径（mm）
  active_bleed_flag       INTEGER DEFAULT 0, -- 是否见活动性渗血或血痂（0 否 / 1 是）
  endoscopy_note_verbatim TEXT,            -- 内镜报告原话照录（不自动判定）
  scan_org                TEXT,
  note                    TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER,
  created_on              TEXT
);

/* 3. 西罗莫司、消化内镜硬化套扎、保肠外科切除、补铁输血与 LIC LMWH 治疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- sirolimus / endoscopy_hemostasis / bowel_sparing_surgery / iron_transfusion / lmwh_lic / cutaneous_sclero_laser / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道，如 西罗莫司 / 小肠镜泡沫硬化 / LMWH桥接 / 静脉蔗糖铁）
  regimen_text     TEXT,              -- 完整方案原话
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  session_count    INTEGER,           -- 内镜/硬化/输血次数
  cycle_count      INTEGER,           -- 随访周期数
  cumulative_note  TEXT,              -- 谷浓度目标 / 博来霉素累计剂量 / 保留肠管说明等备注
  status_text      TEXT,              -- 已完成 / 进行中 / 计划中 / 维持随访中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 消化道出血与便潜血临床分级（0–4 离散评分）及小肠套叠急腹症预警日志 */
CREATE TABLE IF NOT EXISTS gi_bleed_logs (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on           TEXT NOT NULL,
  bleed_score         INTEGER,         -- 0–4 分离散量表（一图秀只画离散节点，不连线）
  fobt_result         TEXT,            -- negative / positive_fit / melena / hematochezia / not_done
  stool_color_note    TEXT,            -- 大便颜色与性状观察（注意区分口服铁剂黑绿便 vs 柏油黑便）
  intussusception_flag INTEGER DEFAULT 0, -- 是否出现突发阵发性剧痛/呕吐/果酱样便疑似肠套叠（0 否 / 1 是）
  transfusion_units   REAL,            -- 本次红细胞输注单位（U，未输血为 NULL）
  emergency_flag      INTEGER DEFAULT 0, -- 是否触发急诊提示（0 否 / 1 是）
  note                TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 5. LIC 凝血消耗、静脉石血栓与围内镜/围术期 LMWH 桥接抗凝防线日志 */
CREATE TABLE IF NOT EXISTS lic_coag_logs (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on             TEXT NOT NULL,
  d_dimer_feu           REAL,            -- D-二聚体（μg/mL FEU）
  fibrinogen_gl         REAL,            -- 血浆纤维蛋白原（g/L，Clauss 法）
  hemoglobin_gl         REAL,            -- 血红蛋白（g/L）
  anticoag_regimen_text TEXT,            -- LMWH / DOAC 抗凝方案原话（如 依诺肝素围小肠镜桥接 10 天）
  phlebolith_flare_flag INTEGER DEFAULT 0, -- 是否伴疼痛性静脉石/浅静脉炎（0 否 / 1 是）
  peri_proc_flag        INTEGER DEFAULT 0, -- 是否处于围内镜或围手术期（0 否 / 1 是）
  bleeding_note         TEXT,            -- 皮肤/黏膜或消化道出血观察备注
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 6. 西罗莫司（Sirolimus）全血谷浓度 TDM、血脂代谢与感染/活疫苗防线日志 */
CREATE TABLE IF NOT EXISTS sirolimus_tdm_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on          TEXT NOT NULL,
  trough_ng_ml         REAL,            -- 全血谷浓度（ng/mL，参考窗 5.0–15.0）
  triglycerides_mmol   REAL,            -- 空腹甘油三酯（mmol/L）
  dose_regimen_text    TEXT,            -- 当前剂型与剂量原话（如 口服液 0.8 mg/m² q12h）
  stomatitis_note      TEXT,            -- 口腔黏膜炎/溃疡与无酒精含漱护理记录
  infection_vax_note   TEXT,            -- 发热感染期停药沟通、禁种减毒活疫苗与 CYP3A4/西柚核对
  pcp_prophylaxis_note TEXT,            -- 复方磺胺甲噁唑（TMP-SMX）PCP 预防记录
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 7. 静脉/口服补铁与红细胞输注支持日志 */
CREATE TABLE IF NOT EXISTS iron_transfusion_logs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on        TEXT NOT NULL,
  support_kind     TEXT NOT NULL,     -- oral_iron / iv_iron / prbc_transfusion
  regimen_or_units TEXT,              -- 铁剂方案（如 静脉蔗糖铁 200mg / 多糖铁复合物）或输注悬浮红细胞单位
  pre_hb_gl        REAL,              -- 干预前 Hb（g/L）
  post_hb_gl       REAL,              -- 干预后复查 Hb（g/L）
  ferritin_ng_ml   REAL,              -- 同期血清铁蛋白（ng/mL）
  fit_note         TEXT,              -- 免疫法便潜血（FIT）与血磷/耐受观察备注
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

/* 私密与心理感受日志（缺省 is_private=1，强隔离） */
CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / bleed_anxiety / appearance_stress / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 黑便与输血焦虑 / 皮肤蓝疱社交困扰 / 复查小肠镜前压力 / 照护沟通
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 家长
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 复诊准备条目与问题清单 */
CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 Hb 与铁蛋白回升 / 纤维蛋白原低值 / 西罗莫司谷浓度调整）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 临床试验匹配线索与本地收藏（pct 只在展示层计算） */
CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,          -- JSON 数组：逐条判据三态证据链
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

/* 患者/照护者看法（恒不为结论） */
CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 病灶组织TEK分子检测 / 胶囊与小肠镜报告 / 贫血铁代谢与LIC凝血 / 西罗莫司TDM与血脂
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0, -- 核对采用才置 1；未采用不进事实层
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_brbns_genetics_profile ON brbns_genetics(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_gi_endo_profile ON gi_endoscopy_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_gi_bleed_profile ON gi_bleed_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_lic_coag_profile ON lic_coag_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_sirolimus_tdm_profile ON sirolimus_tdm_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_iron_transfusion_profile ON iron_transfusion_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
