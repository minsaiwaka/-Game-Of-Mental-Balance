from pathlib import Path
root=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.8')
p=root/'dist/final-night.js';s=p.read_text(encoding='utf-8')
start=s.index(' function init(');end=s.index(' function blackLines(',start)
s=s[:start]+r''' function dose(p){const clean=String(p?.strengthLabel||p?.strength||'').replace(/[（(][^）)]*[）)]/g,''),m=clean.match(/([\d.]+)\s*(mg|mcg|μg|µg|g|mL|ml|IU|%)(?:\s*\/\s*([\d.]+)?\s*(mL|ml|L))?/i);if(!m)return null;const value=Number(m[1]),unit=m[2].toLowerCase(),denom=m[4]?(Number(m[3]||1)*(m[4].toLowerCase()==='l'?1000:1)):null,factor=unit==='g'?1000:['mcg','μg','µg'].includes(unit)?.001:1,kind=unit==='ml'?'volume':unit==='iu'?'unit':unit==='%'?'percent':'mass',key=kind+':'+Number((value*factor/(denom||1)).toPrecision(8))+(denom?'/mL':'');return{label:value+' '+m[2]+(m[4]?' / '+(m[3]?m[3]+' ':'')+m[4]:''),key}}
 function init(s){if(s.finalNight){const f=s.finalNight;if(f.version!==2&&!f.result){f.version=2;f.read=[];f.clarified=false;if(f.rx)f.rx=f.rx.map(r=>{const d=dose({strength:r.strength||r.dose});return{key:r.key,inn:r.inn,qty:r.qty,dose:d?.label||'',doseKey:d?.key||''}})}return f}s.finalNight={version:2,stage:'black',line:0,answers:[],topic:null,reply:null,rx:null,tray:{},read:[],clarified:false,result:null};return s.finalNight}
''' +s[end:]
# Raw Python literal above is JavaScript: reduce regex escaping to its intended single slash.
s=s.replace(r'[\\d.]',r'[\d.]').replace(r'\\s',r'\s').replace(r'\\/',r'\/')
start=s.index(' function buildPrescription(');end=s.index(' function dispense(',start)
s=s[:start]+r''' function buildPrescription(s,stock){
  const f=init(s);if(f.rx)return f.rx;if(!['reply','topics'].includes(f.stage)||!f.answers.length)return null;
  const signature=f.answers.map(a=>a.topic+':'+a.choice).join('|'),safe=s.records.filter(r=>r.assessment.safe&&r.action==='dispense'),seen=new Set(),doses=new Set(),choices=[];
  const candidates=C.shuffle(safe,C.hash(s.seed,signature,'memory')).flatMap(r=>Object.keys(r.tray).map(key=>stock.find(p=>p.sku===key))).filter(Boolean);candidates.push(...C.shuffle(stock,C.hash(s.seed,signature,'self-fallback')));
  for(const p of candidates){const ingredient=p.ingredientId||p.id,d=dose(p);if(!d||seen.has(ingredient)||doses.has(d.key))continue;seen.add(ingredient);doses.add(d.key);choices.push({key:p.sku,inn:p.inn,qty:1,dose:d.label,doseKey:d.key});if(choices.length===2)break}
  if(choices.length!==2)throw Error('Two distinguishable strength rows are required');f.rx=choices;f.stage='prescription';return f.rx;
 }
 function read(){return false}
 function clarify(){return false}
 function code(){return''}
''' +s[end:]
start=s.index(' function finish(');end=s.index(' function finalizeChapter(',start)
s=s[:start]+r''' function inspectSelf(s,stock){const f=init(s),expected=f.rx.flatMap(r=>Array(r.qty).fill(r.doseKey)),remaining=expected.slice(),familiar=new Set(s.records.filter(r=>r.assessment.safe&&r.action==='dispense').flatMap(r=>Object.keys(r.tray)).map(k=>stock.find(p=>p.sku===k)).filter(Boolean).map(p=>p.ingredientId||p.id)),ingredients=[],selected=[];let wrong=0,known=0;for(const[key,n]of Object.entries(f.tray)){const p=stock.find(p=>p.sku===key);if(!p||!Number.isInteger(n)||n<1||n>9){wrong+=1;continue}for(let i=0;i<n;i++){const d=dose(p),index=remaining.indexOf(d?.key);if(index>=0)remaining.splice(index,1);else wrong++;const ingredient=p.ingredientId||p.id;ingredients.push(ingredient);selected.push(key);if(familiar.has(ingredient))known++}}const under=remaining.length,over=Math.max(0,selected.length-expected.length),duplicates=ingredients.length-new Set(ingredients).size,safe=!wrong&&!under&&!over&&!duplicates,familiarity=selected.length?known/selected.length:0;return{kind:safe?'memoryMatch':'selfDifference',safe,severity:C.clamp(wrong+under*.6+over*.4+duplicates,0,5),wrong,under,over,duplicates,form:0,strength:wrong,doseDistance:wrong,familiarity,matched:expected.length-under,expected:expected.length}}
 function finish(s,action,stock){const f=init(s);if(s.chapter!==27||f.result||f.stage!=='dispensing'||!f.rx||action!=='dispense')return null;const assessment=inspectSelf(s,stock),score=assessment.safe?70+30*assessment.familiarity:C.clamp(60-20*assessment.wrong-18*assessment.under-12*assessment.over-20*assessment.duplicates,0,69),before=copy(s.stats);C.balance.reward(s,assessment.safe?{h:2,m:1}:{h:-4-Math.min(6,assessment.severity*2),m:-2-Math.min(3,assessment.severity)});f.result={action,tray:copy(f.tray),assessment,verified:assessment.safe&&assessment.familiarity===1,familiarity:assessment.familiarity,score,answers:copy(f.answers),before,after:copy(s.stats),rules:'unaided-dose-and-memory-v2'};f.stage='complete';return f.result}
 function scores(s){return C.balance.evaluation(s)}
''' +s[end:]
start=s.index(' function canResign(');end=s.index(' const api=',start)
s=s[:start]+" function canResign(s){const r=s.finalNight?.result;return Boolean(r?.assessment.safe&&r.score>=80)}\n function ending(s){return C.balance.route(s,Boolean(s.finalNight?.result?.assessment.safe))}\n"+s[end:]
s=s.replace('topics,init,blackLines','topics,dose,inspectSelf,init,blackLines')
p.write_text(s,encoding='utf-8')
p=root/'dist/final-night-ui.js';s=p.read_text(encoding='utf-8');s=s.replace("const f=F.init(session.state);", "const f=F.init(session.state);f.doctor=f.doctor||NPCs.DOCTORS[Campaign.hash(session.state.seed,'self-doctor')%NPCs.DOCTORS.length];",1)
start=s.index(' function prescription(');end=s.index(' function render(){',start)
s=s[:start]+r''' function prescription(f){return '<article class="fn-paper"><div class="fn-paper-top">臨港精神衛生中心 / 會診後調配聯</div><h2>藥品調配單</h2><div class="fn-person"><span>'+esc(session.employee?.name||'值班員')+'</span><span>26.11.30</span></div>'+f.rx.map((r,i)=>'<section class="fn-rx"><b>0'+(i+1)+'</b><div><strong>？？？</strong><small>???</small><p>'+esc(r.dose)+'</p></div><span>× '+r.qty+'</span></section>').join('')+'<div class="fn-sign">'+esc(f.doctor||'')+' · 已簽名</div></article>'}
''' +s[end:]
s=s.replace("if(view?.type==='clue')return clueView(view.index);",'')
start=s.index("  if(f.stage==='prescription')");end=s.index("  if(f.stage==='dispensing')",start)
s=s[:start]+r'''  if(f.stage==='prescription'){host().innerHTML=header('終夜 · 調配聯')+'<main class="fn-prescription">'+prescription(f)+'<section class="fn-dialogue"><h2>姓名是你的。</h2><p class="fn-response">最後一張紙沒有遞過玻璃。它一直在你手裡。</p><div class="fn-choices"><button class="fn-primary" id="fn-self-start">回到窗口內側</button></div></section></main>';bindHeader();$('#fn-self-start').onclick=()=>change(()=>F.dispense(s));return}
''' +s[end:]
start=s.index(' function clueView(');end=s.index(' function renderStock(',start)
s=s[:start]+r''' function pharmacy(){host().innerHTML=header('終夜 · 窗口內側')+'<main class="fn-pharmacy"><section class="fn-own-order">'+prescription(session.state.finalNight)+'<p class="fn-quiet">窗口外沒有下一位。</p></section><section class="fn-stock"><div class="fn-stock-head"><h2>封裝架</h2></div><div class="fn-medicines" id="fn-medicines"></div><div class="fn-tray" id="fn-tray"></div><button class="fn-primary" id="fn-check-self">封袋 →</button></section></main>';bindHeader();$('#fn-check-self').onclick=()=>{view={type:'confirm'};render()};renderStock();renderTray()}
''' +s[end:]
start=s.index(' function renderStock(');end=s.index(' function renderTray(',start)
s=s[:start]+r''' function renderStock(){const stock=session.stock,ordered=Campaign.shuffle(stock,Campaign.hash(session.state.seed,'self-rack'));$('#fn-medicines').innerHTML=ordered.map(p=>'<button class="fn-medicine" data-self-sku="'+esc(p.sku)+'"><img src="'+esc(p.image)+'" alt="'+esc(p.name)+'"><b>'+esc(p.name)+'</b><span>'+esc(F.dose(p)?.label||'')+'</span></button>').join('');host().querySelectorAll('[data-self-sku]').forEach(b=>{b.oncontextmenu=e=>e.preventDefault();b.onclick=()=>{if(F.take(session.state,b.dataset.selfSku,stock)){MusicDirector.playEffect('take');session.save();renderTray()}}})}
''' +s[end:]
s=s.replace('esc(p.strengthLabel)','esc(F.dose(p)?.label||\'\')').replace("+' · '+esc(GameUI.form(p))+' × '","+' × '")
s=s.replace("clinic('<small>值班醫師</small>","clinic('<small>'+esc(f.doctor)+' / 值班醫師</small>")
p.write_text(s,encoding='utf-8')
# New unaided chapter makes three old assistance predicates obsolete. Names remain user-authored.
p=root/'dist/expanded-achievements.js';s=p.read_text(encoding='utf-8').replace('終夜暫緩自行調配，交由同事核對。','終夜在幸福感或道德值低於35，或壓力至少70時，獨立封存自己的藥袋。').replace('閱讀終夜調配聯對應的兩份索引記錄。','完成終夜會診，領到寫著自己姓名的調配聯。').replace('請會診室重新核證，補註可核對的品項碼。','在普通班次，對15份有疑點的單據先主動複核，再正確退回。').replace('終夜完成核證或完整查閱，並準確調配自己的藥袋。','終夜獨立完成劑量核對，所選兩種成分都曾由自己正確調配。')
s=s.replace("selfHandover:result?.action==='defer'", "selfHandover:Boolean(result&&result.action==='dispense'&&(result.before.h<35||result.before.m<35||result.before.p>=70))")
s=s.replace("selfReadBoth:Boolean(f?.rx?.length===2&&f.read.length===2)", "selfReadBoth:Boolean(f?.rx?.length===2)").replace("selfClarify:Boolean(f?.clarified)", "selfClarify:s.records.filter(r=>r.audited&&r.action==='refer'&&r.assessment.safe).length>=15")
p.write_text(s,encoding='utf-8')
print('Unaided final chapter:masked names,dose and quantity only,no clue/codes/form hints/delegation;multivalued dose-memory scoring.')
