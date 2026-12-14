from pathlib import Path
r=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.6')
def edit(rel,pairs):
 p=r/rel;s=p.read_text(encoding='utf-8')
 for a,b in pairs:
  assert a in s,(rel,a)
  s=s.replace(a,b)
 p.write_text(s,encoding='utf-8')
edit('dist/final-night.js',[("if(f.stage!=='reply'||!f.answers.length)return null;","if(!['reply','topics'].includes(f.stage)||!f.answers.length)return null;")])
edit('dist/index.html',[("<link rel=\"stylesheet\" href=\"ending-screen.css\">","<link rel=\"stylesheet\" href=\"ending-screen.css\"><link rel=\"stylesheet\" href=\"final-night.css\">"),("<script src=\"app.js\"></script>","<script src=\"final-night.js\"></script><script src=\"final-night-ui.js\"></script><script src=\"app.js\"></script>"),("<section id=\"ending-screen\"", "<section id=\"final-night\" hidden aria-label=\"終夜獨立章節\"></section><section id=\"ending-screen\"")])
edit('dist/menu.js',[("$('#ending-screen').hidden=true;Scene.pause(true)","$('#ending-screen').hidden=true;$('#final-night').hidden=true;Scene.pause(true)")])
edit('dist/campaign.js',[("if(s.ending)return s.ending==='candle'?'bone':s.ending;", "if(s.ending)return s.ending==='candle'?'bone':s.ending;\n  if(s.finalNight?.result&&root.FinalNight)return root.FinalNight.ending(s);")])
edit('dist/app.js',[
 ("if(s.chapter>=28)return finalReportCompletion();render();open('<div class=\"shift-intro", "if(s.chapter>=28)return finalReportCompletion();if(s.chapter===27)return finalNight();render();open('<div class=\"shift-intro"),
 ("if(C.hiddenEligible(s)&&!s.resignationConsidered)","if(C.hiddenEligible(s)&&(!s.finalNight||FinalNight.canResign(s))&&!s.resignationConsidered)"),
 ("function showEnding(){freeze();rawClose();paused=false;", "function showEnding(){freeze();rawClose();$('#final-night').hidden=true;paused=false;"),
 ("function start(){paused=false;if(s.ending)return showEnding();if(s.pendingBatch)return reportPanel();", "function start(){paused=false;if(s.ending)return showEnding();if(s.pendingBatch)return reportPanel();if(s.chapter===27)return finalNight();"),
 ("MusicDirector.setScene($('#game').hidden?'menu':audioScene());if($('#game').hidden)","MusicDirector.setScene(FinalNightUI.active()?'lastNight':$('#game').hidden?'menu':audioScene());if($('#game').hidden)"),
 (" function finalReportCompletion(){", " function finalNight(){freeze();rawClose();paused=false;FinalNightUI.show({state:s,stock,employee:profile.employee,save,title:()=>TitleMenu.show(),complete:()=>{unlock(C.finishChapter(s,false));s.chapters.at(-1).type='selfNight';unlock(C.beginFinalReport(s,T));save();if(s.pendingBatch)reportPanel();else finalReportCompletion()}})}\n function finalReportCompletion(){"),
])
edit('dist/app.js',[("const e=T.endings[id],paragraphs=", "const self=s.finalNight?.result;const selfNote=self?(self.action==='defer'?'你把自己的單據交回團隊核證。沒有自行服用，也沒有把看不清的內容當成已經看懂。':self.assessment.safe?(self.verified?'你重新查過記錄與規格，收存了一份與會診清單一致的封裝。回訪記錄也終於為你留了一欄。':'這份封裝恰好對上了會診單，核對依據卻沒有收齊。正確與確認過的正確，仍隔著一段距離。'):'自己的藥袋留下了調配差異。記錄已交回醫療團隊複核；本次封裝不代表已經服用，也不把這個錯誤寫成無可挽回的預言。'):null;const e=T.endings[id],paragraphs="),("EndingScreen.story({id,ending:e,paragraphs,seed:s.seed", "EndingScreen.story({id,ending:e,paragraphs:selfNote?[paragraphs[0],selfNote,paragraphs[2]]:paragraphs,seed:s.seed")])
edit('verify-offline.cjs',[("scripts.length,21", "scripts.length,23"),("21 parsed scripts", "23 parsed scripts")])
edit('verify-desktop.cjs',[("version0.5.0", "version0.6.0")])
print('Integrated final chapter, independent views, dual ending evaluation and resume routing.')
