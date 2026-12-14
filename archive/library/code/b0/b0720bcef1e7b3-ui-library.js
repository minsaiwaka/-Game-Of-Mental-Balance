(function(root){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const person=(value,fallback='值班員')=>value?'<span data-l10n-keep>'+esc(value)+'</span>':esc(fallback);
 function signature(c){return{doctor:String(c?.doctor||'').trim()||'—',status:c?.issue==='signature'?'簽名：________':'已簽名'}}
 function form(p){const n=p.name||'',f=p.form||'',d=p.dosageForm||'',er=/緩釋|\b(?:ER|SR|XR)\b|extended/i.test(n+' '+p.enLabel+' '+p.releaseType),ec=/腸溶|delayed/i.test(n+' '+p.enLabel+' '+p.releaseType);if(/濃縮/.test(n))return'口服濃縮液';if(/顆粒/.test(n))return'顆粒劑';if(/液|bottle|oral-vial|liquid/.test(n+' '+f)||d==='solution')return'口服液';if(/膠囊|capsule/.test(n+' '+d))return ec?'腸溶膠囊':er?'緩釋膠囊':'膠囊';return er?'緩釋片':ec?'腸溶片':'普通片';}
 function paintTray(items,tray,lookup,{doseLabel,final=false}={}){
  const scroll=items.scrollTop||0,lang=root.L10n?.locale||'zh-Hant';
  const removeAttr=final?'data-self-remove':'data-remove';
  items.innerHTML=Object.entries(tray).map(([key,count])=>{
   const pack=lookup(key),name=pack?.name||key;
   const image=pack&&(root.PackageArt?.url(pack)||pack.image);
   const spec=pack?(doseLabel?doseLabel(pack):[pack.strengthLabel,form(pack)].filter(Boolean).join(' · ')):'';
   const localizedName=root.L10n?.text(name,lang)||name;
   const back=lang==='en'?'Put back one: '+localizedName:lang==='ja'?localizedName+'を一つ戻す':'放回一件'+localizedName;
   return '<div class="tray-chip">'+(image?'<img class="tray-pack-thumb" src="'+esc(image)+'" alt="" draggable="false">':'')+
    '<span class="tray-item-name"><span>'+esc(name)+'</span><small>'+esc(spec)+'</small></span>'+
    '<b>×'+count+'</b><button type="button" '+removeAttr+'="'+esc(key)+'" aria-label="'+esc(back)+'">−</button></div>';
  }).join('')||'<span class="empty-tray">空</span>';
  items.scrollTop=scroll;
 }
 function badge(employee,compact=false){if(!employee)return'';return '<article class="employee-badge '+(compact?'compact':'')+'"><div class="badge-band">'+esc(IdentityArt.EMPLOYER)+'</div><div class="badge-person"><canvas width="128" height="160" data-employee="'+esc(JSON.stringify(employee.parts))+'" aria-label="員工肖像"></canvas><div><small>藥劑科 · 07號窗口</small><h3>'+person(employee.name)+'</h3><p>'+esc(employee.number)+'</p><span>員 工 證</span></div></div></article>'}
 function paintBadges(scope=document){scope.querySelectorAll('[data-employee]').forEach(c=>{try{IDPortrait.paint(c,JSON.parse(c.dataset.employee))}catch{}})}
 const MANUAL=[
  {"title":"領證與交班","text":["最多保存20份進度。當前欄位自動保存；暫停時可另存。","日班45秒，夜班30秒。打開單據或包裝仍計時。"]},
  {"title":"核對與配發","text":["患者到窗時，兩份單據會直接展開。按1或2，或點「詳細」放大。","左鍵取一件，右鍵看標籤，托盤的減號放回。重新開櫃會換位置。","確認姓名、規格、件數與三項核對欄，再發藥。"]},
  {"title":"退回會診","text":["遇到姓名不符、過敏衝突、缺附件、缺簽名、過期或規格不清，按R選擇退回原因。","倒數歸零時，由其他窗口接手。"]},
  {"title":"值班狀態","text":["三項數值在0–85%間波動。壓力到82%須交班，次班回到50%。","換氣每班一次：幸福感−4，壓力−8。交班時若幸福感或道德值低於10%，本輪中止。"]},
  {"title":"班次","text":["日、夜各算一班。前27班各有六位患者，可提前交班。","第28班為終夜。"]},
  {"title":"回訪與資料","text":["七班後收回訪。終夜後收齊餘件。","病例與回訪為虛構。藥品資料來源見藥物資料室。"]}
 ];
 const CALENDAR_ZONE='Asia/Shanghai';let calendarStart=new Date().toISOString();
 const calendarFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:CALENDAR_ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 function timestamp(value){if(typeof value!=='string'&&typeof value!=='number')return NaN;const n=typeof value==='number'?value:Date.parse(value);return Number.isFinite(n)&&Number.isFinite(new Date(n).getTime())?n:NaN;}
 function setCalendar(campaign,fallback,now=Date.now()){let ms=timestamp(campaign?.startedAt);if(!Number.isFinite(ms))ms=timestamp(fallback);if(!Number.isFinite(ms))ms=timestamp(now);if(!Number.isFinite(ms))ms=Date.now();calendarStart=new Date(ms).toISOString();if(campaign&&typeof campaign==='object')campaign.startedAt=calendarStart;return calendarStart;}
 function calendarParts(){return Object.fromEntries(calendarFormatter.formatToParts(new Date(calendarStart)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));}
 function date(chapter=0){const p=calendarParts(),offset=Number.isFinite(Number(chapter))?Math.trunc(Number(chapter)):0,d=new Date(Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day)+offset));return String(d.getUTCFullYear()).slice(-2)+'.'+String(d.getUTCMonth()+1).padStart(2,'0')+'.'+String(d.getUTCDate()).padStart(2,'0');}
 function startTime(){const p=calendarParts();return p.year.slice(-2)+'.'+p.month+'.'+p.day+' '+p.hour+':'+p.minute;}
 const api={esc,person,signature,form,paintTray,badge,paintBadges,MANUAL,date,setCalendar,startTime,dateRange:startTime,CALENDAR_ZONE};root.GameUI=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
