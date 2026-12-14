(function(root){
 'use strict';
 const VERSION=1,COUNT=7,ui=root.GameUI||(typeof require==='function'?require('./ui-library.js'):null);
 const copy={
  'zh-Hant':{eyebrow:'07號窗口 · 入職手冊',band:'臨港精神衛生中心 · 藥劑科',title:'07號窗口',text:["臨港精神衛生中心，07號取藥窗口。接下二十八班，日夜輪替。","值班簿放在抽屜裡。翻開就是上一位的字。"],previous:'上一頁',next:'下一頁',read:'翻開手冊',finish:'開始第一班',review:'合上手冊'},
  en:{eyebrow:'Window 07 / Staff handbook',band:'Lingang Mental Health Centre / Pharmacy',title:'Window 07',text:["Lingang Mental Health Centre, dispensing window 07. Twenty-eight shifts, alternating day and night.","The handover book is in the drawer. It opens on the last clerk’s handwriting."],previous:'Previous',next:'Next',read:'Open handbook',finish:'Begin first shift',review:'Close handbook'},
  ja:{eyebrow:'07番窓口 / 着任の手引き',band:'臨港精神衛生センター / 薬剤科',title:'07番窓口',text:["臨港精神衛生センター、07番受薬窓口。昼夜交互に二十八勤務。","引き継ぎ簿は引き出しにある。開くと前の担当者の字。"],previous:'前の頁',next:'次の頁',read:'手引きを開く',finish:'最初の勤務へ',review:'手引きを閉じる'}
 };
 let session=null;
 function locale(value){return Object.hasOwn(copy,value)?value:'zh-Hant'}
 function actualProgress(s){return Boolean(s.ending||s.chapter>0||s.cursor>0||s.records?.length||s.chapters?.length||s.finalNight||s.metrics?.handled>0||['playing','receipt','transition','chapterEnd','selfNight','ending'].includes(s.phase))}
 function required(s){if(!s||typeof s!=='object'||s.ending)return false;const item=s.onboarding;if(item?.version===VERSION)return item.complete!==true;return !actualProgress(s)}
 function prepare(s){if(s.onboarding?.version!==VERSION)s.onboarding={version:VERSION,page:0,complete:false};const item=s.onboarding;item.page=Math.max(0,Math.min(COUNT-1,Number.isInteger(item.page)?item.page:0));item.complete=item.complete===true;return item}
 function pages(lang='zh-Hant',translate=root.L10n?.text){lang=locale(lang);const first=copy[lang],tr=t=>lang==='zh-Hant'?t:typeof translate==='function'?translate(t,lang):t;return [{title:first.title,text:[...first.text]},...ui.MANUAL.map(p=>({title:tr(p.title),text:p.text.map(tr)}))]}
 function exercise(lang,translate){
  const label=text=>ui.esc(lang==='zh-Hant'?text:translate?.(text,lang)||text);
  return '<details class="onboarding-practice"><summary>'+label('抽單練習')+'</summary><button type="button" id="practice-pull" class="secondary" aria-expanded="false" aria-controls="practice-desk">'+label('抽出練習單')+' ↓</button><div id="practice-desk" hidden><p>'+label('練習單')+' · '+label('甲號封裝')+' × 1</p><button type="button" class="secondary" id="practice-take">'+label('甲號封裝')+' ＋</button><output id="practice-count" aria-live="polite">× 0</output><button type="button" class="secondary" id="practice-return" aria-label="'+label('放回')+'" disabled>−</button></div></details>';
 }
 function bindExercise(){
  const document=root.document,pull=document?.querySelector('#practice-pull');
  if(!pull)return;
  const desk=document.querySelector('#practice-desk'),take=document.querySelector('#practice-take'),back=document.querySelector('#practice-return'),count=document.querySelector('#practice-count');
  let quantity=0;
  function set(n){quantity=n;count.textContent='× '+n;back.disabled=!n;take.disabled=n>=3}
  pull.onclick=()=>{desk.hidden=false;pull.setAttribute('aria-expanded','true');pull.hidden=true;root.MusicDirector?.playEffect('paper');take.focus?.()};
  take.onclick=()=>{if(quantity<3){set(quantity+1);root.MusicDirector?.playEffect('take');if(take.disabled)back.focus?.()}};
  back.onclick=()=>{if(quantity>0){set(quantity-1);root.MusicDirector?.playEffect('return');if(back.disabled)take.focus?.()}};
 }
 function html(page,lang='zh-Hant',review=false,translate=root.L10n?.text){lang=locale(lang);const t=copy[lang],all=pages(lang,translate),p=all[page],esc=ui.esc;return '<article class="onboarding-sheet" id="onboarding" data-l10n-keep><div class="onboarding-heading"><span>'+esc(t.band)+'</span><span>'+String(page+1).padStart(2,'0')+' / '+String(all.length).padStart(2,'0')+'</span></div><h2>'+esc(p.title)+'</h2><div class="onboarding-copy">'+p.text.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>'+(page===2?exercise(lang,translate):'')+'<nav class="onboarding-actions"><button type="button" class="secondary" id="onboarding-prev" '+(page===0?'disabled':'')+'>'+esc(t.previous)+'</button><button type="button" class="primary" id="onboarding-next">'+esc(page===COUNT-1?(review?t.review:t.finish):page===0?t.read:t.next)+' →</button></nav></article>'}
 function currentPage(){return session.review?session.page:prepare(session.state).page}
 function render(){if(!session)return;const lang=locale(session.getLocale()),page=currentPage(),t=copy[lang];session.open(html(page,lang,session.review,session.translate),t.eyebrow,'onboarding');const prev=root.document?.querySelector('#onboarding-prev'),next=root.document?.querySelector('#onboarding-next');if(prev)prev.onclick=previous;if(next){next.onclick=page===COUNT-1?complete:advance;next.focus?.()}if(page===2)bindExercise()}
 function show(options){if(!options?.state||typeof options.open!=='function'||typeof options.onFinish!=='function')throw Error('Onboarding requires state, open and onFinish');session={state:options.state,open:options.open,persist:options.persist||(()=>{}),onFinish:options.onFinish,getLocale:options.getLocale||(()=>root.L10n?.locale||'zh-Hant'),translate:options.translate||root.L10n?.text,review:Boolean(options.review),page:0};if(!session.review){prepare(session.state);session.persist()}render();return true}
 function advance(){if(!session)return false;const page=currentPage();if(page>=COUNT-1)return false;if(session.review)session.page++;else{session.state.onboarding.page++;session.persist()}render();return true}
 function previous(){if(!session)return false;const page=currentPage();if(page<=0)return false;if(session.review)session.page--;else{session.state.onboarding.page--;session.persist()}render();return true}
 function complete(){if(!session||currentPage()!==COUNT-1)return false;const done=session;if(!done.review){const item=prepare(done.state);item.complete=true;done.persist()}session=null;done.onFinish();return true}
 function suspend(){session=null}
 function active(){return Boolean(session)}
 root.addEventListener?.('languagechange',()=>{if(session&&root.document?.querySelector('#onboarding'))render()});
 const api={VERSION,COUNT,required,prepare,pages,html,show,advance,previous,complete,suspend,active};root.Onboarding=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
