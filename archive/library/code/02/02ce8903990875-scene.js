(function(){
 'use strict';
 const WIDTH=744,HEIGHT=276,LEGACY_HEIGHT=146,PIXEL_SCALE=3;
 const canvas=document.getElementById('scene');canvas.width=WIDTH*PIXEL_SCALE;canvas.height=HEIGHT*PIXEL_SCALE;
 const ctx=canvas.getContext('2d');let present=false,patientIndex=0,appearance=null,paused=true,shift='日',last=0,elapsed=0,previousFrame=null,reaction=null;
 const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');let reduce=motionQuery.matches;
 function turnFrame(progress){return progress<.2?1:progress<.38?2:progress<.64?3:progress<.82?2:1}
 function posture(index,t,main=false){
  const seed=Math.imul((Number(index)||0)|0,2654435761)>>>0,phase=(seed%997)/997*Math.PI*2;
  // Blinks and a small head movement remain visible in reduced-motion mode;
  // large turns, lateral sway and window effects are suppressed there.
  const pose={sway:reduce?0:Math.round(Math.sin(t*.001+phase)*1.5),breath:reduce?0:Math.round(Math.sin(t*.0019+phase)*.75),face:0,nod:Math.round(Math.sin(t*.0011+phase)*(reduce?.8:1.5)),blink:false,dir:seed%2?1:-1};
  const turnCycle=10500+seed%5000,turnAt=3500+seed%3000,turnAge=(t+seed%1800)%turnCycle-turnAt;
  if(!reduce&&turnAge>=0&&turnAge<2700)pose.face=turnFrame(turnAge/2700);
  const nodCycle=12500+seed%6500,nodAge=(t+seed%900)%nodCycle-(1800+seed%1000);
  if(!reduce&&!pose.face&&nodAge>=0&&nodAge<850)pose.nod=Math.round(Math.sin(nodAge/850*Math.PI)*3);
  const blinkCycle=3900+seed%2600,blinkAge=(t+seed%650)%blinkCycle-(1600+seed%1400);
  pose.blink=blinkAge>=0&&blinkAge<190;
  if(main&&reaction){
   const age=t-reaction.at;
   if(age>=reaction.duration)reaction=null;
   else if(age>=0){
    if(reaction.kind==='nod'){pose.face=0;pose.nod=Math.round(Math.sin(age/reaction.duration*Math.PI)*(reduce?1:3))}
    else {pose.face=turnFrame(age/reaction.duration);pose.nod=0}
   }
  }
  return pose;
 }
 function person(c,x,y,scale,index,portrait=false,pose={}){return IdentityArt.person(c,x,y,scale,index,portrait,pose)}
 function draw(ts=0){
  const w=WIDTH,h=LEGACY_HEIGHT,night=shift==='夜',ink='#000',paper='#fff';
  const r=(x,y,ww,hh,col=ink)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),ww,hh)};
  const stipple=(x,y,ww,hh,step=5,col=ink)=>{for(let yy=y;yy<y+hh;yy+=step)for(let xx=x;xx<x+ww;xx+=step)r(xx+((yy-y)/step%2?2:0),yy,1,1,col)};
  ctx.save();ctx.scale(PIXEL_SCALE,PIXEL_SCALE);ctx.imageSmoothingEnabled=false;
  const art=window.DepthArt;
  if(art?.scene(ctx,w,HEIGHT,night,reduce)){
   if(!reduce)art.tear(ctx,w,HEIGHT,night);
   if(present){
    const offset=typeof patientIndex==='number'?patientIndex:0;
    if(!night)window.LowPoly.person(ctx,205,110,.74,offset+73,posture(offset+73,elapsed));
    const pose=posture(patientIndex,elapsed,true);
    if(!appearance||!window.PaintedPortraits?.draw(ctx,appearance,w/2-124,27,248,223,pose)){
     window.LowPoly.person(ctx,w/2,30,2.19,patientIndex,pose);
    }
   }
   art.foreground(ctx,w,HEIGHT,night);
   ctx.restore();return;
  }
  ctx.scale(1,HEIGHT/h);r(0,0,w,h,night?ink:paper);
  if(window.NextArt?.scene(ctx,w,h,night)){
   if(!reduce)window.NextArt.tear(ctx,w,h,night);
   if(present)person(ctx,372,14,1.4,patientIndex,false,posture(patientIndex,elapsed,true));
   window.NextArt.foreground(ctx,w,h,night);
   ctx.restore();OneBit.render(canvas,1);return;
  }
  // The public corridor is spatially continuous by day and shuttered at night.
  if(!night){
   for(let x=28;x<w;x+=96)r(x,10,1,106);for(let y=38;y<118;y+=40)r(10,y,w-20,1);
   r(18,22,209,3);r(18,26,1,85);r(226,26,1,85);
   for(let i=0;i<3;i++){const x=42+i*57;r(x,91,46,18);r(x+2,93,42,13,paper);r(x-2,110,52,4);r(x+3,114,3,7);r(x+40,114,3,7)}
   r(160,35,57,30);r(163,38,51,24,paper);r(168,44,37,1);r(168,49,29,1);r(168,54,34,1);
   if(present){person(ctx,119,62,.58,patientIndex+73,false,posture(patientIndex+73,elapsed));person(ctx,197,65,.53,patientIndex+141,false,posture(patientIndex+141,elapsed))}
  }else{
   r(253,12,252,108,paper);
   for(let y=14;y<119;y+=2){const edge=253-Math.floor((y-14)*.24);r(edge,y,253-edge,2,paper)}
   r(16,24,210,3,paper);for(let y=31;y<107;y+=9){r(19,y,204,1,paper);r(21,y+1,2,1,paper)}
   r(19,108,204,5,paper);r(26,113,5,2,paper);r(213,113,5,2,paper);
   r(162,33,48,27,paper);r(165,36,42,21);r(173,45,25,1,paper);
   r(544,110,91,2,paper);r(538,114,101,1,paper);
  }
  // A separate controlled door occupies the right; the clock has a clear bay.
  r(555,23,82,95,night?paper:ink);r(558,26,76,90,night?ink:paper);
  r(565,34,62,50,night?paper:ink);r(568,37,56,44,night?ink:paper);
  r(578,49,36,3,night?paper:ink);r(609,98,10,2,night?paper:ink);
  r(529,13,17,5,night?paper:ink);r(532,18,2,5,night?paper:ink);
  r(255,3,247,7);r(260,5,237,2,paper);r(264,10,230,1,night?paper:ink);
  if(present)person(ctx,372,20,1.15,patientIndex,false,posture(patientIndex,elapsed,true));
  // Reflections stay at pane edges, leaving the face and its eyes unobscured.
  for(let y=19;y<105;y+=3){const x=261+Math.floor((y-19)*.19);r(x,y,2,1);if(y%2)r(x+6,y,1,1)}
  if(!night){for(let y=43;y<115;y+=3)r(26+Math.floor((y-43)*.3),y,2,1);stipple(20,115,207,5,7)}
  r(479,83,19,27);r(481,85,15,23,paper);stipple(484,88,10,11,3);r(486,103,7,2);
  if(night&&present){const light=reduce||Math.floor(elapsed/1700)%9!==0;r(489,87,2,2,light?ink:paper)}
  // Sliding panes, worn rubber seals and the service aperture are foreground.
  r(236,0,8,123);r(238,3,1,116,paper);r(244,14,3,107);r(245,68,3,19,paper);
  r(507,0,8,123);r(509,3,1,116,paper);r(504,14,3,107);r(503,68,3,19,paper);
  r(9,118,w-18,7);r(11,119,w-22,1,paper);r(0,125,w,21);r(10,128,w-20,1,paper);
  for(let x=19;x<w-19;x+=47){r(x,132,12,1,paper);r(x+9,134,4,1,paper)}
  r(301,121,145,20,paper);r(304,124,139,14);r(310,128,127,7,paper);r(314,132,118,1);
  if(present){const slide=reduce?0:Math.round(Math.max(0,1-elapsed/500)*7);r(347,126+slide,45,7,paper);r(349,127+slide,40,1);r(386,130+slide,4,2)}
  r(447,126,35,12);r(451,128,27,1,paper);r(455,131,19,1,paper);r(452,135,25,1,paper);
  r(10,9,3,109,night?paper:ink);r(w-13,9,3,109,night?paper:ink);r(0,0,8,h);r(w-8,0,8,h);
  ctx.restore();OneBit.render(canvas,1);
 }
 function drawPortrait(p,index,reference=null){
  if(reference&&window.PaintedPortraits?.paint(p,reference))return;
  return IdentityArt.portrait(p,IdentityArt.parts(index,index&256?'女':'男'));
 }
 function portrait(){drawPortrait(document.getElementById('portrait'),patientIndex,appearance)}
 function loop(ts){
  const delta=previousFrame===null?0:Math.min(100,Math.max(0,ts-previousFrame));previousFrame=ts;
  if(!paused){elapsed+=delta;if(ts-last>=(reduce?120:100)){draw();last=ts}}
  window.WindowAtmosphere?.tick(delta,present&&!paused&&!reduce);
  requestAnimationFrame(loop);
 }
 if(motionQuery.addEventListener)motionQuery.addEventListener('change',event=>{reduce=event.matches;reaction=null;draw()});
 window.addEventListener?.('nextartready',()=>draw());
 window.addEventListener?.('depthready',()=>draw());
 window.addEventListener?.('paintedportraitsready',()=>{draw();if(present&&appearance)portrait()});
 canvas.parentElement?.addEventListener('pointermove',event=>{
  const rect=canvas.getBoundingClientRect();
  if(rect.width&&rect.height)window.DepthArt?.aim((event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1)
 });
 canvas.parentElement?.addEventListener('pointerleave',()=>window.DepthArt?.aim());
 window.Scene={
  drawPortrait,
  setPresent(v){present=Boolean(v);if(!present)window.WindowAtmosphere?.clear();draw()},
  setPatient(i,reference=null){if(patientIndex!==i||appearance!==reference){elapsed=0;reaction=null}patientIndex=i;appearance=reference;present=true;draw();portrait()},
  setShift(v){shift=v;draw()},
  pause(v){paused=Boolean(v);if(v){window.WindowAtmosphere?.clear();draw()}},
  react(kind){if(paused||!['nod','turn'].includes(kind)||(reduce&&kind==='turn'))return false;reaction={kind,at:elapsed,duration:kind==='nod'?1000:2200};draw();return true}
 };
 draw();portrait();requestAnimationFrame(loop);
})();
