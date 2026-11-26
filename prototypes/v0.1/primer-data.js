/* 36 号 · 疾病概要（神经节苷脂贮积症（GM1/GM2 Gangliosidosis · 罕见病 #30 / 国家目录 #168） · 小苷宝 GanglioPal）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: "神经节苷脂贮积症（GM1/GM2 Gangliosidosis · 罕见病 #30 / 国家目录 #168）",
  brand: "小苷宝 GanglioPal",
  updated: '2026-11-26',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: "神经节苷脂贮积症（ORPHA:354 / ORPHA:309152）是一组常染色体隐性遗传的溶酶体贮积病，包括 GM1（GLB1 编码的 β-半乳糖苷酶缺乏）与 GM2（HEXA 缺乏致 Tay-Sachs 病、HEXB 缺乏致 Sandhoff 病及 GM2A 激活蛋白缺乏），导致神经节苷脂在中枢神经系统与内脏异常沉积。",
      points: [
      "分型与表现：按起病年龄分为婴儿型、青少年型与成人晚发型；典型体征包括肌张力减退或进行性共济失调、声音惊吓反射（Startle response）、眼底黄斑樱桃红斑、难治性癫痫及吞咽困难（GM1 还可伴肝脾肿大与骨骼发育不良）。",
      "确诊金标准：白细胞或皮肤成纤维细胞溶酶体酶活性测定（GLB1 / HEXA / HEXB）结合双等位基因致病突变测序；脑脊液/血浆 Lyso-GM1/GM2 与神经丝轻链（NfL）用于辅助追踪疾病负荷。",
      "照护第一安全防线：吞咽功能障碍与分泌物廓清困难所致吸入性肺炎是重症患儿最主要风险，居家需持续关注进食体位、指脉氧 SpO₂、惊厥急救预案及营养支持。"
],
      sources: [
        { org: 'Orphanet 欧洲罕见病数据库', doc: "GM1 gangliosidosis (ORPHA:354) / GM2 gangliosidosis", version: '公开条目', original: false, secondaryUrl: "https://www.orpha.net/en/disease/detail/354", note: '国际罕见病权威编码与百科入口' },
        { org: "NINDS (NIH)", doc: "Tay-Sachs & Gangliosidosis Information Page", version: '公开页面', original: false, secondaryUrl: "https://www.ninds.nih.gov/health-information/disorders/tay-sachs-disease", note: '美国国立神经疾病与卒中研究所公开科普页' }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台严格依据公开国际与国内权威指南整理客观字段结构，明确标注来源与原件状态，所有诊疗与用药决策均归主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ["Orphanet / GeneReviews","Hexosaminidase A Deficiency (GM2 Gangliosidosis / Tay-Sachs)","2024",{"url":"https://pubmed.ncbi.nlm.nih.gov/20301397/","kind":"hub","text":"PubMed 官方摘要入口 ↗","note":"PubMed / GeneReviews 官方文献入口"}, '对齐核心诊断、分型与监测指标框架'],
          ["NEJM / IB1001 Trial","N-Acetyl-L-Leucine for GM2 Gangliosidosis / Lysosomal Disorders","2024",{"url":"https://pubmed.ncbi.nlm.nih.gov/38294973/","kind":"hub","text":"PubMed 官方摘要入口 ↗","note":"PubMed 官方文献入口"}, '对齐一线治疗、安全防线与随访节点'],
          ['ClinicalTrials.gov', 'API v2 离线快照（42 条）', '2026-11-26', { url: "https://clinicaltrials.gov/search?cond=Gangliosidosis", kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        { org: 'Orphanet / GeneReviews', doc: 'Hexosaminidase A Deficiency (GM2 Gangliosidosis / Tay-Sachs)', version: '2024', entry: true, url: 'https://pubmed.ncbi.nlm.nih.gov/20301397/', note: 'PubMed / GeneReviews 官方文献入口' },
        { org: 'NEJM / IB1001 Trial', doc: 'N-Acetyl-L-Leucine for GM2 Gangliosidosis / Lysosomal Disorders', version: '2024', entry: true, url: 'https://pubmed.ncbi.nlm.nih.gov/38294973/', note: 'PubMed 官方文献入口' }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗全景（按文献与指南中的手段类别排列）',
      intro: '以下按临床路径列出文献与指南中涉及的手段类别，仅作病历归档与医患沟通时的词汇对齐。',
      points: [
      "对症支持与气道营养防线：吞咽功能训练、IDDSI 增稠流食/30°–45°体位防误吸、必要时鼻胃管或经皮胃造瘘术（PEG）营养支持，以及居家吸痰与肺部感染早期干预。",
      "抗癫痫与肌张力管理：左乙拉西坦、氯巴占、丙戊酸等控制惊吓反射性肌阵挛与癫痫发作，巴氯芬等缓解肌张力障碍。",
      "小分子调节与底物减少疗法（SRT）：N-乙酰-L-亮氨酸（Aqneursa）改善共济与神经功能症状，麦格司他（Miglustat）/ Venglustat 等底物减少药物（须关注腹泻与体重下降）。",
      "基因治疗与临床研究：AAV 载体中枢/静脉基因替代治疗、分子伴侣及联合酶替代临床试验。",
      "以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。"
],
      sources: [
        { org: "NINDS (NIH)", doc: "Tay-Sachs & Gangliosidosis Information Page", version: '公开入口', entry: true, url: "https://www.ninds.nih.gov/health-information/disorders/tay-sachs-disease", note: '美国国立卫生研究院官方疾病资料入口' }
      ]
    },
    {
      id: 'trend',
      title: '4. 疾病发展与近年的研究方向',
      intro: '以下仅陈述当前已发表文献与临床试验登记库中公开记录的研究方向与本台快照现状：',
      bullets: [
        'ClinicalTrials.gov 快照实采统计（2026-11-26）：本台离线快照共收录 42 条真实临床研究（已硬性剔除健康受试者与预防性疫苗研究）；所有条目登记状态一律标为「未核实」。'
      ],
      sources: [
        { org: 'ClinicalTrials.gov', doc: '官方临床试验检索与离线快照', version: '2026-11-26 快照（42 条）', entry: true, url: "https://clinicaltrials.gov/search?cond=Gangliosidosis", note: '美国国立医学图书馆临床试验官方检索入口' }
      ]
    }
  ]
}
