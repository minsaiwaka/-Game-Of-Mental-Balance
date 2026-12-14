(function(){
 'use strict';
 const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');
 let patientIndex=0,paused=false,frame=0,last=0,shift='日';
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function hash(n){return ((Math.sin(n*127.1+311.7)*43758.5453)%1+1)%1}
 function person(c,x,y,scale,index,portrait=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
  const fill=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)};
  const tones=['#939793','#777e7b','#91938c','#777c79','#b4b6ad','#858a87'];
  const coat=tones[index%tones.length],hair=['#424744','#575b57','#303a37','#636660','#89908a','#50554f','#69716a','#3b433e'][Math.floor(index/7)%8],skin=['#bcc0b0','#a6afa2','#8e9b8e','#b3b7a8','#9ba999'][Math.floor(index/11)%5];
  fill(-11,25,22,29,coat);fill(-16,31,6,19,coat);fill(10,31,6,19,coat);fill(-13,48,8,5,'#9da49c');fill(6,48,8,5,'#9da49c');
  fill(-9,53,8,20,'#4b5550');fill(2,53,8,20,'#4b5550');fill(-11,72,10,4,'#313e37');fill(2,72,11,4,'#313e37');
  fill(-5,20,10,8,'#aeb5a7');fill(-10,3,20,19,skin);fill(-12,6,3,11,'#929d8c');fill(10,7,3,10,'#a0aa99');
  fill(-11,1,23,7,hair);fill(-8,-2,16,5,hair);fill(-12,4,5,7,hair);fill(9,4,4,9,hair);
  if(index%3===1){fill(-9,12,7,2,'#59675a');fill(2,12,7,2,'#59675a');fill(-2,12,4,1,'#59675a')}
  else{fill(-7,12,4,1,'#526350');fill(3,13,4,1,'#526350')}
  fill(-7,15,4,1,'#949f8e');fill(3,16,4,1,'#949f8e');fill(-2,20,4,1,'#899780');fill(-2,28,4,24,'#586c57');fill(2,29,2,23,'#c3ccba');fill(-8,28,5,8,'#bdc8b3');fill(4,28,5,8,'#bdc8b3');
  if(Math.floor(index/13)%3===0){fill(-12,6,4,21,hair);fill(10,6,4,19,hair)}
  if(Math.floor(index/17)%4===0){fill(-9,-1,18,3,'#a4afa2');fill(-11,2,23,2,'#98a596')}
  if(Math.floor(index/23)%3===0){fill(-5,6,4,2,skin);fill(2,7,5,2,skin)}
  if(index%4===2){fill(-12,34,26,4,'#697969');fill(-4,29,8,9,'#697969')}
  if(!portrait){fill(-13,46,18,11,'#d7dccf');fill(-11,48,11,1,'#98a68e');fill(-11,51,14,1,'#98a68e')}
  c.restore();
 }
 function draw(ts=0){
  const w=960,h=350;ctx.imageSmoothingEnabled=false;
  r(0,0,w,h,'#8c9590');
  // Cold tiled corridor, drawn on an intentionally low resolution pixel grid.
  for(let y=0;y<240;y+=38)for(let x=0;x<960;x+=64){const n=Math.floor(hash(x+y)*10);r(x+1,y+1,62,36,`rgb(${145+n},${153+n},${146+n})`);r(x,y,1,38,'#818c83');r(x,y,64,1,'#78867b')}
  r(0,186,w,8,'#68796d');r(0,194,w,80,'#87978a');
  r(0,274,w,76,'#718477');
  for(let i=0;i<10;i++){r(0,277+i*9,w,1,'#87998a');r(i*130-140,274,2,76,'#607969')}
  // Door and notice board beyond the glass.
  r(713,58,113,217,'#63766a');r(719,64,101,207,'#9cac9c');r(726,70,87,139,'#758b7b');r(729,74,81,130,'#8fa392');
  r(771,217,8,4,'#4b6555');r(751,91,36,16,'#c7d0bd');r(758,97,22,2,'#809673');
  r(162,67,112,83,'#879b88');r(167,72,102,73,'#c1cbb8');r(177,82,51,5,'#788f70');
  for(let i=0;i<5;i++)r(178,96+i*7,77-(i%2)*15,2,'#99ac8b');
  r(331,63,58,84,'#b9c5b0');r(338,70,44,6,'#798f70');r(355,90,9,27,'#839974');r(346,99,27,9,'#839974');
  r(340,127,40,2,'#91a580');r(340,133,31,2,'#91a580');
  // Waiting chairs and distant silhouettes.
  r(48,239,210,9,'#60776a');r(57,248,7,29,'#526d5d');r(237,248,7,29,'#526d5d');
  r(57,205,57,29,'#788e7e');r(124,205,57,29,'#788e7e');r(191,205,57,29,'#788e7e');
  ctx.globalAlpha=.5;person(ctx,124,161,1.35,5);person(ctx,865,159,1.5,3);ctx.globalAlpha=1;
  // Recessed fluorescent strip.
  r(286,7,340,9,'#677c6b');r(293,15,326,5,'#d7dfcc');r(300,20,313,3,'#b4c5a7');
  if(!paused && !reduce){ctx.globalAlpha=.035+(Math.sin(ts*.0017)*.02);r(280,21,350,215,'#e8efdb');ctx.globalAlpha=1}
  // Main visitor in front of the dispensing slot.
  const bob=paused||reduce?0:Math.floor(Math.sin(ts*.0012)*1.3);
  person(ctx,485,112+bob,2.9,patientIndex);
  // Glass tint and pixel reflections.
  ctx.globalAlpha=.19;r(0,0,w,304,'#bfcec2');ctx.globalAlpha=.12;
  for(let i=0;i<6;i++){r(60+i*8,0,6,276,'#dae3d4');r(567+i*9,0,7,276,'#dae3d4')}
  ctx.globalAlpha=.16;r(0,118,960,2,'#d6e0d0');r(0,122,960,1,'#d6e0d0');ctx.globalAlpha=1;
  // Frosted lower panel, speaking grille and dispensing opening.
  r(0,276,w,74,'#8e9f90');r(0,279,w,2,'#bbc8b4');
  for(let y=283;y<340;y+=4)for(let x=0;x<960;x+=4)if(hash(x+y*960)>.61)r(x,y,2,2,'#a5b5a0');
  r(385,257,205,58,'#627969');r(390,262,195,48,'#3f5d4c');r(396,269,183,37,'#667d69');r(400,274,175,29,'#8fa18b');
  r(427,291,120,12,'#c6cdbd');r(435,295,40,1,'#8f9e83');r(485,295,52,1,'#8f9e83');
  r(626,218,32,39,'#728771');r(629,221,26,32,'#aebca4');for(let y=225;y<249;y+=4)for(let x=633;x<652;x+=4)r(x,y,1,1,'#596f58');
  // Wear, scratches and fine ordered grain.
  ctx.globalAlpha=.12;for(let i=0;i<650;i++){const x=Math.floor(hash(i+19)*960),y=Math.floor(hash(i+500)*350);r(x,y,1+i%2,1,i%2?'#e9ecdf':'#364b3c')}ctx.globalAlpha=1;
  r(2,0,14,h,'#647a6a');r(944,0,14,h,'#647a6a');if(shift==='夜'){ctx.globalAlpha=.16;r(0,0,w,h,'#15241b');ctx.globalAlpha=1;}OneBit.render(canvas,2);
 }
 function loop(ts){if(!paused&&ts-last>100){draw(ts);last=ts;frame++}requestAnimationFrame(loop)}
 window.Scene={setPatient(i){patientIndex=i;draw();const p=document.getElementById('portrait'),c=p.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#b4bcb1';c.fillRect(0,0,54,64);person(c,27,7,.78,i,true);OneBit.render(p,1)},setShift(v){shift=v;draw()},pause(v){paused=v;if(v)draw()}};
 draw();requestAnimationFrame(loop);
})();
