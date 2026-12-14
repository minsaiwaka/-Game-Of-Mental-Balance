(function(){
 'use strict';
 function icon(canvas,kind){
  const c=canvas.getContext('2d'),size=24;
  const bg='#282e33',panel='#353d42',edge='#657078',ink='#cbd1cd',light='#e7e8dd',shade='#929f9e';
  c.imageSmoothingEnabled=false;c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(canvas.width/size,canvas.height/size);
  const r=(x,y,w,h,col=ink)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const line=(x0,y0,x1,y1,col=ink,width=1)=>{let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(;;){r(x0,y0,width,width,col);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
  const calendar=()=>{r(5,6,14,14,ink);r(6,9,12,10,panel);r(5,8,14,2,shade);r(8,4,2,4,light);r(14,4,2,4,light)};
  r(0,0,24,24,bg);r(1,1,22,22,edge);r(2,2,20,20,panel);r(3,3,18,1,'#434c52');r(3,20,18,1,'#242a2e');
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
   case 'locked':
   default:
    r(8,6,8,2,ink);r(6,8,3,2,ink);r(14,8,3,4,ink);r(12,12,4,2,ink);r(10,14,3,2,ink);r(10,18,3,3,ink);break;
  }
  c.restore();OneBit.render(canvas,2);
 }
 function ending(canvas,kind,seed=0){const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},W=canvas.width,H=canvas.height;
  r(0,0,W,H,'#2e3732');r(0,211,W,79,'#555f56');r(32,28,656,180,'#7b857a');for(let x=32;x<688;x+=50)r(x,28,1,180,'#65725f');for(let y=28;y<210;y+=36)r(32,y,656,1,'#65725f');r(289,16,142,5,'#d4dbca');r(247,184,236,12,'#b0bbaa');r(258,196,8,67,'#6e7d68');r(465,196,8,67,'#6e7d68');
  if(kind==='spring'){r(258,41,204,132,'#e0e6d8');r(265,48,190,118,'#c4d1bb');r(356,41,5,132,'#82977a');for(let i=0;i<11;i++){const x=278+(i*29)%166,y=60+(i*17)%87;r(x,y,12,4,'#a5b99b');r(x+4,y-4,4,12,'#a5b99b')}r(320,159,30,25,'#919e82');r(329,131,4,29,'#758e68');r(314,141,18,5,'#849a76');r(332,131,15,5,'#849a76');r(383,168,50,16,'#cbd2bd');r(390,172,36,2,'#87967c')}
  else if(kind==='candle'){r(258,41,204,132,'#3a483c');r(282,157,19,27,'#acae92');r(287,147,8,10,'#c7bea0');r(291,140,2,8,'#e5dcc0');r(337,170,70,14,'#b2b8a2');r(342,174,58,2,'#77876c');r(428,170,23,4,'#9ca88e');r(431,173,3,10,'#9ca88e');r(444,173,3,7,'#9ca88e');c.fillStyle='#1c2921bb';c.fillRect(0,0,W,H);r(290,141,3,8,'#d5c8a7');r(503,63,26,117,'#9ba98a')}
  else if(kind==='bone'){r(258,41,204,132,'#556353');r(355,41,5,132,'#293d2b');for(let i=0;i<8;i++){r(400+i*4,83+i*10,3,13,'#b6c1a9');r(400-i*7,83+i*9,9,2,'#b6c1a9')}r(300,164,56,20,'#b6c1a5');r(347,168,50,15,'#a6b397');r(315,171,26,2,'#798e6c');r(385,149,18,35,'#475d42');r(383,146,22,7,'#8f9f7e');r(250,218,228,2,'#87987a')}
  else{r(258,41,204,132,'#88967d');for(let i=0;i<12;i++)r(258,45+i*10,204,7,i%2?'#a0ad94':'#98a58c');r(307,152,35,32,'#a7b39b');r(349,160,48,24,'#b9c4ad');r(402,155,36,29,'#929f83');for(let i=0;i<9;i++)r(52,50+i*18,616,7,'#adb8a144');r(0,0,W,H,'#8f9b8220')}
  for(let i=0;i<450;i++){const h=Campaign.hash(seed,kind,i);r(h%W,(h>>>10)%H,1,1,i%2?'#d8dec31c':'#20321d18')}
 }
 function clock(canvas,minutes){
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const line=(x0,y0,x1,y1,width=1)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let err=dx+dy;for(;;){r(x0-Math.floor(width/2),y0-Math.floor(width/2),width,width,'#000');if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=sx}if(e2<=dx){err+=dx;y0+=sy}}};
  r(0,0,96,96,'#000');r(2,2,92,92,'#fff');
  for(let y=4;y<92;y++)for(let x=4;x<92;x++){const d=(x-47.5)**2+(y-47.5)**2;if(d<=43**2)r(x,y,1,1,d<=39**2?'#fff':'#000')}
  for(let i=0;i<60;i++){const a=i*Math.PI/30-Math.PI/2,outer=36,inner=i%5===0?29:34;line(48+Math.cos(a)*inner,48+Math.sin(a)*inner,48+Math.cos(a)*outer,48+Math.sin(a)*outer,i%5===0?2:1)}
  const minute=(minutes%60)/60*Math.PI*2-Math.PI/2,hour=(minutes%720)/720*Math.PI*2-Math.PI/2;
  line(48,48,48+Math.cos(hour)*20,48+Math.sin(hour)*20,4);line(48,48,48+Math.cos(minute)*29,48+Math.sin(minute)*29,2);r(45,45,6,6,'#000');r(47,47,2,2,'#fff');
 }
 const endingOriginal=ending;ending=function(canvas,kind,seed){endingOriginal(canvas,kind,seed);OneBit.render(canvas,3)};window.PixelArt={icon,ending,clock};
})();
