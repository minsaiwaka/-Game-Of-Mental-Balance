/* Authored fictional names and dialogue. A name is drawn without replacement. */
(function(root){
 'use strict';
 const hash=(...v)=>{let h=2166136261;for(const c of v.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0},copy=x=>JSON.parse(JSON.stringify(x));
 function shuffle(items,seed){const a=items.slice();let t=seed>>>0;for(let i=a.length-1;i>0;i--){t=(Math.imul(t,1664525)+1013904223)>>>0;const j=t%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const pair=(men,women)=>men.flatMap((m,i)=>[m,women[i]]);
 const POOLS={
  CN:{region:'中國',names:pair(["王大鋤","張吾即","陳司天",'趙磊','周勇','徐明',"馬賁",'郭斌','林健',"梁平聊","羅慕牧","謝必華",'李建國','陳志明','劉海濤',"吳建",'黃志強','鄭國平','許文斌','馮志遠','宋立新','蔡振東','高建軍','何俊杰','沈志偉','潘海峰','程國棟','丁建平','陸國華','杜志成'],["李劍心",'劉敏',"楊瀧",'黃婷','吳麗','孫芳','胡霞',"何泰后",'高玲',"鄭屏","宋枝梅","唐留燕",'陳秀英','王淑芬','張麗華','李慧敏','周曉燕','許美玲','林淑珍','楊春梅','趙曉紅','馮玉蘭','何麗君','蔡雅雯','沈惠芳','潘玉琴','程淑華','丁小玲','陸秀琴','杜文靜'])},
  JP:{region:'日本',names:pair(['佐藤健一','高橋直樹','渡邊浩','山本大輔',"眠齋和歌",'吉田誠','田中達也',"噐寬有蠹",'中村健太','加藤浩二','山田修一','齋藤和夫','松本隆','井上直人','木村誠一','林俊介','清水淳','山口哲也','森大介','池田博','橋本明','石川雅人','阿部孝','小川裕介','石井正樹','長谷川昭','岡田健','近藤亮','藤田秀明','前田和宏'],['鈴木美咲','田中裕子','伊藤真由美','中村惠子','加藤由美','山田智子','佐藤久美子','高橋明美','渡邊陽子','山本美紀','小林典子','吉田幸子','齋藤直美','松本佳子','井上綾子','木村香織','林真紀','清水紀子','山口理惠','森美智子','池田惠美',"七條悟",'石川優子','阿部由紀','小川京子','石井智惠','長谷川薰','岡田麻子','近藤真理','藤田美穗'])},
  KR:{region:'韓國',names:pair(['金民俊',"朴昌爽",'鄭俊浩','趙英洙','張成民','韓智勳','李承勳','崔民秀','姜東賢','尹在浩','林正民','吳成浩','金泰勳','李俊永','樸成哲','鄭敏浩','崔東旭','姜志勳','趙賢宇','尹成俊','張東民','林炫成','韓正宇','吳鎮浩'],['李智恩','崔秀珍','姜敏智','尹惠珍','林素英','吳美京','金恩珠','樸智英','鄭惠英','趙美淑','張恩熙','韓秀英','李恩惠','金智秀','樸善英','崔英姬','姜美蘭','尹智賢','林惠淑','吳恩貞','趙賢淑','張美英','韓智妍','鄭秀京'])},
  EN:{region:'英國 / 美國',names:pair(['James Miller','Michael Brown','Daniel Taylor','David Clark','Robert Martin','John Walker','William Wilson','Thomas Moore','Charles Anderson','Joseph Harris','Richard Thompson','George Lewis','Edward Robinson','Samuel Hall','Henry Allen','Benjamin Young','Jack Wright','Daniel Scott','Adam Green','Paul Baker','Mark Nelson','Peter Carter','Andrew Mitchell','Steven Turner','Kevin Collins','Brian Phillips','Patrick Evans','Matthew Parker','Anthony Reed','Christopher Ward'],['Sarah Wilson','Emily Davis','Laura Thompson','Anna Harris','Emma White','Olivia Lewis','Mary Johnson','Elizabeth Moore','Patricia Anderson','Jennifer Robinson','Linda Hall','Susan Allen','Margaret Young','Helen Wright','Rachel Scott','Rebecca Green','Carol Baker','Nancy Nelson','Julia Carter','Alice Mitchell','Diana Turner','Christine Collins','Karen Phillips','Deborah Evans','Michelle Parker','Angela Reed','Lisa Ward','Amy Morgan','Jane Watson','Claire Hughes'])},
  EU:{region:'法國 / 德國',names:pair(['Thomas Müller','Lukas Weber','Marc Dubois','Pierre Bernard','Paul Schneider','Nicolas Petit','Jean Moreau','Louis Laurent','Antoine Lefebvre','Julien Michel','Philippe Leroy','François Roux','Martin Fischer','Stefan Wagner','Andreas Becker','Markus Hoffmann','Johannes Schulz','Matthias Koch','Christian Bauer','Felix Richter','Daniel Klein','Tobias Wolf','Florian Schröder','Sebastian Neumann'],['Anna Schmidt','Julia Fischer','Claire Martin','Sophie Laurent','Marie Keller','Lisa Wagner','Camille Moreau','Julie Lefebvre','Isabelle Michel','Catherine Leroy','Nathalie Roux','Émilie Bernard','Lena Becker','Hannah Hoffmann','Sabine Schulz','Katrin Koch','Petra Bauer','Claudia Richter','Monika Klein','Eva Wolf','Miriam Schröder','Nina Neumann','Laura Zimmermann','Sarah Braun'])},
  RU:{region:'俄羅斯',names:pair(['Алексей Иванов','Дмитрий Петров','Сергей Кузнецов','Иван Волков','Михаил Орлов','Николай Васильев','Андрей Смирнов','Александр Соколов','Павел Попов','Владимир Павлов','Виктор Морозов','Евгений Лебедев','Юрий Козлов','Олег Новиков','Борис Егоров','Роман Фёдоров','Максим Макаров','Антон Андреев','Игорь Николаев','Вадим Захаров','Денис Зайцев','Кирилл Соловьёв','Артём Борисов','Степан Яковлев'],['Анна Смирнова','Елена Соколова','Ольга Попова','Мария Павлова','Ирина Морозова','Татьяна Лебедева','Наталья Иванова','Екатерина Петрова','Светлана Кузнецова','Людмила Волкова','Вера Орлова','Нина Васильева','Юлия Козлова','Галина Новикова','Валентина Егорова','Анастасия Фёдорова','Дарья Макарова','Полина Андреева','Ксения Николаева','Марина Захарова','Алёна Зайцева','Оксана Соловьёва','Лариса Борисова','Евгения Яковлева'])}
 };
 const DOCTORS=['Sigmund Freud','Jacques Lacan','隋伯禮','Jane','Haibara Ai','神宮寺寂雷','卯之花烈','犬飼堇','翠玉靈'];
 const SIGNATURE_ORDER=['Sigmund Freud','Jacques Lacan','隋伯禮','Haibara Ai','神宮寺寂雷','卯之花烈','犬飼堇','翠玉靈','Jane'];
 const SIGNATURE_STAGES=[[0,9],[6,6],[12,4],[18,3],[22,2],[25,1]];
 function signaturePool(chapter){if(chapter>=27)return['王文傑'];const phase=SIGNATURE_STAGES.filter(([at])=>chapter>=at).at(-1)||SIGNATURE_STAGES[0];return SIGNATURE_ORDER.slice(-phase[1])}
 function signatureFor(seed,index){const chapter=Math.floor(index/6),pool=signaturePool(chapter);if(chapter>=27)return pool[0];if(index===2)return'Sigmund Freud';const at=(SIGNATURE_STAGES.filter(([n])=>chapter>=n).at(-1)||[0])[0],local=index-at*6;return shuffle(pool,hash(seed,'signature-stage',at,Math.floor(local/pool.length)))[local%pool.length]}
 const voices={
  sleep:['我夢見自己是耶穌轉世。醒來以後，鬧鐘還是沒有赦免我。','每晚躺下，天花板就開始替我排明天的班。','我已經很久沒睡著了。夢倒是照常向我收費。','白天靠咖啡醒著，晚上靠後悔醒著。兩班倒。','我數羊。數到最後，牠們開始要求加班費。','我不是怕黑。我怕黑下來以後，腦子開始營業。'],
  psychosis:['收音機說我有重要使命。目前的任務是坐在這裡。','我夢見我是耶穌轉世，醒來只找到一張掛號單。','鏡子裡那個人比我先知道今天的事。我們暫時不說話。','電視沒有開，但新聞仍然在播。只播我的事。','我以為自己能替所有人受苦。醫師說先坐下。','有個聲音替我作決定。它不負責簽名。','我總覺得牆在聽。至少比上次的問卷有耐心。','這幾天有人在廣播我的念頭，收訊比我的手機好。'],
  anxiety:['我替明天擔心得很完整，明天卻從不道謝。','還沒出事，我已經把道歉的話準備好了。','心跳像有人敲門。奇怪的是，門一直沒有開。','我總覺得有事忘了。想起來以後，還有下一件。','檢查說沒有大問題。我連這句話也放心不下。','最壞的情況沒有來，但它每天都預約。'],
  depression:['星期一把我辭退了。星期二還要我準時起床。','我並沒有特別難過，只是好消息也走錯了窗口。','以前想去很多地方。現在連「以後」都嫌遠。','我把生活過得很整齊，像一張沒有人坐的床。','別人說日子會過去。它確實過去了，我沒有。','我不是不想做事。我像一直在等身體批准。'],
  checking:['我把門鎖好了。證人是我，所以不太可靠。','洗手的時候，我知道已經洗乾淨了。手不接受我的解釋。','一件事做完，還得再做一次，向自己證明剛才做過。','我每天檢查很多遍。錯誤沒有升職，我先累了。','我知道這個念頭沒有道理。它知道我知道。','我把所有東西放回原位，心裡還有一樣沒放好。'],
  mood:['我那幾天覺得自己能改變世界。帳單也這樣以為。','睡得很少，計畫很多。後來只剩下計畫的後果。','我以為自己找到了人生的捷徑，結果只是沒有煞車。','前陣子連沉默都嫌慢，現在連說明都費力。','我曾經替三個月後的自己接工作。那個人現在不接電話。','我不是每天都這樣。日曆沒有替我作證。'],
  memory:['我忘了剛才說到哪裡。希望不是同一個開頭。','記事本很清楚，拿著它的人不一定。','我認得回家的路，只是有時候路不認得我。','大家說我問過了。我想再聽一次也不算奢侈。'],
  ordinary:['我請假來看診。單位讓我證明自己確實需要請假。','大家都說要放輕鬆。我想知道那是哪一個按鍵。','最近一切都很正常。正常地累，正常地睡不好。','我照常吃飯、上班，像替自己辦理例行公事。','醫師問持續多久。我想了一下，好像一直在填這一欄。','我帶齊了證件，沒有帶齊精神。',"我的生活很規律地不聽話。",'我沒想通人生，但今天先把藥領了。','沒有人逼我來。大家只是輪流問我為什麼還不來。','我以為長大以後會比較明白。現在只是比較會簽名。','最近的情緒像候診椅。有人坐過，沒有留下什麼。','我把症狀寫在紙上了，免得它到這裡又不承認。']
 };
 function decorate(c,seed){
  const social=root.PatientSocial||(typeof require==='function'?require('./patient-social.js'):null);social?.decorate(c,seed);
  c.doctor=c.doctor||DOCTORS[hash(seed,c.id,'doctor')%DOCTORS.length];
  for(const k of ['extra','note','presentIllness'])if(typeof c[k]==='string')c[k]=c[k].replace(/陳醫師|陈医师/g,c.doctor);
  if(c.issue==='identity'){const all=Object.values(POOLS).flatMap(p=>p.names),wrong=all[hash(seed,c.id,'identity-mismatch')%all.length];c.rxName=wrong===c.name?all[(all.indexOf(wrong)+1)%all.length]:wrong;c.extra='檔案姓名：'+c.name+'；單據姓名：'+c.rxName;c.note='調配單姓名：'+c.rxName+'。請核對身份。'}else delete c.rxName;
  if(c.fox){if(c.foxRetry){c.quote='這次我帶了上次那六個袋子。折痕已經分開了。';c.story='他把上次的回執壓在桌角，仍然逐一攤開六個紙袋。'}const story=root.Narrative||(typeof require==='function'?require('./narrative.js'):null);story?.redact(c);return c}
  if(hash(seed,c.id,'voice-style')%100<70){const d=c.diagnosis||'',key=/精神分裂|精神病|妄想|幻覺/.test(d)?'psychosis':/強迫/.test(d)?'checking':/雙相|躁/.test(d)?'mood':/抑鬱|憂鬱/.test(d)?'depression':/失眠|睡眠/.test(d)?'sleep':/焦慮|恐慌/.test(d)?'anxiety':/失智|認知|記憶/.test(d)?'memory':'ordinary',pool=voices[key];c.quote=pool[hash(seed,c.id,'voice')%pool.length];c.chiefComplaint='自述：「'+c.quote+'」'}
  return c;
 }
 function assign(s,keepThrough=-1){
  const used=new Set(s.patients.slice(0,keepThrough+1).map(p=>p.name)),bags={};
  for(const [gender,offset]of [['男',0],['女',1]])bags[gender]=shuffle(Object.values(POOLS).flatMap(p=>p.names.filter((_,i)=>i%2===offset).map(name=>({name,region:p.region}))).filter(p=>!used.has(p.name)),hash(s.seed,'unique-roster',gender));
  s.signatureVersion=1;
  for(let i=0;i<s.patients.length;i++){const p=s.patients[i];if(i>keepThrough&&!p.fox){const next=bags[p.gender].pop();if(!next)throw Error('NPC name pool exhausted');p.name=next.name;p.region=next.region;p.npcId='NPC-'+String(i+1).padStart(4,'0');used.add(p.name)}if(i>keepThrough||!p.doctor)p.doctor=signatureFor(s.seed,i);if(!p.npcId)p.npcId=p.fox?'NPC-FOX':'NPC-'+p.id;decorate(p,s.seed)}s.rosterVersion=1;
 }
 function onSettle(s,record,stock){
  const patient=s.patients.find(p=>p.id===record.patientId);if(!patient?.fox)return false;
  const f=s.foxChallenge=s.foxChallenge||{attempts:0,retryIndex:null};f.attempts=Math.min(2,Math.max(f.attempts,patient.foxRetry?2:1));
  if(patient.foxRetry||record.assessment.safe||f.retryIndex!==null||f.attempts>=2)return false;
  const first=s.patients[37],earliest=Math.max(first?Math.floor(37/6)+1:7,s.chapter+(s.cursor>0||s.phase==='playing'?1:0)),days=Array.from({length:Math.max(0,27-earliest)},(_,i)=>earliest+i);if(!days.length)return false;
  const chapter=days[hash(s.seed,'fox-second-chance',record.id)%days.length],index=chapter*6,old=s.patients[index];
  s.patients[index]={...copy(first),id:old.id,doctor:old.doctor,foxRetry:true,foxAttempt:2,adaptive:undefined};decorate(s.patients[index],s.seed);f.retryIndex=index;f.retryDay=chapter+1;return true;
 }
 function upgrade(s){const active=s.chapter*6+s.cursor+(s.phase==='playing'?0:-1);if(s.signatureVersion!==1){for(let i=Math.max(0,active+1);i<s.patients.length;i++)s.patients[i].doctor=signatureFor(s.seed,i);s.signatureVersion=1;}if(s.rosterVersion!==1)assign(s,Math.min(s.patients.length-1,active));if(!s.foxChallenge){s.foxChallenge={attempts:0,retryIndex:null};const first=s.records.find(r=>r.patientId===s.patients[37]?.id);if(first)onSettle(s,first,s.stockCatalog||[])}return s}
 const api={POOLS,DOCTORS,SIGNATURE_ORDER,SIGNATURE_STAGES,signaturePool,signatureFor,voices,decorate,assign,onSettle,upgrade};root.NPCs=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
