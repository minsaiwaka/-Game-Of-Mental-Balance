const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'../outputs/night-window'),file=path.join(root,'dist/story-content.js'),box={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),box);const t=box.window.STORY_CONTENT;
const retained=t.achievements.filter(a=>!a.id.startsWith('end'));
const extra=[
 ['endSpring','達成「春風等閒」結局。','flower'],['endNight','達成「良夜」結局。','end-night'],['endWine','達成「永生之酒」結局。','end-wine'],['endWorm','達成「蠹」結局。','end-worm'],['endBone','達成「噬心入骨」結局。','fracture'],['endFog','達成隱藏結局。','fog'],
 ['fox','第7天第二位患者王文傑持四份診斷證明，10秒內正確完成六種分袋藥品交接。','fox'],['fullRest','完成全部28班，期間從未因壓力達90%被強制交班。','full-rest'],['composure','累計5次在壓力至少80%時正確處理單據。','composure'],['breath7','在7個不同班次使用換氣，消耗幸福感以降低壓力。','breath'],['audit30','對30份不同單據完成主動複核。','audit']
];
t.achievements=retained.concat(extra.map(([id,description,icon],i)=>({id,title:id==='fox'?'狐狸怎麼叫？':'成就 '+String(i+22).padStart(2,'0'),description,icon,pendingName:id!=='fox'}))).map((a,i)=>({...a,number:i+1}));
t.endings={
 spring:{title:'春風等閒',subtitle:'把本來可以避免的錯誤，留在窗口裡。',paragraphs:['最後一批回訪送到。多數患者仍在治療，也有幾個人回到了原來的作息。沒有哪一封信使用「奇蹟」二字，這讓報告可靠了些。','你把交班簿寫完，沒有借走下一班的力氣。幸福並未成為考核欄目；今天，它恰好可以帶出門。','走廊的窗開了一條縫。清潔員讓你抬一下腳，你照做。春風等閒，地還是要拖。']},
 night:{title:'良夜',subtitle:'沒有全做對，仍留下了可以接下去的一班。',paragraphs:['回訪裡有好轉，也有反覆。差異單據已補齊，仍在追蹤的名字被抄到交接簿上。你沒有把未完成的事寫成完成。','有幾次你不得不提前離開窗口。其他人接了班，第二天你又回來。這份工作並不只靠你，承認這一點花了不少時間。','夜燈熄掉一半。你把員工證放進口袋，發現外套裡還有一張沒用過的紙巾。這一夜尚可。']},
 wine:{title:'永生之酒',subtitle:'報表平整，杯底也平整。',paragraphs:['你已經很擅長結束一張單據。多一盒、少一盒，或者把應當退回的問題交給下一班；只要窗口繼續叫號，工作就像正在完成。','回訪有自己的算法。幸福感保持在合宜的位置，醫療團隊卻多了幾頁需要重新核對的記錄。你為每一頁都找到過理由。','桌上那杯茶早已冷透。你又添了一點熱水。味道不會回來，杯子仍可以裝滿。']},
 worm:{title:'蠹',subtitle:'沒有被撕掉的紙，也會慢慢失去用途。',paragraphs:['你保存了規則。需要核對的地方依次蓋章，該退回的單據也都退了回去。未接診的患者由別人接手，回信則逐漸只剩標題。','這不是一份錯藥事故的總結。只是窗口一次次提前關上，有些工作始終沒有輪到你做；也有些信，你已經不想知道後文。','檔案櫃關得很嚴。抽屜內傳來細小的聲音，你以為是木材熱脹冷縮。維修單上確實可以這樣填。']},
 bone:{title:'噬心入骨',subtitle:'交班可以中止值守，不能改寫上一張單據。',paragraphs:['窗口終於停止叫號。壓力、疲憊和留下的調配差異，被放到了同一張桌上。這一次，院方要求逐項複核。','同事接手了尚未處理的患者。已發出的藥品進入追蹤程序，需要聯絡的人仍需聯絡。你留下原始記錄，接受事件審查和支持。','玻璃沒有替誰承擔過錯。你坐在它後面，第一次沒有急著把下一頁翻過去。']},
 fog:{title:'無人簽收',subtitle:'員工證仍然有效。你選擇不再續簽。',paragraphs:['全部回訪已讀。你認得那些頭像，也知道哪些人還在等待下一次評估。你完成了交接，沒有把離開寫成患者的結局。','員工證從窗口退了進去。接收人那一欄暫時空著，因為人事科還沒上班。這是制度留給你的最後一點黑色幽默。','你站到了玻璃外面。那裡比想像中冷，走廊也沒有忽然明亮。下一班會來，你先去吃早餐。']}
};
fs.writeFileSync(file,'window.STORY_CONTENT = '+JSON.stringify(t,null,2)+';\n');
const rows=t.achievements.map(a=>'| '+String(a.number).padStart(2,'0')+' | '+a.description+' | '+(a.pendingName?'待命名':a.title)+' |').join('\n');
fs.writeFileSync(path.join(root,'../精神配平師-32項成就待命名.md'),'# 32項成就條件\n\n01–21沿用先前名稱；22–27及29–32等待你命名，28使用你指定的「狐狸怎麼叫？」。如要重命名舊項，直接提供編號和新名稱即可。未解鎖內容在遊戲中仍嚴格顯示？。\n\n| 編號 | 條件 | 名稱 |\n|---|---|---|\n'+rows+'\n');
console.log('32 achievements and six endings authored;10 titles await user naming.');
