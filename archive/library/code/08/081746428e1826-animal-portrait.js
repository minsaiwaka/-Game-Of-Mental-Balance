/* Original animal portraits. These are cats and dogs, not human faces with animal ears. */
(function(root){
 'use strict';
 function paint(canvas,input,options={}){
  const p=root.IdentityArt.normalize(input),b=p.breed,cat=p.species==='cat',pose=options.pose||{},cv=document.createElement('canvas');cv.width=128;cv.height=160;const c=cv.getContext('2d');
  const r=(x,y,w,h,ink='#000')=>{c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const line=(x,y,x1,y1,ink='#000',w=1)=>{let dx=Math.abs(x1-x),sx=x<x1?1:-1,dy=-Math.abs(y1-y),sy=y<y1?1:-1,e=dx+dy;for(;;){r(x,y,w,w,ink);if(x===x1&&y===y1)break;let e2=e*2;if(e2>=dy){e+=dy;x+=sx}if(e2<=dx){e+=dx;y+=sy}}};
  const poly=(pts,ink='#000')=>{for(let y=Math.min(...pts.map(v=>v[1]));y<=Math.max(...pts.map(v=>v[1]));y++){let xs=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],z=pts[j];if(a[1]<=y&&z[1]>y||z[1]<=y&&a[1]>y)xs.push(a[0]+(y-a[1])*(z[0]-a[0])/(z[1]-a[1]))}xs.sort((a,z)=>a-z);for(let i=0;i<xs.length;i+=2)r(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1,ink)}};
  const stroke=(pts,ink='#000',w=1)=>{for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],ink,w)};
  const shape=pts=>{poly(pts,'#fff');stroke([...pts,pts[0]])};
  if(!options.transparent)r(0,0,128,160,'#fff');
  // Seated bodies and paws have animal proportions, with no human coat or collarbone.
  if(cat){
   const long=[3,5,6].includes(b),round=[1,5,8,11].includes(b),hairless=b===7;
   shape([[43,93],[34,107],[29,128],[29,154],[40,159],[87,159],[99,151],[101,129],[94,108],[84,94]]);
   shape([[91,126],[107,115],[116,119],[120,131],[116,145],[104,152],[94,152],[98,145],[108,138],[111,131],[108,126],[99,133]]);
   if(long){poly([[34,103],[26,115],[30,119],[25,132],[32,130],[29,145],[36,140],[40,153],[48,140],[57,149],[63,137],[75,148],[84,137],[94,147],[91,128],[99,127],[92,110]]);poly([[43,110],[50,119],[57,114],[64,128],[73,115],[81,121],[86,111],[87,137],[74,148],[50,145],[38,129]],'#fff')}
   if([0,2,4,9,10].includes(b))for(let y=112;y<148;y+=9){line(35,y,47,y+4);line(83,y+5,96,y+1)}
   shape([[43,127],[48,133],[49,154],[44,159],[34,159],[33,153],[37,148],[37,133]]);shape([[80,129],[86,133],[88,153],[84,159],[73,159],[71,154],[76,149],[76,133]]);for(const x of [38,43,77,82])line(x,153,x,157);
   const cy=round?50:44,l=round?26:30,rr=round?102:99;
   if(b===8){shape([[l,cy+4],[25,34],[39,28],[49,41]]);shape([[80,40],[91,27],[105,34],[101,cy+5]])}
   else{shape([[l+2,cy+8],[hairless?15:25,hairless?8:17],[hairless?45:48,cy-4]]);shape([[80,cy-4],[hairless?112:101,hairless?9:18],[rr-1,cy+9]]);poly([[31,37],[29,25],[42,41]]);poly([[88,41],[98,27],[97,43]])}
   const face=[[l,cy],[39,cy-12],[61,cy-16],[84,cy-11],[rr,cy+2],[rr+3,cy+24],[96,cy+40],[81,cy+52],[61,cy+57],[42,cy+51],[29,cy+38],[l-2,cy+19]];shape(face);
   if([0,2,10].includes(b)){for(const [x,y]of [[43,cy+2],[55,cy-6],[69,cy-7],[82,cy+1]])line(x,y,x+2,cy+11,'#000',2);for(let i=0;i<3;i++){line(l+4,cy+18+i*7,l+15,cy+22+i*6);line(rr-4,cy+18+i*7,rr-15,cy+22+i*6)}}
   if(b===2){stroke([[48,cy+3],[55,cy+11],[64,cy+3],[72,cy+11],[81,cy+3]],'#000',2);stroke([[38,115],[47,112],[51,118],[47,125],[39,126],[35,121],[38,115]],'#000',2);stroke([[87,130],[95,133],[96,142],[89,146],[82,141],[83,134],[87,130]],'#000',2)}
   if(b===10){for(const [x,y]of [[45,cy+14],[79,cy+13],[35,cy+31],[88,cy+31]]){r(x,y,4,2);r(x+2,y-2,3,6)}for(const [x,y]of [[43,116],[86,126],[44,137]]){r(x,y,4,2);r(x+2,y-2,2,6)}}
   if(b===1||b===9){for(let y=cy-4;y<cy+38;y+=5)for(let x=l+11;x<rr-9;x+=7)if(x<48||x>78||y<cy+13)r(x+(y%2),y,1,1);if(b===1){line(36,cy+38,42,cy+43);line(87,cy+43,94,cy+38)}}
   if(b===3||b===4){poly([[39,cy+1],[50,cy+8],[60,cy+24],[54,cy+44],[40,cy+40],[31,cy+27]]);poly([[86,cy+1],[76,cy+8],[66,cy+24],[72,cy+44],[85,cy+40],[96,cy+27]]);if(b===4){poly([[50,cy+20],[75,cy+20],[84,cy+40],[70,cy+52],[55,cy+50],[42,cy+37]]);stroke([[36,cy+18],[46,cy+16],[50,cy+18]],'#fff');stroke([[77,cy+18],[87,cy+16],[91,cy+18]],'#fff')}}
   if(b===5||b===11){stroke([[35,cy+28],[43,cy+32],[49,cy+32]]);stroke([[78,cy+32],[87,cy+32],[96,cy+27]]);if(b===5){for(let i=0;i<4;i++){stroke([[31+i*4,cy+42],[28+i*5,cy+48],[36+i*4,cy+47]]);stroke([[87+i*3,cy+41],[91+i*3,cy+48],[84+i*3,cy+48]])}}}
   if(b===6){poly([[31,cy+29],[23,cy+35],[30,cy+38],[24,cy+43],[35,cy+45],[35,cy+51],[45,cy+51],[50,cy+58],[62,cy+52],[74,cy+59],[79,cy+51],[89,cy+50],[91,cy+44],[103,cy+40],[97,cy+34]]);poly([[39,cy+34],[48,cy+43],[61,cy+49],[76,cy+44],[89,cy+33],[84,cy+49],[74,cy+56],[58,cy+53],[46,cy+50]],'#fff');line(26,19,23,12);line(101,21,105,13)}
   const ey=cy+21,eyeInk=b===4?'#fff':'#000';
   for(const x of [39,77]){if(pose.blink)stroke([[x,ey+1],[x+6,ey+3],[x+13,ey]],eyeInk);else{stroke([[x,ey+2],[x+5,ey-2],[x+12,ey-1],[x+15,ey+2]],eyeInk,1);poly([[x+2,ey+2],[x+7,ey-1],[x+13,ey+1],[x+8,ey+5]],eyeInk);r(x+7,ey,2,5,b===4?'#000':'#fff')}}
   poly([[57,cy+35],[68,cy+35],[63,cy+41]],b===4?'#fff':'#000');line(63,cy+41,63,cy+47);stroke([[53,cy+46],[58,cy+49],[63,cy+47],[69,cy+49],[74,cy+46]]);
   for(const d of [-1,1])for(let i=0;i<3;i++)line(64+d*15,cy+39+i*4,64+d*(36+i*2),cy+35+i*7);
   if(hairless){stroke([[43,cy+5],[53,cy+8],[63,cy+7],[74,cy+8],[84,cy+5]]);stroke([[44,cy+12],[54,cy+15],[72,cy+15],[82,cy+12]]);stroke([[41,112],[49,116],[57,115]]);stroke([[71,115],[80,118],[88,114]])}
   if(b===8){line(27,36,36,39);line(93,39,101,36)}
  }else{
   const erect=[0,1,2,5,6,7,10].includes(b),long=[3,6,7,11].includes(b),short=b===2||b===9||b===10;
   shape([[41,95],[28,110],[22,134],[24,158],[105,159],[109,137],[101,111],[86,94]]);
   if(long){poly([[29,112],[24,120],[29,122],[21,132],[29,131],[26,145],[35,140],[42,155],[52,144],[63,153],[75,144],[89,153],[96,137],[105,140],[101,121],[94,111]]);poly([[41,113],[52,125],[64,122],[76,126],[88,115],[85,140],[75,150],[50,149],[39,135]],'#fff')}
   const pawY=short?146:132;shape([[36,126],[47,131],[49,pawY+9],[45,159],[27,159],[27,153],[33,149]]);shape([[82,128],[94,131],[99,153],[96,159],[78,159],[75,154],[79,pawY+7]]);for(const x of [32,39,83,90])line(x,153,x,157);
   if(erect){const earTop=b===2?10:b===10?13:17;shape([[28,61],[20,earTop],[34,earTop-3],[52,43]]);shape([[78,43],[97,earTop-2],[110,earTop+1],[101,63]]);poly([[29,43],[27,earTop+8],[44,48]]);poly([[84,48],[99,earTop+8],[102,44]])}
   else{const ey=b===9?112:b===8?99:90;shape([[37,36],[21,37],[11,56],[13,ey-9],[25,ey],[38,ey-10],[47,54]]);shape([[84,39],[102,37],[117,57],[115,ey-7],[103,ey],[91,ey-11],[79,54]]);poly([[24,45],[17,60],[20,ey-14],[27,ey-8],[33,ey-19],[37,50]]);poly([[95,47],[108,50],[112,64],[108,ey-12],[100,ey-8],[94,ey-20]]);line(23,56,22,ey-21,'#fff');line(104,57,106,ey-23,'#fff')}
   const wide=b===10||b===4,top=b===11?28:32,head=[[33,48],[42,top],[61,top-7],[82,top-2],[wide?102:95,48],[wide?105:99,72],[96,91],[82,107],[63,114],[45,107],[31,90],[26,70]];shape(head);
   if(b===5||b===6||b===7){poly([[33,49],[44,35],[62,32],[55,55],[46,67],[36,67]]);poly([[68,32],[84,37],[95,50],[92,69],[80,68],[71,53]]);poly([[35,72],[47,79],[55,99],[47,104],[34,89]]);poly([[90,72],[79,79],[72,100],[80,104],[93,88]])}
   if(b===0){poly([[34,40],[42,35],[48,43],[43,57],[31,61]]);r(82,48,8,4);line(46,35,57,31)}
   if(b===1){stroke([[34,69],[45,73],[49,85]]);stroke([[78,86],[83,73],[95,69]]);poly([[42,96],[52,105],[65,109],[79,103],[87,94],[82,108],[64,117],[46,110]],'#fff')}
   if(b===2){poly([[28,43],[35,38],[43,49],[45,64],[34,62]]);poly([[83,42],[92,42],[98,58],[85,65],[78,54]]);line(53,36,59,51);line(69,35,65,51)}
   if(b===3)for(const x of [37,90])for(let y=54;y<90;y+=10)stroke([[x,y],[x-4,y+4],[x+2,y+9]]);
   if(b===4){poly([[31,46],[43,35],[59,30],[80,33],[95,47],[98,68],[90,79],[80,72],[66,77],[51,72],[38,78],[28,66]]);stroke([[37,57],[49,55],[54,57]],'#fff');stroke([[78,57],[88,56],[92,58]],'#fff')}
   if(b===7){poly([[38,86],[50,76],[78,76],[91,89],[82,106],[62,115],[45,107]]);stroke([[47,93],[57,97],[72,97],[83,93]],'#fff')}
   if(b===8){poly([[34,44],[43,36],[53,39],[55,58],[45,72],[32,65]]);poly([[78,38],[88,39],[96,52],[94,68],[83,71],[75,58]])}
   if(b===9){poly([[36,44],[44,35],[61,31],[81,36],[94,48],[95,71],[83,87],[68,91],[51,86],[34,70]]);stroke([[41,57],[51,55],[57,57]],'#fff');stroke([[77,56],[86,55],[91,58]],'#fff')}
   if(b===10){poly([[29,51],[42,37],[53,39],[57,59],[48,73],[34,74]]);poly([[74,37],[86,39],[98,51],[97,72],[81,73],[72,57]]);line(63,36,63,63)}
   if(b===11){for(let y=31;y<59;y+=9)for(let x=36;x<94;x+=10)stroke([[x,y],[x-3,y+3],[x,y+6],[x+4,y+4]]);shape([[35,93],[43,86],[49,91],[54,86],[60,91],[66,87],[73,92],[79,88],[87,93],[91,105],[80,117],[49,116],[36,105]])}
   const ey=64;for(const x of [43,79]){const white=[4,9].includes(b),ink=white?'#fff':'#000';if(pose.blink)line(x-3,ey+1,x+8,ey+2,ink);else{stroke([[x-4,ey],[x,ey-3],[x+7,ey-2],[x+10,ey+1]],ink);r(x,ey,4,5,ink);r(x+1,ey,1,1,white?'#000':'#fff')}}
   const muzzleY=b===9?87:b===10?78:83,flat=b===10||b===11;
   if(![7,11].includes(b)){shape([[47,muzzleY-5],[61,muzzleY-10],[77,muzzleY-5],[flat?88:85,muzzleY+6],[80,muzzleY+18],[64,muzzleY+23],[48,muzzleY+17],[flat?40:43,muzzleY+7]])}
   poly([[54,muzzleY-3],[73,muzzleY-3],[76,muzzleY+2],[69,muzzleY+9],[60,muzzleY+9],[51,muzzleY+2]]);r(57,muzzleY-2,6,1,'#fff');line(64,muzzleY+9,64,muzzleY+15);stroke([[50,muzzleY+13],[57,muzzleY+17],[64,muzzleY+15],[72,muzzleY+17],[80,muzzleY+12]]);for(const x of [49,78]){r(x,muzzleY+4,1,1);r(x+2,muzzleY+8,1,1)}
   if(b===10){line(50,76,57,78);line(72,78,79,76);line(52,106,61,108);line(67,108,77,105)}
  }
  const out=canvas.getContext('2d');out.save();out.imageSmoothingEnabled=false;out.clearRect(0,0,canvas.width,canvas.height);if(!options.transparent){out.fillStyle='#fff';out.fillRect(0,0,canvas.width,canvas.height)}const scale=Math.min(canvas.width/128,canvas.height/160);out.drawImage(cv,(canvas.width-128*scale)/2,(canvas.height-160*scale)/2,128*scale,160*scale);out.restore();
 }
 root.AnimalPortrait={paint};
})(window);
