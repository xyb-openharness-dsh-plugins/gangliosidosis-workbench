# 变更记录

只增不删；每条写清"改了什么 + 为什么 + 用户可见结果"。版本号与 VERSION、package.json 三处必须一致。

## 0.1.1 — 2026-11-26

- 深度重构为神经节苷脂贮积症（GM1/GM2 · 小苷宝 GanglioPal）v0.1.1 专病工作台：升级 `DB_FILE = 'gangliosidosis_v011.sqlite'`，重写 25 张 GM1/GM2 专科数据表（含 `ganglio_enzyme_genetics`、`neuro_fundus_mri_assessments`、`swallow_airway_logs`、`seizure_myoclonus_logs`、`srt_nall_safety_logs`、`nutrition_peg_logs`）、4 组 8 项核心指标（`ENZYME_ACTIVITY_PCT`、`LYSO_GM_BIOMARKER`、`SERUM_NFL`、`AST_CSF_MARK`、离散 `SARA_MOTOR_SCORE`、`SWALLOW_SPO2`、`MONTHLY_SEIZURES`、`WEIGHT_Z_SCORE`）、A/B 双演示档案、22 节病种百科与 42 条真实临床试验快照，彻底清除历史模板残留。

## 0.1.0 — 2026-11-25

- 由社区脚手架 dsh-wb-cli@1.10.0-rc.64 (cc620a5+dirty) 初始化，仅有注册骨架与健康接口，无业务功能。
