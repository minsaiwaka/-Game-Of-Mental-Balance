from pathlib import Path
import re
root=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.7')
p=root/'dist/id-portrait.js';s=p.read_text(encoding='utf-8')
s=re.sub(r' const NAMES=.*?;\n function paint\(canvas,p\)\{',r''' const NAMES=root.IdentityArt.NAMES;
 function paint(canvas,input,options={}){
  const p=root.IdentityArt.normalize(input),pose=options.pose||{};
  if(p.species!=='human')return root.AnimalPortrait.paint(canvas,p,options);''',s,count=1)
s=s.replace("const c=cv.getContext('2d');", "const c=cv.getContext('2d');let inHead=false;")
s=s.replace("const r=(x,y,w,h,ink='#000')=>{c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};",r'''const r=(x,y,w,h,ink='#000')=>{c.fillStyle=ink;const face=pose.face||0,project=a=>inHead?(face===1?(pose.dir===-1?128-(a*.82+15):a*.82+9):face>=2&&pose.dir===-1?128-a:a):a,left=Math.round(project(x)),right=Math.round(project(x+w));c.fillRect(Math.min(left,right),Math.round(y+(inHead?(pose.nod||0)*2:0)),Math.max(1,Math.abs(right-left)),Math.round(h))};''')
s=s.replace("r(0,0,128,160,'#fff');", "if(!options.transparent)r(0,0,128,160,'#fff');")
s=s.replace("if([1,4,7].includes(p.hair))", "if([1,4,7,11,13,15].includes(p.hair))")
marker='  const jaws='
outfits=r'''  const clothing=p.outfit;
  if(clothing===1){poly([[7,160],[13,141],[45,128],[58,150],[61,160]]);poly([[68,160],[74,149],[87,128],[116,145],[122,160]]);line(20,146,18,159,'#fff');line(106,145,110,159,'#fff')}
  if(clothing===2){poly([[45,122],[50,119],[80,119],[86,124],[79,133],[50,133]]);for(let x=51;x<79;x+=4)line(x,123,x,130,'#fff');poly([[50,133],[79,133],[74,159],[57,159]])}
  if(clothing===3){line(40,131,52,159);line(88,132,77,159);for(let y=139;y<159;y+=6)r(64,y,2,2)}
  if(clothing===4)for(let y=137;y<160;y+=6){r(23,y,21,2);r(85,y,20,2)}
  if(clothing===5){poly([[43,124],[48,121],[61,139],[53,138],[46,146]],'#fff');stroke([[43,124],[46,146],[53,138],[61,139]]);line(72,149,81,135);r(84,140,17,1);r(84,140,1,10);r(100,140,1,10);line(84,150,100,150)}
  if(clothing===6){poly([[39,130],[45,128],[55,138],[65,141],[75,138],[85,129],[91,132],[80,145],[65,149],[50,145]]);line(44,132,55,142,'#fff');line(77,141,88,132,'#fff')}
  if(clothing===7){poly([[7,159],[13,144],[43,128],[57,150],[61,160]]);poly([[68,160],[73,150],[87,128],[116,146],[122,160]]);line(41,134,51,154,'#fff');line(88,135,80,155,'#fff');r(20,145,6,1,'#fff');r(100,147,8,1,'#fff')}
  if(clothing===8){poly([[46,119],[52,125],[79,123],[85,119],[85,130],[73,138],[51,133]]);poly([[52,130],[64,133],[58,160],[47,160]]);line(51,139,61,140,'#fff');line(49,148,59,149,'#fff')}
  if(clothing===9){stroke([[80,139],[103,139],[101,156],[82,156],[80,139]]);r(84,137,2,13);r(89,135,2,15);line(30,140,43,140);line(30,142,43,142)}
  if(clothing===10){stroke([[44,123],[30,128],[27,140],[42,151],[53,149]]);stroke([[85,123],[99,130],[101,141],[86,151],[74,149]]);line(42,138,44,156);line(86,138,84,156);r(43,155,2,3);r(83,155,2,3)}
  if(clothing===11){poly([[59,140],[64,136],[69,140],[65,146]]);poly([[63,145],[67,146],[71,159],[60,159]]);line(63,147,64,157,'#fff')}
  inHead=true;
  if((pose.face||0)<2){
'''
assert marker in s;s=s.replace(marker,outfits+marker,1)
s=s.replace('[38,85,50,103,66,111,82,103,93,84]][p.face]', '[38,85,50,103,66,111,82,103,93,84],[28,81,44,103,68,117,91,103,102,79],[33,86,46,99,68,106,88,99,98,85],[35,89,53,111,68,124,82,110,95,86],[38,90,51,115,68,125,82,113,93,89]][p.face]')
s=s.replace('[[0,1],[5,-2],[14,-3]]][eye]', '[[0,1],[5,-2],[14,-3]],[[0,1],[7,1],[13,0]],[[0,0],[6,2],[14,2]],[[0,2],[5,-1],[14,-2]],[[0,-1],[5,-2],[13,-1],[15,1]]][eye]')
old="stroke(eyes.map(([xx,yy])=>[x+Math.round(xx*ww),ey+yy]),'#000',p.gender?2:1);const pupil=far?5:6;r(x+pupil,ey,3,4);r(x+pupil,ey,1,1,'#fff');stroke([[x+2,ey+5],[x+7,ey+6],[x+(far?10:12),ey+4]]);"
new="if(pose.blink)stroke([[x,ey+2],[x+6,ey+3],[x+(far?10:14),ey+2]]);else{stroke(eyes.map(([xx,yy])=>[x+Math.round(xx*ww),ey+yy]),'#000',p.gender?2:1);const pupil=far?5:6;r(x+pupil,ey,3,4);r(x+pupil,ey,1,1,'#fff');stroke([[x+2,ey+5],[x+7,ey+6],[x+(far?10:12),ey+4]])}"
assert old in s;s=s.replace(old,new)
s=s.replace("[[43,58],[52,55],[59,54]]][eye];stroke(brows,'#000',p.gender?1:2);stroke([[79,56],[85,55],[91,57]],'#000',p.gender?1:2);", "[[43,58],[52,55],[59,54]]][eye%8];if(!p.brows){stroke(brows,'#000',p.gender?1:2);stroke([[79,56],[85,55],[91,57]],'#000',p.gender?1:2)}else{const b=[null,[[0,0],[16,0]],[[3,0],[11,0]],[[0,1],[19,0]],[[0,-1],[8,0],[16,3]],[[0,2],[8,-2],[16,-1]],[[0,1],[8,-1],[17,0]],[[1,0],[5,0],[7,1],[14,1]]][p.brows];for(const x of [43,78])stroke(b.map(([xx,yy])=>[x+Math.round(xx*(x===78?.8:1)),56+yy]),'#000',p.brows===6?3:p.brows===7?1:2)}")
s=s.replace('[[70,75],[68,81],[73,83]]][p.nose]', '[[70,75],[68,81],[73,83]],[[69,65],[72,72],[69,79],[66,83],[72,86],[77,83]],[[69,75],[68,80],[65,83],[70,85],[77,84]],[[70,66],[70,77],[66,84],[73,82],[76,84]],[[69,64],[69,77],[67,86],[72,89],[78,85]]][p.nose]')
s=s.replace('[[63,96],[72,96]]][p.mouth]', '[[63,96],[72,96]],[[57,97],[64,95],[72,96],[77,95]],[[58,95],[76,96],[73,101],[64,102],[59,99]],[[60,94],[74,94],[76,97],[73,100],[61,99],[60,94]],[[57,95],[64,96],[76,95],[74,98],[60,98]]][p.mouth]')
old='[[24,68],[19,43],[24,24],[42,14],[78,13],[98,24],[106,43],[104,81],[97,108],[92,84],[94,47],[86,36],[71,29],[59,38],[43,43],[32,61],[30,89],[23,103]]\n  ];poly(hairs[p.hair]);'
new=r'''[[24,68],[19,43],[24,24],[42,14],[78,13],[98,24],[106,43],[104,81],[97,108],[92,84],[94,47],[86,36],[71,29],[59,38],[43,43],[32,61],[30,89],[23,103]],
   [[23,74],[20,40],[26,22],[45,14],[84,14],[103,29],[107,73],[98,92],[95,48],[32,48],[31,94],[21,86]],
   [[24,60],[21,39],[30,22],[54,12],[85,14],[104,27],[104,48],[97,62],[94,39],[79,30],[51,28],[35,39],[31,60]],
   [[21,64],[16,51],[20,41],[16,31],[24,25],[24,17],[35,14],[43,8],[55,12],[66,7],[78,12],[88,10],[98,18],[109,21],[108,32],[114,39],[109,50],[105,65],[96,54],[91,43],[79,45],[69,38],[59,44],[49,37],[38,47],[31,66]],
   [[25,62],[22,41],[28,25],[47,16],[76,15],[94,24],[103,39],[100,66],[95,44],[84,33],[65,28],[47,34],[33,45],[31,65]],
   [[24,61],[25,38],[32,24],[50,17],[82,18],[99,28],[102,49],[98,59],[94,39],[78,31],[48,30],[34,42],[31,60]],
   [[24,70],[18,54],[23,44],[18,32],[28,20],[45,12],[80,13],[98,24],[109,42],[104,56],[110,76],[103,96],[108,116],[96,134],[88,119],[92,103],[88,86],[94,69],[91,48],[79,35],[65,30],[51,38],[34,46],[32,63],[27,79],[33,96],[26,113],[31,132],[19,123],[15,103],[20,86]],
   [[24,64],[24,42],[32,28],[41,25],[34,40],[31,62],[27,68]],
   [[23,70],[20,44],[25,25],[43,15],[78,14],[98,25],[105,45],[101,71],[94,62],[92,42],[79,31],[64,28],[52,36],[35,45],[31,66]]
  ];poly(hairs[p.hair]);'''
assert old in s;s=s.replace(old,new)
s=s.replace("][p.hair];stroke(wisps,'#fff');", "][p.hair%8];if(p.hair!==14)stroke(wisps,'#fff');")
extra=r'''
  if(p.hair===8){line(33,42,94,42,'#fff');for(let x=39;x<92;x+=12)line(x,31,x-1,43,'#fff')}
  if(p.hair===9)for(let i=0;i<4;i++)stroke([[34+i*10,30],[49+i*10,21],[66+i*9,19]],'#fff');
  if(p.hair===10)for(let i=0;i<6;i++)stroke([[29+i*12,27],[26+i*12,31],[31+i*12,34]],'#fff');
  if(p.hair===11){poly([[100,75],[108,71],[116,75],[120,84],[115,95],[105,97],[99,90]]);stroke([[105,78],[114,80],[114,88],[106,91]],'#fff')}
  if(p.hair===12){for(let y=43;y<62;y+=4){line(27,y,31,y);line(96,y,100,y)}line(36,29,85,24,'#fff');line(44,26,91,28,'#fff')}
  if(p.hair===13){stroke([[22,58],[27,73],[23,91],[27,110]],'#fff');stroke([[101,58],[98,75],[103,91],[98,116]],'#fff')}
  if(p.hair===14){stroke([[43,25],[53,22],[64,23]]);stroke([[78,25],[88,30],[94,40]]);for(let i=0;i<3;i++)line(47+i*10,27,49+i*10,30)}
  if(p.hair===15){for(const x of [24,99])for(let y=72;y<132;y+=9){poly([[x,y],[x+6,y+2],[x+8,y+7],[x+3,y+11],[x-2,y+6]]);line(x+1,y+4,x+5,y+6,'#fff')}r(21,133,10,3);r(96,133,10,3)}
'''
s=s.replace('  if(p.accessory===1)',extra+'  if(p.accessory===1)',1)
end=r'''
  if(p.accessory===8){stroke([[40,63],[42,60],[60,61],[62,64]]);stroke([[77,64],[79,61],[93,62],[95,65]]);line(62,64,77,64);line(42,63,43,70);line(78,64,78,70)}
  if(p.accessory===9){for(const x of [25,100]){r(x,79,3,3);line(x+1,82,x+1,88);r(x-1,88,5,2)}}
  if(p.accessory===10){poly([[64,76],[77,73],[79,78],[66,81]],'#fff');stroke([[64,76],[77,73],[79,78],[66,81],[64,76]]);line(67,77,75,75)}
  if(p.accessory===11){stroke([[54,104],[61,111],[71,113],[81,108],[84,102]]);for(let x=57;x<83;x+=4)line(x,103+(x%3),x+1,108+(x%3));line(61,91,67,90);line(69,90,76,92)}
  }else{
   const back=(pose.face||0)===3,long=[1,4,7,8,11,13,15].includes(p.hair);
   if(back){poly([[33,50],[37,31],[54,20],[80,21],[98,37],[102,67],[96,92],[83,110],[65,117],[46,108],[32,85]],'#fff');stroke([[33,50],[37,31],[54,20],[80,21],[98,37],[102,67],[96,92],[83,110],[65,117],[46,108],[32,85],[33,50]]);poly([[32,61],[31,38],[46,18],[75,13],[96,26],[105,46],[101,83],[90,100],[48,103],[33,84]]);if(long)poly([[31,59],[41,71],[49,104],[44,127],[30,119],[24,91],[25,70]]);for(let x=43;x<92;x+=9)stroke([[x,30],[x-3,52],[x-1,75]],'#fff');stroke([[48,98],[65,102],[84,97]]);poly([[94,67],[102,64],[105,71],[101,84],[95,87]],'#fff');stroke([[97,70],[101,70],[100,79]]);if(p.hair===14){poly([[43,32],[57,24],[76,25],[92,37],[94,62],[83,78],[56,77],[41,63]],'#fff');for(let x=47;x<92;x+=9)line(x,71,x+2,75)}if(p.hair===11)poly([[87,92],[103,85],[116,94],[114,110],[100,117],[86,110]]);}
   else{const jaw=4+(p.face%4)*2;poly([[46,29],[70,22],[86,32],[92,48],[91,61],[100,72],[98,77],[91,78],[92,88],[87,95],[84,108],[69,117],[54-jaw,108],[36,86],[31,59],[36,40]],'#fff');stroke([[46,29],[70,22],[86,32],[92,48],[91,61],[100,72],[98,77],[91,78],[92,88],[87,95],[84,108],[69,117],[54-jaw,108],[36,86],[31,59],[36,40],[46,29]]);poly([[32,65],[27,45],[33,27],[52,16],[78,18],[94,33],[94,50],[84,43],[70,34],[52,39],[42,53],[40,74]]);if(long)poly([[27,53],[40,63],[43,103],[34,124],[24,110],[22,78]]);stroke([[37,35],[52,26],[74,26]],'#fff');poly([[41,64],[49,63],[52,69],[50,82],[44,85],[39,76]],'#fff');stroke([[41,64],[49,63],[52,69],[50,82],[44,85],[39,76],[41,64]]);stroke([[44,69],[48,70],[46,77]]);line(78,58,89,58,'#000',p.gender?1:2);if(pose.blink)line(79,67,88,67);else{stroke([[78,65],[84,63],[89,65]]);r(84,65,2,4)}stroke([[89,88],[82,88],[79,89]]);line(80,94,86,94);line(74,108,67,111);if(p.accessory===1||p.accessory===2||p.accessory===8){stroke([[75,61],[91,62],[93,72],[90,75],[77,73],[75,61]]);line(51,65,75,65)}if(p.hair===14){poly([[43,33],[59,23],[76,25],[90,38],[87,43],[71,33],[53,38]],'#fff');stroke([[52,29],[63,26],[72,28]])}if(p.hair===12)for(let y=47;y<60;y+=4)line(33,y,39,y);}
  }
  inHead=false;
'''
marker='  out.save();';assert marker in s;s=s.replace(marker,end+marker,1)
s=s.replace("out.fillStyle='#fff';out.fillRect(0,0,canvas.width,canvas.height);", "out.clearRect(0,0,canvas.width,canvas.height);if(!options.transparent){out.fillStyle='#fff';out.fillRect(0,0,canvas.width,canvas.height)}")
s=s.replace(' root.IDPortrait={paint,NAMES};',r''' const cache=new Map();
 function person(c,x,y,scale,input,pose={}){
  const p=root.IdentityArt.normalize(input),face=pose.face||0,key=JSON.stringify(p)+'/'+face+'/'+(pose.dir||1)+'/'+Boolean(pose.blink)+'/'+(pose.nod||0);let sprite=cache.get(key);
  if(!sprite){sprite=document.createElement('canvas');sprite.width=128;sprite.height=160;paint(sprite,p,{transparent:true,pose});if(cache.size>=192)cache.clear();cache.set(key,sprite)}
  const s=scale*.60;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x+(pose.sway||0)),Math.round(y+(pose.breath||0)));c.drawImage(sprite,-64*s,0,128*s,160*s);c.restore();
 }
 root.IDPortrait={paint,person,NAMES,clearCache:()=>cache.clear(),cacheSize:()=>cache.size};''')
p.write_text(s,encoding='utf-8')
print('Shared128x160 portrait renderer extended:96 human choices; animated front,turn,profile,back; bounded sprite cache.')
