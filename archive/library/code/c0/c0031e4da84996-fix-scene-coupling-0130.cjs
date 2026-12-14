'use strict';const fs=require('fs'),path=require('path'),r=path.resolve(__dirname,'../outputs/精神配平師-0.13.0');
function edit(file,a,b){const p=path.join(r,file),s=fs.readFileSync(p,'utf8');if(!s.includes(a))throw Error(file);fs.writeFileSync(p,s.replaceAll(a,b))}
edit('dist/scene.js',"setShift(v){shift=v;document.getElementById('stage')?.classList?.toggle('night-duty',v==='夜');draw()}","setShift(v){shift=v;draw()}");
edit('dist/app.js',"$('#station-state').textContent","$('#game').classList.toggle('night-duty',phase==='夜');$('#station-state').textContent");
edit('dist/narrative.css','#stage.night-duty','#stage #game.night-duty');
