const fs=require('fs'),base='outputs/精神配平師-0.15.0/',edit=(file,find,put)=>{let s=fs.readFileSync(base+file,'utf8');if(!s.includes(find))throw Error('Missing '+file+' '+find.slice(0,60));fs.writeFileSync(base+file,s.replace(find,put))};
edit('dist/npc.js'," const voices={",` const SIGNATURE_ORDER=['Sigmund Freud','Jacques Lacan','隋伯禮','Haibara Ai','神宮寺寂雷','卯之花烈','犬飼堇','翠玉靈','Jane'];
 const SIGNATURE_STAGES=[[0,9],[6,6],[12,4],[18,3],[22,2],[25,1]];
 function signaturePool(chapter){if(chapter>=27)return['王文傑'];const phase=SIGNATURE_STAGES.filter(([at])=>chapter>=at).at(-1)||SIGNATURE_STAGES[0];return SIGNATURE_ORDER.slice(-phase[1])}
 function signatureFor(seed,index){const chapter=Math.floor(index/6),pool=signaturePool(chapter);if(chapter>=27)return pool[0];if(index===2)return'Sigmund Freud';const at=(SIGNATURE_STAGES.filter(([n])=>chapter>=n).at(-1)||[0])[0],local=index-at*6;return shuffle(pool,hash(seed,'signature-stage',at,Math.floor(local/pool.length)))[local%pool.length]}
 const voices={`);
edit('dist/npc.js',"  const doctors=Array.from({length:Math.ceil(s.patients.length/9)},(_,i)=>shuffle(DOCTORS,hash(s.seed,'doctor-deck',i))).flat();","  s.signatureVersion=1;");
edit('dist/npc.js',"if(!p.doctor)p.doctor=doctors[i];","if(i>keepThrough||!p.doctor)p.doctor=signatureFor(s.seed,i);");
edit('dist/npc.js',"function upgrade(s){const active=s.chapter*6+s.cursor+(s.phase==='playing'?0:-1);","function upgrade(s){const active=s.chapter*6+s.cursor+(s.phase==='playing'?0:-1);if(s.signatureVersion!==1){for(let i=Math.max(0,active+1);i<s.patients.length;i++)s.patients[i].doctor=signatureFor(s.seed,i);s.signatureVersion=1;}");
edit('dist/npc.js',"const api={POOLS,DOCTORS,voices,","const api={POOLS,DOCTORS,SIGNATURE_ORDER,SIGNATURE_STAGES,signaturePool,signatureFor,voices,");
edit('dist/campaign.js'," function resolve(s,r,content){",` function followupRoll(seed,id,tag){let x=hash(seed,id,tag,'v15');x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);return((x^(x>>>16))>>>0)/4294967296}
 function resolve(s,r,content){`);
edit('dist/campaign.js',"roll(s.seed,r.patientId,'correction')","followupRoll(s.seed,r.patientId,'correction')");
edit('dist/campaign.js',"  const good=clamp(Math.min(.94-bad,.86-.15*effective),.08,.92);",`  const snap=r.snapshot||s.stats,support=clamp(.4*(snap.h||0)/85+.35*(snap.m||0)/85+.25*(1-(snap.p||0)/85),0,1);
  const good=clamp(Math.min(.98-bad,.44+.10*support-.12*effective),.05,.53);`);
edit('dist/campaign.js',"roll(s.seed,r.patientId,'outcome')","followupRoll(s.seed,r.patientId,'outcome')");
edit('dist/campaign.js',"roll(s.seed,r.patientId,'rare-review')","followupRoll(s.seed,r.patientId,'rare-review')");
edit('dist/campaign.js',"probabilityModel:'fictional_balance_v0.5'","probabilityModel:'fictional_balance_v0.15'");
edit('dist/campaign.js',"s.metrics.helped>=90&&s.metrics.reportsRead>=14","s.metrics.helped>=60&&s.metrics.reportsRead>=14");
edit('dist/campaign.js',"const api={CAP:B.CAP,","const api={followupRoll,CAP:B.CAP,");
edit('dist/balance.js',"s.metrics.helped>=100&&s.metrics.seriousAttributed===0","s.metrics.helped>=60&&s.metrics.seriousAttributed===0");
console.log('Installed shrinking signature roster and rare100 followup model; ordinary endings need60 positive returns.');