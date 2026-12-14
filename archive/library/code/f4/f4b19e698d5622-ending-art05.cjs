const fs=require('fs'),p='outputs/night-window/dist/pixel-art.js';let t=fs.readFileSync(p,'utf8'),a=t.indexOf(' function ending('),b=t.indexOf(' function clock(',a);t=t.slice(0,a)+` function ending(canvas,kind,seed=0){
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
`+t.slice(b);t=t.replace("const endingOriginal=ending;ending=function(canvas,kind,seed){endingOriginal(canvas,kind,seed);OneBit.render(canvas,3)};",'');fs.writeFileSync(p,t);
