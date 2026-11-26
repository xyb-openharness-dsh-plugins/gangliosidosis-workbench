# 小苷宝 GanglioPal · 数据主体—关系—表（SCHEMA v0.1.1）

> **诚实声明**：**0 患者访谈 / 0 临床审核**。本数据模型严格为神经节苷脂贮积症（GM1/GM2 · 罕见病 #30 / 国家目录 #168）正向设计，本机 SQLite 文件固定为 `gangliosidosis_v011.sqlite`，彻底清除任何非本病种遗留字段，且严禁任何诊断/分级/适配度判定列落库。

## 1. 核心实体与 SQLite 表清单

| 实体 / 表名 | 主键 / 稳定 ID | 主体 / 外键 | 核心字段与类型 | 来源 / 确认态 | 生命周期与隐私边界 |
|---|---|---|---|---|---|
| `subjects` | `profile_key` (`TEXT PK`) | 顶层患者/成员主体 | `name`, `sex`, `birth_year`, `age_label`, `disease_subtype`（医生原话）, `onset_age_note`, `airway_feeding_badge`, `primary_hospital`, `updated_on` | 用户手工确认建档 | 支持 A/B 双演示档案与 `createSubject` / `deleteSubject` 级联清理 |
| `metric_defs` | `key` (`TEXT PK`) | 全局指标字典 | `key`（8 项固定代码）, `group_key`, `group_title`, `title`, `unit`, `ref_range`, `is_discrete`（`SARA_MOTOR_SCORE` 为 `1`）, `direction_note` | 系统静态临床口径 | 随迁移幂等播种，新增指标仅增行不破坏旧数据 |
| `lab_results` | `id` (`INTEGER PK`) | `profile_key` → `subjects`, `metric_key` → `metric_defs` | `measured_on`, `value` (`REAL`), `value_text`, `unit`, `method`, `org`, `source_state` (`confirmed`) | 手工录入或 `import_candidates` 核对转正 | 仅存放已确认客观测量值，用于翻转卡与一图秀 |
| `ganglio_enzyme_genetics` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `ganglio_type`, `clinical_onset_form`, `causal_gene` (`GLB1`/`HEXA`/`HEXB`/`GM2A`), `allele_1_variant`, `allele_2_variant`, `zygosity_note`, `enzyme_name`, `enzyme_substrate`, `enzyme_value_text`, `residual_pct`, `tested_on`, `lab_org`, `doctor_verbatim` | 医生报告原话照录 | 家庭高敏遗传数据，纯本机存储 |
| `neuro_fundus_mri_assessments` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `assessed_on`, `modality`（眼底/头颅MRI/ABR/EEG/骨骼X线/VFSS吞咽造影）, `cherry_red_spot`, `mri_cerebellar_thalamic`, `skeletal_cardiac_note`, `vfss_swallow_grade`, `doctor_verbatim`, `org` | 专科检查报告原话照录 | 纵向保留历次眼科、神经影像与吞咽评估原话 |
| `treatment_courses` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `category`（小分子代谢调节 / 底物减少SRT / AAV基因与细胞治疗 / 抗惊厥与肌张力 / 气道与PEG营养手术）, `regimen_name`, `dose_schedule`, `route`, `started_on`, `ended_on`, `status`, `safety_check_note`, `doctor_note` | 医嘱原话记录 | 顶/底 `add-treatment` `<dialog>` 提交实时落库，驱动一图秀底部治疗泳道 |
| `swallow_airway_logs` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `logged_on`, `iddsi_level`, `feeding_route`, `meal_duration_min`, `resting_spo2`, `feeding_spo2`, `cough_choke_flag`, `suction_count`, `note` | 居家照护客观记录 | 支撑球麻痹隐匿性误吸与进食脉氧趋势复盘 |
| `seizure_myoclonus_logs` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `occurred_on`, `seizure_type`（听觉惊吓肌阵挛/强直阵挛/失张力等）, `acoustic_trigger_flag`, `duration_sec`, `rescue_med_used`, `note` | 居家发作日记 | 汇总支撑 `MONTHLY_SEIZURES` 与神经科复诊核对 |
| `srt_nall_safety_logs` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `logged_on`, `regimen_name`, `stool_freq_per_day`, `low_disaccharide_diet`, `tremor_neuropathy_note`, `dl_leucine_excluded_check`, `note` | 用药耐受与安全核对日志 | 追踪麦格司他腹泻低双糖饮食与 N-乙酰-L-亮氨酸防混服核对 |
| `nutrition_peg_logs` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `logged_on`, `weight_kg`, `height_cm`, `weight_z_score`, `kcal_per_day`, `peg_tube_status`, `stoma_skin_note`, `note` | 居家营养与造瘘管护理记录 | 支撑 `WEIGHT_Z_SCORE` 与临床营养科复诊 |
| `import_batches` / `import_candidates` / `import_conflicts` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `source_desc`, `status`, `target_table`, `payload` (`JSON`), `in_use` (`0`/`1`), `conflict_kind` | `in_use=0` 待核对候选 | 未经患者手工确认绝不写入 `lab_results` |
| `saved_trials` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `nct_id`, `title`, `saved_on`, `question_note` | 用户主动收藏（不含 `eligible` 判定列） | 联动复诊提问清单 |
| `followup_questions` / `hospitals` / `documents` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | 复诊问题草稿、多学科随访医院团队、本地报告归档登记 | 用户维护 | 可选纳入复诊一页纸导出 |
| `private_notes` | `id` (`INTEGER PK`) | `profile_key` → `subjects` | `logged_on`, `mood_tag`, `content`, `is_private` (`1` 恒定) | 私密照护感受隔离区 | **`bootstrapForExit('export')` 物理级强制剥离，永不进入复诊导出件** |

## 2. 持久化选型与隐私隔离（等级 B：本机 SQLite + 安全目录）

- **选型理由**：使用 Node.js 22+ 原生内置 `node:sqlite`（`DatabaseSync`），零原生 C++ 编译外部依赖，支持 WAL 事务、外键约束与毫秒级离线读取；数据库保存在用户安全资料目录 `gangliosidosis_v011.sqlite`。
- **公共/复诊数据与私密数据分离**：`lib/privacy.mjs` 与 `bootstrapForExit('export')` 强制过滤 `private_notes` 及 `is_private = 1` 的文档/记录，确保诊室投屏或导出打印时零隐私泄露。

## 3. 前端与业务流程演进变化矩阵

| 变化情境 | 不变的底层事实与关系 | 配置 / 投影 / API 变化 | 迁移与旧库兼容方式 | 验收证据 |
|---|---|---|---|---|
| 调整侧栏导航或合并/拆分二级视图 | 7 张专科表与 `lab_results` 主外键不变 | 仅调整前端路由映射与 `readBootstrap` 投影组装 | 零数据库迁移，无需清库 | `probe-page-view.mjs` |
| 新增第 9 项辅助检验指标（如尿寡糖或脑脊液酶活性） | `lab_results` 表结构不变 | `metric_defs` 追加一行定义，前端读取动态配置 | 幂等 `INSERT OR IGNORE` | `test/*.test.mjs` |
| 候选解析数据勘误或重复导入 | 已确认 `lab_results` 不受未审核候选污染 | 同指标同日同值自动进 `import_conflicts`，不重复落库 | 事务保护 + `in_use` 标记 | MinerU 闭环单测 |
| 升级数据库结构（0002+ 迁移） | `schema/0001_initial.sql` 冻结哈希不变（`freeze-contract.md`） | 新增 `0002_*.sql` 追加列或新表，只增不改 | 迁移账本按序执行 | `check-schema-words.mjs` + 冻结合同测试 |
