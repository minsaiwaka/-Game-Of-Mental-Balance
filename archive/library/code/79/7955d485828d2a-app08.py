from pathlib import Path
root=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.8')
p=root/'dist/app.js';s=p.read_text(encoding='utf-8')
s=s.replace('const packages=PACKAGES,stock=', 'const B=Balance;\n const packages=PACKAGES,stock=',1)
s=s.replace("n.classList.add('visible');requestAnimationFrame(raiseAchievement)","n.classList.add('visible');MusicDirector.playEffect('achievement');requestAnimationFrame(raiseAchievement)")
s=s.replace("if(deadline!==null){s.timer.remaining=", "if(deadline!==null){B.syncOrder(s,C.limit(s)-remaining());s.timer.remaining=",1)
old="if(deadline!==null){s.timer.remaining=r;if(sec!==tick.last)"
new="if(deadline!==null){B.syncOrder(s,C.limit(s)-r);stats();if(s.stats.p>=C.FORCE){C.capacityStop(s);freeze();tray={};save();if(s.ending)showEnding();else endChapterPanel(true);return}s.timer.remaining=r;if(sec!==tick.last)"
assert old in s;s=s.replace(old,new)
s=s.replace("s.transition.remaining=Math.max(0,gapDeadline-Date.now());if(s.transition.remaining<=0)","s.transition.remaining=Math.max(0,gapDeadline-Date.now());B.syncGap(s,3200-s.transition.remaining);stats();if(s.transition.remaining<=0)")
s=s.replace("s.stats.p>=90","s.stats.p>=C.FORCE").replace('壓力已達90%','壓力已達82%').replace('壓力達90%','壓力達82%').replace('s.stats.p>=80','s.stats.p>=70')
s=s.replace("function canWork(){return !paused&&s.phase==='playing'&&!s.ending&&!busy}","function canWork(){return !paused&&s.phase==='playing'&&!s.ending&&!busy&&s.stats.p<C.FORCE}")
s=s.replace("const ordered=C.shuffle(stock,C.hash(s.seed,s.chapter,s.cursor,s.cabinetOpens,'cabinet'));", "const ordered=B.cabinet(s,stock,s.cabinetOpens);$('#shelf-caption').textContent=ordered.length+'款封裝';")
s=s.replace("'已電子簽名';$('#rx-note')", "c.doctor+' · 已簽名';$('#rx-note')")
s=s.replace("'陳醫師 · 已電子簽名'", "c.doctor+' · 已簽名'")
s=s.replace("if(result.blocked)return notify(result.message);freeze();", "if(result.blocked){if(result.capacity){freeze();tray={};save();if(s.ending)return showEnding();return endChapterPanel(true)}return notify(result.message)}freeze();")
s=s.replace("s.stats.m>=75?600", "s.stats.m>=65?600")
# The same locked final run cannot obtain an answer by going through title->slot history.
s=s.replace(' function showRecords(){'," function showRecords(){if(s.chapter===27&&s.finalNight&&!s.finalNight.result)return notify('本輪尚未歸檔。');")
s=s.replace("self.action==='defer'?'你把自己的單據交回團隊核證。沒有自行服用，也沒有把看不清的內容當成已經看懂。':self.assessment.safe?(self.verified?'你重新查過記錄與規格，收存了一份與會診清單一致的封裝。回訪記錄也終於為你留了一欄。':'這份封裝恰好對上了會診單，核對依據卻沒有收齊。正確與確認過的正確，仍隔著一段距離。')", "self.assessment.safe?(self.verified?'你按留下的劑量與記憶封好藥袋。過去的工作這一次沒有替別人填表，而是替你留下了幾個還記得的名字。':'劑量與件數相符，藥袋裡仍有陌生的名字。熟悉不是療效，陌生也不自動等於錯誤。')")
p.write_text(s,encoding='utf-8')
p=root/'dist/index.html';s=p.read_text(encoding='utf-8').replace('aria-valuemax="100"','aria-valuemax="85"');p.write_text(s,encoding='utf-8')
print('Realtime order/rest integration,82 handover,adaptive cabinet,doctor signatures and achievement chime wired.')
