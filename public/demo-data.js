/* 虚构合成示例数据（0 患者访谈 · 0 临床审核） */
;(function (global) {
  'use strict'
  global.DEMO_DATA = {
    TODAY: '2026-11-26',
    METRIC_GROUPS: [
  {
    "key": "溶酶体酶学与贮积底物",
    "title": "溶酶体酶学与贮积底物标志物",
    "desc": "GLB1 / HEXA / HEXB 残余酶活性与血浆/脑脊液 Lyso-GM1/GM2 鞘脂负荷追踪"
  },
  {
    "key": "神经轴突损伤与肝酶",
    "title": "神经轴突损伤与肝酶监测",
    "desc": "血清神经丝轻链（NfL）与天门冬氨酸氨基转移酶（AST）纵向趋势对比"
  },
  {
    "key": "运动共济与气道防线",
    "title": "运动共济与吞咽气道防线",
    "desc": "SARA 运动功能评分（离散节点，不连线）与进食/静息指脉氧 SpO₂（<92% 防误吸）"
  },
  {
    "key": "癫痫控制与营养体重",
    "title": "肌阵挛/癫痫控制与营养体重",
    "desc": "月度惊吓肌阵挛/癫痫发作频次与体重营养维持（预防 Miglustat 腹泻或吞咽困难消瘦）"
  }
],
    METRIC_DEFS: [
  {
    "key": "ENZYME_ACTIVITY_PCT",
    "title": "残余溶酶体酶活性",
    "shortTitle": "残余酶活性",
    "unit": "%对照",
    "category": "溶酶体酶学与贮积底物",
    "color": "#0f766e",
    "normal": [
      50,
      150
    ],
    "refText": "白细胞 GLB1 / HEXA / HEXB 活性；婴儿型通常 <1%–5%，晚发型常 5%–15%",
    "note": "基因治疗或分子伴侣随访核心酶学参考指标。",
    "discrete": false
  },
  {
    "key": "LYSO_GM_BIOMARKER",
    "title": "Lyso-GM1/GM2 标志物",
    "shortTitle": "Lyso-GM",
    "unit": "ng/mL",
    "category": "溶酶体酶学与贮积底物",
    "color": "#7c3aed",
    "normal": [
      0,
      5
    ],
    "refText": "血浆/脑脊液脱酰基神经节苷脂标志物，越低提示底物负荷越轻",
    "note": "底物减少或基因治疗研究常用生物标志物。",
    "discrete": false
  },
  {
    "key": "SERUM_NFL",
    "title": "血清神经丝轻链 NfL",
    "shortTitle": "血清 NfL",
    "unit": "pg/mL",
    "category": "神经轴突损伤与肝酶",
    "color": "#c84b31",
    "normal": [
      0,
      15
    ],
    "refText": "反映神经元轴突损伤动态变化；临床随访对比基线趋势",
    "note": "须同一检测平台纵向比对。",
    "discrete": false
  },
  {
    "key": "AST_CSF_MARK",
    "title": "天门冬氨酸氨基转移酶 AST",
    "shortTitle": "血清 AST",
    "unit": "U/L",
    "category": "神经轴突损伤与肝酶",
    "color": "#b45309",
    "normal": [
      10,
      45
    ],
    "refText": "GM1/GM2 常见轻度升高（反映神经及肝脏释放），伴随用药时需监测肝功",
    "note": "结合 ALT 排除药物性肝损伤。",
    "discrete": false
  },
  {
    "key": "SARA_MOTOR_SCORE",
    "title": "SARA/运动功能评分",
    "shortTitle": "SARA 评分",
    "unit": "分",
    "category": "运动共济与气道防线",
    "color": "#2563eb",
    "normal": [
      0,
      4
    ],
    "refText": "0–40 分，分值越低共济与运动功能越好（离散节点，不连线）",
    "note": "晚发型 GM2/GM1 随访 N-乙酰-L-亮氨酸等疗效核心功能量表。",
    "discrete": true,
      "chartMode": "dots"
  },
  {
    "key": "SWALLOW_SPO2",
    "title": "进食/静息指脉氧 SpO₂",
    "shortTitle": "指脉氧",
    "unit": "%",
    "category": "运动共济与气道防线",
    "color": "#0891b2",
    "normal": [
      95,
      100
    ],
    "refText": "正常 ≥95%；进食呛咳后 <92% 警示隐匿误吸性肺炎风险",
    "note": "吞咽障碍与气道分泌物管理第一防线。",
    "discrete": false
  },
  {
    "key": "MONTHLY_SEIZURES",
    "title": "月度肌阵挛/癫痫次数",
    "shortTitle": "月发作数",
    "unit": "次/月",
    "category": "癫痫控制与营养体重",
    "color": "#4f46e5",
    "normal": [
      0,
      2
    ],
    "refText": "记录惊吓反射性肌阵挛及全面性发作月度频次，评估抗癫痫方案",
    "note": "声光刺激易诱发惊吓肌阵挛。",
    "discrete": false
  },
  {
    "key": "WEIGHT_Z_SCORE",
    "title": "体重维持",
    "shortTitle": "体重",
    "unit": "kg",
    "category": "癫痫控制与营养体重",
    "color": "#059669",
    "normal": [
      10,
      65
    ],
    "refText": "追踪营养状态，预防 Miglustat 腹泻或吞咽困难所致体重下降",
    "note": "必要时经营养科评估胃造瘘（PEG）支持。",
    "discrete": false
  }
],
    DEFAULT_SEL: ["LYSO_GM_BIOMARKER","SERUM_NFL","SWALLOW_SPO2","SARA_MOTOR_SCORE"],
    profiles: [
  {
    "id": "demo-gm2-juvenile",
    "name": "小禾（9岁 · 演示）",
    "tag": "GM2 Tay-Sachs 晚发型 · HEXA",
    "headline": "9 岁晚发型 GM2 神经节苷脂贮积症（HEXA 复合杂合）· N-乙酰-L-亮氨酸随访 16 周",
    "anchorLabel": "距靶向治疗启动",
    "anchorDate": "2026-08-01",
    "actionPlan": "1) 进食时保持 45° 坐姿防呛咳误吸；2) 每日监测进食前后指脉氧 SpO₂；3) 每 8 周复查 SARA 运动评分与肝肾功能。",
    "labs": [
      {
        "metricKey": "ENZYME_ACTIVITY_PCT",
        "date": "2026-08-01",
        "value": 7.2,
        "unit": "%对照",
        "carePhase": "基线酶学",
        "org": "遗传代谢中心"
      },
      {
        "metricKey": "LYSO_GM_BIOMARKER",
        "date": "2026-08-01",
        "value": 48.5,
        "unit": "ng/mL",
        "carePhase": "基线",
        "org": "质谱实验室"
      },
      {
        "metricKey": "LYSO_GM_BIOMARKER",
        "date": "2026-10-01",
        "value": 36.2,
        "unit": "ng/mL",
        "carePhase": "治疗 8 周",
        "org": "质谱实验室"
      },
      {
        "metricKey": "LYSO_GM_BIOMARKER",
        "date": "2026-11-20",
        "value": 31.4,
        "unit": "ng/mL",
        "carePhase": "治疗 16 周",
        "org": "质谱实验室"
      },
      {
        "metricKey": "SERUM_NFL",
        "date": "2026-08-01",
        "value": 32,
        "unit": "pg/mL",
        "carePhase": "基线",
        "org": "神经检验"
      },
      {
        "metricKey": "SERUM_NFL",
        "date": "2026-11-20",
        "value": 24.5,
        "unit": "pg/mL",
        "carePhase": "随访",
        "org": "神经检验"
      },
      {
        "metricKey": "SARA_MOTOR_SCORE",
        "date": "2026-08-01",
        "value": 16.5,
        "unit": "分",
        "carePhase": "基线",
        "org": "神经康复"
      },
      {
        "metricKey": "SARA_MOTOR_SCORE",
        "date": "2026-11-20",
        "value": 13,
        "unit": "分",
        "carePhase": "改善",
        "org": "神经康复"
      },
      {
        "metricKey": "SWALLOW_SPO2",
        "date": "2026-08-01",
        "value": 96,
        "unit": "%",
        "carePhase": "基线",
        "org": "居家护理"
      },
      {
        "metricKey": "SWALLOW_SPO2",
        "date": "2026-11-20",
        "value": 98,
        "unit": "%",
        "carePhase": "稳定",
        "org": "居家护理"
      },
      {
        "metricKey": "MONTHLY_SEIZURES",
        "date": "2026-08-01",
        "value": 5,
        "unit": "次/月",
        "carePhase": "基线",
        "org": "日记"
      },
      {
        "metricKey": "MONTHLY_SEIZURES",
        "date": "2026-11-20",
        "value": 1,
        "unit": "次/月",
        "carePhase": "平稳",
        "org": "日记"
      }
    ],
    "feelings": [{ "date": "2026-11-20", "kind": "feel", "topic": "随访日记", "body": "私密情绪与护理日记示例（仅本机可见）", "author": "家属", "private": true }],
      "treatments": [
      {
        "courseKind": "nall",
        "title": "N-乙酰-L-亮氨酸（Aqneursa）口服",
        "startDate": "2026-08-01",
        "endDate": "2026-11-26",
        "regimenText": "改善共济失调与构音吞咽功能，监测胃肠耐受",
        "statusText": "进行中"
      },
      {
        "courseKind": "swallow",
        "title": "吞咽康复与气道廓清护理",
        "startDate": "2026-08-01",
        "endDate": "2026-11-26",
        "regimenText": "增稠流食、进食体位管理与拍背排痰防误吸肺炎",
        "statusText": "进行中"
      }
    ]
  },
  {
    "id": "demo-gm1-infantile",
    "name": "诺诺（14月龄 · 演示）",
    "tag": "GM1 神经节苷脂贮积症 · GLB1",
    "headline": "14 月龄 GM1 神经节苷脂贮积症（GLB1 突变）· 气道防误吸与左乙拉西坦抗癫痫专护",
    "anchorLabel": "距确诊建档",
    "anchorDate": "2026-06-15",
    "actionPlan": "1) 关注发热与痰鸣，SpO2 <94% 立即就医排查误吸性肺炎；2) 左乙拉西坦按体重调整；3) 营养科定期评估喂养热量。",
    "labs": [
      {
        "metricKey": "ENZYME_ACTIVITY_PCT",
        "date": "2026-06-15",
        "value": 1.8,
        "unit": "%对照",
        "carePhase": "确诊酶学",
        "org": "代谢中心"
      },
      {
        "metricKey": "SWALLOW_SPO2",
        "date": "2026-06-15",
        "value": 95,
        "unit": "%",
        "carePhase": "基线",
        "org": "病房"
      },
      {
        "metricKey": "SWALLOW_SPO2",
        "date": "2026-11-18",
        "value": 96,
        "unit": "%",
        "carePhase": "居家稳定",
        "org": "居家"
      },
      {
        "metricKey": "MONTHLY_SEIZURES",
        "date": "2026-06-15",
        "value": 12,
        "unit": "次/月",
        "carePhase": "基线",
        "org": "日记"
      },
      {
        "metricKey": "MONTHLY_SEIZURES",
        "date": "2026-11-18",
        "value": 3,
        "unit": "次/月",
        "carePhase": "控制改善",
        "org": "日记"
      },
      {
        "metricKey": "WEIGHT_Z_SCORE",
        "date": "2026-06-15",
        "value": 8.4,
        "unit": "kg",
        "carePhase": "基线",
        "org": "营养科"
      },
      {
        "metricKey": "WEIGHT_Z_SCORE",
        "date": "2026-11-18",
        "value": 9.6,
        "unit": "kg",
        "carePhase": "营养追赶",
        "org": "营养科"
      }
    ],
    "treatments": [
      {
        "courseKind": "asm",
        "title": "左乙拉西坦口服抗肌阵挛",
        "startDate": "2026-06-15",
        "endDate": "2026-11-26",
        "regimenText": "控制声光诱发肌阵挛与全面性发作",
        "statusText": "进行中"
      }
    ]
  }
],
    TRIAL_SAMPLES: [
  {
    "nctId": "NCT04041102",
    "title": "Natural History Study of Infantile and Juvenile GM1 Gangliosidosis (GM1) Patients",
    "fullTitle": "Natural History Study of Infantile and Juvenile GM1 Gangliosidosis (GM1) Patients",
    "conditions": [
      "GM1 Gangliosidosis"
    ],
    "interventions": [],
    "phases": [],
    "studyType": "观察性研究",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "COMPLETED",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04041102",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT02030015",
    "title": "Synergistic Enteral Regimen for Treatment of the Gangliosidoses",
    "fullTitle": "Synergistic Enteral Regimen for Treatment of the Gangliosidoses (Syner-G)",
    "conditions": [
      "GM1 Gangliosidoses",
      "GM2 Gangliosidoses",
      "Tay-Sachs Disease",
      "Sandhoff Disease"
    ],
    "interventions": [
      "miglustat",
      "Ketogenic Diet"
    ],
    "phases": [
      "PHASE4"
    ],
    "studyType": "干预性研究",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "TERMINATED",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT02030015",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT03952637",
    "title": "A Phase 1/2 Study of Intravenous Gene Transfer With an AAV9 Vector Expressing Human Beta-galactosidase in Type I and Type II GM1 Gangliosidosis",
    "fullTitle": "A Phase 1/2 Study of Intravenous Gene Transfer With an AAV9 Vector Expressing Human Beta-galactosidase in Type I and Type II GM1 Gangliosidosis",
    "conditions": [
      "Lysosomal Diseases",
      "Gangliosidosis",
      "GM1"
    ],
    "interventions": [
      "AAV9-GLB1",
      "Abdominal ultrasound",
      "Rituximab",
      "Sirolimus",
      "Methylprednisolone",
      "Prednisone",
      "Audiology assessment with ABR",
      "Bone density scan (DEXA)",
      "Electrocardiogram (EKG)",
      "Echocardiogram",
      "Electroencephalogram (EEG) awake and extended overnight",
      "Laboratory tests",
      "Lumbar puncture",
      "Brain MRI/MRS/fMRI",
      "Neurocognitive testing",
      "Neurology exam",
      "PICC or other Central line placement",
      "Skeletal survey",
      "Skin biopsy",
      "Speech and modified barium swallow study",
      "Ophthalmology exam"
    ],
    "phases": [
      "PHASE1",
      "PHASE2"
    ],
    "studyType": "干预性研究",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT03952637",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT00672022",
    "title": "Pharmacokinetics, Safety and Tolerability of Zavesca (Miglustat) in Patients With Infantile Onset Gangliosidosis: Single and Steady State Oral Doses",
    "fullTitle": "Pharmacokinetics, Safety and Tolerability of Zavesca (Miglustat) in Patients With Infantile Onset GM2 Gangliosidosis: Single and Steady State Oral Doses",
    "conditions": [
      "GM2 Gangliosidoses",
      "Tay-Sachs",
      "Sandhoff Disease"
    ],
    "interventions": [
      "Zavesca (Miglustat)"
    ],
    "phases": [
      "PHASE3"
    ],
    "studyType": "干预性研究",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "COMPLETED",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT00672022",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT07740512",
    "title": "Safety, Tolerability, Pharmacokinetics, and Preliminary Efficacy of PLX-200 in Pediatric Patients (Master Protocol)",
    "fullTitle": "An Open-Label, Multicenter, Phase 2 Study to Evaluate Safety, Tolerability, Pharmacokinetics, and Preliminary Efficacy of PLX-200 in Pediatric Patients With Lysosomal Storage Disorders (SOTERIA)",
    "conditions": [
      "Lysosomal Storage Disorders",
      "Sandhoff Disease",
      "Krabbe Disease",
      "CLN2",
      "CLN3"
    ],
    "interventions": [
      "PLX-200"
    ],
    "phases": [
      "PHASE2"
    ],
    "studyType": "干预性研究",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "NOT_YET_RECRUITING",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT07740512",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT02254863",
    "title": "UCB Transplant of Inherited Metabolic Diseases With Administration of Intrathecal UCB Derived Oligodendrocyte-Like Cells",
    "fullTitle": "Augmentation of Umbilical Cord Blood Transplantation for Inherited Metabolic Diseases With Intrathecal Administration of Human Umbilical Cord Blood-Derived Oligodendrocyte-Like Cells",
    "conditions": [
      "Adrenoleukodystrophy",
      "Batten Disease",
      "Mucopolysaccharidosis II",
      "Leukodystrophy, Globoid Cell",
      "Leukodystrophy, Metachromatic",
      "Neimann Pick Disease",
      "Pelizaeus-Merzbacher Disease",
      "Sandhoff Disease",
      "Tay-Sachs Disease",
      "Brain Diseases, Metabolic, Inborn",
      "Alpha-Mannosidosis",
      "Sanfilippo Mucopolysaccharidoses"
    ],
    "interventions": [
      "DUOC-01"
    ],
    "phases": [
      "PHASE1"
    ],
    "studyType": "干预性研究",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "RECRUITING",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT02254863",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT04624789",
    "title": "Registry Gangliosidoses",
    "fullTitle": "Eight At One Stroke: Attention Gangliosidoses A Registry Study for Patients With Gangliosidoses",
    "conditions": [
      "Gangliosidoses",
      "GM1 Gangliosidosis",
      "Morquio B Disease",
      "Sialidosis",
      "Galactosialidosis",
      "Gm2-Gangliosidosis, Variant B1",
      "Tay-Sachs Disease",
      "Sandhoff Disease",
      "GM2 Activator Deficiency"
    ],
    "interventions": [],
    "phases": [],
    "studyType": "观察性研究",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "UNKNOWN",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04624789",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT05109793",
    "title": "GM1 and GM2 Gangliosidosis PROspective Neurological Disease TrajectOry Study (PRONTO)",
    "fullTitle": "Prospective Longitudinal Study of Neurological Disease Trajectory in Children Living With Late-Infantile or Juvenile Onset of GM1 or GM2 Gangliosidosis",
    "conditions": [
      "GM1 Gangliosidosis",
      "Sandhoff Disease",
      "Tay-Sachs Disease"
    ],
    "interventions": [],
    "phases": [],
    "studyType": "观察性研究",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "COMPLETED",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT05109793",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT07445490",
    "title": "Translational Potential of ex Vivo Gene Therapy in GM2 Gangliosidosis",
    "fullTitle": "Translational Potential of ex Vivo Gene Therapy in GM2 Gangliosidosis",
    "conditions": [
      "Tay-Sachs Disease Ganglioside",
      "Sandhoff Disease Ganglioside"
    ],
    "interventions": [
      "blood sample"
    ],
    "phases": [],
    "studyType": "观察性研究",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "NOT_YET_RECRUITING",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT07445490",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT00176904",
    "title": "Stem Cell Transplant for Inborn Errors of Metabolism",
    "fullTitle": "Treatment of Lysosomal and Peroxisomal Inborn Errors of Metabolism by Bone Marrow Transplantation",
    "conditions": [
      "Adrenoleukodystrophy",
      "Metachromatic Leukodystrophy",
      "Globoid Cell Leukodystrophy",
      "Gaucher's Disease",
      "Fucosidosis",
      "Wolman Disease",
      "Niemann-Pick Disease",
      "Batten Disease",
      "GM1 Gangliosidosis",
      "Tay Sachs Disease",
      "Sandhoff Disease"
    ],
    "interventions": [
      "Stem Cell Transplant",
      "Busulfan, Cyclophosphamide, Antithymocyte Globulin"
    ],
    "phases": [
      "PHASE2",
      "PHASE3"
    ],
    "studyType": "干预性研究",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "COMPLETED",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT00176904",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT04320329",
    "title": "Natural History of Morquio B and Late-Onset of GM1 Gangliosidosis",
    "fullTitle": "Natural History of Morquio B and Late-Onset GM1 Gangliosidosis",
    "conditions": [
      "Morquio B Disease",
      "GM1 Gangliosidosis Type III"
    ],
    "interventions": [],
    "phases": [],
    "studyType": "观察性研究",
    "rawStudyType": "OBSERVATIONAL",
    "overallStatus": "UNKNOWN",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04320329",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  },
  {
    "nctId": "NCT04713475",
    "title": "Study of Safety, Tolerability and Efficacy of PBGM01 in Pediatric Participants With GM1 Gangliosidosis",
    "fullTitle": "Phase 1/2 Open-Label, Multicenter Study to Assess the Safety, Tolerability and Efficacy of a Single Dose of PBGM01 Delivered Into the Cisterna Magna of Pediatric Type 1 (Early Onset) and Type 2a (Late Onset) Infantile GM1 Gangliosidosis",
    "conditions": [
      "GM1 Gangliosidosis",
      "GM1 Gangliosidosis, Type I",
      "GM1 Gangliosidosis, Type 2",
      "Beta-Galactosidase-1 (GLB1) Deficiency"
    ],
    "interventions": [
      "PBGM01"
    ],
    "phases": [
      "PHASE1",
      "PHASE2"
    ],
    "studyType": "干预性研究",
    "rawStudyType": "INTERVENTIONAL",
    "overallStatus": "ACTIVE_NOT_RECRUITING",
    "statusNote": "未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26",
    "hasChinaSite": false,
    "healthyVolunteers": false,
    "sourceUrl": "https://clinicaltrials.gov/study/NCT04713475",
    "snapshotDate": "2026-11-26",
    "isGanglioSpecific": true
  }
]
  }
})(typeof window !== 'undefined' ? window : globalThis)
