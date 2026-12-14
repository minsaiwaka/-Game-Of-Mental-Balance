const fs=require('fs'),path=require('path'),vm=require('vm');
const p=path.resolve('outputs/精神配平師-0.14.0/dist/narrative-ui.js');let s=fs.readFileSync(p,'utf8');
s=s.replace(".join('')+comparisonButtons(s)+'<button id=\"story-book\"", ".join('')+comparisonButtons(s,ev.documents||[])+'<button id=\"story-book\"");
s=s.replace('function comparisonButtons(s){return N().comparisons(s).map','function comparisonButtons(s,relevant=null){return N().comparisons(s).filter(pair=>!relevant||relevant.includes(pair.left)||relevant.includes(pair.right)).map');
const old="'<div class=\"story-stamps\"><canvas id=\"story-compare-seal-'+i+'\" width=\"96\" height=\"64\" aria-label=\"07\"></canvas></div></article>'";
const next="'<div class=\"story-stamps\">'+Array.from({length:doc.id==='seal'?3:doc.id==='seal-test'?2:1},(_,j)=>'<canvas id=\"story-compare-seal-'+i+(j?'-'+j:'')+'\" width=\"96\" height=\"64\" aria-label=\"07\"></canvas>').join('')+'</div></article>'";
if(!s.includes(old))throw Error('Missing stamp block');s=s.replace(old,next);
s=s.replace("[pair.left,pair.right].forEach((doc,i)=>seal(document.getElementById('story-compare-seal-'+i),!['copy','seal','unamended','retained'].includes(doc.id)));", "[pair.left,pair.right].forEach((doc,i)=>{for(let j=0;j<(doc.id==='seal'?3:doc.id==='seal-test'?2:1);j++)seal(document.getElementById('story-compare-seal-'+i+(j?'-'+j:'')),j===0&&!['copy','unamended','retained'].includes(doc.id))});");
new vm.Script(s);fs.writeFileSync(p,s);console.log('Contextual comparison links; test paper has two seals and register has three.');
