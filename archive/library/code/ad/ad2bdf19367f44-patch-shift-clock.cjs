const fs=require('node:fs'),path=require('node:path');const root=path.join(__dirname,'../outputs/night-window');
let app=fs.readFileSync(path.join(root,'dist/app.js'),'utf8');
app=app.replace(' function tick(){const r=remaining(),sec='," function wallClock(){const clock=C.shiftClock(s,remaining());for(const id of ['time-label','wall-time']){const node=$('#'+id);node.textContent=clock.text;node.title=(clock.rolledOver?'已跨午夜，仍屬本章。':'')+'每有效操作1秒，值班時鐘前進1分鐘；暫停時停表。';node.setAttribute('aria-label','值班時鐘 '+clock.text+(clock.rolledOver?'，已跨午夜':'オ').replace('オ',''))}}\n function tick(){wallClock();const r=remaining(),sec=");
app=app.replace("$('#time-label').textContent=phase==='日'?'09:00':'21:00';$('#wall-time').textContent=phase==='日'?'09:00':'21:00';","wallClock();");
app=app.replace('function stats(){for(', 'function stats(){wallClock();for(');
app=app.replace('可提前收班，服務覆蓋率也會留下記錄。</p>',"可提前收班，服務覆蓋率也會留下記錄。<br>值班時鐘：'+(night?'21:00':'09:00')+'起，每有效操作1秒前進1分鐘；暫停時停表。</p>");
fs.writeFileSync(path.join(root,'dist/app.js'),app);
const file=path.join(root,'verify-campaign.cjs');let test=fs.readFileSync(file,'utf8');test=test.replace("console.log('Campaign verification complete: '",`test('shift clock advances active time, persists across receipts and reloads, pauses and wraps midnight without changing days',()=>{
 const s=make(77);assert.equal(C.shiftClock(s).text,'09:00');C.enter(s);s.timer.remaining=45000;assert.equal(C.shiftClock(s).text,'09:15');assert.equal(C.shiftClock(s,44999).text,'09:15');const snapshot=JSON.stringify(s);assert.equal(C.shiftClock(JSON.parse(snapshot)).text,'09:15');assert.equal(JSON.stringify(s),snapshot);
 const c=C.patient(s);C.settle(s,c,{action:'dispense',tray:exact(c),checks:check,elapsed:15000},T,stock);assert.equal(C.shiftClock(s).text,'09:15');C.afterReceipt(s);assert.equal(C.shiftClock(s).text,'09:15');assert.equal(C.shiftClock(s,55000).text,'09:20');C.finishChapter(s);C.startChapter(s,T);assert.equal(C.shiftClock(s).text,'21:00');
 s.records.push({chapter:1,elapsed:60000},{chapter:1,elapsed:60000},{chapter:1,elapsed:60000});assert.equal(C.shiftClock(s).text,'00:00');assert.equal(C.shiftClock(s).rolledOver,true);assert.equal(s.day,2);C.enter(s);assert.equal(C.shiftClock(s,57000).text,'00:03');assert.equal(C.shiftClock(s,57000).text,'00:03');assert.equal(s.day,2);
});\nconsole.log('Campaign verification complete: '`);fs.writeFileSync(file,test);
console.log('Active shift clock integrated.');
