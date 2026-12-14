(function(){
 'use strict';
 const canvas=document.getElementById('scene');canvas.width=744;canvas.height=146;
 const ctx=canvas.getContext('2d');let present=false,patientIndex=0,paused=true,shift='日',last=0,elapsed=0,previousFrame=null,reaction=null;
 const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');let reduce=motionQuery.matches;
 function turnFrame(progress){return progress<.2?1:progress<.38?2:progress<.64?3:progress<.82?2:1}
 function posture(index,t,main=false){
  if(reduce)return {};
  const seed=Math.imul((Number(index)||0)|0,2654435761)>>>0,phase=(seed%997)/997*Math.PI*2;
  const pose={sway:Math.round(Math.sin(t*.001+phase)*1.5),breath:Math.round(Math.sin(t*.0019+phase)*.75),face:0,nod:0,blink:false,dir:seed%2?1:-1};
  const turnCycle=10500+seed%5000,turnAt=3500+seed%3000,turnAge=(t+seed%1800)%turnCycle-turnAt;
  if(turnAge>=0&&turnAge<2700)pose.face=turnFrame(turnAge/2700);
  const nodCycle=12500+seed%6500,nodAge=(t+seed%900)%nodCycle-(1800+seed%1000);
  if(!pose.face&&nodAge>=0&&nodAge<850)pose.nod=Math.round(Math.sin(nodAge/850*Math.PI)*3);
  const blinkCycle=3900+seed%2600,blinkAge=(t+seed%650)%blinkCycle-(1600+seed%1400);
  pose.blink=blinkAge>=0&&blinkAge<150;
  if(main&&reaction){
   const age=t-reaction.at;
   if(age>=reaction.duration)reaction=null;
   else if(age>=0){
    if(reaction.kind==='nod'){pose.face=0;pose.nod=Math.round(Math.sin(age/reaction.duration*Math.PI)*3)}
    else {pose.face=turnFrame(age/reaction.duration);pose.nod=0}
   }
  }
  return pose;
 }
 function person(c,x,y,scale,index,portrait=false,pose={}){
  if(window.IdentityArt)return IdentityArt.person(c,x,y,scale,index,portrait,pose);
  if(portrait)pose={};
  const face=pose.face||0,breath=pose.breath||0,nod=pose.nod||0,dir=pose.dir||1;
  const avatar=index>>>0,style=avatar&7,wear=(avatar>>>3)&3,facial=(avatar>>>5)&3,broad=avatar>>>7&1;
  const bodyScale=(face>=2?.82:face===1?.93:1)*(broad?1.14:.94),bodyShift=face>=2?dir:0;
  c.save();c.translate(Math.round(x+(pose.sway||0)),Math.round(y));c.scale(scale,scale);
  const r=(a,b,w,h,col='#000')=>{c.fillStyle=col;c.fillRect(a,b,w,h)};
  const whiteCoat=wear===1||wear===3,coat=whiteCoat?'#fff':'#000',edge=whiteCoat?'#000':'#fff';
  c.save();c.translate(bodyShift,breath);c.scale(bodyScale,1);
  r(-12,26,25,31,'#fff');r(-13,28,26,28,'#000');r(-11,28,22,27,coat);
  r(-17,32,6,21,'#fff');r(12,33,6,20,'#fff');r(-16,33,5,18,'#000');r(12,34,5,17,'#000');
  r(-15,48,4,6,'#fff');r(12,49,4,5,'#fff');c.restore();
  r(-9,55,8,19,'#000');r(2,55,8,19,'#000');r(-11,73,11,3,'#000');r(2,73,12,3,'#000');
  c.save();c.translate(face?dir:0,breath+nod);if(face)c.scale(dir,1);if(nod)c.scale(1,1-nod*.025);
  r(-5,21,10,8,'#000');r(-4,21,8,6,'#fff');
  if(face===0){
   r(-11,4,23,19,'#000');r(-10,5,21,17,'#fff');
   r(-12,0,25,8,'#000');r(-8,-3,17,5,'#000');r(-12,7,4,7,'#000');r(10,7,3,9,'#000');
   if(style===0){r(-11,5,4,23,'#000');r(9,7,4,22,'#000')}
   if(style===1){r(-4,2,3,7,'#000');r(3,3,2,5,'#000')}
   if(style===2){r(-8,1,16,2,'#fff');r(-11,4,3,8,'#fff')}
   if(style===3){r(-8,-1,17,3,'#fff');r(-9,3,19,2,'#000')}
   if(style===4){r(-10,-3,21,10,'#fff');r(-12,6,4,6);r(9,6,4,6);r(-5,1,10,1)}
   if(style===5){r(-11,-4,5,7);r(-3,-6,4,8);r(5,-4,6,7);r(-8,5,3,5);r(4,5,3,4)}
   if(style===6){r(11,1,8,13);r(12,12,6,9);r(-11,1,20,3,'#fff');r(-6,5,13,3)}
   if(style===7){r(-13,5,5,19);r(9,5,5,19);r(-9,4,18,5);r(-2,5,2,6);r(-12,22,25,3)}
   r(-7,12,5,1);r(3,13,5,1);
   if(pose.blink){r(-7,15,2,1);r(-5,16,3,1);r(3,16,2,1);r(5,15,2,1)}else{r(-7,15,5,1);r(3,16,4,1)}
   r(-2,19,4,1);
   if(facial===1){r(-9,10,8,5);r(2,11,8,5);r(-8,11,6,3,'#fff');r(3,12,6,3,'#fff');r(-1,12,3,1);if(pose.blink){r(-7,12,4,1);r(4,13,4,1)}}
  }else if(face===1){
   r(-10,3,21,20);r(-7,5,17,17,'#fff');r(-11,0,23,7);r(-8,-3,16,5);r(-11,6,5,17);
   r(9,11,4,6);r(10,12,2,4,'#fff');r(-7,12,2,4,'#fff');
   if(style===0){r(-11,6,5,22);r(8,7,3,21)}
   if(style===1){r(-4,2,3,7);r(3,3,2,5)}
   if(style===2)r(-8,1,14,2,'#fff');if(style===3)r(-7,-1,15,3,'#fff');
   if(style===4){r(-7,-3,15,10,'#fff');r(-10,6,4,7)}if(style===5){r(-9,-5,5,8);r(0,-5,4,8);r(6,-3,5,6)}if(style===6){r(-16,2,7,16);r(-7,1,14,2,'#fff')}if(style===7){r(-12,4,6,23);r(-5,4,12,5)}
   r(-4,12,4,1);r(5,13,3,1);r(-3,pose.blink?14:15,3,1);r(5,pose.blink?15:16,3,1);r(3,19,4,1);
   if(facial===1){r(-6,10,7,5);r(4,11,7,5);r(-5,11,5,3,'#fff');r(5,12,5,3,'#fff');r(1,12,3,1);if(pose.blink){r(-4,12,3,1);r(6,13,3,1)}}
  }else if(face===2){
   r(-8,3,18,20);r(-3,6,12,16,'#fff');r(-9,0,20,7);r(-7,-3,15,5);r(-9,6,6,18);
   r(9,12,4,5);r(9,13,3,3,'#fff');r(-3,12,2,4,'#fff');r(5,11,3,1);r(6,pose.blink?14:15,3,1);r(7,19,3,1);
   if(style===0)r(-9,7,6,21);if(style===1)r(4,3,3,6);if(style===2)r(-6,1,13,2,'#fff');if(style===3)r(-5,-1,13,3,'#fff');
   if(style===4){r(-4,-3,13,10,'#fff');r(-9,6,5,7)}if(style===5){r(-8,-4,4,8);r(-1,-5,5,9);r(6,-3,4,8)}if(style===6){r(-15,2,7,14);r(-6,1,11,2,'#fff')}if(style===7){r(-10,4,7,24);r(1,4,7,6)}
   if(facial===1){r(-4,11,7,1);r(2,10,8,6);r(3,11,6,4,'#fff');r(5,pose.blink?12:13,3,1)}
  }else{
   r(-11,2,22,22);r(-8,-3,17,6);r(-12,5,24,13);r(7,8,3,12,'#fff');r(8,12,3,5,'#fff');r(8,13,1,2);
   if(style===0){r(-11,7,5,21);r(6,18,5,10)}
   if(style===1){r(-5,3,2,7,'#fff');r(-3,8,2,3,'#fff')}
   if(style===2){r(-8,1,15,2,'#fff');r(-10,5,2,7,'#fff')}
   if(style===3)r(-8,-1,16,3,'#fff');
   if(style===4){r(-8,-3,17,9,'#fff');r(-9,4,3,7)}if(style===5){r(-10,-4,5,8);r(-2,-5,5,9);r(5,-3,5,7)}if(style===6){r(-15,3,8,18);r(-6,2,14,2,'#fff')}if(style===7){r(-13,5,6,23);r(6,6,6,22)}
   if(facial===1)r(5,11,5,1,'#fff');
  }
  if(face<3&&facial===2){const dx=face===2?6:face===1?2:0;r(-7+dx,17,5,1);r(3+dx,18,4,1);r(-4+dx,21,6,1);r(-2+dx,20,2,1,'#fff')}
  if(face<3&&facial===3){const dx=face===2?6:face===1?2:0;r(-7+dx,17,15-(face===2?5:0),7);r(-6+dx,18,13-(face===2?5:0),4,'#fff');r(-4+dx,20,9-(face===2?5:0),1)}
  c.restore();
  c.save();c.translate(bodyShift,breath);c.scale(bodyScale,1);
  r(-2,28,4,25,edge);r(3,29,1,24,edge);r(-9,29,5,6,edge);r(5,30,5,6,edge);
  if(wear===2){for(let yy=34;yy<53;yy+=5)r(-10,yy,20,2,'#fff');r(-7,29,14,3,'#fff')}
  if(wear===3){r(-2,29,4,25);for(let yy=36;yy<54;yy+=6){r(-8,yy,4,2);r(5,yy+2,4,2)}r(-9,29,6,5);r(5,29,5,5)}
  if(!portrait){r(-13,46,19,11,'#000');r(-12,47,17,9,'#fff');r(-10,49,12,1);r(-10,52,10,1)}
  c.restore();c.restore();
 }
 function draw(ts=0){
  const w=744,h=146,night=shift==='夜',r=(x,y,ww,hh,col='#000')=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),ww,hh)};
  ctx.imageSmoothingEnabled=false;r(0,0,w,h,night?'#000':'#fff');
  if(night)r(180,0,340,120,'#fff');
  for(let y=15;y<120;y+=30)r(0,y,w,1,night?'#fff':'#000');
  for(let x=22;x<w;x+=78)r(x,0,1,120,night?'#fff':'#000');
  if(night){r(0,0,175,120,'#000');r(523,0,221,120,'#000');for(let x=20;x<175;x+=28)r(x,8,1,100,'#fff')}
  r(0,120,w,26,'#000');r(0,119,w,2,'#fff');
  for(let x=0;x<w;x+=24){r(x,131,12,1,'#fff');r(x+10,141,12,1,'#fff')}
  r(562,18,79,104,'#fff');r(565,21,73,98,'#000');r(570,26,63,87,'#fff');r(575,32,53,54,'#000');r(596,101,9,2,'#000');r(588,40,28,10,'#fff');r(594,44,16,1);
  r(118,31,85,43,'#000');r(121,34,79,37,'#fff');r(128,41,47,3);r(128,49,63,1);r(128,55,56,1);r(128,61,42,1);
  r(239,27,39,48,'#000');r(242,30,33,42,'#fff');r(254,38,7,23);r(246,46,23,7);
  r(43,104,148,4);r(49,108,4,13);r(179,108,4,13);r(49,86,35,15);r(94,86,35,15);r(139,86,35,15);
  if(present){person(ctx,93,59,.78,patientIndex+73,false,posture(patientIndex+73,elapsed));person(ctx,682,56,.82,patientIndex+141,false,posture(patientIndex+141,elapsed));}
  r(251,5,241,6);r(258,8,227,2,'#fff');
  if(present)person(ctx,372,35,1.15,patientIndex,false,posture(patientIndex,elapsed,true));
  r(0,130,w,16,'#000');r(0,130,w,1,'#fff');
  for(let x=3;x<w;x+=8)r(x,135+(x%3),1,1,'#fff');
  r(299,124,147,17,'#fff');r(303,127,139,11);r(310,131,123,4,'#fff');
  r(466,96,20,23);r(468,98,16,19,'#fff');for(let y=101;y<116;y+=4)for(let x=471;x<482;x+=4)r(x,y,1,1);
  r(0,0,5,h);r(w-5,0,5,h);r(506,0,4,h);r(508,0,1,h,'#fff');OneBit.render(canvas,1);
 }
 function drawPortrait(p,index){if(window.IdentityArt)return IdentityArt.portrait(p,IdentityArt.parts(index,index&256?'女':'男'));const c=p.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#fff';c.fillRect(0,0,54,64);person(c,27,7,.78,index,true);OneBit.render(p,1)}
 function portrait(){drawPortrait(document.getElementById('portrait'),patientIndex)}
 function loop(ts){
  const delta=previousFrame===null?0:Math.min(100,Math.max(0,ts-previousFrame));previousFrame=ts;
  if(!paused&&!reduce){elapsed+=delta;if(ts-last>=100){draw();last=ts}}
  requestAnimationFrame(loop);
 }
 if(motionQuery.addEventListener)motionQuery.addEventListener('change',event=>{reduce=event.matches;reaction=null;draw()});
 window.Scene={
  drawPortrait,
  setPresent(v){present=Boolean(v);draw()},
  setPatient(i){if(patientIndex!==i){elapsed=0;reaction=null}patientIndex=i;present=true;draw();portrait()},
  setShift(v){shift=v;draw()},
  pause(v){paused=Boolean(v);if(v)draw()},
  react(kind){if(paused||reduce||!['nod','turn'].includes(kind))return false;reaction={kind,at:elapsed,duration:kind==='nod'?1000:2200};draw();return true}
 };
 draw();portrait();requestAnimationFrame(loop);
})();
