/* Leave an original. Fictional records and work costs, never clinical advice. */
(function(root){
 'use strict';
 const Data=()=>root.NarrativeContent||(typeof require==='function'?require('./narrative-content.js'):null),copy=v=>JSON.parse(JSON.stringify(v));
 const Work=()=>root.CaseThread||(typeof require==='function'?require('./case-thread.js'):null);
 const VERSION=1,C=()=>root.Campaign||(typeof require==='function'?require('./campaign.js'):null),B=()=>root.Balance||(typeof require==='function'?require('./balance.js'):null);
 const COSTS={track:{h:-.8,p:2.8,m:1.8},cosign:{h:.2,p:1.5,m:1.5},bounded:{h:.4,p:-.8,m:1.1},close:{h:1.8,p:-2.8,m:-4.5},amend:{h:-.5,p:3.4,m:2.5},separate:{h:-.4,p:2,m:1.7},qualified:{h:.3,p:.6,m:1.2}};
 const QUALITY={track:92,cosign:88,bounded:84,close:28,amend:94,separate:94,qualified:86};
 function hash(...v){let h=2166136261;for(const ch of v.join('|')){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
 function init(s,{legacy=false}={}){
  if(s.narrative?.version===VERSION)return s.narrative;
  const used=new Set(s.patients.map(p=>p.name)),names=Object.values((root.NPCs||(typeof require==='function'?require('./npc.js'):null)).POOLS).find(p=>p.region==='中國')?.names||['周勇','吳麗'];
  const spare=names.filter(n=>!used.has(n)),clerk=spare.find((n,i)=>names.indexOf(n)%2===0)||spare[0]||'值班同事',archivist=spare.find(n=>n!==clerk&&names.indexOf(n)%2===1)||spare.find(n=>n!==clerk)||'病案員';
  const n=s.narrative={version:VERSION,cast:{clerk:{name:clerk,avatar:hash(s.seed,'clerk')&255},archivist:{name:archivist,avatar:(hash(s.seed,'archivist')&255)|256}},anchors:[2,8,20].map(i=>s.patients[i]?.id).filter(Boolean),seen:{},active:null,evidence:{},choices:[],duplicate:null,legacy:Boolean(legacy),createdChapter:s.chapter};
  if(legacy){const through=s.chapter+(['playing','receipt','transition','chapterEnd','selfNight','finalReport','ending'].includes(s.phase)?1:0);for(let i=0;i<Math.min(28,through);i++)n.seen['S'+String(i).padStart(2,'0')]={legacy:true,chapter:i}}
  if(!legacy){for(const[id,occupation]of n.anchors.map((id,i)=>[id,['物流調度員','家務照護者','印刷廠工人'][i]])){const p=s.patients.find(p=>p.id===id);p.occupation=occupation}}
  return n;
 }
 function redact(c){if(!c?.fox)return c;for(const key of ['gender','age','region','occupation','maritalStatus','allergy','extra','story','quote','reply'])c[key]='？？？';for(const key of ['chiefComplaint','presentIllness','diagnosis','thanks'])c[key]=Data().wang[key]['zh-Hant'];return c}
 function decorate(s,c){if(c.fox)return redact(c);if(Work()?.enabled(s))return;const n=init(s);const i=n.anchors.indexOf(c.id);if(i<0||n.legacy)return;const a=Data().anchors[i];for(const field of ['story','quote','thanks'])c[field]=a[field]['zh-Hant'];c.narrativeAnchor=i}
 function idFor(s,final=false){return final?'S28':'S'+String(s.chapter).padStart(2,'0')}
 function pending(s,final=false){if(Work()?.enabled(s))return !s.ending&&Boolean(s.narrative?.active);if(s.ending||s.chapter>28)return false;const n=init(s);if(n.active)return true;const id=idFor(s,final);return Boolean(Data().events[id]&&!n.seen[id]&&(final?s.chapter===28:s.chapter<28))}
 function duplicate(s){const n=init(s);if(n.duplicate)return n.duplicate;const r=s.records.find(r=>r.day===1&&r.dueDay<=s.day)||s.records.find(r=>r.dueDay<=s.day);if(!r)return null;
  n.duplicate={recordId:r.id,patientId:r.patientId,name:r.name,chapter:r.chapter,action:r.action,reason:r.reason,tray:copy(r.tray),claimed:r.action==='dispense'?'withdrawn':r.action==='refer'?'dispensed':'inPerson',source:'archive-copy',seal:'07',createdChapter:s.chapter};return n.duplicate;
 }
 function receiveDocuments(s,id){const n=init(s),event=Data().events[id];if(!event)return;for(const key of event.documents||[]){const item=n.evidence[key]||(n.evidence[key]={id:key,addedChapter:s.chapter,opened:false}),versions=Data().documents[key]?.editions;if(versions){const edition=versions.filter(v=>v.chapter<=event.chapter).at(-1);if(edition){item.receivedEditions=Array.isArray(item.receivedEditions)?item.receivedEditions:[];if(!item.receivedEditions.includes(edition.chapter))item.receivedEditions.push(edition.chapter);item.editionChapter=Math.max(...item.receivedEditions)}}}}
 function begin(s,final=false){const n=init(s);if(n.active){receiveDocuments(s,n.active.id);return n.active}if(!pending(s,final))return null;const id=idFor(s,final);if(s.chapter>=7)duplicate(s);n.active={id,page:0,response:false};receiveDocuments(s,id);return n.active}
 function event(s){const n=init(s);return n.active?Data().events[n.active.id]:null}
 function next(s){const n=init(s),e=event(s);if(!e||n.active.response)return false;if(n.active.page<e.pages.length-1){n.active.page++;return true}return complete(s)}
 function preview(s,kind){const delta=COSTS[kind];if(!delta)return null;const temp={stats:copy(s.stats)};return B().reward(temp,delta,'preview')}
 function choose(s,kind){const n=init(s),e=event(s),a=n.active;if(!e||!a||a.response||a.page!==e.pages.length-1||!e.choices?.some(c=>c.kind===kind)||n.choices.some(c=>c.event===a.id))return false;
  const before=copy(s.stats),delta=B().reward(s,COSTS[kind],'story:'+a.id+':'+kind),r={event:a.id,chapter:s.chapter,kind,before,requested:copy(COSTS[kind]),delta,after:copy(s.stats),amended:false};n.choices.push(r);if(kind==='amend'||kind==='qualified')for(const old of n.choices)if(old.kind==='close')old.amended=true;a.response=true;return r;
 }
 function complete(s){const n=init(s),e=event(s),a=n.active;if(!a||!e||a.page!==e.pages.length-1||(e.choices&&!a.response))return false;n.seen[a.id]={chapter:s.chapter,choice:n.choices.find(c=>c.event===a.id)?.kind||null,edition:Data().revision||14};n.active=null;return true}
 function openEvidence(s,id){const n=init(s),e=n.evidence[id];if(!e||!Data().documents[id])return false;e.opened=true;return true}
 function evaluation(s){if(Work()?.enabled(s))return Work().evaluation(s);const n=s.narrative;if(!n||!n.choices.length)return{active:false,quality:70,unresolved:0,adjustment:0,scope:true};let weight=0,total=0;for(const ch of n.choices){const w=ch.chapter>=21?2:1,q=ch.kind==='close'&&ch.amended?60:QUALITY[ch.kind]||70;weight+=w;total+=w*q}const quality=total/weight,unresolved=n.choices.filter(c=>c.kind==='close'&&!c.amended).length;return{active:true,quality,unresolved,scope:unresolved===0,adjustment:Math.max(-6,Math.min(3.6,.12*(quality-70)))}}
 function finalReady(s){if(Work()?.enabled(s))return true;return !s.narrative||Boolean(s.narrative.seen.S28)}
 function hiddenReady(s){if(Work()?.enabled(s))return Work().hiddenReady(s);if(!s.narrative?.choices.length)return true;return evaluation(s).scope&&['origin','mapping','seal'].every(id=>s.narrative.evidence[id]?.opened)&&['separate','cosign','qualified'].includes(s.narrative.seen.S26?.choice)}
 function originalDoctor(s){const n=init(s),id=n.anchors[0];return s.records.find(r=>r.patientId===id)?.doctor||s.patients.find(p=>p.id===id)?.doctor||'Sigmund Freud'}
 function originalDoctorStatus(s){const stage=(Data().doctorRosters||[]).filter(v=>v.chapter<=s.chapter).at(-1),doctor=originalDoctor(s);return{doctor,available:!stage||stage.active.includes(doctor)}}
 function context(s,employee={},lang='zh-Hant'){
  const n=init(s),names=root.PatientNames||(typeof require==='function'?require('./patient-names.js'):null),name=v=>names?.display(v,lang,s.seed)||v,dup=n.duplicate;
  const doctor=originalDoctor(s),doctorName=Data().doctorNames?.[doctor]?.[lang]||doctor;
  const ctx={patient0Doctor:doctorName,operator:employee.name||employee.nickname||'07',clerk:name(n.cast.clerk.name),archivist:name(n.cast.archivist.name),left:String(Math.max(0,28-s.chapter)),patient:dup?name(dup.name):'',case:dup?.patientId||'—',record:dup?.recordId||'—'};
  n.anchors.forEach((id,i)=>{const p=s.patients.find(p=>p.id===id);ctx['patient'+i]=p?name(p.name):'—'});return ctx;
 }
 function text(value,s,employee={},lang='zh-Hant'){const raw=typeof value==='string'?value:value?.[lang]||value?.['zh-Hant']||'';const ctx=context(s,employee,lang);return raw.replace(/\{(\w+)\}/g,(_,key)=>ctx[key]??'{'+key+'}')}
 function page(s,employee,lang){const e=event(s),a=init(s).active;if(!e||!a)return null;let p=e.pages[a.page];
  if(p.variant){const key=p.variant;const value=key==='originalDoctor'?(originalDoctorStatus(s).available?'active':'retired'):key==='choice'?(s.narrative.choices.find(c=>c.event===p.event)?.kind||'default'):key==='duplicate'?(s.narrative.duplicate?'present':'absent'):key==='response'?(s.narrative.choices.find(c=>c.event==='S13')?.kind||'bounded'):key==='review'?(s.narrative.choices.some(c=>c.kind==='track')?'track':s.narrative.choices.some(c=>c.kind==='cosign')?'cosign':'default'):key==='worker'||key==='caregiver'||key==='printer'?outcome(s,{worker:0,caregiver:1,printer:2}[key]):'default';p=p.options[value]||p.options.default}
  if(a.response){const ch=s.narrative.choices.find(c=>c.event===a.id);p={speaker:ch.kind==='cosign'?'clerk':'narrator',text:e.choices.find(c=>c.kind===ch.kind).response}}
  return{speaker:p.speaker||'narrator',text:text(p.text,s,employee,lang),title:text(e.title,s,employee,lang),page:a.page+1,total:e.pages.length,response:a.response};
 }
 function outcome(s,i){const id=init(s).anchors[i],r=s.records.find(r=>r.patientId===id);return r?.outcome?.kind||(!r?'unseen':'pending')}
 function evidence(s,id,employee,lang){const received=s.narrative?.evidence[id];if(!received)return null;const d=Data().documents[id];if(!d)return null;const edition=d.editions?.find(v=>v.chapter===received.editionChapter),rows=edition?.text||d.text;return{title:text(d.title,s,employee,lang),source:text(d.source,s,employee,lang),paragraphs:rows.map(t=>text(t,s,employee,lang)),duplicate:['origin','copy','correction'].includes(id)?s.narrative.duplicate:null}}
 function journal(s,employee={},lang='zh-Hant'){if(Work()?.enabled(s))return Work().journal(s,lang);const n=s.narrative;if(!n)return[];return(Data().journal||[]).filter(entry=>n.seen[entry.id]?.edition>=15&&(entry.id!=='S07'||n.duplicate)).map(entry=>{const event=Data().events[entry.id],choice=n.choices.find(c=>c.event===entry.id),selected=event.choices?.find(c=>c.kind===choice?.kind);return{id:entry.id,chapter:event.chapter,title:text(event.title,s,employee,lang),text:text(entry.text,s,employee,lang),choice:selected?text(selected.label,s,employee,lang):null}})}
 function closing(s,employee,lang){if(Work()?.enabled(s))return Work().closing(s,lang);if(!s.narrative?.seen.S28)return null;const q=evaluation(s);return text(Data().closing[q.unresolved?'closed':s.narrative.choices.some(c=>c.kind==='amend')?'amended':'kept'],s,employee,lang)}
 function comparisons(s){return (Data().comparisons||[]).filter(pair=>s.narrative?.evidence[pair.left]&&s.narrative?.evidence[pair.right])}
 function compare(s,id,employee,lang){const pair=comparisons(s).find(p=>p.id===id);return pair?{id:pair.id,label:text(pair.label,s,employee,lang),left:{id:pair.left,...evidence(s,pair.left,employee,lang)},right:{id:pair.right,...evidence(s,pair.right,employee,lang)}}:null}
 const api={VERSION,COSTS,QUALITY,init,redact,decorate,pending,begin,event,next,choose,complete,preview,openEvidence,evaluation,finalReady,hiddenReady,context,text,page,evidence,closing,outcome,duplicate,comparisons,compare,journal,originalDoctorStatus};root.Narrative=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
