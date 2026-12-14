(function(){
 'use strict';
 const canvas=document.getElementById('scene');canvas.width=2232;canvas.height=438;
 const ctx=canvas.getContext('2d');let present=false,patientIndex=0,paused=true,shift='日',last=0,elapsed=0,previousFrame=null,reaction=null;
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
  const w=744,h=146,night=shift==='夜',r=(x,y,ww,hh,col='#000')=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),ww,hh)};
  ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;r(0,0,w,h,night?'#000':'#fff');
  if(night){r(238,12,250,108,'#fff');for(let y=12;y<119;y+=2){const edge=238-Math.floor((y-12)*.48);r(edge,y,238-edge,2,'#fff')}}
  for(let y=15;y<120;y+=30)r(0,y,w,1,night?'#fff':'#000');
  for(let x=22;x<w;x+=78)r(x,0,1,120,night?'#fff':'#000');
  if(night){r(0,0,175,120,'#000');r(523,0,221,120,'#000');for(let x=20;x<175;x+=28)r(x,8,1,100,'#fff')}
  r(0,120,w,26,'#000');r(0,119,w,2,'#fff');
  for(let x=0;x<w;x+=24){r(x,131,12,1,'#fff');r(x+10,141,12,1,'#fff')}
  r(562,18,79,104,'#fff');r(565,21,73,98,'#000');r(570,26,63,87,'#fff');r(575,32,53,54,'#000');r(596,101,9,2,'#000');r(588,40,28,10,'#fff');r(594,44,16,1);
  r(118,31,85,43,'#000');r(121,34,79,37,'#fff');r(128,41,47,3);r(128,49,63,1);r(128,55,56,1);r(128,61,42,1);
  r(239,27,39,48,'#000');r(242,30,33,42,'#fff');r(254,38,7,23);r(246,46,23,7);
  r(43,104,148,4);r(49,108,4,13);r(179,108,4,13);r(49,86,35,15);r(94,86,35,15);r(139,86,35,15);
  if(present&&!night){person(ctx,93,48,.78,patientIndex+73,false,posture(patientIndex+73,elapsed));person(ctx,682,46,.82,patientIndex+141,false,posture(patientIndex+141,elapsed));}
  r(251,5,241,6);r(258,8,227,2,'#fff');
  if(present)person(ctx,372,19,1.15,patientIndex,false,posture(patientIndex,elapsed,true));
  if(night){r(8,0,222,120,'#000');r(510,0,229,120,'#000');r(565,25,2,96,'#fff');r(567,119,70,1,'#fff');r(79,40,3,40,'#fff');r(79,40,66,2,'#fff');r(145,40,2,40,'#fff');r(82,77,63,3,'#fff')}else{r(28,26,64,2);r(28,30,40,1);r(28,34,55,1);r(211,103,5,16);r(208,100,11,3);for(let i=0;i<4;i++){r(646+i*7,19,3,18);r(646+i*7,19,6,2)}}
  for(let y=28;y<90;y+=2){r(28+(y-28)*.6,y,1,1,night?'#fff':'#000');r(34+(y-28)*.6,y,1,1,night?'#fff':'#000')}
  r(0,130,w,16,'#000');r(0,130,w,1,'#fff');
  for(let x=3;x<w;x+=8)r(x,135+(x%3),1,1,'#fff');
  r(299,124,147,17,'#fff');r(303,127,139,11);r(310,131,123,4,'#fff');
  r(466,96,20,23);r(468,98,16,19,'#fff');for(let y=101;y<116;y+=4)for(let x=471;x<482;x+=4)r(x,y,1,1);
  r(0,0,5,h);r(w-5,0,5,h);r(506,0,4,h);r(508,0,1,h,'#fff');ctx.restore();OneBit.render(canvas,1);
 }
 function drawPortrait(p,index){return IdentityArt.portrait(p,IdentityArt.parts(index,index&256?'女':'男'))}
 function portrait(){drawPortrait(document.getElementById('portrait'),patientIndex)}
 function loop(ts){
  const delta=previousFrame===null?0:Math.min(100,Math.max(0,ts-previousFrame));previousFrame=ts;
  if(!paused){elapsed+=delta;if(ts-last>=(reduce?120:100)){draw();last=ts}}
  window.WindowAtmosphere?.tick(delta,present&&!paused&&!reduce);
  requestAnimationFrame(loop);
 }
 if(motionQuery.addEventListener)motionQuery.addEventListener('change',event=>{reduce=event.matches;reaction=null;draw()});
 window.Scene={
  drawPortrait,
  setPresent(v){present=Boolean(v);if(!present)window.WindowAtmosphere?.clear();draw()},
  setPatient(i){if(patientIndex!==i){elapsed=0;reaction=null}patientIndex=i;present=true;draw();portrait()},
  setShift(v){shift=v;draw()},
  pause(v){paused=Boolean(v);if(v){window.WindowAtmosphere?.clear();draw()}},
  react(kind){if(paused||!['nod','turn'].includes(kind)||(reduce&&kind==='turn'))return false;reaction={kind,at:elapsed,duration:kind==='nod'?1000:2200};draw();return true}
 };
 draw();portrait();requestAnimationFrame(loop);
})();
