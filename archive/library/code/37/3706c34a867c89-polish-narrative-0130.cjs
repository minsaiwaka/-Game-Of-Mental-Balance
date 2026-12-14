'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../outputs/精神配平師-0.13.0');
function edit(file,old,next){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');if(!s.includes(old))throw Error(file+' missing '+old.slice(0,50));fs.writeFileSync(p,s.replace(old,next))}
edit('verify-campaign.cjs',"new Set(s.patients.slice(chapter*6,chapter*6+6).map(p=>p.gender)).size,2", "new Set(s.patients.slice(chapter*6,chapter*6+6).filter(p=>!p.fox).map(p=>p.gender)).size,2");
edit('dist/balance.js',"b.orderStartMs=0;b.orderClosed=false", "b.orderStartMs=0;b.orderWorkStart=b.workSeconds;b.orderClosed=false");
edit('dist/balance.js',"b.orderStartMs=b.orderMs||0}", "b.orderStartMs=b.orderMs||0;b.orderWorkStart=b.workSeconds}");
edit('dist/balance.js',"duration:Math.max(0,b.orderMs-(b.orderStartMs||0))/1000", "duration:Math.max(0,b.workSeconds-(b.orderWorkStart??b.workSeconds))");
edit('dist/app.js',"function storyPanel(){freeze();paused=false;", "function storyPanel(){freeze();paused=false;MusicDirector.setScene(audioScene());MusicDirector.setPaused(false);");
edit('dist/app.js',"if(Narrative.pending(s))return storyPanel();if(s.chapter===27)", "render();if(Narrative.pending(s))return storyPanel();if(s.chapter===27)");
edit('dist/scene.js',"function draw(ts=0){", "function draw(ts=0){");
edit('dist/scene.js',"if(night)r(180,0,340,120,'#fff');", "if(night){r(238,12,250,108,'#fff');for(let y=12;y<119;y+=2){const edge=238-Math.floor((y-12)*.48);r(edge,y,238-edge,2,'#fff')}}");
edit('dist/scene.js',"if(present){person(ctx,93,48", "if(present&&!night){person(ctx,93,48");
edit('dist/scene.js',"r(0,130,w,16,'#000');", "if(night){r(8,0,222,120,'#000');r(510,0,229,120,'#000');r(565,25,2,96,'#fff');r(567,119,70,1,'#fff');r(79,40,3,40,'#fff');r(79,40,66,2,'#fff');r(145,40,2,40,'#fff');r(82,77,63,3,'#fff')}else{r(28,26,64,2);r(28,30,40,1);r(28,34,55,1);r(211,103,5,16);r(208,100,11,3);for(let i=0;i<4;i++){r(646+i*7,19,3,18);r(646+i*7,19,6,2)}}\n  for(let y=28;y<90;y+=2){r(28+(y-28)*.6,y,1,1,night?'#fff':'#000');r(34+(y-28)*.6,y,1,1,night?'#fff':'#000')}\n  r(0,130,w,16,'#000');");
edit('dist/scene.js',"setShift(v){shift=v;draw()}", "setShift(v){shift=v;document.getElementById('stage')?.classList?.toggle('night-duty',v==='夜');draw()}");
// Replace only Japanese display strings, never canonical Chinese names.
const p=path.join(root,'dist/narrative-continuation.js');let s=fs.readFileSync(p,'utf8');s=s.replace("d.dictionaries={en:{},ja:{}};", "function localiseJapanese(v){if(!v||typeof v!=='object')return;for(const k of Object.keys(v)){if(k==='ja'&&typeof v[k]==='string')v[k]=v[k].replace(/王文傑/g,'Wang Wenjie');else localiseJapanese(v[k])}}localiseJapanese(d.events);localiseJapanese(d.documents);localiseJapanese(d.ui);\n d.dictionaries={en:{'留底夾':'Retained papers'},ja:{'留底夾':'控えの綴り'}};");fs.writeFileSync(p,s);
