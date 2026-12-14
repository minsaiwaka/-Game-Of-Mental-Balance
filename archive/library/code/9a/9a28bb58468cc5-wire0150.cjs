const fs=require('fs'),base='outputs/精神配平師-0.15.0/',edit=(file,find,put)=>{let s=fs.readFileSync(base+file,'utf8');if(!s.includes(find))throw Error('Missing '+file+' '+find.slice(0,40));fs.writeFileSync(base+file,s.replace(find,put))};
edit('dist/scene.js','ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;r(0,0,w,h,night?ink:paper);',`ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;r(0,0,w,h,night?ink:paper);
  if(window.NextArt?.scene(ctx,w,h,night)){
   if(!reduce)window.NextArt.tear(ctx,w,h,night);
   if(present)person(ctx,372,14,1.4,patientIndex,false,posture(patientIndex,elapsed,true));
   window.NextArt.foreground(ctx,w,h,night);
   ctx.restore();OneBit.render(canvas,1);return;
  }`);
edit('dist/scene.js',' window.Scene={',` window.addEventListener?.('nextartready',()=>draw());
 window.Scene={`);
edit('dist/pixel-art.js','  c.clearRect(0,0,96,96);','  c.clearRect(0,0,96,96);\n  if(!window.NextArt?.clock(canvas)){');
edit('dist/pixel-art.js','  const minute=(minutes%60)','  }\n  const minute=(minutes%60)');
edit('dist/index.html','<link rel="stylesheet" href="window-detail.css">','<link rel="stylesheet" href="window-detail.css"><link rel="stylesheet" href="next-art.css">');
edit('dist/index.html','<script src="pixel-art.js">','<script src="next-art.js"></script><script src="pixel-art.js">');
edit('verify-all.cjs',"suites.push('verify-checklist.cjs');","suites.push('verify-checklist.cjs','verify-copy015.cjs','verify-terminal-identity.cjs','verify-story015.cjs');");
edit('dist/final-night-ui.js'," window.FinalNightUI=",` window.addEventListener?.('nextartready',()=>{if(doctorVisible())room($('#fn-room'))});
 window.FinalNightUI=`);