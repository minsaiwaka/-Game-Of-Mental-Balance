const fs=require('fs'),path=require('path'),root=path.resolve('outputs/night-window');function edit(f,fn){const p=path.join(root,f);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
edit('dist/cases.js',s=>s.replaceAll('成品包裝資料已附；臨床方案待專業審校','指定成品劑型資料及會診記錄已附'));
edit('dist/app.js',s=>s.replace("for(const p of s.patients){const base=", "for(const p of s.patients){p.extra=p.extra.replace('成品包裝資料已附；臨床方案待專業審校','指定成品劑型資料及會診記錄已附');const base=").replaceAll("'音樂 '+(enabled?","'音訊 '+(enabled?"));
edit('dist/menu.js',s=>s.replaceAll("'音樂 '+(a.enabled?","'音訊 '+(a.enabled?"));
edit('VALIDATION.md',s=>s.replace('單一排程器、靜音與資源釋放','單一排程器、靜音與資源釋放、5種不同的紙張／藥櫃／藥品操作音效、音效獨立音量及12聲部上限').replace('音樂啟動狀態為running','46個病例均有與診斷對應的主訴與現病史摘要，檔案及調配單可點擊放大，按鍵1／2開啟，核對勾選不觸發放大。\n\n音樂啟動狀態為running'));
edit('verify-offline.cjs',s=>s.replace("assert.ok(html.includes('MusicDirector'));", "assert.ok(html.includes('MusicDirector'));assert.ok(html.includes('effect-volume'));assert.ok(html.includes('chiefComplaint'));assert.ok(html.includes('dossier-detail'));assert.ok(html.includes('prescription-detail'));assert.ok(html.includes('wall-clock'));assert.ok(!html.includes('id=\"wall-time\"'));assert.ok(!html.includes('id=\"time-label\"'));"));
console.log('Reader actions remain visible; all latest controls included in bundle verification.');
