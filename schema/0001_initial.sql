/* 神经节苷脂贮积症（GM1/GM2 · 小苷宝 GanglioPal · 罕见病 #30 / 国家目录 #168）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是家长/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * GM1/GM2 数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分级/分期推算类、危险度类或入选资格类列名；
 *   B. 临床分型、基因位点（GLB1/HEXA/HEXB/GM2A）、酶学底物（MUG/MUGS）、眼底樱桃红斑与头颅 MRI 结论仅在原文照录字段保存，工作台绝不推算；
 *   C. 4 组 8 项指标（ENZYME_ACTIVITY_PCT、LYSO_GM_BIOMARKER、SERUM_NFL、AST_CSF_MARK、SARA_MOTOR_SCORE、SWALLOW_SPO2、MONTHLY_SEIZURES、WEIGHT_Z_SCORE）仅存客观数值与自带参考区间；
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
  meta          TEXT,            -- 侧栏第二行（如 少年型 GM1 Type IIb · GLB1 复合杂合 / 迟发型 Tay-Sachs LOTS · HEXA）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 确诊或随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「基因确诊与气道营养基线」「LOTS 确诊与步态共济随访起点」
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
  category      TEXT NOT NULL,   -- enzyme_substrate / neuro_axon / motor_swallow / seizure_nutrition
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete（离散散点，如 SARA_MOTOR_SCORE）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（百分比） / abs（绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE v5.0 条目，无则 NULL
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

/* 酶学底物、轴突损伤、运动共济与气道癫痫时序：可比组 = care_phase + method + org + unit，不做跨组合并 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 基线确诊期 / 代谢调节随访期 / 底物减少随访期 / 气道营养强化期 / 基因研究随访期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本，与 value 可并存或二选一
  unit          TEXT,
  ref_low       REAL,            -- 本张检验单自带参考下限
  ref_high      REAL,            -- 本张检验单自带参考上限
  method        TEXT,            -- 荧光底物法 / LC-MS/MS / Simoa单分子阵列 / 神经科量表 / 居家指脉氧
  org           TEXT,            -- 检验机构或「家长自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、GM1/GM2 专属临床实体（7） ---------- */

/* 1. GM1/GM2 分子遗传学与酶学检测基线表（含 B1 变异型 MUGS 底物与 AB 变异型假阴性警示） */
CREATE TABLE IF NOT EXISTS ganglio_enzyme_genetics (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  ganglio_type      TEXT NOT NULL,   -- GM1 / GM2-Tay-Sachs / GM2-Sandhoff / GM2-AB
  clinical_onset_form TEXT NOT NULL, -- 婴儿型(I型) / 晚婴型(IIa型) / 少年型(IIb型) / 成人迟发型(III型/LOTS)
  causal_gene       TEXT NOT NULL,   -- GLB1 / HEXA / HEXB / GM2A
  allele_1_variant  TEXT,            -- HGVS 原话（如 c.442C>T (p.Arg148Cys)）
  allele_2_variant  TEXT,            -- HGVS 原话（如 c.602G>A (p.Arg201His)）
  zygosity_note     TEXT,            -- 复合杂合(家系验证反式) / 纯合
  enzyme_name       TEXT,            -- β-半乳糖苷酶(β-Gal) / 氨基己糖苷酶A(Hex A) / Total Hex
  enzyme_substrate  TEXT,            -- 4-MU-β-Gal / MUG / MUGS(防B1漏诊) / 激活蛋白分子检测
  enzyme_value_text TEXT,            -- 原始测定值与单位（如 2.8 nmol/h/mg）
  residual_pct      REAL,            -- 占正常均值百分比（%）
  tested_on         TEXT,            -- YYYY-MM-DD
  lab_org           TEXT,
  doctor_verbatim   TEXT,            -- 遗传代谢/神经科医生原话照录
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER,
  created_on        TEXT
);

/* 2. 神经眼科（樱桃红斑）、头颅 MRI/MRS、骨骼 X 线与吞咽造影评估记录 */
CREATE TABLE IF NOT EXISTS neuro_fundus_mri_assessments (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on            TEXT NOT NULL,
  modality               TEXT NOT NULL,   -- 眼底照相 / 头颅MRI+MRS / 视频吞咽造影(VFSS) / 脊柱骨骼X线 / 脑电图EEG
  cherry_red_spot        TEXT,            -- 双侧黄斑樱桃红斑阳性 / 未见典型樱桃红斑 / 视神经萎缩
  mri_cerebellar_thalamic TEXT,           -- 丘脑信号、脑白质髓鞘化、小脑蚓部/半球萎缩原话
  skeletal_cardiac_note  TEXT,            -- 椎体前缘鸟嘴样改变(Dysostosis multiplex)、肝脾与心超原话
  vfss_swallow_note      TEXT,            -- 吞咽造影渗漏/误吸原话与 IDDSI 建议
  bulbar_airway_status   TEXT,            -- 经口正常 / IDDSI增稠+半坐位 / 鼻胃管过渡 / 经皮胃造瘘术(PEG)
  doctor_verbatim        TEXT,            -- 影像科/眼科/康复科书面结论原话照录
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER,
  created_on             TEXT
);

/* 3. 代谢调节、底物减少疗法（SRT）、AAV 基因治疗、抗惊厥与营养气道干预历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind       TEXT NOT NULL,     -- nall / srt_miglustat / srt_investigational / aav_gene_therapy / anti_seizure / airway_peg / rehab / other
  title             TEXT NOT NULL,     -- 简短标签（用于一图秀泳道，如 N-乙酰-L-亮氨酸 / 麦格司他 SRT / 左乙拉西坦+氯巴占 / IDDSI增稠+半坐位）
  regimen_text      TEXT,              -- 完整方案或医嘱原话
  route             TEXT,              -- 口服混悬液 / 口服胶囊 / 静脉IV / 小脑延髓池ICM / 鞘内IT / 经口增稠 / PEG管饲
  start_date        TEXT NOT NULL,
  end_date          TEXT,              -- NULL 表示进行中
  session_count     INTEGER,
  cycle_count       INTEGER,
  safety_check_note TEXT,              -- 安全核对备注（如 禁同服外消旋DL-亮氨酸 / 低双糖饮食防腹泻 / 禁卡马西平）
  status_text       TEXT,              -- 已完成 / 进行中 / 维持随访中 / 暂停观察
  org               TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER,
  created_on        TEXT
);

/* 4. 吞咽安全、IDDSI 增稠与隐匿性误吸指脉氧守护日志 */
CREATE TABLE IF NOT EXISTS swallow_airway_logs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on        TEXT NOT NULL,
  iddsi_level      TEXT,            -- IDDSI 0稀水 / IDDSI 2轻稠 / IDDSI 3中稠 / IDDSI 4泥糊 / PEG管饲
  feeding_route    TEXT,            -- 经口半坐位(30-45°) / 鼻胃管 / 经皮胃造瘘术(PEG)
  meal_duration_min INTEGER,        -- 单餐耗时（分钟）
  resting_spo2     REAL,            -- 餐前静息 SpO2（%）
  feeding_spo2     REAL,            -- 进食中/后最低 SpO2（%）
  cough_choke_flag INTEGER DEFAULT 0, -- 是否出现呛咳或湿浊咕噜声（0 否 / 1 是）
  suction_count    INTEGER DEFAULT 0, -- 当日居家吸痰次数
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER
);

/* 5. 听觉惊吓肌阵挛与癫痫发作日记 */
CREATE TABLE IF NOT EXISTS seizure_myoclonus_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  occurred_on          TEXT NOT NULL,
  seizure_type         TEXT NOT NULL,   -- 听觉惊吓肌阵挛 / 局灶运动性 / 全面性强直阵挛 / 失张力发作
  acoustic_trigger_flag INTEGER DEFAULT 0, -- 是否由突发声响或触碰惊吓诱发（0 否 / 1 是）
  duration_sec         INTEGER,         -- 单次持续时间（秒）
  monthly_count_est    INTEGER,         -- 当月累计发作次数参考
  rescue_med_used      TEXT,            -- 急救用药记录（如 未用 / 咪达唑仑口颊液 / 呼叫120）
  sodium_blocker_guard INTEGER DEFAULT 1, -- 已核对「避免卡马西平/奥卡西平/苯妥英加重肌阵挛」（1 是 / 0 待核对）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. SRT 底物减少、N-乙酰-L-亮氨酸及 LOTS 精神科安全核对日志 */
CREATE TABLE IF NOT EXISTS srt_nall_safety_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                TEXT NOT NULL,
  regimen_name             TEXT NOT NULL,   -- N-乙酰-L-亮氨酸 / 麦格司他(Miglustat) / Nizubaglustat / AAV随访
  stool_freq_per_day       INTEGER,         -- 每日大便次数（监测渗透性腹泻）
  low_disaccharide_diet    INTEGER DEFAULT 1, -- 是否执行低双糖/无乳糖饮食（1 是 / 0 否）
  tremor_neuropathy_note   TEXT,            -- 手部震颤、周围神经感觉异常或血小板计数备注
  dl_leucine_excluded_check INTEGER DEFAULT 1, -- 已核对「未同服外消旋N-乙酰-DL-亮氨酸(眩晕停)」（1 是 / 0 待核对）
  lots_psych_card_check    INTEGER DEFAULT 1, -- 已核对「LOTS慎用氟哌啶醇等强效典型抗精神病药与TCAs」（1 是 / 0 待核对）
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 7. 营养维持（WEIGHT_Z_SCORE）与经皮胃造瘘术（PEG）护理日志 */
CREATE TABLE IF NOT EXISTS nutrition_peg_logs (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key     TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on       TEXT NOT NULL,
  weight_kg       REAL,
  height_cm       REAL,
  weight_z_score  REAL,            -- 年龄别体重 Z 评分（SD）
  kcal_per_day    INTEGER,         -- 每日能量摄入（kcal/d）
  peg_tube_status TEXT,            -- 经口喂养 / 鼻胃管过渡 / PEG在位通畅
  stoma_skin_note TEXT,            -- 造瘘口周围皮肤与温水冲管护理原话
  note            TEXT,
  is_private      INTEGER NOT NULL DEFAULT 0,
  ver             INTEGER NOT NULL DEFAULT 1,
  superseded_by   INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

/* 私密与心理感受日志（缺省 is_private=1，强隔离） */
CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / swallow_fear / seizure_stress / family_burden
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 夜间进食呛咳担忧 / 肌阵挛发作焦虑 / 照护精力与经济压力 / 遗传咨询顾虑
  body          TEXT NOT NULL,
  author        TEXT,            -- 家长 / 患者本人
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
  source_ref          TEXT,          -- 来源说明（如 进食指脉氧下降 / 孤立性AST升高鉴别 / LOTS精神科用药警示）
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

/* 家长/照护者看法（恒不为结论） */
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

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 酶学与基因家系报告 / 头颅MRI与眼底评估 / Lyso-GM与sNfL复查 / 吞咽造影VFSS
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
CREATE INDEX IF NOT EXISTS idx_ganglio_enzyme_genetics_profile ON ganglio_enzyme_genetics(profile_key, tested_on);
CREATE INDEX IF NOT EXISTS idx_neuro_fundus_mri_profile ON neuro_fundus_mri_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_swallow_airway_profile ON swallow_airway_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_seizure_myoclonus_profile ON seizure_myoclonus_logs(profile_key, occurred_on);
CREATE INDEX IF NOT EXISTS idx_srt_nall_safety_profile ON srt_nall_safety_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_nutrition_peg_profile ON nutrition_peg_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
