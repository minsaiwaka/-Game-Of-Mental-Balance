'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../outputs/精神配平師-0.13.0');
function edit(file,a,b){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');if(!s.includes(a))throw Error(file+' missing '+a.slice(0,70));fs.writeFileSync(p,s.replace(a,b))}
edit('verify-campaign.cjs',"assert.ok(c.presentIllness.includes('不代表同時服用'))", "assert.ok(c.note.includes('不得自行合併服用'));assert.equal(c.gender,'？？？');assert.equal(c.age,'？？？')");
edit('dist/campaign.js',"const {action,tray={},checks=[],elapsed=0,reason=null}=options;", "let {action,tray={},checks=[],elapsed=0,reason=null}=options;");
edit('dist/campaign.js',"B.syncOrder(s,Math.min(elapsed,limit(s)));", "elapsed=Math.max(elapsed,s.balance?.orderId===c.id?s.balance.orderMs:0);B.syncOrder(s,Math.min(elapsed,limit(s)));");
edit('dist/campaign.js',"const charged=Math.min(limit(s),elapsed+3000)", "const charged=Math.min(limit(s),Math.max(elapsed,s.balance?.orderId===c.id?s.balance.orderMs:0)+3000)");
edit('dist/app.js',"Math.floor(Date.now()/130)%10", "C.PER");edit('dist/app.js',"Math.floor(Date.now()/90)%10", "C.PER");
edit('dist/app.js',"esc(T.shiftNotes[s.chapter])+'</p>'+shiftFocus()", "esc(GameUI.date(s.chapter))+'</p>'");
const style=path.join(root,'dist/narrative.css');fs.appendFileSync(style,'\n#stage .medicine>b,#stage .medicine>small{display:none}\n#stage .medicine{min-height:136px;justify-content:center;padding:8px 4px}\n#stage .medicine .package-thumb{height:124px;width:100%;object-fit:contain}\n#modal .shift-note{font-size:19px;line-height:1.6;padding:15px 0}\n');
