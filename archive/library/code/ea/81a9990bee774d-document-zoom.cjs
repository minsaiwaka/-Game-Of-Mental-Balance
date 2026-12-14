const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../outputs/night-window');function edit(f,fn){const p=path.join(root,f);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
edit('dist/index.html',s=>s.replace('<div class="paper-tab">左側遞入 / 就診檔案</div>','<div class="paper-tab"><span>左側遞入 / 就診檔案</span><button type="button" id="dossier-detail" class="paper-detail" aria-label="放大患者檔案（按鍵1）">詳細 ↗ <kbd>1</kbd></button></div>').replace('<div class="paper-tab">窗口遞入 / 醫院會診單</div>','<div class="paper-tab"><span>窗口遞入 / 醫院會診單</span><button type="button" id="prescription-detail" class="paper-detail" aria-label="放大藥品調配單（按鍵2）">詳細 ↗ <kbd>2</kbd></button></div>'));
const func=` function documentDetails(kind){
  if(s.phase!=='playing'||s.ending)return;
  const c=C.patient(s),dossier=kind==='dossier',rows=dossier?[['會診記錄',c.diagnosis],['過敏記錄',c.allergy],['附帶資料',c.extra],['窗口記錄',c.story]]:[['單據姓名',c.rxName||c.name],['有效日期',c.issue==='expired'?'已過有效期':'本日有效'],['醫師簽名',c.issue==='signature'?'簽名：________':'陳醫師 · 已電子簽名']];
  const fields='<dl class="document-fields">'+rows.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
  const rx=dossier?'':'<div class="document-rx">'+c.rx.map((r,i)=>{const p=bySku.get(r.key||r.inn);return '<div><span>'+String(i+1).padStart(2,'0')+'</span><section><b>'+esc(p?.name||r.inn)+'</b><small>'+esc(p?.enLabel||r.inn)+'</small><strong>'+esc(p?.strengthLabel||'規格待核對')+'</strong></section><span>'+(r.unclear?'___':r.qty)+' '+esc(p?.unit||'盒')+'</span></div>'}).join('')+'</div><p class="document-note">'+esc(c.note)+'</p>';
  open('<h2 class="modal-title">'+(dossier?'患者檔案':'藥品調配單')+' · 詳細</h2><p class="modal-intro">放大閱讀 ／ 倒數持續。核對標記與托盤保持原狀。</p><article class="document-large">'+(dossier?'<div class="document-person"><canvas id="detail-portrait" width="54" height="64" role="img" aria-label="當前患者像素頭像"></canvas><div><h3>'+esc(c.name)+'</h3><p>'+esc(c.gender+' / '+c.age+'歲 / '+c.region)+'</p><small>精神科 · 普通門診 ／ '+esc(c.id)+'</small></div></div>':'<p class="document-code">醫院會診單 ／ '+esc(c.id)+'</p>')+fields+rx+'<small class="document-foot">'+(dossier?'虛構病例。與工作臺顯示同一份檔案。':'封裝數量為遊戲單位；mg/片、mg/mL為標籤規格。')+'</small></article><div class="modal-actions"><button class="secondary" id="switch-document">'+(dossier?'查看藥品調配單':'查看患者檔案')+'</button><button class="primary" id="close-document">返回工作臺 →</button></div>','DOCUMENT / '+c.id,'info');
  if(dossier){const p=$('#detail-portrait'),ctx=p.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage($('#portrait'),0,0)}
  $('#switch-document').onclick=()=>documentDetails(dossier?'prescription':'dossier');$('#close-document').onclick=close;
 }
`;
edit('dist/app.js',s=>s.replace(' function guide(){',func+' function guide(){').replace('值班手冊 · 0.2','值班手冊 · 0.3').replace('按單、增加或減少封裝數量、退回會診，都會留下記錄。','按單、增加或減少封裝數量、退回會診，都會留下記錄。點擊單據或「詳細」放大閱讀；按鍵1開患者檔案，2開調配單，Esc返回。查看詳情不暫停。').replace(" $('#checklist').addEventListener",` for(const [id,kind] of [['dossier-detail','dossier'],['prescription-detail','prescription']])$('#'+id).onclick=()=>documentDetails(kind);
 for(const id of ['dossier','prescription'])$('#'+id).addEventListener('click',e=>{if(!e.target.closest('button,a,input,label,select'))documentDetails(id)});
 $('#checklist').addEventListener`).replace("if(e.key==='Enter')commit('dispense');","if(e.key==='Enter'&&['BUTTON','A'].includes(document.activeElement.tagName))return;if(e.key==='1'){e.preventDefault();documentDetails('dossier')}else if(e.key==='2'){e.preventDefault();documentDetails('prescription')}else if(e.key==='Enter')commit('dispense');"));
edit('dist/monochrome.css',s=>s+`\n/* Readable copies of the two papers; real checkboxes remain on the workbench. */
#stage .paper-tab{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
#stage .paper-tab>span{min-width:0;overflow-wrap:anywhere}
#stage .paper-detail{border:1px solid #000;background:#fff;color:#000;font-size:12px;padding:2px 7px;flex-shrink:0;line-height:1.4}
#stage .paper-detail kbd{font-size:11px;border:1px solid currentColor;padding:0 3px}
#stage .paper-detail:hover{background:#000;color:#fff}
#stage .paper{cursor:zoom-in}#stage .paper input,#stage .paper button,#stage .paper label{cursor:pointer}
#modal .document-large{border:2px solid #000;padding:24px 28px;font-size:24px;line-height:1.7;overflow-wrap:anywhere}
#modal .document-person{display:flex;align-items:center;gap:24px;padding-bottom:20px;border-bottom:2px solid #000}
#modal .document-person canvas{width:108px;height:128px;image-rendering:pixelated;flex-shrink:0;border:1px solid #000}
#modal .document-person>div{min-width:0}#modal .document-person h3{font-size:32px;font-weight:400;line-height:1.5}#modal .document-person p{font-size:22px}#modal .document-person small{font-size:17px}
#modal .document-fields{margin:18px 0}#modal .document-fields>div{display:grid;grid-template-columns:130px minmax(0,1fr);gap:20px;border-bottom:1px dotted #000;padding:13px 0}
#modal .document-fields dt{font-size:20px}#modal .document-fields dd{margin:0;min-width:0;font-size:24px;line-height:1.7}
#modal .document-rx>div{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:16px;align-items:center;border-bottom:1px solid #000;padding:18px 0}
#modal .document-rx section{min-width:0}#modal .document-rx b{display:block;font-size:30px;font-weight:400;line-height:1.5}#modal .document-rx small{display:block;font-size:18px}#modal .document-rx strong{display:block;font-size:25px;font-weight:400}#modal .document-rx>div>span:last-child{white-space:nowrap;font-size:26px}
#modal .document-note{font-size:23px;border-left:4px solid #000;padding:12px 16px;margin:18px 0}#modal .document-code,#modal .document-foot{display:block;font-size:16px;line-height:1.7}
`);
console.log('Both papers now have click-to-zoom, detail buttons and1/2 shortcuts.');
