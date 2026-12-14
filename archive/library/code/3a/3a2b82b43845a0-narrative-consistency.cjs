const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),p=path.join(__dirname,'../outputs/night-window/dist/story-content.js'),ctx={window:{}};vm.runInNewContext(fs.readFileSync(p,'utf8'),ctx);const t=ctx.window.STORY_CONTENT;
const extra=[
 ['N37','沒有立刻明亮起來','醫療團隊在回訪中記錄到，患者的低落仍在持續。原有調配資料核對一致；症狀變化仍需結合病程、環境和後續治療評估。',['naturalCourse','symptoms']],
 ['N38','重新安排的複診','患者在一週內感到不適，已由原醫療團隊重新評估耐受情況。本次沒有發現藥房調配偏差，不適不能簡單歸因於某個人。',['naturalCourse','physical']],
 ['N39','緩慢的一週','睡眠和情緒尚未穩定，家屬多陪了一段時間。醫院已安排後續聯繫；按單調配並不能保證每個人的短期病程相同。',['naturalCourse','sleep']],
 ['N40','仍需要支持','回訪時，患者說近日更難應付日常事務。團隊已加強支持並檢查其他可能因素；記錄中未見藥房差錯，仍需持續評估。',['naturalCourse','function']],
 ['N41','等待另一個窗口','轉交後的銜接花了比預想更久的時間，患者又聯絡了一次醫院。這次追蹤沒有推斷其實際服藥情況，團隊正在補上聯絡。',['handoverDelay','continuity']],
 ['N42','沒有接通的電話','後續窗口一度沒有聯絡上患者，回訪安排因此延後。這是流程需要追蹤的缺口，並不是患者已遭受某種特定藥物傷害的證明。',['handoverDelay','continuity']],
 ['N43','多跑了一趟','患者又回到醫院確認領藥流程，為此請了一次假。相關窗口已重新協調，醫療情況仍交由團隊評估，沒有把等待直接等同於病情惡化。',['handoverDelay','work']]
];for(const[id,title,text,tags]of extra)if(!t.negative.some(x=>x.id===id))t.negative.push({id,title,text,tags,severity:'moderate'});
fs.writeFileSync(p,'window.STORY_CONTENT = '+JSON.stringify(t,null,2)+';\n');
