const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=__dirname,dist=path.join(root,'dist');
const drugs=JSON.parse(fs.readFileSync(path.join(root,'data/drug-catalog.json'),'utf8').replace(/^\uFEFF/,''));
const scope={window:{}};vm.runInNewContext(fs.readFileSync(path.join(dist,'cases.js'),'utf8'),scope);const cases=scope.window.CASES;
const checked='2026-10-19';
const sources=[
 {id:'WHO-ATC',title:'WHO Collaborating Centre — ATC/DDD Index 2026',url:'https://atcddd.fhi.no/atc_ddd_index/',supports:'活性成分标识与分类，不证明适应证、属地批准或个体适用性。',checked},
 {id:'NIMH-MEDS',title:'NIMH — Mental Health Medications',url:'https://www.nimh.nih.gov/health/topics/mental-health-medications',supports:'精神健康药物的科普类别与专业人员随访原则。',checked},
 {id:'NHS-LITHIUM',title:'NHS — About lithium',url:'https://www.nhs.uk/medicines/lithium/about-lithium/',supports:'锂盐需要定期血液监测。',checked},
 {id:'NHS-LITHIUM-CHECK',title:'NHS — Who can and cannot take lithium',url:'https://www.nhs.uk/medicines/lithium/who-can-and-cannot-take-lithium/',supports:'锂盐治疗前检查肾脏与甲状腺相关指标等。',checked},
 {id:'SPS-CLOZAPINE',title:'NHS SPS — Clinical considerations for patients prescribed clozapine',url:'https://sps.nhs.uk/articles/clinical-considerations-for-patients-prescribed-clozapine/',supports:'氯氮平的专门监测与安全管理。不能直接转用为中国监测流程。',checked},
 {id:'WHO-SAFETY',title:'WHO — 5 moments for medication safety',url:'https://www.who.int/publications/i/item/WHO-HIS-SDS-2019.4',supports:'鼓励患者在专业人员支持下参与用药沟通和安全核对。',checked}
];
const facts=[
 {id:'F-CLASS',type:'classification',statement:'ATC编码提供国际药物分类；DDD为统计指标，不是个体用药剂量。',sources:['WHO-ATC'],review:'source_checked',jurisdiction:'international'},
 {id:'F-LITHIUM',type:'clinical_education',statement:'锂盐治疗需要医疗团队安排监测，包括血药浓度及肾脏、甲状腺等评估。',sources:['NHS-LITHIUM','NHS-LITHIUM-CHECK'],review:'source_checked_expert_pending',jurisdiction:'UK_public_education'},
 {id:'F-CLOZAPINE',type:'clinical_education',statement:'氯氮平需要专门的监测；具体监测频次和发药条件遵循属地规定与医疗团队流程。',sources:['SPS-CLOZAPINE'],review:'source_checked_expert_pending',jurisdiction:'UK_not_automatically_CN'},
 {id:'F-FOLLOWUP',type:'clinical_education',statement:'治疗的选择与调整需要结合个体情况并与医疗专业人员讨论。',sources:['NIMH-MEDS'],review:'source_checked_expert_pending',jurisdiction:'general_education'},
 {id:'F-COMMUNICATION',type:'patient_safety',statement:'鼓励患者提问，并在专业人员支持下参与用药安全。',sources:['WHO-SAFETY'],review:'source_checked',jurisdiction:'international'}
];
const rules=[
 {id:'order-match',kind:'game_workflow',trigger:'三项核对均完成、无预设缺陷、托盘的成分和游戏盒数逐行一致',outcome:'dispense',clinicalMeaning:'仅比较已给出的虚构医师药品单，不评价方案是否合适。'},
 ...['allergy','monitor','signature','expired','identity','unclear'].map(id=>({id,kind:'game_workflow',trigger:'病例内明确标示该单据缺陷；不从症状推断',outcome:'refer',clinicalMeaning:id==='monitor'?'本关设定的资料要求，不是对现实患者自动停药或拒发的规则。':'教学流程设定，未实现中国处方管理法规。'}))
];
const enriched=drugs.map(d=>({...d,classificationReview:{status:'source_checked',method:'WHO官方分组逐行提取；成分页抽查',checked,source:d.source},clinicalReview:{status:'not_reviewed',reviewer:null,reviewedAt:null},regulatory:{jurisdiction:'CN',approvalStatus:'not_checked',currentMarketingStatus:'not_checked'},clinicalFields:{indications:null,contraindications:null,interactions:null,dose:null},facts:d.inn==='lithium'?['F-CLASS','F-LITHIUM']:d.inn==='clozapine'?['F-CLASS','F-CLOZAPINE']:['F-CLASS']}));
const caseRecords=cases.map(c=>({id:c.id,fictional:true,patient:'runtime_randomized',drugIds:c.rx.map(r=>drugs.find(d=>d.inn===r.inn)?.id).filter(Boolean),packageKeys:c.rx.map(r=>r.key||r.inn),order:c.rx,expectedWorkflowRule:c.issue||'order-match',evidence:c.rx.some(r=>r.inn==='lithium')?['F-LITHIUM']:c.rx.some(r=>r.inn==='clozapine')?['F-CLOZAPINE']:['F-COMMUNICATION','F-FOLLOWUP'],clinicalPairingReview:{status:'pending_expert_review',reviewer:null},workflowReview:{status:'deterministically_tested'},scope:'仅演示单据核对；诊断与药物组合不是临床推荐'}));
const kb={schemaVersion:1,version:'0.1.0',checked,locale:'zh-CN',status:'educational_prototype_expert_review_pending',counts:{ingredients:drugs.length,playable:drugs.filter(d=>d.scope==='core').length,cases:cases.length},sources,facts,rules,drugs:enriched,cases:caseRecords,releaseGate:{clinicalDecisionGameplay:false,requireBeforeClinicalExpansion:['核对中国现行说明书与监管状态','逐条补齐适应证、禁忌、相互作用及证据','取得药师或精神科医师的署名审校','把病例用药方案与玩法流程分别验收'],noSyntheticClinicalFacts:true}};
kb.status='educational_game_fictional_cases';kb.learningGuides=JSON.parse(fs.readFileSync(path.join(root,'data/learning-guides.json'),'utf8'));
require('./campaign-metadata.cjs')(kb);
fs.writeFileSync(path.join(dist,'catalog.js'),'window.DRUG_CATALOG = '+JSON.stringify(drugs)+';\n');
fs.writeFileSync(path.join(dist,'knowledge.js'),'window.KNOWLEDGE_BASE = '+JSON.stringify(kb)+';\n');
fs.writeFileSync(path.join(dist,'knowledge-base.json'),JSON.stringify(kb,null,2)+'\n');
console.log(JSON.stringify(kb.counts));
