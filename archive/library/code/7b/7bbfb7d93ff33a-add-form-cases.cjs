const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),p=path.join(__dirname,'../outputs/night-window/dist/cases.js'),s={window:{}};vm.runInNewContext(fs.readFileSync(p,'utf8'),s);const cases=s.window.CASES;
const entries=[
 ['risperidone','n05ax08-oral-solution','利培酮口服液','瓶',null,'同一成分可以有不同劑型。口服液濃度與片劑規格的標示方式不同，不得只看藥名就忽略劑型。'],
 ['sertraline','n06ab06-oral-concentrate','舍曲林口服濃縮液','瓶','unclear','這份藥品是需按原標籤處理的口服濃縮液，不能當普通口服液直接飲用。本關只演示封裝藥品核對，不操作稀釋與給藥。'],
 ['valproic acid','n03ag01-oral-solution','丙戊酸口服液（鈉鹽形式）','瓶',null,'標籤的250 mg / 5 mL是按丙戊酸計的濃度；不能當成鈉鹽質量，也不代表患者每次服用5 mL。'],
 ['tcm-anshen-bunao','tcm-anshen-bunao','安神補腦液','瓶',null,'中成藥也有明確的成分、標籤和注意事項。本關只核對已確認的成品藥單，不把廠家功能描述當作個體療效保證。'],
 ['tcm-wuling','tcm-wuling','烏靈膠囊','盒',null,'烏靈膠囊來源標示為烏靈菌粉製劑。每粒裝0.33 g是製劑裝量，不等於某一個單一活性化合物的含量。'],
 ['tcm-shugan-jieyu','tcm-shugan-jieyu','舒肝解鬱膠囊','盒','signature','中成藥不能簡單等同於沒有風險。缺少醫師簽名的單據，仍按本遊戲流程退回核驗。'],
 ['tcm-tianmeng','tcm-tianmeng','甜夢口服液','瓶',null,'每支10 mL表示成品裝量，不是自動生成的服用量。中成藥的配方與規格必須按具體產品說明書核對。'],
 ['risperidone','n05ax08-oral-solution','利培酮口服液','瓶',null,'片劑和口服液即使成分相同，也不是本關可以互相替代的包裝。必須核對調配單上的劑型與規格。']
];
for(let i=0;i<entries.length;i++){const [inn,id,name,unit,issue,learning]=entries[i];cases.push({id:'C'+String(25+i).padStart(3,'0'),name:'待生成',age:29+i*3,gender:i%2?'男':'女',visit:'複診',diagnosis:'醫師已確認的調配單 · 劑型核對教學',allergy:'未報告藥物過敏',extra:'成品包裝資料已附；臨床方案待專業審校',story:'單據和藥品清單被整齊放在透明資料袋中。',quote:'請幫我再核對一下劑型和標籤。',rx:[{inn,key:(inn.startsWith('tcm-')?id:inn)+'@'+id,qty:1,...(issue==='unclear'?{unclear:true}:{})}],note:issue==='unclear'?'包裝數量欄不清，請聯絡開單方。':issue==='signature'?'醫師簽名欄空白。':'指定包裝：'+name+'。僅按單核對，不做劑型替換。',issue,learning,reply:'藥品形式在清單裡，請按醫師已核對的單據處理。',thanks:'謝謝，我把資料一起收好。'})}
fs.writeFileSync(p,'window.CASES = '+JSON.stringify(cases,null,2)+';\n');
