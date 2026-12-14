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
 function dose(p){const clean=String(p?.strengthLabel||p?.strength||'').replace(/[（(][^）)]*[）)]/g,''),m=clean.match(/([\d.]+)\s*(mg|mcg|μg|µg|g|mL|ml|IU|%)(?:\s*\/\s*([\d.]+)?\s*(mL|ml|L))?/i);if(!m)return null;const value=Number(m[1]),unit=m[2].toLowerCase(),denom=m[4]?(Number(m[3]||1)*(m[4].toLowerCase()==='l'?1000:1)):null,factor=unit==='g'?1000:['mcg','μg','µg'].includes(unit)?.001:1,kind=unit==='ml'?'volume':unit==='iu'?'unit':unit==='%'?'percent':'mass',key=kind+':'+Number((value*factor/(denom||1)).toPrecision(8))+(denom?'/mL':'');return{label:value+' '+m[2]+(m[4]?' / '+(m[3]?m[3]+' ':'')+m[4]:''),key}}
 function init(s){if(s.finalNight){const f=s.finalNight;if(f.version!==2&&!f.result){f.version=2;f.read=[];f.clarified=false;if(f.rx)f.rx=f.rx.map(r=>{const d=dose({strength:r.strength||r.dose});return{key:r.key,inn:r.inn,qty:r.qty,dose:d?.label||'',doseKey:d?.key||''}})}return f}s.finalNight={version:2,stage:'black',line:0,answers:[],topic:null,reply:null,rx:null,tray:{},read:[],clarified:false,result:null};return s.finalNight}
 function blackLines(s){return ['人站在窗口裡，也會把自己看成窗口的一部分。','這一輪留下了'+s.records.length+'份單據。空白處沒有因此變少。','最後一個號碼，沒有從玻璃外面叫進來。']}
 function advance(s){const f=init(s);if(f.stage!=='black')return false;if(++f.line>=3)f.stage='topics';return true}
 function chooseTopic(s,id){const f=init(s);if(f.stage!=='topics'||f.answers.length>=3||f.answers.some(a=>a.topic===id)||!topics.some(t=>t.id===id))return false;f.topic=id;f.stage='branch';return true}
 function answer(s,id){const f=init(s),t=topics.find(t=>t.id===f.topic),a=t?.choices.find(a=>a.id===id);if(f.stage!=='branch'||!a)return false;f.answers.push({topic:t.id,choice:a.id,text:a.text});f.reply=a.reply;f.stage='reply';return true}
 function more(s){const f=init(s);if(f.stage!=='reply'||f.answers.length>=3)return false;f.topic=null;f.stage='topics';return true}
 function buildPrescription(s,stock){
  const f=init(s);if(f.rx)return f.rx;if(!['reply','topics'].includes(f.stage)||!f.answers.length)return null;
  const signature=f.answers.map(a=>a.topic+':'+a.choice).join('|'),safe=s.records.filter(r=>r.assessment.safe&&r.action==='dispense'),seen=new Set(),doses=new Set(),choices=[];
  const candidates=C.shuffle(safe,C.hash(s.seed,signature,'memory')).flatMap(r=>Object.keys(r.tray).map(key=>stock.find(p=>p.sku===key))).filter(Boolean);candidates.push(...C.shuffle(stock,C.hash(s.seed,signature,'self-fallback')));
  for(const p of candidates){const ingredient=p.ingredientId||p.id,d=dose(p);if(!d||seen.has(ingredient)||doses.has(d.key))continue;seen.add(ingredient);doses.add(d.key);choices.push({key:p.sku,inn:p.inn,qty:1,dose:d.label,doseKey:d.key});if(choices.length===2)break}
  if(choices.length!==2)throw Error('Two distinguishable strength rows are required');f.rx=choices;f.stage='prescription';return f.rx;
 }
 function read(){return false}
 function clarify(){return false}
 function code(){return''}
 function dispense(s){const f=init(s);if(f.stage!=='prescription')return false;f.stage='dispensing';return true}
 function take(s,key,stock){const f=init(s);if(f.stage!=='dispensing'||!stock.some(p=>p.sku===key)||(f.tray[key]||0)>=9)return false;const p=stock.find(p=>p.sku===key);if(p.strengthFamily&&f.rx.some(r=>r.key!==key&&stock.find(x=>x.sku===r.key)?.strengthFamily===p.strengthFamily)){f.wrongStrengthTaken=f.wrongStrengthTaken||[];if(!f.wrongStrengthTaken.includes(key))f.wrongStrengthTaken.push(key)}f.tray[key]=(f.tray[key]||0)+1;return true}
 function remove(s,key){const f=init(s);if(f.stage!=='dispensing'||!f.tray[key])return false;if(--f.tray[key]<=0){delete f.tray[key];if(f.wrongStrengthTaken?.includes(key))f.correctedStrength=true}return true}
 function inspectSelf(s,stock){const f=init(s),expected=f.rx.flatMap(r=>Array(r.qty).fill(r.doseKey)),remaining=expected.slice(),familiar=new Set(s.records.filter(r=>r.assessment.safe&&r.action==='dispense').flatMap(r=>Object.keys(r.tray)).map(k=>stock.find(p=>p.sku===k)).filter(Boolean).map(p=>p.ingredientId||p.id)),ingredients=[],selected=[];let wrong=0,known=0;for(const[key,n]of Object.entries(f.tray)){const p=stock.find(p=>p.sku===key);if(!p||!Number.isInteger(n)||n<1||n>9){wrong+=1;continue}for(let i=0;i<n;i++){const d=dose(p),index=remaining.indexOf(d?.key);if(index>=0)remaining.splice(index,1);else wrong++;const ingredient=p.ingredientId||p.id;ingredients.push(ingredient);selected.push(key);if(familiar.has(ingredient))known++}}const under=remaining.length,over=Math.max(0,selected.length-expected.length),duplicates=ingredients.length-new Set(ingredients).size,safe=!wrong&&!under&&!over&&!duplicates,familiarity=selected.length?known/selected.length:0;return{kind:safe?'memoryMatch':'selfDifference',safe,severity:C.clamp(wrong+under*.6+over*.4+duplicates,0,5),wrong,under,over,duplicates,form:0,strength:wrong,doseDistance:wrong,familiarity,matched:expected.length-under,expected:expected.length}}
 function finish(s,action,stock){const f=init(s);if(s.chapter!==27||f.result||f.stage!=='dispensing'||!f.rx||action!=='dispense')return null;const assessment=inspectSelf(s,stock),score=assessment.safe?70+30*assessment.familiarity:C.clamp(60-20*assessment.wrong-18*assessment.under-12*assessment.over-20*assessment.duplicates,0,69),before=copy(s.stats);C.balance.reward(s,assessment.safe?{h:2,m:1}:{h:-4-Math.min(6,assessment.severity*2),m:-2-Math.min(3,assessment.severity)},'self:sealing');f.result={action,tray:copy(f.tray),assessment,verified:assessment.safe&&assessment.familiarity===1,familiarity:assessment.familiarity,score,answers:copy(f.answers),before,after:copy(s.stats),rules:'unaided-dose-and-memory-v2'};f.stage='complete';return f.result}
 function scores(s){return C.balance.evaluation(s)}
 function finalizeChapter(s){if(s.chapter!==27||!s.finalNight?.result||s.chapters.some(c=>c.index===27))return[];s.chapters.push({index:27,day:28,shift:'夜',handled:s.cursor,forced:false,early:false,skipped:false,type:'selfNight',stats:copy(s.stats)});s.dayHistory.push({...copy(s.daily),day:28,selfNight:true,peak:Math.max(s.daily.peak||50,s.stats.p)});s.chapter=28;s.day=28;s.cursor=0;s.phase='finalReport';s.timer={patientId:null,remaining:30000};return C.achievements(s)}
 function canResign(s){const r=s.finalNight?.result;return Boolean(r?.assessment.safe&&r.score>=80)}
 function ending(s){return C.balance.route(s,Boolean(s.finalNight?.result?.assessment.safe))}
 const api={topics,dose,inspectSelf,init,blackLines,advance,chooseTopic,answer,more,buildPrescription,code,read,clarify,dispense,take,remove,finish,finalizeChapter,scores,canResign,ending};root.FinalNight=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
