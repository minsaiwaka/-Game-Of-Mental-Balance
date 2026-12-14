const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../outputs/night-window');
function edit(file,fn){const p=path.join(root,file);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
edit('dist/index.html',s=>s.replace('<span class="divider">│</span><span id="time-label">21:00</span>','').replace('<div class="scene-clock" id="wall-time">21:00</div>','<canvas class="scene-clock" id="wall-clock" width="96" height="96" role="img" aria-label="緩慢走動的像素指針鐘"></canvas>'));
edit('dist/app.js',s=>s.replace(/ function wallClock\(\)\{[^\n]+/,' function wallClock(){PixelArt.clock($(\'#wall-clock\'),C.shiftClock(s,remaining()).preciseMinutes)}').replace("<br>值班時鐘：'+(night?'21:00':'09:00')+'起，現實1分鐘＝遊戲6分鐘；暫停時停表。日班在18:00前結束。",'<br>牆上的指針慢慢走動。暫停時，它也停下。'));
edit('VALIDATION.md',s=>s.replace('新增值班時鐘驗證：','新增值班時鐘驗證（只顯示像素指針，不顯示數字時間）：'));
edit('FORMULAS-0.3.md',s=>s.replace('`遊戲分鐘＝floor(本章已提交有效毫秒＋當前單據有效毫秒)×6/60000`，實作取整範圍為整個比值。','`經過遊戲分鐘＝(本章已提交有效毫秒＋當前單據有效毫秒)×6/60000`。界面只畫無數字像素指針，使用小數角度緩慢走動。'));
edit('campaign-metadata.cjs',s=>s.replace("shiftClock:{realMinuteToGameMinutes:6,","shiftClock:{display:'pixel_analog_hands_without_numerals',realMinuteToGameMinutes:6,"));
edit('verify-art.cjs',s=>s.replace("const report=JSON.parse",`const clockHashes=[540,543.5,570,1260].map(t=>{const cv=canvas(96,96);env.window.PixelArt.clock(cv,t);return checkBinary(cv)});assert.equal(new Set(clockHashes).size,3);assert.notEqual(clockHashes[0],clockHashes[1]);assert.notEqual(clockHashes[1],clockHashes[2]);assert.equal(clockHashes[0],clockHashes[3]);
const report=JSON.parse`).replace("four unique binary endings; '","four unique binary endings; binary analog clock hands; '"));
console.log('Numeric shift time removed; original pixel analog wall clock installed.');
