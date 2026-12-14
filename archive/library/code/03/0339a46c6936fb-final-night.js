/* Authored narrative and recall puzzle. Symptoms never select a clinical regimen. */
(function(root){
 'use strict';
 const C=root.Campaign||(typeof require==='function'?require('./campaign.js'):null),copy=x=>JSON.parse(JSON.stringify(x));
 const DOCTOR='王文傑';
 const TEXT={"交班之後仍在核對。我寫在這裡，不寫進值班考核。":{"en":"Still checking after the handover. I will enter it here, not in the duty appraisal.","ja":"引き継ぎの後も確認している。ここに記載します。勤務評価には書きません。"},"早醒，伴聲音經驗。你聽見的話，先照原樣留下。":{"en":"Early waking, with experiences of hearing sounds. For now, leave the words as you heard them.","ja":"早朝覚醒と、音が聞こえる体験。聞こえた言葉は、ひとまずそのまま残しましょう。"},"反覆核對。已經放回去的那一盒，也算在內。":{"en":"Repeated checking. Including the pack you have already put back.","ja":"繰り返しの確認。すでに戻したあの一箱も含めて。"},"確認過，仍不能確定。我記的是這個。":{"en":"You checked, but remain unsure. That is what I am recording.","ja":"確認した。それでも確信できない。記載するのは、そのことです。"},"興趣減退。值班以外的時間，也填在同一頁。":{"en":"Loss of interest. The hours outside your shift belong on this page too.","ja":"興味の低下。勤務外の時間も、同じ一頁に記載します。"},"隔著玻璃。我保留這個說法。":{"en":"Behind glass. I will keep your wording.","ja":"ガラス越し。その言い方を残します。"},"手已經放下，緊繃沒有跟著放下。先記這一項。":{"en":"Your hands are down; the tension is not. I will enter that first.","ja":"手は下ろした。緊張は下りなかった。まず、それを記載します。"},"一直擔心尚未發生的事。窗口關上以後，也沒有停。":{"en":"Worrying about what has not happened. It continues after the window closes.","ja":"まだ起きていないことへの不安。窓口を閉めた後も続いている。"},"注意力下降。這一行不用再讀給我聽。":{"en":"Reduced concentration. You need not read that line to me again.","ja":"集中力の低下。その一行を、もう一度読み上げなくても大丈夫です。"},"工作結束後仍難放鬆。經手人這一欄，今晚先空著。":{"en":"Unable to unwind after work. Tonight, leave the handler field blank.","ja":"勤務後も緊張が解けない。取扱者の欄は、今夜は空けておきましょう。"},"可以。先留一行。":{"en":"All right. Leave a line for now.","ja":"ええ。ひとまず一行、空けておきましょう。"},"可以。記到這裡。":{"en":"All right. We will stop here.","ja":"ええ。ここまでにしましょう。"},"窗口內側的燈滅了。":{"en":"The light inside the window went out.","ja":"窓口の内側の灯りが消えた。"},"有人從另一邊敲了三下。":{"en":"Someone knocked three times from the other side.","ja":"向こう側から、三度ノックがあった。"},"這次遞過來的單據，姓名欄已經填好。":{"en":"This time, the name field on the slip is already filled in.","ja":"今度渡された票には、名前がすでに記入されていた。"}};
 function text(value,locale='zh-Hant'){return TEXT[value]?.[locale]||value}
 const topics=[
  {id:'sleep',label:"最近睡不著。",prompt:'睡眠的哪一段出了問題？',choices:[
   {id:'falling',text:'躺下以後，還在核對白天的單子。',reply:'交班之後仍在核對。我寫在這裡，不寫進值班考核。'},
   {id:'waking',text:"凌晨會醒。幻聽。",reply:'早醒，伴聲音經驗。你聽見的話，先照原樣留下。'}]},
  {id:'checking',label:'我離開窗口以後，還在反覆確認。',prompt:'你最常回去確認什麼？',choices:[
   {id:'labels',text:'藥名、規格，已經放回去的那一盒。',reply:"反覆核對。已經放回去的那一盒，也算在內。"},
   {id:'doubt',text:'不是某一盒。我只是不相信自己已經查過。',reply:'確認過，仍不能確定。我記的是這個。'}]},
  {id:'numb',label:'以前在意的事情，現在沒有什麼感覺。',prompt:'這種變化更接近哪一種？',choices:[
   {id:'interest',text:'下班以後，什麼也不想做。',reply:'興趣減退。值班以外的時間，也填在同一頁。'},
   {id:'distance',text:'有人跟我說話，我像還隔著那塊玻璃。',reply:'隔著玻璃。我保留這個說法。'}]},
  {id:'tension',label:'身體總是繃著，沒有明確的原因。',prompt:'什麼感覺最明顯？',choices:[
   {id:'body',text:'肩膀很緊，手放下來也不覺得休息了。',reply:'手已經放下，緊繃沒有跟著放下。先記這一項。'},
   {id:'anticipation',text:'下一個人還沒有來，我已經在等他出事。',reply:'一直擔心尚未發生的事。窗口關上以後，也沒有停。'}]},
  {id:'fatigue',label:'我仍然做得完，但越來越難集中。',prompt:'這讓你最困擾的是什麼？',choices:[
   {id:'slower',text:'同一行文字，要讀好幾遍。',reply:'注意力下降。這一行不用再讀給我聽。'},
   {id:'after',text:'工作結束了，腦子還留在這裡。',reply:'工作結束後仍難放鬆。經手人這一欄，今晚先空著。'}]},
  {id:'private',label:'有些事，我現在還不想說。',prompt:'我們可以從你願意說的部分開始。',choices:[
   {id:'words',text:'我沒有找到合適的說法。',reply:'可以。先留一行。'},
   {id:'boundary',text:'先記到這裡，可以嗎？',reply:'可以。記到這裡。'}]}
 ];
 function dose(p){const clean=String(p?.strengthLabel||p?.strength||'').replace(/[（(][^）)]*[）)]/g,''),m=clean.match(/([\d.]+)\s*(mg|mcg|μg|µg|g|mL|ml|IU|%)(?:\s*\/\s*([\d.]+)?\s*(mL|ml|L))?/i);if(!m)return null;const value=Number(m[1]),unit=m[2].toLowerCase(),denom=m[4]?(Number(m[3]||1)*(m[4].toLowerCase()==='l'?1000:1)):null,factor=unit==='g'?1000:['mcg','μg','µg'].includes(unit)?.001:1,kind=unit==='ml'?'volume':unit==='iu'?'unit':unit==='%'?'percent':'mass',key=kind+':'+Number((value*factor/(denom||1)).toPrecision(8))+(denom?'/mL':'');return{label:value+' '+m[2]+(m[4]?' / '+(m[3]?m[3]+' ':'')+m[4]:''),key}}
 function doctorName(s,locale='zh-Hant'){const names=root.PatientNames||(typeof require==='function'?require('./patient-names.js'):null);return names?.display(DOCTOR,locale,s.seed)||(locale==='zh-Hant'?DOCTOR:'Wang Wenjie')}
 function physician(s,f){const wang=(s.patients||[]).find(p=>p.fox&&!p.foxRetry)||(s.patients||[]).find(p=>p.name===DOCTOR);f.doctor=DOCTOR;f.doctorAvatar=Number.isInteger(wang?.avatar)?wang.avatar&255:C.hash(s.seed,'wang-physician')&255;f.doctorIdentityVersion=1;return f}
 function init(s){if(s.finalNight){const f=s.finalNight;if(f.version!==2&&!f.result){f.version=2;f.read=[];f.clarified=false;if(f.rx)f.rx=f.rx.map(r=>{const d=dose({strength:r.strength||r.dose});return{key:r.key,inn:r.inn,qty:r.qty,dose:d?.label||'',doseKey:d?.key||''}})}if(f.stage==='reply'&&!f.result){const a=f.answers?.at(-1),current=topics.find(t=>t.id===a?.topic)?.choices.find(c=>c.id===a?.choice);if(current)f.reply=current.reply}return physician(s,f)}s.finalNight={version:2,stage:'black',line:0,answers:[],topic:null,reply:null,rx:null,tray:{},read:[],clarified:false,result:null};return physician(s,s.finalNight)}
 function threadTerminal(s,locale='zh-Hant'){const w=root.CaseThread||(typeof require==='function'?require('./case-thread.js'):null);return w?.enabled(s)?w.terminal(s,locale):null}
 function blackLines(s,locale='zh-Hant'){const hospital=root.HospitalRound?.terminalBlack(s,locale);if(hospital)return hospital;const trace=threadTerminal(s,locale);if(trace?.paragraphs?.length)return [text('窗口內側的燈滅了。',locale),trace.paragraphs[0],text('這次遞過來的單據，姓名欄已經填好。',locale)];return ["窗口內側的燈滅了。","有人從另一邊敲了三下。","這次遞過來的單據，姓名欄已經填好。"]}
 function advance(s){const f=init(s);if(f.stage!=='black')return false;if(++f.line>=3)f.stage='topics';return true}
 function chooseTopic(s,id){const f=init(s);if(f.stage!=='topics'||f.answers.length>=3||f.answers.some(a=>a.topic===id)||!topics.some(t=>t.id===id))return false;f.topic=id;f.stage='branch';return true}
 function answer(s,id){const f=init(s),t=topics.find(t=>t.id===f.topic),a=t?.choices.find(a=>a.id===id);if(f.stage!=='branch'||!a)return false;f.answers.push({topic:t.id,choice:a.id,text:a.text});f.reply=a.reply;f.stage='reply';return true}
 function more(s){const f=init(s);if(f.stage!=='reply'||f.answers.length>=3)return false;f.topic=null;f.stage='topics';return true}
 function buildPrescription(s,stock){
  const f=init(s);if(f.rx)return f.rx;if(!['reply','topics'].includes(f.stage)||!f.answers.length)return null;
  const signature=f.answers.map(a=>a.topic+':'+a.choice).join('|'),safe=s.records.filter(r=>r.assessment.safe&&r.action==='dispense'),seen=new Set(),doses=new Set(),choices=[];
  const linked=safe.filter(r=>r.thread),ordered=[...C.shuffle(linked,C.hash(s.seed,signature,'linked-memory')),...C.shuffle(safe.filter(r=>!r.thread),C.hash(s.seed,signature,'memory'))];
  const candidates=ordered.flatMap(r=>Object.keys(r.tray).map(key=>stock.find(p=>p.sku===key))).filter(Boolean);candidates.push(...C.shuffle(stock,C.hash(s.seed,signature,'self-fallback')));
  for(const p of candidates){const ingredient=p.ingredientId||p.id,d=dose(p);if(!d||seen.has(ingredient)||doses.has(d.key))continue;seen.add(ingredient);doses.add(d.key);choices.push({key:p.sku,inn:p.inn,qty:1,dose:d.label,doseKey:d.key});if(choices.length===2)break}
  if(choices.length!==2)throw Error('Two distinguishable strength rows are required');f.rx=choices;f.memorySources=choices.map(row=>{const r=ordered.find(r=>r.tray[row.key]);return r?{key:row.key,recordId:r.id,patientId:r.patientId,linked:Boolean(r.thread)}:null});f.stage='prescription';return f.rx;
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
 const api={DOCTOR,doctorName,text,topics,dose,inspectSelf,init,blackLines,advance,chooseTopic,answer,more,buildPrescription,code,read,clarify,dispense,take,remove,finish,finalizeChapter,scores,canResign,ending};root.FinalNight=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
