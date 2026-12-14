(function(root){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const person=(value,fallback='值班員')=>value?'<span data-l10n-keep>'+esc(value)+'</span>':esc(fallback);
 function signature(c){return{doctor:String(c?.doctor||'').trim()||'—',status:c?.issue==='signature'?'簽名：________':'已簽名'}}
 function form(p){const n=p.name||'',f=p.form||'',d=p.dosageForm||'',er=/緩釋|\b(?:ER|SR|XR)\b|extended/i.test(n+' '+p.enLabel+' '+p.releaseType),ec=/腸溶|delayed/i.test(n+' '+p.enLabel+' '+p.releaseType);if(/濃縮/.test(n))return'口服濃縮液';if(/顆粒/.test(n))return'顆粒劑';if(/液|bottle|oral-vial|liquid/.test(n+' '+f)||d==='solution')return'口服液';if(/膠囊|capsule/.test(n+' '+d))return ec?'腸溶膠囊':er?'緩釋膠囊':'膠囊';return er?'緩釋片':ec?'腸溶片':'普通片';}
 function badge(employee,compact=false){if(!employee)return'';return '<article class="employee-badge '+(compact?'compact':'')+'"><div class="badge-band">'+esc(IdentityArt.EMPLOYER)+'</div><div class="badge-person"><canvas width="128" height="160" data-employee="'+esc(JSON.stringify(employee.parts))+'" aria-label="員工肖像"></canvas><div><small>藥劑科 · 07號窗口</small><h3>'+person(employee.name)+'</h3><p>'+esc(employee.number)+'</p><span>員 工 證</span></div></div></article>'}
 function paintBadges(scope=document){scope.querySelectorAll('[data-employee]').forEach(c=>{try{IDPortrait.paint(c,JSON.parse(c.dataset.employee))}catch{}})}
 const MANUAL=[
 {title:'領證與交班',text:['共有20個存檔欄位，標題頁或暫停選單可開啟「存檔／讀檔」。將目前進度存入其他欄位，即可保留不同時間點；讀取後，該欄成為目前自動保存的位置。員工證、成就、托盤、勾選與倒數一併保存。','前27班的每張單據最多接診時間：日班45秒，夜班30秒。放大檔案與查看包裝不會停表。從暫停選單開啟的手冊、資料室與記錄，會保持暫停。','暫停後，藥櫃停在原來的位置。可以讀藥典，不能趁交班在櫃內翻找下一盒藥。回到值班後，順序與捲動位置均沿用。']},
 {title:'先核對誰，再核對藥',text:['左邊是患者檔案，右邊是醫院會診單。點紙頭或向下拉即可抽出；空白處按空格可一次展開兩份。按1、2先抽出對應單據，再按一次放大。名字、過敏記錄、附件及簽名都要核對，勾選三項後才發藥。','藥名相同，也要看規格與劑型。25mg的片劑不是50mg的片劑，緩釋片也不是口服液。托盤按盒、瓶或其他封裝件數計算，不在這裡替患者換算吞服量。','左鍵拿一件，托盤的減號放回一件。右鍵看完整標籤。每次關櫃再開，位置都會重新安排；這座櫃子沒有替你記住昨天。']},
 {title:'退回聯怎麼填',text:['身份對不上、過敏記錄衝突、監測附件缺少、醫師未簽名、單據過期、藥名或數量不清，都可以退回會診。選擇一個與眼前資料相符的理由，再提交。','退回不是替醫師改單，也不會把托盤裡的藥一起發出去。正確退回保留治療銜接；理由不符同樣會留下記錄。','倒數結束後，單據交由其他窗口接手。不要把一次延誤稱為事故已經發生，也不要把轉交稱為事情已經解決。回訪稍後會來。']},
 {title:'三個數字',text:['幸福感、壓力與道德值會緩慢起伏，範圍0至85%。三者節奏不同，壓力也會回落。調配和回訪仍會改變數值，等待不能抹去差錯。','狀態穩定、連續正確時，下一份單據可能更複雜，藥櫃內的相近規格也更多。壓力偏高或接連出錯時會緩和。正在處理的單據不會中途改寫。','兩位患者之間可以換氣。每班一次，幸福感−4、壓力−8。壓力到82%必須交班；若同時幸福感或道德值低於10%，本輪值守中止。下一班壓力回到50%，其餘數值緩慢恢復。']},
 {title:'空下來的窗口',text:['單據收存後，兩張紙先留白。鈴聲響起，下一位才走到玻璃前。這幾秒不算在患者的倒數裡；你的壓力也不會因為畫面換了就消失。','前27班每班最多接診六位。可以提前交班，餘下患者由同事接手。休息有用，但所有工作都交給別人，最後一份報告也會看得出來。','日班與夜班各算一天，共28章；第28章改為獨立會診，不再接普通單據。每份單據七天後收到回訪。最後一班結束，餘下回信一次彙整，沒有第29天的值班。']},
 {title:'回信與歸檔',text:['回訪會記下好轉、未明顯變化，或需要再評估的情況。七天不足以概括一個人的病程；一次正確發藥也不保證康復。','最後的統計會看前27班的覆蓋、核對質量、回訪，以及你在終夜如何處理自己的單據。幸福感高不會抵消錯誤，道德值高也不會替另一扇窗口值班。','藥品名稱與標籤保留資料來源；病例、員工、回訪及結局為虛構。這本手冊管遊戲裡的窗口，不管現實中的處方。']}
 ];
 const CALENDAR_ZONE='Asia/Shanghai';let calendarStart=new Date().toISOString();
 const calendarFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:CALENDAR_ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 function timestamp(value){if(typeof value!=='string'&&typeof value!=='number')return NaN;const n=typeof value==='number'?value:Date.parse(value);return Number.isFinite(n)&&Number.isFinite(new Date(n).getTime())?n:NaN;}
 function setCalendar(campaign,fallback,now=Date.now()){let ms=timestamp(campaign?.startedAt);if(!Number.isFinite(ms))ms=timestamp(fallback);if(!Number.isFinite(ms))ms=timestamp(now);if(!Number.isFinite(ms))ms=Date.now();calendarStart=new Date(ms).toISOString();if(campaign&&typeof campaign==='object')campaign.startedAt=calendarStart;return calendarStart;}
 function calendarParts(){return Object.fromEntries(calendarFormatter.formatToParts(new Date(calendarStart)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));}
 function date(chapter=0){const p=calendarParts(),offset=Number.isFinite(Number(chapter))?Math.trunc(Number(chapter)):0,d=new Date(Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day)+offset));return String(d.getUTCFullYear()).slice(-2)+'.'+String(d.getUTCMonth()+1).padStart(2,'0')+'.'+String(d.getUTCDate()).padStart(2,'0');}
 function startTime(){const p=calendarParts();return p.year.slice(-2)+'.'+p.month+'.'+p.day+' '+p.hour+':'+p.minute;}
 const api={esc,person,signature,form,badge,paintBadges,MANUAL,date,setCalendar,startTime,dateRange:startTime,CALENDAR_ZONE};root.GameUI=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
