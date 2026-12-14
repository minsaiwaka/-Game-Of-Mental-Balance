(function(root){
 'use strict';
 const $=s=>document.querySelector(s),esc=GameUI.esc;let latestScene=null;
 function mount(content,footer,label){
  const page=$('#ending-screen');$('#modal').close();for(const id of ['game','title-screen','exit-screen','final-night'])$('#'+id).hidden=true;page.hidden=false;
  page.innerHTML='<header class="ending-page-header"><span>臨港精神衛生中心 <b>／ 07號窗口</b></span><span>'+esc(label)+'　'+GameUI.dateRange()+'</span></header>'+content+'<footer class="ending-page-footer">'+footer+'</footer>';
  page.querySelector('h1')?.focus({preventScroll:true});
 }
 function story({id,ending,paragraphs,seed,onStats,onRecords,onTitle}){
  latestScene={id,seed};
  mount('<div class="ending-page-body"><figure class="ending-page-scene"><div class="ending-picture"><canvas id="ending-canvas" width="720" height="290" aria-label="'+esc(ending.title)+'像素結局畫面"></canvas></div><figcaption><span>ENDING / '+esc(id.toUpperCase())+'</span><span>精神配平師</span></figcaption></figure><article class="ending-page-story"><p class="ending-page-kicker">交 班 歸 檔</p><h1 class="ending-title" tabindex="-1">'+esc(ending.title)+'</h1><p class="ending-page-subtitle">'+esc(ending.subtitle)+'</p><div class="ending-narrative">'+paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</div></article></div>',
   '<button id="ending-log">值班記錄</button><button id="ending-stats" class="end-primary">交班統計 →</button><button id="ending-title">返回標題</button>','終頁');
  PixelArt.ending($('#ending-canvas'),id,seed);$('#ending-stats').onclick=onStats;$('#ending-log').onclick=onRecords;$('#ending-title').onclick=onTitle;
 }
 function statistics({ending,employee,chapters,metrics,stats,averagePressure,selfScores,onBack,onTitle}){
  const fmt=n=>Number(n).toFixed(2).replace(/\.00$/,''),accuracy=(metrics.exact+metrics.validRefers)/Math.max(1,metrics.handled)*100;
  const cards=[[chapters+'/28','完成班次'],[metrics.helped,'好轉回訪'],[fmt(accuracy)+'%','正確處置'],[fmt(stats.h)+'%','幸福感'],[fmt(stats.m)+'%','道德值'],[fmt(averagePressure)+'%','平均班內壓力峰值']];if(selfScores)cards.push([fmt(selfScores.work),'患者工作評估'],[fmt(selfScores.self),'自身處置評估'],[fmt(selfScores.total),'綜合歸檔評估']);
  mount('<div class="ending-statistics"><div class="ending-stats-title"><span>值 班 檔 案</span><h1 tabindex="-1">'+esc(ending.title)+' · 交班統計</h1></div><div class="ending-stats-body"><div class="ending-employee">'+GameUI.badge(employee)+'<p>'+esc(employee?.issued||GameUI.date(0))+'　領證</p></div><div><div class="ending-metrics '+(selfScores?'with-self':'')+'">'+cards.map(([v,t])=>'<section><strong>'+esc(v)+'</strong><span>'+esc(t)+'</span></section>').join('')+'</div><div class="ending-counts"><span>已處理 '+metrics.handled+'份單據</span><span>強制交班 '+metrics.forcedDays+'次</span><span>主動復核 '+metrics.audits+'份</span></div></div></div></div>',
   '<button id="stats-ending">← 返回結局</button><button id="stats-title" class="end-primary">返回標題</button>','交班統計');
  GameUI.paintBadges($('#ending-screen'));$('#stats-ending').onclick=onBack;$('#stats-title').onclick=onTitle;
 }
 function repaint(){const canvas=$('#ending-canvas');if(canvas&&latestScene&&!$('#ending-screen').hidden)PixelArt.ending(canvas,latestScene.id,latestScene.seed)}
 root.addEventListener?.('nextartready',repaint);
 root.addEventListener?.('depthready',repaint);
 root.EndingScreen={story,statistics};
})(window);
