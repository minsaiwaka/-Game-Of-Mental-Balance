(function(root){
 'use strict';
 let session=null,bookSession=null;
 const N=()=>root.Narrative,D=()=>root.NarrativeContent,L=()=>root.L10n?.locale||'zh-Hant',esc=v=>root.GameUI.esc(v),ui=key=>D().ui[key]?.[L()]||key;
 function label(chapter){if(chapter>=28)return L()==='en'?'Final handover':L()==='ja'?'最終引き継ぎ':'交班歸檔';const n=Math.floor(chapter/2)+1;return L()==='en'?(chapter%2?'Night ':'Day ')+n:L()==='ja'?'第'+n+(chapter%2?'夜':'日'):'第'+n+(chapter%2?'夜':'日')}
 function questionPortrait(canvas){if(!canvas)return;const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,128,160);c.fillStyle='#000';c.fillRect(0,0,128,2);c.fillRect(0,158,128,2);c.fillRect(0,0,2,160);c.fillRect(126,0,2,160);c.font='20px BestTenDOT,ArkPixel,FusionPixel,monospace';c.textAlign='center';c.fillText('？？？',64,86);c.textAlign='left'}
 function seal(canvas,broken){const c=canvas.getContext('2d');canvas.width=96;canvas.height=64;c.fillStyle='#fff';c.fillRect(0,0,96,64);c.fillStyle='#000';for(let y=6;y<59;y++)for(let x=20;x<77;x++){const dx=x-48,dy=y-32,r=dx*dx+dy*dy;if(r>=23*23&&r<=25*25&&!(broken&&dy>18&&Math.abs(dx)<6))c.fillRect(x,y,1,1)}const digits=[['01110','11011','11011','11011','11011','11011','01110'],['11111','00011','00010','00110','00100','01100','01100']];digits.forEach((rows,n)=>rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')c.fillRect(35+n*14+x*2,25+y*2,2,2)})))}
 function frame(s,content,kind='narrative'){
  session.open('<section class="story-sheet'+(content.includes('class="story-comparison"')?' story-comparison-sheet':'')+'" data-l10n-keep>'+content+'</section>',label(s.chapter),kind);
  const modal=document.getElementById('modal');modal.classList.toggle('story-night',s.chapter%2===1||s.chapter>=28);modal.classList.add('story-modal');
 }
 function common(){document.getElementById('story-title')?.addEventListener('click',()=>session.title());document.getElementById('story-options')?.addEventListener('click',()=>root.TitleMenu.settings());document.getElementById('story-slots')?.addEventListener('click',()=>root.TitleMenu.slots())}
 function nav(){return '<nav class="story-navigation"><button id="story-options" class="secondary">'+ui('options')+'</button><button id="story-slots" class="secondary">'+ui('save')+'</button><button id="story-title" class="secondary">'+ui('title')+'</button></nav>'}
 function show(options){session=options;const s=session.state,n=N().init(s);N().begin(s,s.chapter===28);if(!n.active)return session.done();if(n.active.view==='document')return documentView(n.active.documentId,true);if(n.active.view==='book')return bookView(true);if(n.active.view==='journal')return journalView(true);if(n.active.view==='comparison')return comparisonView(n.active.comparisonId,true);render()}
 function render(){
  const s=session.state,n=N().init(s),ev=N().event(s),page=N().page(s,session.employee,L());if(!page)return session.done();const actor=n.cast[page.speaker];
  const last=n.active.page===ev.pages.length-1,choose=last&&ev.choices&&!page.response;
  const speaker=actor?(root.L10n?.patientName(actor.name)||actor.name):ui(page.speaker),portrait=page.speaker==='narrator'?'':'<aside class="story-speaker"><canvas id="story-portrait" width="128" height="160"></canvas><span>'+esc(speaker)+'</span><small>'+esc(actor?ui(page.speaker):'')+'</small></aside>';
  const actions=choose?'<div class="story-choices">'+ev.choices.map(c=>'<button class="secondary" data-story-choice="'+c.kind+'"><span>'+esc(N().text(c.label,s,session.employee,L()))+'</span></button>').join('')+'</div>':'<button id="story-next" class="primary">'+ui('next')+' →</button>';
  frame(s,'<header class="story-heading"><span>'+esc(page.title)+'</span><small>'+String(page.page).padStart(2,'0')+' / '+String(page.total).padStart(2,'0')+'</small></header><div class="story-body '+(portrait?'with-speaker':'')+'">'+portrait+'<div class="story-prose">'+page.text.split('\n\n').map(v=>'<p>'+esc(v)+'</p>').join('')+'</div></div><div class="story-papers">'+(ev.documents||[]).map(id=>'<button data-story-document="'+id+'" class="secondary">'+esc(N().text(D().documents[id].title,s,session.employee,L()))+'</button>').join('')+comparisonButtons(s,ev.documents||[])+'<button id="story-book" class="secondary">'+ui('book')+'</button></div><footer class="story-actions">'+actions+'</footer>'+nav());
  if(portrait){const c=document.getElementById('story-portrait');if(page.speaker==='wang')questionPortrait(c);else root.Scene.drawPortrait(c,actor.avatar)}
  document.getElementById('story-next')?.addEventListener('click',()=>{page.response?N().complete(s):N().next(s);session.save();n.active?render():session.done()});
  document.querySelectorAll('[data-story-choice]').forEach(b=>b.onclick=()=>{const r=N().choose(s,b.dataset.storyChoice);if(r){session.save();render()}});
  document.querySelectorAll('[data-story-document]').forEach(b=>b.onclick=()=>{n.active.view='document';n.active.documentId=b.dataset.storyDocument;documentView(b.dataset.storyDocument,true)});
  document.getElementById('story-book').onclick=()=>{n.active.view='book';session.save();bookView(true)};bindComparisons(true);common();
 }
 function documentView(id,inScene){
  const s=session.state,n=N().init(s);N().openEvidence(s,id);session.save();const doc=N().evidence(s,id,session.employee,L());if(!doc)return inScene?render():bookView(false);
  const r=doc.duplicate,archive=id==='copy',action=r?(archive?r.claimed:r.action):null;
  const items=r&&!archive&&id==='origin'?Object.entries(r.tray).map(([key,count])=>{const p=root.PACKAGES.find(p=>p.sku===key);return '<p class="story-packed">'+esc(root.L10n?.text(p?.name||key)||p?.name||key)+' · '+esc(root.L10n?.text(p?.strengthLabel||'')||p?.strengthLabel||'')+' ×'+count+'</p>'}).join(''):'';
  const slips=r?'<dl class="story-document-fields"><div><dt>ID</dt><dd>'+esc(r.patientId)+' / '+esc(r.recordId)+'</dd></div><div><dt>'+esc(L()==='en'?'Name':L()==='ja'?'氏名':'姓名')+'</dt><dd>'+esc(root.L10n?.patientName(r.name)||r.name)+'</dd></div><div><dt>'+esc(L()==='en'?'Disposition':L()==='ja'?'処置':'處置')+'</dt><dd>'+esc(ui(action))+'</dd></div></dl>'+items:(['origin','copy'].includes(id)?'<p>'+ui('empty')+'</p>':'');
  const plain=['roster','shopping','worker-update','sample-paper'].includes(id),stamps=plain?'':'<div class="story-stamps"><canvas id="story-seal" aria-label="07" width="96" height="64"></canvas>'+(id==='seal-test'?'<canvas id="story-spare-seal" aria-label="07" width="96" height="64"></canvas>':'')+'</div>';
  frame(s,'<article class="story-document"><small>'+esc(doc.source)+'</small><h2>'+esc(doc.title)+'</h2>'+slips+doc.paragraphs.map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')+stamps+'</article><footer class="story-actions"><button id="story-document-back" class="primary">'+ui('back')+'</button></footer>',inScene?'narrative':'narrative-book');
  if(!plain){seal(document.getElementById('story-seal'),!['copy','unamended','retained'].includes(id));if(id==='seal-test')seal(document.getElementById('story-spare-seal'),false)}
  document.getElementById('story-document-back').onclick=()=>{if(inScene){n.active.view=null;session.save();render()}else bookView(false)};
 }
 function bookView(inScene){
  const s=session.state,n=N().init(s),ids=Object.keys(n.evidence).filter(id=>D().documents[id]);
  frame(s,'<header class="story-heading"><span>'+ui('book')+'</span><button id="story-journal" class="secondary story-journal-open">'+ui('journal')+'</button></header><div class="story-book-list">'+(ids.length?ids.map(id=>'<button data-book-document="'+id+'"><span>'+esc(N().text(D().documents[id].title,s,session.employee,L()))+'</span><small>'+esc(N().text(D().documents[id].source,s,session.employee,L()))+'</small></button>').join(''):'<p>'+ui('none')+'</p>')+'</div><div class="story-paper-comparisons">'+comparisonButtons(s)+'</div><footer class="story-actions"><button id="story-book-back" class="primary">'+ui('back')+'</button></footer>',inScene?'narrative':'narrative-book');
  document.querySelectorAll('[data-book-document]').forEach(b=>b.onclick=()=>{if(inScene){n.active.view='document';n.active.documentId=b.dataset.bookDocument}documentView(b.dataset.bookDocument,inScene)});
  document.getElementById('story-journal').onclick=()=>{if(inScene){n.active.view='journal';session.save()}journalView(inScene)};
  bindComparisons(inScene);document.getElementById('story-book-back').onclick=()=>{if(inScene){n.active.view=null;session.save();render()}else closeBook()};
 }

 function journalView(inScene){
  const s=session.state,n=N().init(s),entries=N().journal(s,session.employee,L());
  const rows=entries.map(entry=>'<article class="story-journal-entry"><small>'+esc(label(entry.chapter))+'</small><h3>'+esc(entry.title)+'</h3><p>'+esc(entry.text)+'</p>'+(entry.choice?'<p class="story-journal-mark"><small>'+ui('yourMark')+'</small> '+esc(entry.choice)+'</p>':'')+'</article>').join('');
  frame(s,'<header class="story-heading"><span>'+ui('journal')+'</span><small>'+ui('book')+'</small></header><div class="story-journal-list">'+(rows||'<p>'+ui('journalEmpty')+'</p>')+'</div><footer class="story-actions"><button id="story-journal-back" class="primary">'+ui('back')+'</button></footer>',inScene?'narrative':'narrative-book');
  document.getElementById('story-journal-back').onclick=()=>{if(inScene){n.active.view='book';session.save()}bookView(inScene)};
 }

 function comparisonButtons(s,relevant=null){return N().comparisons(s).filter(pair=>!relevant||relevant.includes(pair.left)||relevant.includes(pair.right)).map(pair=>'<button class="secondary story-compare-link" data-story-compare="'+esc(pair.id)+'">'+esc(N().text(pair.label,s,session.employee,L()))+'</button>').join('')}
 function bindComparisons(inScene){document.querySelectorAll('[data-story-compare]').forEach(b=>b.onclick=()=>{const n=N().init(session.state);if(inScene){n.active.view='comparison';n.active.comparisonId=b.dataset.storyCompare}comparisonView(b.dataset.storyCompare,inScene)})}
 function comparisonView(id,inScene){
  const s=session.state,n=N().init(s),pair=N().compare(s,id,session.employee,L());
  if(!pair){if(inScene){n.active.view=null;session.save();return render()}return bookView(false)}
  N().openEvidence(s,pair.left.id);N().openEvidence(s,pair.right.id);session.save();
  const caption=L()==='en'?['ID','Name','Disposition']:L()==='ja'?['ID','氏名','処置']:['ID','姓名','處置'];
  const paper=(doc,i)=>{const r=doc.duplicate,action=r?(doc.id==='copy'?r.claimed:r.action):null;
   const row=(key,value)=>'<div><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>';
   const fields=r?'<dl class="story-document-fields">'+row(caption[0],r.patientId+' / '+r.recordId)+row(caption[1],root.L10n?.patientName(r.name)||r.name)+row(caption[2],ui(action))+'</dl>':(['origin','copy'].includes(doc.id)?'<p>'+esc(ui('empty'))+'</p>':'');
   return '<article class="story-document story-comparison-paper"><small>'+esc(doc.source)+'</small><h2>'+esc(doc.title)+'</h2>'+fields+doc.paragraphs.map(v=>'<p>'+esc(v).replace(/\n/g,'<br>')+'</p>').join('')+'<div class="story-stamps">'+Array.from({length:doc.id==='seal'?3:doc.id==='seal-test'?2:1},(_,j)=>'<canvas id="story-compare-seal-'+i+(j?'-'+j:'')+'" width="96" height="64" aria-label="07"></canvas>').join('')+'</div></article>'};
  frame(s,'<header class="story-heading"><span>'+esc(pair.label)+'</span><small>'+ui('book')+'</small></header><div class="story-comparison">'+[pair.left,pair.right].map(paper).join('')+'</div><footer class="story-actions"><button id="story-comparison-back" class="primary">'+ui('putBack')+'</button></footer>',inScene?'narrative':'narrative-book');
  [pair.left,pair.right].forEach((doc,i)=>{for(let j=0;j<(doc.id==='seal'?3:doc.id==='seal-test'?2:1);j++)seal(document.getElementById('story-compare-seal-'+i+(j?'-'+j:'')),j===0&&!['copy','unamended','retained'].includes(doc.id))});
  document.getElementById('story-comparison-back').onclick=()=>{if(inScene){n.active.view=null;delete n.active.comparisonId;session.save();render()}else bookView(false)};
 }

 function openBook(options){bookSession=options;session=options;bookView(false)}
 function resumeBook(){if(bookSession){session=bookSession;bookView(false)}}
 function closeBook(){const old=bookSession;bookSession=null;old?.done()}
 function reset(){session=bookSession=null}
 root.NarrativeUI={show,openBook,resumeBook,closeBook,reset,questionPortrait,seal};
})(window);
