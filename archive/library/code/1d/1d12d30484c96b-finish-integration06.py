from pathlib import Path
r=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.6')
def edit(rel,pairs):
 p=r/rel;s=p.read_text(encoding='utf-8')
 for a,b in pairs:
  assert a in s,(rel,a)
  s=s.replace(a,b)
 p.write_text(s,encoding='utf-8')
edit('dist/ending-screen.js',[("['game','title-screen','exit-screen']","['game','title-screen','exit-screen','final-night']"),("averagePressure,onBack,onTitle}","averagePressure,selfScores,onBack,onTitle}"),("const cards=[[chapters+'/28'", "const cards=[[chapters+'/28'"),("[fmt(averagePressure)+'%','平均班內壓力峰值']];","[fmt(averagePressure)+'%','平均班內壓力峰值']];if(selfScores)cards.push([fmt(selfScores.work),'患者工作評估'],[fmt(selfScores.self),'自身處置評估'],[fmt(selfScores.total),'綜合歸檔評估']);"),("<div class=\"ending-metrics\">", "<div class=\"ending-metrics '+(selfScores?'with-self':'')+'\">")])
edit('dist/app.js',[("averagePressure,onBack:showEnding", "averagePressure,selfScores:s.finalNight?.result?FinalNight.scores(s):null,onBack:showEnding"),("{version:5,employee:profile.employee,seed:s.seed,stats:s.stats,metrics:s.metrics,records:s.records,chapters:s.chapters,ending:s.ending}","{version:6,employee:profile.employee,seed:s.seed,stats:s.stats,metrics:s.metrics,records:s.records,chapters:s.chapters,finalNight:s.finalNight||null,evaluation:s.finalNight?.result?FinalNight.scores(s):null,ending:s.ending}"),("chapters:s.chapters.length});", "chapters:s.chapters.length,self:s.finalNight?.result?{score:s.finalNight.result.score,action:s.finalNight.result.action}:null});")])
p=r/'dist/ending-screen.css';p.write_text(p.read_text(encoding='utf-8')+'\n#stage .ending-metrics.with-self>section{min-height:138px;padding:18px 20px;gap:9px}\n#stage .ending-metrics.with-self strong{font-size:40px}\n',encoding='utf-8')
edit('verify-all.cjs',[("'verify-ui-data.cjs'", "'verify-ui-data.cjs','verify-final-night.cjs'")])
print('Added self disposition to ending statistics, exports and run history.')
