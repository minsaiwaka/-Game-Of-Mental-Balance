const fs=require('fs'),path=require('path');
const root=path.resolve('outputs/精神配平師-0.14.0');
function change(file,from,to){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');if(!s.includes(from))throw Error('Missing anchor '+file+' '+from.slice(0,60));fs.writeFileSync(p,s.replace(from,to));}
change('dist/index.html','<script src="narrative-continuation.js"></script>','<script src="narrative-continuation.js"></script><script src="narrative-evolution.js"></script>');
change('dist/index.html','<link rel="stylesheet" href="narrative.css">','<link rel="stylesheet" href="narrative.css"><link rel="stylesheet" href="window-detail.css">');
change('dist/narrative-ui.js',"if(n.active.view==='book')return bookView(true);render()","if(n.active.view==='book')return bookView(true);if(n.active.view==='comparison')return comparisonView(n.active.comparisonId,true);render()");
change('dist/narrative-ui.js',"'<button id=\"story-book\" class=\"secondary\">'+ui('book')", "comparisonButtons(s)+'<button id=\"story-book\" class=\"secondary\">'+ui('book')");
change('dist/narrative-ui.js',"document.getElementById('story-book').onclick=()=>{n.active.view='book';session.save();bookView(true)};common();", "document.getElementById('story-book').onclick=()=>{n.active.view='book';session.save();bookView(true)};bindComparisons(true);common();");
change('dist/narrative-ui.js',"+'</div><footer class=\"story-actions\"><button id=\"story-book-back\"", "+'</div><div class=\"story-paper-comparisons\">'+comparisonButtons(s)+'</div><footer class=\"story-actions\"><button id=\"story-book-back\"");
change('dist/narrative-ui.js',"document.getElementById('story-book-back').onclick=()=>{", "bindComparisons(inScene);document.getElementById('story-book-back').onclick=()=>{");
const uiFile=path.join(root,'dist/narrative-ui.js');let ui=fs.readFileSync(uiFile,'utf8');
const helpers=`
 function comparisonButtons(s){return N().comparisons(s).map(pair=>'<button class="secondary story-compare-link" data-story-compare="'+esc(pair.id)+'">'+esc(N().text(pair.label,s,session.employee,L()))+'</button>').join('')}
 function bindComparisons(inScene){document.querySelectorAll('[data-story-compare]').forEach(b=>b.onclick=()=>{const n=N().init(session.state);if(inScene){n.active.view='comparison';n.active.comparisonId=b.dataset.storyCompare}comparisonView(b.dataset.storyCompare,inScene)})}
 function comparisonView(id,inScene){
  const s=session.state,n=N().init(s),pair=N().compare(s,id,session.employee,L());
  if(!pair){if(inScene){n.active.view=null;session.save();return render()}return bookView(false)}
  N().openEvidence(s,pair.left.id);N().openEvidence(s,pair.right.id);session.save();
  const caption=L()==='en'?['ID','Name','Disposition']:L()==='ja'?['ID','氏名','処置']:['ID','姓名','處置'];
  const paper=(doc,i)=>{const r=doc.duplicate,action=r?(doc.id==='copy'?r.claimed:r.action):null;
   const row=(key,value)=>'<div><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>';
   const fields=r?'<dl class="story-document-fields">'+row(caption[0],r.patientId+' / '+r.recordId)+row(caption[1],root.L10n?.patientName(r.name)||r.name)+row(caption[2],ui(action))+'</dl>':(['origin','copy'].includes(doc.id)?'<p>'+esc(ui('empty'))+'</p>':'');
   return '<article class="story-document story-comparison-paper"><small>'+esc(doc.source)+'</small><h2>'+esc(doc.title)+'</h2>'+fields+doc.paragraphs.map(v=>'<p>'+esc(v).replace(/\\n/g,'<br>')+'</p>').join('')+'<div class="story-stamps"><canvas id="story-compare-seal-'+i+'" width="96" height="64" aria-label="07"></canvas></div></article>'};
  frame(s,'<header class="story-heading"><span>'+esc(pair.label)+'</span><small>'+ui('book')+'</small></header><div class="story-comparison">'+[pair.left,pair.right].map(paper).join('')+'</div><footer class="story-actions"><button id="story-comparison-back" class="primary">'+ui('putBack')+'</button></footer>',inScene?'narrative':'narrative-book');
  [pair.left,pair.right].forEach((doc,i)=>seal(document.getElementById('story-compare-seal-'+i),!['copy','seal','unamended','retained'].includes(doc.id)));
  document.getElementById('story-comparison-back').onclick=()=>{if(inScene){n.active.view=null;delete n.active.comparisonId;session.save();render()}else bookView(false)};
 }
`;
if(!ui.includes(' function openBook'))throw Error('Missing UI insertion');ui=ui.replace(' function openBook',helpers+'\n function openBook');fs.writeFileSync(uiFile,ui);
console.log('Wired comparison view and version0140 script/style loading.');
