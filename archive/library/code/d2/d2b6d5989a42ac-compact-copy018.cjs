'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const dir=path.resolve(__dirname,'../outputs/精神配平師-0.18.0/dist');
const manual=[
 [['領證與交班','Registration and handover','登録と引き継ぎ'],['最多保存20份進度。當前欄位自動保存；暫停時可另存。','Up to 20 saves. The active slot autosaves; pause to save a copy.','保存は20枠。使用中の枠に自動保存し、一時停止から別枠にも保存できる。'],['日班45秒，夜班30秒。打開單據或包裝仍計時。','45 seconds by day, 30 at night. The timer runs while inspecting papers and packages.','昼45秒、夜30秒。書類や包装を見ている間も計時する。']],
 [['取單與配發','Papers and packages','書類と交付'],['點紙頭，或向下拉。空格抽兩張。按1或2可抽出，再按放大。','Click or pull down on a paper tab. Space takes both. Press 1 or 2 to take a slip and again to enlarge it.','紙の見出しを押すか下へ引く。スペースで二枚。1か2で取り出し、もう一度で拡大。'],['左鍵取一件，右鍵看標籤，托盤的減號放回。重新開櫃會換位置。','Click to take one. Right-click for the label. Use the tray’s minus button to return one. The cabinet reshuffles on reopening.','左クリックで一つ取る。右クリックでラベル。トレーの−で戻す。棚を開け直すと配置が変わる。'],['確認姓名、規格、件數與三項核對欄，再發藥。','Check the name, strength, count and three verification fields before dispensing.','氏名、規格、個数と三つの照合欄を確認して交付する。']],
 [['退回會診','Return to consultation','診察へ差し戻し'],['遇到姓名不符、過敏衝突、缺附件、缺簽名、過期或規格不清，按R選擇退回原因。','For a name mismatch, allergy, missing attachment or signature, expiry or an unclear item, press R and select the reason.','氏名不一致、アレルギー、添付や署名の欠落、期限切れ、品目不明の場合はRで理由を選び差し戻す。'],['倒數歸零時，由其他窗口接手。','At zero, another window takes over.','残り時間がゼロになると別窓口へ引き継ぐ。']],
 [['值班狀態','Shift status','勤務状態'],['三項數值在0–85%間波動。壓力到82%須交班，次班回到50%。','The three meters vary from 0 to 85%. Handover at 82% stress; the next shift starts at 50%.','三つの値は0〜85%で変動。ストレス82%で交代し、次の勤務は50%から。'],['換氣每班一次：幸福感−4，壓力−8。交班時若幸福感或道德值低於10%，本輪中止。','One breather per shift: happiness −4, stress −8. At a forced handover, happiness or morality below 10% ends the run.','休息は各勤務に一度。幸福−4、ストレス−8。強制交代時に幸福か倫理が10%未満なら終了。']],
 [['班次','Shifts','勤務回数'],['日、夜各算一班。前27班各有六位患者，可提前交班。','Day and night are separate shifts. Each of the first 27 has six patients. Early handover is available.','昼と夜は別の勤務。最初の27勤務は各六人。早めに交代できる。'],['第28班為終夜。','Shift 28 is the final night.','第28勤務は終夜。']],
 [['回訪與資料','Follow-ups and sources','経過報告と資料'],['七班後收回訪。終夜後收齊餘件。','Follow-ups arrive seven shifts later. Remaining letters arrive after the final night.','七勤務後に経過報告が届く。残りは終夜後に届く。'],['病例與回訪為虛構。藥品資料來源見藥物資料室。','Cases and follow-ups are fictional. See the medicine archive for references.','症例と経過報告は架空。薬の出典は資料室に記載。']]
];
function edit(file,fn){const target=path.join(dir,file);fs.writeFileSync(target,fn(fs.readFileSync(target,'utf8')))}
edit('ui-library.js',s=>{
 const from=s.indexOf(' const MANUAL='),to=s.indexOf(' const CALENDAR_ZONE',from);
 assert.ok(to>from&&from>=0);
 const entries=manual.map(([title,...body])=>'  '+JSON.stringify({title:title[0],text:body.map(row=>row[0])}));
 return s.slice(0,from)+' const MANUAL=[\n'+entries.join(',\n')+'\n ];\n'+s.slice(to);
});
const extra=[
 ['複寫練習','Practice slip','練習票'],
 ['抽出練習單','Pull the practice slip','練習票を引き出す'],
 ['甲號封裝','Package A','包装A'],
 ['練習單','Practice slip','練習票'],
 ['收起練習單','Put away the slip','練習票をしまう'],
 ['轉交','Transferred','引き継ぎ']
];
edit('locale-data.js',s=>s+'\n'+[1,2].map((index)=>'Object.assign(window.LOCALE_DATA.'+['en','ja'][index-1]+','+JSON.stringify(Object.fromEntries(manual.flat().concat(extra).map(row=>[row[0],row[index]])))+');').join('\n')+'\n');
edit('onboarding.js',s=>s.replace(/text:\[.*?\],previous:/g,(match,index)=>{
 const start=s.lastIndexOf('\n',index),line=s.slice(start,index);
 const localized=line.includes("'zh-Hant'")?['臨港精神衛生中心，07號取藥窗口。接下二十八班，日夜輪替。','值班簿放在抽屜裡。翻開就是上一位的字。']:line.includes('en:')?['Lingang Mental Health Centre, dispensing window 07. Twenty-eight shifts, alternating day and night.','The handover book is in the drawer. It opens on the last clerk’s handwriting.']:['臨港精神衛生センター、07番受薬窓口。昼夜交互に二十八勤務。','引き継ぎ簿は引き出しにある。開くと前の担当者の字。'];
 return 'text:'+JSON.stringify(localized)+',previous:';
}));
