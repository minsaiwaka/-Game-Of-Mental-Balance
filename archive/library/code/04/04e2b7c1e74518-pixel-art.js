(function(){
 'use strict';
 function icon(canvas,kind){
  const c=canvas.getContext('2d'),size=24;
  const relief=window.DepthArt?.iconMaterial(kind);
  const bg='#282e33',panel='#353d42',edge=relief?'#78929a':'#657078';
  const [ink,light,shade]=relief||['#cbd1cd','#e7e8dd','#929f9e'];
  c.imageSmoothingEnabled=false;c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(canvas.width/size,canvas.height/size);
  const r=(x,y,w,h,col=ink)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const line=(x0,y0,x1,y1,col=ink,width=1)=>{let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(;;){r(x0,y0,width,width,col);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
  const calendar=()=>{r(5,6,14,14,ink);r(6,9,12,10,panel);r(5,8,14,2,shade);r(8,4,2,4,light);r(14,4,2,4,light)};
  r(0,0,24,24,bg);r(1,1,22,22,edge);r(2,2,20,20,panel);r(3,3,18,1,'#434c52');r(3,20,18,1,'#242a2e');
  if(relief){r(2,2,19,1,'#a8bab7');r(2,3,1,18,'#657e83');r(20,5,2,17,'#1c282d');r(4,21,16,1,'#1a252b')}
  switch(kind){
   case 'eye':
    r(8,7,8,1);r(6,8,3,1);r(15,8,3,1);r(4,9,3,2);r(17,9,3,2);r(3,11,3,2);r(18,11,3,2);r(5,13,3,2);r(16,13,3,2);r(8,15,8,1);r(7,14,3,1);r(14,14,3,1);r(9,9,6,5,shade);r(10,8,4,7,shade);r(11,10,2,4,bg);r(10,9,2,2,light);break;
   case 'chair':
    r(6,5,2,11);r(16,5,2,11);r(8,5,8,2);r(8,8,8,4,shade);r(8,9,8,1,panel);r(5,14,14,3);r(7,17,2,3);r(15,17,2,3);r(6,20,4,1,shade);r(14,20,4,1,shade);break;
   case 'hourglass':
    r(5,4,14,2);r(5,18,14,2);r(6,6,2,3,shade);r(16,6,2,3,shade);line(7,9,11,12,shade);line(16,9,12,12,shade);line(11,12,7,17,shade);line(12,12,16,17,shade);r(8,7,8,2,ink);r(9,9,6,1);r(10,10,4,1);r(11,12,2,2,light);r(10,15,4,1);r(9,16,6,2);break;
   case 'sun':
    r(9,8,6,8,ink);r(8,9,8,6,ink);r(10,9,4,5,light);r(11,4,2,2);r(11,18,2,2);r(4,11,2,2);r(18,11,2,2);r(6,6,2,2,shade);r(16,6,2,2,shade);r(6,16,2,2,shade);r(16,16,2,2,shade);break;
   case 'plus':
    r(9,5,6,14);r(5,9,14,6);r(10,6,2,11,light);r(6,10,11,2,light);break;
   case 'sprout':
    r(4,19,16,1,shade);r(7,17,10,2,shade);r(11,11,2,7,ink);r(6,8,4,3,shade);r(8,10,4,3,shade);r(13,6,5,3,ink);r(12,9,4,3,ink);r(14,7,2,1,light);break;
   case 'crack':
    r(6,4,12,16,ink);r(8,6,8,1,shade);r(8,9,6,1,shade);line(13,4,10,9,bg,2);line(10,9,14,12,bg,2);line(14,12,10,16,bg,2);line(10,16,11,19,bg,2);r(7,15,2,1,shade);r(14,17,2,1,shade);break;
   case 'bolt':
    r(12,4,5,2,light);r(10,6,6,2,light);r(9,8,6,2,light);r(7,10,9,2,light);r(6,12,11,2,ink);r(11,14,5,2,ink);r(10,16,4,2,ink);r(9,18,3,2,ink);r(10,20,1,1,shade);break;
   case 'minus':
    r(5,10,14,5);r(6,11,12,1,light);r(6,14,12,1,shade);r(8,18,8,1,'#6e7a7e');break;
   case 'day':
    r(4,4,16,16,ink);r(6,6,12,12,'#74817f');r(12,7,4,4,light);r(11,8,6,2,light);r(6,15,12,3,shade);r(6,16,12,2,ink);r(11,5,2,14,panel);r(5,11,14,2,panel);r(3,20,18,1,shade);break;
   case 'night':
    r(9,5,7,2);r(7,7,8,2);r(6,9,8,5);r(7,14,9,3);r(9,17,8,2);r(15,15,3,2);r(13,5,5,8,panel);r(15,11,4,4,panel);r(5,5,1,3,shade);r(4,6,3,1,shade);r(18,7,1,3,light);r(17,8,3,1,light);r(4,17,1,1,shade);break;
   case 'calendar':
    calendar();r(9,11,7,2,light);r(14,13,2,2,light);r(12,15,2,2,light);r(11,17,2,1,light);break;
   case 'calendarFull':
    calendar();for(let y=11;y<=17;y+=3)for(let x=7;x<=15;x+=4){r(x,y,2,2,shade);r(x,y,1,1,light)}r(17,18,3,2,light);r(19,16,2,3,light);break;
   case 'check':
    line(5,12,10,17,ink,2);line(10,17,18,7,ink,2);r(6,11,2,1,light);r(18,6,2,1,light);break;
   case 'doubleCheck':
    line(3,11,7,15,shade,2);line(7,15,14,6,shade,2);line(9,14,13,18,light,2);line(13,18,20,9,light,2);break;
   case 'phone':
    r(6,5,4,2);r(5,7,5,4);r(6,11,3,3,shade);r(8,13,3,3,shade);r(10,15,4,3,shade);r(14,15,4,5);r(18,16,2,3);r(15,19,3,1);r(7,6,2,1,light);r(15,16,2,1,light);r(13,5,3,1,shade);r(16,6,2,1,shade);r(18,8,1,3,shade);break;
   case 'clock':
    r(8,4,8,2);r(5,6,14,2);r(4,8,16,8);r(6,16,12,2);r(8,18,8,2);r(8,6,8,12,panel);r(6,8,12,8,panel);r(11,6,2,2,shade);r(11,16,2,2,shade);r(6,11,2,2,shade);r(16,11,2,2,shade);r(11,8,2,5,light);r(12,11,4,2,light);r(3,20,3,1,shade);r(18,20,3,1,shade);break;
   case 'leaf':
    r(14,5,5,5,shade);r(10,6,7,7,shade);r(7,9,8,7,shade);r(5,12,7,5,shade);r(6,16,4,2,shade);line(5,19,17,7,light);line(9,15,8,11,ink);line(12,12,16,13,ink);line(14,10,14,7,ink);break;
   case 'tree':
    r(10,5,4,3,ink);r(8,8,8,3,ink);r(6,11,12,3,shade);r(4,14,16,3,ink);r(10,17,4,3,shade);r(8,20,8,1,shade);r(10,9,2,1,light);r(6,15,3,1,light);r(14,12,2,1,light);break;
   case 'letter':
    r(4,7,16,12,ink);r(5,8,14,10,shade);line(5,8,11,13,light);line(18,8,12,13,light);line(5,17,9,13,ink);line(18,17,14,13,ink);r(10,12,4,3,ink);r(11,13,2,1,panel);r(6,5,10,1,shade);break;
   case 'bottles':
    r(6,4,6,3,ink);r(7,7,4,2,shade);r(5,9,8,11,shade);r(6,11,6,6,ink);r(8,12,2,4,panel);r(7,13,4,2,panel);r(15,8,4,2,light);r(16,10,2,2,shade);r(14,12,6,8,ink);r(15,15,4,3,panel);r(15,19,4,1,shade);break;
   case 'flower':
    r(10,4,4,4,ink);r(6,8,4,4,ink);r(14,8,4,4,ink);r(10,12,4,3,ink);r(10,8,4,4,shade);r(11,9,2,2,light);r(11,15,2,5,shade);r(6,16,4,2,shade);r(9,17,3,2,shade);r(13,16,4,2,shade);break;
   case 'fracture':
    r(5,4,3,3);r(8,5,3,3);r(4,7,4,3);line(8,9,10,11,ink,3);r(10,11,2,2,shade);r(12,12,2,2,shade);line(14,14,16,16,ink,3);r(17,15,3,3);r(15,18,3,3);r(19,18,2,2);r(7,14,2,1,light);r(5,16,2,1,shade);r(15,8,2,1,light);r(17,6,2,1,shade);break;
   case 'fog':
    r(5,5,11,2,shade);r(10,8,9,2,ink);r(4,11,13,2,shade);r(8,14,12,2,ink);r(4,17,12,2,shade);r(6,8,2,2,shade);r(18,11,2,2,shade);r(4,14,2,2,ink);r(18,17,2,2,shade);break;
   case 'end-night':
    r(5,5,14,15,ink);r(7,7,10,11,panel);r(11,6,2,13);r(6,12,12,1);r(8,8,3,3,light);r(9,8,2,2,panel);r(3,20,18,1,light);break;
   case 'end-wine':
    r(9,4,6,3);r(10,7,4,3,shade);r(7,10,10,10,ink);r(8,12,8,5,panel);r(9,13,6,3,light);r(11,18,2,1,panel);r(5,20,14,1,shade);break;
   case 'end-worm':
    r(4,5,7,14,ink);r(13,5,7,14,shade);r(11,7,2,14,ink);for(let y=8;y<17;y+=3){r(6,y,3,1,panel);r(15,y,3,1,panel)}line(16,7,13,11,panel,2);line(13,11,17,15,panel,2);r(17,15,1,2,panel);break;
   case 'fox':
    r(5,4,3,6);r(16,4,3,6);r(7,6,2,3,light);r(15,6,2,3,light);r(5,10,14,4);r(7,14,10,3);r(9,17,6,2);r(11,19,2,2,light);r(7,11,3,2,panel);r(14,11,3,2,panel);r(11,16,2,2,panel);break;
   case 'full-rest':
    r(4,11,16,4);r(4,8,2,12);r(18,8,2,12);r(6,15,2,4);r(16,15,2,4);r(7,8,4,3,shade);r(12,8,5,3,ink);r(9,4,6,1,light);r(11,5,2,2,light);break;
   case 'composure':
    r(5,4,14,16,ink);r(7,6,10,12,panel);r(8,7,2,2,light);r(14,7,2,2,light);r(8,14,2,2);r(11,10,2,6,light);r(10,16,5,1);r(14,13,2,1);break;
   case 'breath':
    r(5,9,2,8);r(7,7,2,2);r(5,17,2,2);r(10,6,9,1,light);r(17,7,3,3,light);r(9,11,7,1);r(14,12,4,3);r(10,17,8,1,shade);r(16,18,3,2,shade);r(4,11,2,1,panel);break;
   case 'audit':
    r(5,4,11,15,ink);r(7,7,7,1,panel);r(7,10,5,1,panel);r(10,12,8,7,light);r(12,13,4,4,panel);r(17,18,3,3,light);r(14,14,1,2,ink);break;
   case 'strength-range':
    for(let i=0;i<3;i++){r(4+i*6,13-i*3,4,7+i*3,light);r(5+i*6,15-i*3,2,1,bg)}r(5,5,2,2);r(11,5,2,2);r(17,5,2,2);break;
   case 'measure-cup':
    r(5,5,2,15,light);r(17,5,2,15,light);r(7,18,10,2,light);r(7,13,10,4,ink);for(let y=7;y<17;y+=3)r(7,y,4,1,light);r(19,6,2,2);break;
   case 'herb-box':
    r(5,9,14,11,light);r(6,10,12,8,panel);r(5,6,14,2);r(7,4,10,1);r(11,12,2,6,light);r(8,11,3,3,light);r(13,10,3,3,light);break;
   case 'return-tabs':
    for(let i=0;i<3;i++){r(4+i*5,5+i*3,4,10,light);r(5+i*5,7+i*3,2,1,panel)}line(8,18,4,18,light);line(4,18,6,16,light);r(16,5,4,2);break;
   case 'repair-line':
    line(4,16,9,11,light,2);line(13,12,18,7,light,2);r(10,8,2,9);r(8,10,6,1,panel);r(8,13,6,1,panel);r(5,5,2,2);r(17,18,2,2);break;
   case 'six-stamps':
    for(let y=0;y<2;y++)for(let x=0;x<3;x++){r(4+x*6,6+y*7,4,5,light);r(5+x*6,8+y*7,2,1,panel)}r(7,4,10,1);r(7,20,10,1);break;
   case 'seven-sheets':
    for(let i=0;i<7;i++)r(4+i*2,4+i*2,2,7,light);r(5,19,14,1);r(18,6,2,11);r(8,8,7,7,panel);r(9,9,6,1,light);r(13,10,2,2,light);r(11,12,2,3,light);break;
   case 'two-hands':
    r(4,12,3,8,light);r(17,12,3,8,light);r(7,15,4,3);r(13,15,4,3);line(7,12,10,15,light,2);line(16,12,13,15,light,2);r(9,5,6,6,light);r(10,6,4,3,panel);break;
   case 'patient-chair':
    r(8,4,8,3);r(9,7,6,4,light);r(6,12,12,3,light);r(5,11,2,8);r(17,11,2,8);r(8,15,2,5);r(14,15,2,5);r(3,20,18,1);break;
   case 'three-lines':
    r(4,5,16,13,light);r(7,18,3,3,light);for(let y=8;y<16;y+=3){r(6,y,2,1,panel);r(10,y,8,1,panel)}break;
   case 'closed-file':
    r(4,7,16,13,light);r(5,5,7,2,light);r(6,9,12,9,panel);r(9,12,6,5,light);r(10,10,4,3,light);r(11,11,2,2,panel);r(11,14,2,1,panel);break;
   case 'archive-pair':
    r(4,5,7,15,light);r(13,4,7,15,light);for(let y=8;y<18;y+=3){r(6,y,3,1,panel);r(15,y-1,3,1,panel)}r(11,10,2,2);break;
   case 'code-slip':
    r(4,6,16,13,light);r(5,8,14,9,panel);for(let x=6;x<18;x+=3)r(x,10,1,5,light);r(7,4,10,1);r(8,20,8,1);break;
   case 'swap-boxes':
    r(4,6,6,7,light);r(14,12,6,7,light);r(5,8,4,1,panel);r(15,14,4,2,panel);line(12,6,19,6,light);line(19,6,17,4,light);line(12,19,5,19,light);line(5,19,7,21,light);break;
   case 'sealed-bag':
    r(6,5,12,3,light);r(5,9,14,11,light);r(7,10,10,8,panel);r(10,3,4,2);line(8,14,11,17,light);line(11,17,16,11,light);break;
   case 'open-ledger':
    r(3,6,8,13,light);r(13,6,8,13,light);r(11,8,2,13);for(let y=9;y<18;y+=3){r(5,y,4,1,panel);r(15,y,4,1,panel)}r(8,4,8,1);break;
   case 'locked':
   default:
    r(8,6,8,2,ink);r(6,8,3,2,ink);r(14,8,3,4,ink);r(12,12,4,2,ink);r(10,14,3,2,ink);r(10,18,3,3,ink);break;
  }
  c.restore();if(!relief)OneBit.render(canvas,2);
 }
 function ending(canvas,kind,seed=0){
  if(globalThis.window?.DepthArt?.ending(canvas,kind))return;
  if(globalThis.window?.NextArt?.ending(canvas,kind))return;
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.save();c.scale(canvas.width/720,canvas.height/290);
  const r=(x,y,w,h,v='#fff')=>{c.fillStyle=v;c.fillRect(x,y,w,h)},line=(x,y,x2,y2,w=1)=>{const n=Math.max(Math.abs(x2-x),Math.abs(y2-y));for(let i=0;i<=n;i++)r(Math.round(x+(x2-x)*i/Math.max(1,n)),Math.round(y+(y2-y)*i/Math.max(1,n)),w,w)};
  r(0,0,720,290,'#000');r(0,240,720,2);r(50,32,620,1);r(50,32,1,208);r(669,32,1,208);r(294,19,132,6);r(300,26,120,2);
  const desk=()=>{r(206,194,308,7);r(217,201,6,70);r(497,201,6,70);r(242,206,224,2)};
  const sheet=(x,y)=>{r(x,y,49,27);r(x+5,y+6,28,2,'#000');r(x+5,y+12,38,1,'#000');r(x+5,y+18,20,1,'#000')};
  const window=()=>{r(224,49,272,127);r(230,55,260,115,'#000');r(356,51,5,122);r(227,112,266,4)};
  if(kind==='spring'){
   r(74,51,570,142);for(let y=52;y<193;y+=4)for(let x=75;x<644;x+=4)if((x+y)%8===0)r(x,y,2,2,'#000');r(220,45,280,132,'#000');window();r(231,56,124,55);r(362,56,127,55);for(let i=0;i<13;i++){const x=237+i*19,y=73+(i*17)%66;r(x,y,13,3);r(x+5,y-4,3,11)}desk();sheet(391,166);r(286,170,30,24);r(298,134,3,36);r(281,146,19,4);r(300,137,19,4);r(293,128,13,8);r(289,131,21,3);line(57,262,207,244);line(511,244,665,263);
  }else if(kind==='night'){
   window();for(let i=0;i<75;i++){const v=Campaign.hash(seed,'rain',i);const x=233+v%250,y=57+(v>>>9)%111;r(x,y,1,4)}r(439,65,16,19);r(445,63,14,18,'#000');desk();sheet(261,167);r(423,175,24,19);r(448,178,6,10);r(450,180,2,6,'#000');r(416,195,40,2);line(440,165,437,157);line(440,152,442,145);r(80,211,68,7);r(84,218,4,22);r(139,218,4,22);r(84,184,59,28);r(88,188,51,21,'#000');
  }else if(kind==='wine'){
   window();for(let x=233;x<489;x+=12)r(x,55,4,115);desk();sheet(260,167);r(387,120,34,74);r(393,97,22,24);r(391,92,26,7);r(392,143,24,28,'#000');r(396,149,16,2);r(396,154,16,2);r(396,160,9,2);r(443,167,25,27);r(447,172,17,15,'#000');for(let i=0;i<7;i++)r(87+i*8,56+i*18,2,44);r(550,180,55,14);r(553,184,48,2,'#000');
  }else if(kind==='worm'){
   window();desk();for(let n=0;n<6;n++){sheet(244+n*32,164-n*8);r(245+n*32,188-n*8,50,3,'#000')}r(95,75,67,165);for(let y=83;y<235;y+=27){r(101,y,55,20);for(let x=106;x<153;x+=8)r(x,y+3,3,14,'#000')}for(let i=0;i<19;i++){const h=Campaign.hash(seed,'worm',i),x=231+h%250,y=62+(h>>>11)%105;r(x,y,4,4);r(x+4,y+3,6,2)}r(537,120,62,120);for(let y=127;y<236;y+=10)r(540,y,55,3);
  }else if(kind==='bone'){
   window();desk();sheet(300,164);line(397,52,370,87,3);line(370,87,405,119,3);line(405,119,377,171,3);line(371,86,342,98,2);line(404,119,444,111,2);r(468,170,28,24);r(473,176,18,10,'#000');r(462,197,43,3);line(265,245,324,275,2);line(324,275,379,253,2);r(93,192,67,7);r(101,199,4,41);r(148,199,4,41);r(109,183,50,8);line(115,184,140,145,5);line(141,145,176,164,5);
  }else{
   for(let x=72;x<646;x+=48){r(x,45,24,194);r(x+3,48,18,186,'#000')}r(292,43,137,197,'#000');r(294,43,3,197);r(425,43,3,197);r(297,43,128,3);r(306,52,108,186);r(314,61,92,168,'#000');r(324,72,72,157);r(407,136,5,3);r(199,200,70,37);r(204,206,60,25,'#000');r(210,212,17,15);r(234,212,25,2);r(234,220,18,2);line(298,242,232,289);line(424,242,487,289);for(let y=50;y<239;y+=15)r(74,y,209,1);
  }
  c.restore();
 }
 function clock(canvas,minutes){
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const line=(x0,y0,x1,y1,width=1)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let err=dx+dy;for(;;){r(x0-Math.floor(width/2),y0-Math.floor(width/2),width,width,'#000');if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=sx}if(e2<=dx){err+=dx;y0+=sy}}};
  c.clearRect(0,0,96,96);
  if(!window.NextArt?.clock(canvas)){
  for(let y=4;y<92;y++)for(let x=4;x<92;x++){const d=(x-47.5)**2+(y-47.5)**2;if(d<=43**2)r(x,y,1,1,d<=39**2?'#fff':'#000')}
  for(let i=0;i<60;i++){const a=i*Math.PI/30-Math.PI/2,outer=36,inner=i%5===0?29:34;line(48+Math.cos(a)*inner,48+Math.sin(a)*inner,48+Math.cos(a)*outer,48+Math.sin(a)*outer,i%5===0?2:1)}
  }
  const minute=(minutes%60)/60*Math.PI*2-Math.PI/2,hour=(minutes%720)/720*Math.PI*2-Math.PI/2;
  line(48,48,48+Math.cos(hour)*20,48+Math.sin(hour)*20,4);line(48,48,48+Math.cos(minute)*29,48+Math.sin(minute)*29,2);r(45,45,6,6,'#000');r(47,47,2,2,'#fff');
 }
 window.PixelArt={icon,ending,clock};
})();
