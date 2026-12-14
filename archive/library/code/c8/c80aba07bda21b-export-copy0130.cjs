'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const acorn=require('C:/Users/USER/Documents/Codex/2026-10-17/w-y/WeFlow/node_modules/acorn');
const base=path.resolve('outputs/精神配平師-0.13.0'),dist=path.join(base,'dist'),out=path.resolve('outputs/精神配平师-中文文案审稿-0.13.0');fs.mkdirSync(out,{recursive:true});
const groups={MX:['01-主线与交班文书','主线、交班、留底文件与分支回应'],CA:['02-患者病例与自述','患者档案、病情描述、患者自述与窗口回应'],RV:['03-七日回访与超时','七日回访、好转、恶化与超时故事'],FN:['04-终夜会诊','终夜黑屏、症状选择、医生回应与自身处置'],ED:['05-结局文本','结局标题、叙述与归档补充段落'],AC:['06-成就与历史记录','成就名称、描述与历史记录文本'],UI:['07-界面手册与提示','界面、操作提示、值班手册与系统回应'],NP:['08-人物名称与职业','人物中文姓名、职业、婚姻与肖像组件名称']};
const rows=[],byGroup=new Map(),structuredValues=new Set(),sources=new Map(),fileHashes={};
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const hasHan=s=>/\p{Script=Han}/u.test(s),hasKana=s=>/[\u3040-\u30ff]/u.test(s);
function languageTuple(v){if(!Array.isArray(v))return-1;for(let i=0;i<v.length-2;i++)if(typeof v[i]==='string'&&hasHan(v[i])&&typeof v[i+1]==='string'&&!hasHan(v[i+1])&&typeof v[i+2]==='string'&&(hasHan(v[i+2])||hasKana(v[i+2])))return i;return-1}
function register(group,value,context,ref=null,structured=false){
 if(typeof value!=='string'||!value.trim()||!hasHan(value))return null;
 if(structured)structuredValues.add(value);
 const key=group+'\0'+value;let row=byGroup.get(key);
 if(!row){row={id:group+'-'+String(rows.filter(r=>r.group===group).length+1).padStart(4,'0'),group,original:value,contexts:[],references:[],originalHash:hash(value)};rows.push(row);byGroup.set(key,row)}
 if(context&&!row.contexts.includes(context))row.contexts.push(context);
 if(ref&&!row.references.some(r=>r.file===ref.file&&r.start===ref.start))row.references.push(ref);
 return row;
}
const labels={title:'标题',text:'正文',label:'选项文字',response:'选择后的回应',prompt:'医生提问',reply:'回应',quote:'患者自述',story:'档案附记',thanks:'患者反馈',chiefComplaint:'主诉',presentIllness:'现病史',diagnosis:'会诊记录',allergy:'过敏记录',extra:'附带资料',note:'调配备注',visit:'就诊类别',description:'描述',subtitle:'副标题',paragraphs:'叙述段落',pages:'页面',variants:'分支',default:'其他情况下',good:'好转情况',stable:'情况持平',bad:'不良情况',negative:'不良回访',positive:'好转回访',timeout:'超时',body:'正文',choices:'选择',name:'名称',documents:'文件',closing:'归档补充',track:'登记差异',cosign:'会签',bounded:'保留待核',close:'先行结案',amend:'更正',separate:'分封移交',qualified:'限定经手范围',zh:'中文',required:'要求',header:'页眉',footer:'页脚',role:'角色',speaker:'说话人'};
const skipKeys=new Set(['id','version','language','kind','icon','tags','sources','source','url','checked','inn','rx','learning','scope','atc','image','images','gender','issue','severity','trigger','predicate','dictionaries','en','ja','anchorIndex','patientIndex','chapter','chapterIndex','sourceNote']);
function walk(value,group,context,seen=new Set()){
 if(typeof value==='string'){register(group,value,context,null,true);return}
 if(!value||typeof value!=='object'||seen.has(value))return;seen.add(value);
 if(Object.hasOwn(value,'zh-Hant')){walk(value['zh-Hant'],group,context,seen);return}
 if(Array.isArray(value)){const lang=languageTuple(value);if(lang>=0){walk(value[lang],group,context,new Set(seen));return}value.forEach((v,i)=>walk(v,group,context+' / '+String(i+1).padStart(2,'0'),new Set(seen)));return}
 for(const [key,v]of Object.entries(value))if(!skipKeys.has(key))walk(v,group,context+' / '+(labels[key]||key),new Set(seen));
}
const box={window:{}};vm.createContext(box);
for(const name of ['cases.js','npc.js','people.js','patient-names.js','patient-social.js','shift-design.js','story-content.js','expanded-achievements.js','narrative-content.js','narrative-continuation.js','identity-art.js','ui-library.js'])vm.runInContext(fs.readFileSync(path.join(dist,name),'utf8'),box,{filename:name});
const W=box.window,C=require(path.join(dist,'campaign.js')),F=require(path.join(dist,'final-night.js'));
for(const event of Object.values(W.NarrativeContent.events))walk(event,'MX',event.chapter===28?'归档后的留底场景':'第'+String(event.chapter+1).padStart(2,'0')+'班（'+C.label(event.chapter)+'）');
for(const [id,doc]of Object.entries(W.NarrativeContent.documents))walk(doc,'MX','留底文件 / '+id);
walk(W.NarrativeContent.choices,'MX','通用文书选择与回应');walk(W.NarrativeContent.anchors,'MX','连续患者的生活线索');walk(W.NarrativeContent.wang,'MX','王文杰的固定档案与回应');walk(W.NarrativeContent.ui,'UI','主线界面');walk(W.NarrativeContent.closing,'ED','归档后的补充段落');
for(const c of W.CASES)walk(c,'CA','病例 '+c.id);
for(const [type,items]of Object.entries(W.STORY_CONTENT)){if(['negative','positive','timeout'].includes(type))walk(items,'RV',labels[type]);else if(type==='achievements')for(const a of items)walk(a,'AC','成就 '+a.id);else if(type==='endings')for(const [id,e]of Object.entries(items))walk(e,'ED','结局 / '+id);else if(type==='shiftNotes')walk(items,'UI','每日交班提示');else if(typeof items==='string'&&!skipKeys.has(type))walk(items,'UI',type)}
walk(F.topics,'FN','诊室话题与选择');walk(W.GameUI.MANUAL,'UI','值班手册');walk(W.NPCs.voices,'CA','随机患者自述');walk(W.ShiftDesign.phrases,'UI','普通班次与窗口问询');walk(W.PatientSocial.occupations,'NP','职业');walk(W.PatientSocial.marital,'NP','婚姻情况');walk(W.IdentityArt.NAMES,'NP','肖像组件');walk(W.IdentityArt.BREEDS,'NP','动物品种');walk(W.IdentityArt.SPECIES,'NP','种族选项');
for(const [region,pool]of Object.entries(W.NPCs.POOLS))walk(pool,'NP','中文界面姓名库 / '+region);
for(const doctor of W.NPCs.DOCTORS)register('NP',doctor,'医生签名',null,true);
for(const canonical of Object.keys(W.PatientNames.data))register('NP',canonical,'患者中文界面的姓名',null,true);
const excludedFiles=new Set(['catalog.js','packages.js','knowledge.js','medicine-notes.js','locale-data.js','localization.js','patient-names.js']);
const medFunctions=new Set(['drug','knowledge','packageDetails','archive','dose']);
function propName(n){return n?.name||n?.value||''}
function nearestFunction(parents){for(const p of [...parents].reverse())if(/Function/.test(p.type)&&p.id)return p.id.name;return ''}
function skipLiteral(node,parents,file){
 const p=parents.at(-1);if(p?.type==='Property'&&p.key===node&&!p.computed)return true;
 if(p?.type==='ArrayExpression'){const values=p.elements.map(x=>x?.type==='Literal'?x.value:null),lang=languageTuple(values);if(lang>=0&&p.elements.indexOf(node)!==lang)return true}
 if(medFunctions.has(nearestFunction(parents)))return true;
 if(parents.some(n=>n.type==='Property'&&['en','ja','dictionaries','images','rx','learning'].includes(propName(n.key))))return true;
 if(parents.some(n=>n.type==='VariableDeclarator'&&['dictionaries','data','CATALOG','STORAGE_KEY'].includes(n.id?.name)&&file==='localization.js'))return true;
 if(p?.type==='CallExpression'&&['narrative-content.js','narrative-continuation.js'].includes(file)){
  const callee=p.callee.name,idx=p.arguments.indexOf(node);if((['t','title'].includes(callee)&&idx>0)||(callee==='p'&&idx>1))return true;
 }
 if(p?.type==='Property'&&skipKeys.has(propName(p.key)))return true;
 if(p?.type==='BinaryExpression'&&['===','!==','==','!='].includes(p.operator))return true;
 if(/^https?:|\.(?:json|exe|png|html|woff2?|otf|md)$/i.test(node.value)||/^(精神配平師音樂v1|night-dispensary)/.test(node.value))return true;
 if(hasKana(node.value)&&!structuredValues.has(node.value))return true;
 return false;
}
function classify(file,parents,text){const fn=nearestFunction(parents);if(file==='npc.js')return'CA';if(file==='people.js'||file==='patient-social.js'||file==='identity-art.js'||file==='player-profile.js')return'NP';if(file.startsWith('narrative-'))return file==='narrative-ui.js'?'UI':'MX';if(file.startsWith('final-night'))return'FN';if(file==='ending-screen.js'||fn==='showEnding'||fn==='endingStats')return'ED';if(/achievement/i.test(file)||/achievement|unlock/i.test(fn))return'AC';if(fn==='reportPanel'||fn==='finalReportCompletion'||fn==='reviewHtml')return'RV';return'UI'}
function visibleParts(value){
 const attrs=[...value.matchAll(/(?:title|aria-label|placeholder)="([^"]+)/g)].map(m=>m[1]).filter(hasHan);
 let plain=value.replace(/<\/(?:h[1-6]|p|div|section|button|label|li|article|dl|dt|dd|span|small|b|strong)>/gi,'\n').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').replace(/<[^>]*$/g,'').replace(/(?:class|id|aria-label|title|placeholder|data-[\w-]+)="[^"]*(?:"|$)/g,'').replace(/^["'>\s]+|["'<>\s]+$/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim();
 plain=plain.replace(/">/g,'\n').trim();
 return [plain,...attrs].filter(hasHan);
}
for(const file of fs.readdirSync(dist).filter(f=>f.endsWith('.js')&&!excludedFiles.has(f))){
 const source=fs.readFileSync(path.join(dist,file),'utf8');fileHashes['dist/'+file]=hash(source);
 const tree=acorn.parse(source,{ecmaVersion:'latest',locations:true,sourceType:'script'});
 const visit=(node,parents=[])=>{
  if(node.type==='Literal'&&typeof node.value==='string'&&hasHan(node.value)){
   const ref={file:'dist/'+file,line:node.loc.start.line,start:node.start,end:node.end,literal:node.value};
   if(!skipLiteral(node,parents,file)){
    if(!sources.has(node.value))sources.set(node.value,[]);sources.get(node.value).push(ref);
    if(!structuredValues.has(node.value))for(const value of visibleParts(node.value))register(classify(file,parents,value),value,'流程文字 / '+file+' / '+(nearestFunction(parents)||'界面定义'),ref);
   }
  }
  for(const [key,value]of Object.entries(node))if(!['loc','start','end'].includes(key)){if(Array.isArray(value))for(const child of value)if(child&&typeof child.type==='string')visit(child,[...parents,node]);else{}else if(value&&typeof value.type==='string')visit(value,[...parents,node])}
 };
 visit(tree);
}
const indexHtml=fs.readFileSync(path.join(dist,'index.html'),'utf8');fileHashes['dist/index.html']=hash(indexHtml);
for(const value of visibleParts(indexHtml.replace(/<script[\s\S]*?<\/script>/g,'')))for(const chunk of value.split(/\n+/))if(hasHan(chunk.trim()))register('UI',chunk.trim(),'主界面静态文字',{file:'dist/index.html',line:1,start:0,end:0,literal:chunk.trim()});
for(const row of rows)for(const ref of sources.get(row.original)||[])if(!row.references.some(x=>x.file===ref.file&&x.start===ref.start))row.references.push(ref);
const vars={clerk:'日间药师姓名',archivist:'夜间交接员姓名',operator:'玩家昵称',patient0:'连续患者一姓名',patient1:'连续患者二姓名',patient2:'连续患者三姓名',patient:'患者姓名',case:'原始病例编号'};
for(const row of rows)row.reviewText=row.original.replace(/\{(\w+)\}/g,(whole,k)=>vars[k]?'【'+vars[k]+'】':whole);
fs.writeFileSync(path.join(out,'_原文映射.json'),JSON.stringify({version:'0.13.0',created:'2026-10-21',scriptLanguage:'zh-Hant',reviewLanguage:'zh-Hans',scope:'Chinese non-drug writing only',placeholderMap:vars,files:fileHashes,groups,rows},null,2));
const quote=s=>s.split('\n').map(l=>'> '+l).join('\n');
for(const [key,[file,title]]of Object.entries(groups)){
 const list=rows.filter(r=>r.group===key);let text='# '+title+'\n\n共 '+list.length+' 条。请修改每条的「修改后」，未修改的保留原样。编号用于回填。\n\n';
 for(const row of list){text+='## '+row.id+'\n\n位置：'+row.contexts.join('；')+'\n\n原文：\n\n'+quote(row.reviewText)+'\n\n修改后：\n\n'+quote(row.reviewText)+'\n\n修改说明（可留空）：\n\n\n---\n\n'}
 fs.writeFileSync(path.join(out,file+'.md'),text);
}
const stats=Object.fromEntries(Object.keys(groups).map(k=>[k,rows.filter(r=>r.group===k).length]));
fs.writeFileSync(path.join(out,'00-阅读与修改说明.md'),'# 中文文案审稿\n\n这是当前0.13.0版本的中文非药物文案，按内容分成8份。所有审稿正文将转换为简体。\n\n- 直接改每条「修改后」的文字；「原文」和编号保留。未修改项不用删除。\n- 可以使用简体，回填游戏时再转换为繁体并检查字形、换行和长度。\n- 【玩家昵称】等方括号内容是运行时变量，请保留。要改变量的用法可写在「修改说明」里。\n- 同一段公共文案合并一次，位置栏列出它出现的地方。若只想改某一处，请在说明中写明位置。\n- 交回整个文件夹或ZIP即可；_原文映射.json用于保留原句、文件位置与编号，不用编辑。\n- 已排除药名、规格、包装资料、药品科普及英日文译稿。病例中的过敏、附件、病情说明保留，因为它们也是流程与故事的文本。\n- 成就和结局全文都在相应文件中，供创作审阅；本文件夹不加入公开Git说明。\n\n## 文件\n\n'+Object.entries(groups).map(([k,[f,t]])=>'- ['+f+']('+f+'.md)：'+stats[k]+'条').join('\n')+'\n\n合计 '+rows.length+' 条，编号为 MX、CA、RV、FN、ED、AC、UI、NP 加四位数字。\n');
fs.writeFileSync(path.join(out,'_导出统计.json'),JSON.stringify({rows:rows.length,groups:stats,sourceFiles:Object.keys(fileHashes).length},null,2));
console.log(JSON.stringify({folder:out,rows:rows.length,groups:stats,sourceFiles:Object.keys(fileHashes).length}));
