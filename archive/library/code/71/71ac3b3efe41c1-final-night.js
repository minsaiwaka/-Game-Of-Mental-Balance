/* Authored narrative and recall puzzle. Symptoms never select a clinical regimen. */
(function(root){
 'use strict';
 const C=root.Campaign||(typeof require==='function'?require('./campaign.js'):null),copy=x=>JSON.parse(JSON.stringify(x));
 const topics=[
  {id:'sleep',label:'最近很難睡好。',prompt:'睡眠的哪一段出了問題？',choices:[
   {id:'falling',text:'躺下以後，還在核對白天的單子。',reply:'先記入睡困難。持續多久、白天是否受影響，都值得說清楚。交班不等於身體已經停下來。'},
   {id:'waking',text:'凌晨會醒。像有人又按了一次叫號。',reply:'我記下早醒與再次入睡困難。這些是需要了解的經驗，不是對你工作能力的評語。'}]},
  {id:'checking',label:'我離開窗口以後，還在反覆確認。',prompt:'你最常回去確認什麼？',choices:[
   {id:'labels',text:'藥名、規格，已經放回去的那一盒。',reply:'反覆確認是否讓你更難離開工作？我們會了解頻率、耗時和生活受到的影響。今天先不急著替它命名。'},
   {id:'doubt',text:'不是某一盒。我只是不相信自己已經查過。',reply:'我記下了持續的不確定感。你可以描述它，不必先證明自己有資格求助。'}]},
  {id:'numb',label:'以前在意的事情，現在沒有什麼感覺。',prompt:'這種變化更接近哪一種？',choices:[
   {id:'interest',text:'下班以後，什麼也不想做。',reply:'我會記錄興趣與精力的變化，也會了解你的睡眠和日常活動。值班表沒有記錄的部分，仍然算生活。'},
   {id:'distance',text:'有人跟我說話，我像還隔著那塊玻璃。',reply:'這種疏離感也請一起說。我們先理解它在什麼時候出現，不把一句描述直接當成診斷。'}]},
  {id:'tension',label:'身體總是繃著，沒有明確的原因。',prompt:'什麼感覺最明顯？',choices:[
   {id:'body',text:'肩膀很緊，手放下來也不覺得休息了。',reply:'我記下持續的緊繃感。身體狀況與近期生活都需要了解，不能只根據一個症狀下結論。'},
   {id:'anticipation',text:'下一個人還沒有來，我已經在等他出事。',reply:'你描述的是一直在預期不好的事情。先記下這種警覺如何影響你，再一起討論評估與支持。'}]},
  {id:'fatigue',label:'我仍然做得完，但越來越難集中。',prompt:'這讓你最困擾的是什麼？',choices:[
   {id:'slower',text:'同一行文字，要讀好幾遍。',reply:'集中困難和疲憊都會記錄。我會了解持續時間與其他影響因素，不能把它簡化成你不夠努力。'},
   {id:'after',text:'工作結束了，腦子還留在這裡。',reply:'我記下工作之後仍難以放鬆。你今天不需要再替另一個人把話說完整。'}]},
  {id:'private',label:'有些事，我現在還不想說。',prompt:'我們可以從你願意說的部分開始。',choices:[
   {id:'words',text:'我沒有找到合適的說法。',reply:'可以先用不完整的話。這裡不是核對錯字的窗口。'},
   {id:'boundary',text:'先記到這裡，可以嗎？',reply:'可以。你可以決定現在說多少；我們仍然會把後續評估與聯絡方式說清楚。'}]}
 ];
 function init(s){if(s.finalNight)return s.finalNight;s.finalNight={version:1,stage:'black',line:0,answers:[],topic:null,reply:null,rx:null,tray:{},read:[],clarified:false,result:null};return s.finalNight}
 function blackLines(s){return ['人站在窗口裡，也會把自己看成窗口的一部分。','這一輪留下了'+s.records.length+'份單據。空白處沒有因此變少。','最後一個號碼，沒有從玻璃外面叫進來。']}
 function advance(s){const f=init(s);if(f.stage!=='black')return false;if(++f.line>=3)f.stage='topics';return true}
 function chooseTopic(s,id){const f=init(s);if(f.stage!=='topics'||f.answers.length>=3||f.answers.some(a=>a.topic===id)||!topics.some(t=>t.id===id))return false;f.topic=id;f.stage='branch';return true}
 function answer(s,id){const f=init(s),t=topics.find(t=>t.id===f.topic),a=t?.choices.find(a=>a.id===id);if(f.stage!=='branch'||!a)return false;f.answers.push({topic:t.id,choice:a.id,text:a.text});f.reply=a.reply;f.stage='reply';return true}
 function more(s){const f=init(s);if(f.stage!=='reply'||f.answers.length>=3)return false;f.topic=null;f.stage='topics';return true}
 function buildPrescription(s,stock){
  const f=init(s);if(f.rx)return f.rx;if(!['reply','topics'].includes(f.stage)||!f.answers.length)return null;
  const signature=f.answers.map(a=>a.topic+':'+a.choice).join('|'),records=s.records.filter(r=>r.assessment.safe&&r.action==='dispense'),candidates=[],seen=new Set();
  for(const r of C.shuffle(records,C.hash(s.seed,signature,'memory'))){for(const [key,n]of Object.entries(r.tray)){const p=stock.find(p=>p.sku===key),ingredient=p?.ingredientId||p?.id;if(!p||seen.has(ingredient))continue;seen.add(ingredient);candidates.push({p,source:{recordId:r.id,patientId:r.patientId,name:r.name,chapter:r.chapter,key,qty:n}})}}
  for(const p of stock){const ingredient=p.ingredientId||p.id;if(seen.has(ingredient))continue;seen.add(ingredient);candidates.push({p,source:{key:p.sku,inventory:true}})}
  f.rx=candidates.slice(0,2).map(({p,source},i)=>{const variants=p.strengthFamily?stock.filter(x=>x.strengthFamily===p.strengthFamily&&x.sku!==p.sku):[];const selected=variants.length?variants[C.hash(s.seed,signature,i)%variants.length]:p;return{key:selected.sku,inn:selected.inn,qty:1,strength:selected.strengthLabel,form:selected.dosageForm,source,index:i,code:code(selected,stock)}});
  f.stage='prescription';return f.rx;
 }
 function code(p,stock){return 'LG-'+String(stock.findIndex(x=>x.sku===p.sku)+1).padStart(3,'0')}
 function read(s,index){const f=init(s);if(!['prescription','dispensing'].includes(f.stage)||!f.rx?.[index])return false;if(!f.read.includes(index))f.read.push(index);return true}
 function clarify(s){const f=init(s);if(!['prescription','dispensing'].includes(f.stage))return false;f.clarified=true;return true}
 function dispense(s){const f=init(s);if(f.stage!=='prescription')return false;f.stage='dispensing';return true}
 function take(s,key,stock){const f=init(s);if(f.stage!=='dispensing'||!stock.some(p=>p.sku===key)||(f.tray[key]||0)>=9)return false;const p=stock.find(p=>p.sku===key);if(p.strengthFamily&&f.rx.some(r=>r.key!==key&&stock.find(x=>x.sku===r.key)?.strengthFamily===p.strengthFamily)){f.wrongStrengthTaken=f.wrongStrengthTaken||[];if(!f.wrongStrengthTaken.includes(key))f.wrongStrengthTaken.push(key)}f.tray[key]=(f.tray[key]||0)+1;return true}
 function remove(s,key){const f=init(s);if(f.stage!=='dispensing'||!f.tray[key])return false;if(--f.tray[key]<=0){delete f.tray[key];if(f.wrongStrengthTaken?.includes(key))f.correctedStrength=true}return true}
 function finish(s,action,stock){
  const f=init(s);if(s.chapter!==27||f.result||!['prescription','dispensing'].includes(f.stage)||!f.rx||!['dispense','defer'].includes(action))return null;
  if(action==='dispense'&&f.stage!=='dispensing')return null;
  const assessment=action==='defer'?{safe:true,kind:'clarification',severity:0,over:0,under:0}:C.inspect({rx:f.rx,issue:null},f.tray,'dispense',null,stock),verified=f.clarified||f.read.length===f.rx.length;
  let score=action==='defer'?90:assessment.safe?(verified?100:70):C.clamp(70-18*assessment.wrong-12*assessment.form-8*assessment.doseDistance-20*assessment.under-12*assessment.over,0,69);
  const before=copy(s.stats);if(assessment.safe){s.stats.h=C.clamp(s.stats.h+2);s.stats.m=C.clamp(s.stats.m+1)}else{s.stats.h=C.clamp(s.stats.h-4-Math.min(6,assessment.severity*2));s.stats.m=C.clamp(s.stats.m-2-Math.min(3,assessment.severity))}
  for(const k of ['h','m'])s.stats[k]=Math.round(s.stats[k]*100)/100;
  f.result={action,tray:action==='dispense'?copy(f.tray):{},assessment,verified:action==='defer'||verified,score,clarified:f.clarified,read:f.read.slice(),answers:copy(f.answers),before,after:copy(s.stats)};f.stage='complete';return f.result;
 }
 function scores(s){const rs=s.records,handled=rs.length,safe=rs.filter(r=>r.assessment.safe).length,accuracy=handled?safe/handled:0,coverage=Math.min(1,handled/162),batches=s.batches.filter(b=>b.ack!==null),review=batches.length?batches.filter(b=>b.ack==='read').length/batches.length:0,work=C.clamp(100*(.6*accuracy+.25*coverage+.15*review)-Math.min(20,s.metrics.seriousAttributed*5));const days=s.dayHistory.filter(d=>d.day<28),mean=days.reduce((n,d)=>n+(d.peak||50),0)/Math.max(1,days.length),strain=C.clamp(100-Math.max(0,mean-50)*1.2-s.metrics.forcedDays*3),self=s.finalNight?.result?.score||0;return{work,self,strain,total:.6*work+.3*self+.1*strain,coverage,accuracy,unsafeRate:handled?s.metrics.unsafe/handled:0}}
 function finalizeChapter(s){if(s.chapter!==27||!s.finalNight?.result||s.chapters.some(c=>c.index===27))return[];s.chapters.push({index:27,day:28,shift:'夜',handled:s.cursor,forced:false,early:false,skipped:false,type:'selfNight',stats:copy(s.stats)});s.dayHistory.push({...copy(s.daily),day:28,selfNight:true,peak:Math.max(s.daily.peak||50,s.stats.p)});s.chapter=28;s.day=28;s.cursor=0;s.phase='finalReport';s.timer={patientId:null,remaining:30000};return C.achievements(s)}
 function canResign(s){const r=s.finalNight?.result;return Boolean(r?.assessment.safe&&r.verified)}
 function ending(s){const q=scores(s),r=s.finalNight?.result;if(!r||s.chapter!==28||s.pendingBatch||s.chapters.length!==28)return'bone';if(C.hiddenEligible(s)&&s.resigned&&canResign(s))return'fog';if(s.metrics.seriousAttributed>=2||(!r.assessment.safe&&r.assessment.severity>=2&&q.unsafeRate>=.1))return'bone';if(q.total>=85&&q.work>=85&&r.assessment.safe&&q.self>=85&&s.metrics.helped>=100&&s.metrics.seriousAttributed===0&&s.stats.m>=75&&s.stats.h>=35)return'spring';if(q.total>=70&&q.work>=70&&r.assessment.safe&&q.self>=70&&s.stats.m>=55&&s.stats.h>=20)return'night';if(s.stats.h>=60&&(s.stats.m<55||q.unsafeRate>=.18))return'wine';if(q.work>=60||s.stats.m>=55||q.coverage<.65)return'worm';return'bone'}
 const api={topics,init,blackLines,advance,chooseTopic,answer,more,buildPrescription,code,read,clarify,dispense,take,remove,finish,finalizeChapter,scores,canResign,ending};root.FinalNight=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
