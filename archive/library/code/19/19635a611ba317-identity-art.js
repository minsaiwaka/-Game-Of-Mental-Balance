(function(root){
 'use strict';
 const EMPLOYER='臨港精神衛生中心',FIELDS=['hair','eyes','nose','mouth','face','accessory'];
 const hash=(seed,k)=>{let n=Math.imul((Number(seed)||0)^Math.imul(k+1,0x9e3779b9),0x85ebca6b);return(n^(n>>>16))>>>0};
 function parts(seed,gender){const p={gender:gender==='女'?1:gender==='男'?0:(seed>>>8)&1};FIELDS.forEach((k,i)=>p[k]=hash(seed,i)%8);p.hair=seed&7;return p}
 function valid(p){return Boolean(p&&[0,1].includes(p.gender)&&FIELDS.every(k=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<8))}
 function head(c,p,pose={}){
  const r=(x,y,w,h,color='#000')=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const faceWidths=[[10,13,14,14,13,11],[12,14,15,15,14,12],[9,12,13,13,12,9],[11,14,15,14,12,9],[9,12,14,15,14,10],[13,15,15,15,13,10],[10,13,14,13,12,11],[12,14,14,13,11,8]][p.face];
  // Pixel contour uses six stepped bands rather than a rectangular face.
  faceWidths.forEach((w,i)=>{r(24-w,5+i*4,w*2+1,5);r(25-w,6+i*4,w*2-1,4,'#fff')});
  r(7,12,3,7);r(39,12,3,7);r(8,13,2,4,'#fff');r(39,13,2,4,'#fff');
  const h=p.hair;
  r(10,3,29,7);r(14,0,21,5);r(8,8,5,h===0||h===6?25:12);r(37,8,4,h===0||h===7?25:11);
  if(h===0){r(9,27,6,9);r(34,27,6,9);r(15,8,5,5);r(23,7,4,5);r(31,7,5,4)}
  if(h===1){r(15,5,3,7);r(23,4,4,5);r(29,4,4,6);r(35,5,3,7)}
  if(h===2){r(10,3,28,5,'#fff');r(13,3,22,1);r(12,7,4,4);r(35,7,3,3)}
  if(h===3){r(13,0,22,3,'#fff');r(11,5,24,2,'#fff');r(19,3,3,8)}
  if(h===4){r(14,2,20,7,'#fff');r(21,4,8,2);r(9,9,4,6);r(37,9,3,6)}
  if(h===5){for(let x=10;x<37;x+=7){r(x,0,5,6);r(x+2,7,4,5)}r(17,-2,4,4);r(29,-2,5,4)}
  if(h===6){r(3,6,7,21);r(4,25,5,10);r(14,4,22,2,'#fff');r(19,7,17,5)}
  if(h===7){r(7,15,5,20);r(38,15,5,20);r(12,8,26,5);r(17,12,5,3);r(28,12,6,3)}
  const eye=p.eyes,ey=16,blink=Boolean(pose.blink);
  if(!blink){
   const shapes=[[[0,0,5,1],[1,1,2,2]],[[0,0,6,1],[1,1,4,1]],[[0,1,4,1],[1,0,2,1]],[[0,0,5,2],[1,0,2,1]],[[0,0,6,1],[2,1,2,3]],[[0,1,5,1],[0,0,1,1]],[[0,0,4,1],[1,1,3,1],[0,3,4,1]],[[0,0,6,1],[3,1,1,2]]][eye];
   for(const x of [14,29])for(const [dx,dy,w,h]of shapes)r(x+dx,ey+dy,w,h);
  }else{r(14,17,6,1);r(29,17,6,1)}
  r(14,13,6,1);r(29,13,6,1);if(p.gender){r(13,ey-1,2,1);r(34,ey-1,2,1)}
  const nose=[[[0,0,1,3],[1,3,2,1]],[[1,0,1,4],[0,4,3,1]],[[0,1,1,2],[0,3,2,1]],[[1,0,1,3],[0,3,3,1]],[[0,0,1,4]],[[1,1,1,2],[0,3,4,1]],[[1,0,1,5],[2,4,1,1]],[[0,2,3,1],[1,1,1,1]]][p.nose];for(const [x,y,w,h]of nose)r(23+x,18+y,w,h);
  const mouths=[[[0,0,7,1]],[[0,1,2,1],[2,0,4,1],[6,1,2,1]],[[0,0,7,1],[2,1,4,1]],[[0,0,2,1],[2,1,5,1]],[[0,1,7,1],[5,0,2,1]],[[1,0,5,1],[0,1,1,1],[6,1,1,1]],[[0,0,8,2],[1,0,6,1]],[[1,1,6,1],[2,0,4,1]]][p.mouth];for(const [x,y,w,h]of mouths)r(20+x,26+y,w,h);
  const a=p.accessory;
  if(a===1||a===2){for(const x of [12,28]){r(x,14,10,7);r(x+1,15,8,5,'#fff')}r(22,16,6,1);if(a===2){r(13,15,8,1);r(29,15,8,1)}}
  if(a===3){r(38,23,3,4);r(39,24,1,2,'#fff')}
  if(a===4){r(17,29,17,3);for(let x=17;x<34;x+=3)r(x,29,1,1,'#fff')}
  if(a===5){r(14,21,5,1);r(30,21,5,1);r(15,23,3,1);r(31,23,3,1)}
  if(a===6){r(34,21,1,2);r(14,9,7,2,'#fff');r(15,9,4,1)}
  if(a===7){r(12,23,26,8);r(14,24,22,5,'#fff');r(18,26,14,1)}
 }
 function portrait(canvas,p){
  if(root.IDPortrait)return root.IDPortrait.paint(canvas,p);
  const c=canvas.getContext('2d');c.save();c.setTransform?.(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);const s=Math.min(canvas.width/64,canvas.height/80);c.translate((canvas.width-64*s)/2,(canvas.height-80*s)/2);c.scale(s,s);
  c.fillStyle='#000';c.fillRect(6,58,52,22);c.fillRect(11,51,42,16);c.fillStyle='#fff';c.fillRect(14,53,36,27);c.fillStyle='#000';c.fillRect(23,48,18,13);c.fillStyle='#fff';c.fillRect(25,48,14,12);c.fillStyle='#000';c.fillRect(30,62,4,18);c.fillRect(16,56,5,3);c.fillRect(43,56,5,3);
  c.translate(8,11);head(c,p);c.restore();
 }
 function person(c,x,y,scale,seed,portraitMode=false,pose={}){
  if(portraitMode)pose={};const p=typeof seed==='object'?seed:parts(seed,(seed>>>8)&1?'女':'男'),face=pose.face||0;
  c.save();c.translate(Math.round(x+(pose.sway||0)),Math.round(y));c.scale(scale,scale);
  const r=(x,y,w,h,color='#000')=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  // White contour is deliberate: coats stay separate from the black corridor.
  const broad=p.gender?0:2,breath=pose.breath||0;
  r(-17-broad,31+breath,35+broad*2,42,'#fff');r(-15-broad,32+breath,31+broad*2,40);r(-12,31+breath,25,36,'#fff');
  r(-19-broad,36+breath,7,25,'#fff');r(13+broad,37+breath,7,24,'#fff');r(-18-broad,38+breath,5,19);r(14+broad,39+breath,5,18);r(-17-broad,55+breath,4,7,'#fff');r(14+broad,56+breath,4,7,'#fff');
  r(-12,69,11,22,'#fff');r(2,69,11,22,'#fff');r(-11,69,9,20);r(3,69,9,20);r(-14,88,13,4);r(2,88,15,4);r(-13,88,11,1,'#fff');r(3,88,12,1,'#fff');
  const clothing=typeof seed==='number'?(seed>>>3)&3:1;
  if(clothing===0){r(-11,36+breath,23,30);r(-5,39+breath,1,20,'#fff');r(6,40+breath,1,19,'#fff')}
  if(clothing===2)for(let yy=39;yy<66;yy+=5)r(-11,yy+breath,23,2);
  if(clothing===3){r(-11,36+breath,23,30);for(let yy=39;yy<66;yy+=5){r(-9,yy+breath,5,2,'#fff');r(5,yy+breath+2,4,2,'#fff')}}
  r(-3,35+breath,5,28);r(-11,36+breath,6,4);r(6,37+breath,5,4);
  c.save();c.translate(0,breath+(pose.nod||0));
  if(face===0){c.translate(-24,-2);head(c,p,pose)}
  else if(face<3){const dir=pose.dir||1;c.scale(dir*(face===1?.84:.58),1);c.translate(-23,-2);head(c,p,pose);r(7,7,face===1?10:20,24);r(38,14,5,6);r(38,15,3,3,'#fff')}
  else{r(-15,2,29,32,'#fff');r(-14,0,29,28);r(-11,-3,23,5);r(-14,27,28,7);r(9,13,3,5,'#fff');for(let n=0;n<3;n++)r(-7+n*6,5,1,7,'#fff');if(p.hair===0||p.hair===7)r(-15,13,7,24)}
  c.restore();if(!portraitMode){r(-13,56,24,14);r(-12,57,22,11,'#fff');r(-9,60,16,1);r(-9,64,12,1)}c.restore();
 }
 const api={EMPLOYER,FIELDS,parts,valid,head,portrait,person};root.IdentityArt=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
