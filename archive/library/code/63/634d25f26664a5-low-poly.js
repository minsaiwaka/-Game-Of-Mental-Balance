(function(root){
 'use strict';
 const TAU=Math.PI*2, identity=()=>root.IdentityArt;
 const coats=[[167,174,173],[51,60,66],[83,91,94],[97,103,100],[89,97,108],[148,153,147],[112,118,118],[48,55,64],[83,101,102],[128,135,130],[79,83,98],[154,160,158]];
 const skins=[[181,164,149],[168,145,128],[187,173,155],[150,125,111],[197,178,161],[132,106,95]];
 const hairColors=[[54,52,50],[38,42,46],[69,62,55],[49,52,54],[86,79,72],[37,45,48]];
 const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
 function tint(color,light){return 'rgb('+color.map((v,i)=>clamp(v*light+[1,7,14][i]+(light-.78)*[7,0,-5][i])).join(',')+')'}
 function mesh(input,blink=false){
  const p=identity().normalize(input),animal=p.species!=='human',cat=p.species==='cat',breed=p.breed||0,faces=[];
  const skin=animal?[skins[(breed+3)%skins.length],coats[(breed+8)%coats.length]][breed%2]:skins[(p.face+p.nose*2+p.gender)%skins.length];
  const hair=hairColors[(p.hair+p.gender*2)%hairColors.length],cloth=coats[animal?(breed+8)%coats.length:p.outfit],ink=[29,31,35];
  function polygon(points,color,value=1){faces.push({points,color,value})}
  function rings(levels,color,n=8,pattern=null){
   const rows=levels.map(([y,xr,zr,center=0])=>Array.from({length:n},(_,i)=>[Math.sin(i*TAU/n)*xr,y,Math.cos(i*TAU/n)*zr+center]));
   for(let y=0;y<rows.length-1;y++)for(let i=0;i<n;i++){
    const j=(i+1)%n,base=pattern?.(y,i)||color;
    const pts=[rows[y][i],rows[y][j],rows[y+1][j],rows[y+1][i]];
    polygon([pts[0],pts[1],pts[2]],base,1);
    polygon([pts[0],pts[2],pts[3]],base,.96);
   }
   polygon(rows[0].slice().reverse(),color,1.08);
   polygon(rows.at(-1),color,.80);
  }
  const width=1+(p.face%4-1.5)*.066+(animal?.19:0), jaw=(.45+(p.face%3)*.043)*width;
  rings([[.10,.30,.33],[.24,.39,.34],[.40,.38,.39]],skin);
  rings([[.29,.36,.37],[.63,.93+(p.gender?0:.13),.41],[1.04,1.17,.48],[2.23,1.18,.41]],cloth,8,(band,i)=>i===7&&p.outfit===4&&band===1?[122,135,143]:null);
  polygon([[-.37,.30,.43],[-.12,.65,.54],[-.36,.95,.49],[-.66,.50,.44]],cloth,1.23);
  polygon([[.36,.30,.43],[.11,.65,.54],[.36,.95,.49],[.66,.50,.44]],cloth,.75);
  polygon([[-.13,.61,.56],[.13,.61,.56],[.23,1.20,.53],[-.2,1.20,.53]],ink);
  if(p.outfit===11)polygon([[0,.66,.59],[.13,.89,.57],[0,1.54,.57],[-.12,.89,.57]],hair,1.45);
  rings([[-1.42,.21*width,.23],[-1.27,.47*width,.47],[-.96,.59*width,.53],[-.62,.59*width,.58],[-.28,.54*width,.48],[-.02,jaw,.37],[.14,.23*width,.28]],skin,8,
   animal?((band,i)=>(i===3||i===4||i===0||i===7)&&breed%3===0?hair:null):null);
  if(animal){
   const tall=cat?.53:.30;
   for(const side of [-1,1]){
    const tip=[side*(cat?.66:.80),-1.40-tall-(breed%4)*.06,cat?.11:-.03];
    polygon([[side*.24,-1.27,.13],tip,[side*.62,-.93,.25]],skin,.75);
    polygon([[side*.33,-1.25,.19],tip,[side*.59,-1.04,.27]],hair,1.16);
    if(!cat&&breed%3===0)polygon([[side*.48,-1.21,.29],[side*.82,-.94,.18],[side*.81,-.34,.17],[side*.59,-.59,.26]],hair);
   }
   polygon([[-.26,-.56,.59],[.24,-.56,.59],[.35,-.25,.69],[0,-.14,.76],[-.35,-.25,.69]],[179,169,150]);
   polygon([[-.145,-.41,.78],[.145,-.41,.78],[0,-.24,.81]],ink);
  }else{
   const long=[1,4,7,8,11,13,15].includes(p.hair),cap=-1.48-(p.hair%4)*.04,part=(p.hair%3-1)*.23;
   rings([[cap,.21,.28],[cap+.14,.58*width,.53],[-1.03,.64*width,.56]],hair,8,(band,i)=>band===0&&i===7?[85,86,84]:null);
   for(const side of [-1,1]){
    polygon([[side*.58*width,-1.15,.08],[side*.69*width,-.87,.09],[side*.53*width,long?.16:-.49,.25],[side*.43*width,-.84,.47]],hair);
    polygon([[side*.54*width,-.68,.32],[side*.67*width,-.66,.29],[side*.62*width,-.43,.38],[side*.51*width,-.45,.43]],skin,.82);
    if(long)polygon([[side*.57,-1.04,-.22],[side*.66,-.57,-.30],[side*.68,.54,-.31],[side*.37,.36,-.34]],hair,.88);
   }
   polygon([[-.49*width,-1.23,.41],[part,-1.22,.62],[.48*width,-1.13,.46],[part+.12,-.91-(p.hair%4)*.037,.58],[-.46*width,-.91,.50]],hair,1.09);
   const nose=(p.nose%5)*.02+.10,noseLow=-.4+(p.nose%4)*.028;
   polygon([[-nose,-.41,.565],[0,-.73,.59],[.02,noseLow,.76]],skin,1.32);
   polygon([[0,-.73,.59],[nose,-.39,.565],[.02,noseLow,.76]],skin,.80);
   for(const side of [-1,1]){
    polygon([[side*.17,-.62,.561],[side*.39*width,-.65,.50],[side*.48*width,-.43,.43],[side*.27,-.41,.562]],skin,side<0?1.09:.84);
    polygon([[side*.18,-.37,.552],[side*.38*width,-.47,.49],[side*.31*width,-.23,.43],[side*.15,-.25,.491]],skin,side<0?.96:.77);
   }
  }
  const eyeSize=.109+(p.eyes%4)*.015,eyeY=-.75+(p.eyes%3)*.031;
  for(const side of [-1,1]){
   const x=side*.24*width,z=.545,slant=(p.eyes%5-2)*.014;
   polygon([[x-eyeSize,eyeY-.03,z-.01],[x,eyeY-.049,z+.035],[x+eyeSize,eyeY+slant,z-.01],[x,eyeY+(blink?.005:.071),z+.037]],ink);
   if(!blink){polygon([[x-eyeSize*.70,eyeY+.006,z+.015],[x+.065,eyeY-.012,z+.018],[x+.041,eyeY+.040,z+.042],[x-.052,eyeY+.045,z+.043]],[183,183,171]);polygon([[x-.035,eyeY-.011,z+.041],[x+.031,eyeY-.012,z+.044],[x+.023,eyeY+.052,z+.045],[x-.032,eyeY+.052,z+.045]],ink)}
   if(!animal){
    const browHeight=.108+(p.brows%4)*.015;
    polygon([[x-eyeSize,eyeY-browHeight,z-.014],[x+eyeSize,eyeY-browHeight+slant,z-.009],[x+.12,eyeY-browHeight+.048,z],[x-.12,eyeY-browHeight+.033,z]],hair);
    if([1,2,8].includes(p.accessory)){
     const dz=z+.072,x0=x-.168,x1=x+.168,y0=eyeY-.080,y1=eyeY+.112,a=.021;
     polygon([[x0,y0,dz],[x1,y0,dz],[x1,y0+a,dz],[x0,y0+a,dz]],ink);
     polygon([[x0,y1-a,dz],[x1,y1-a,dz],[x1,y1,dz],[x0,y1,dz]],ink);
     for(const edge of [x0,x1-a])polygon([[edge,y0,dz],[edge+a,y0,dz],[edge+a,y1,dz],[edge,y1,dz]],ink);
     if(side<0)polygon([[-.077,eyeY-.021,dz],[.077,eyeY-.021,dz],[.077,eyeY+.013,dz],[-.077,eyeY+.013,dz]],ink);
    }
   }
  }
  const lip=(p.mouth%5)*.022+.117,lift=(p.mouth%3-1)*.032;
  polygon([[-lip,-.23+lift,.484],[0,-.252,.502],[lip,-.23+lift,.484],[0,-.193,.510]],animal?ink:[94,70,65]);
  if(p.accessory===7&&!animal)polygon([[-.38,-.55,.51],[0,-.47,.70],[.38,-.55,.51],[.31,-.07,.48],[0,.05,.39],[-.31,-.07,.48]],[160,176,173]);
  return faces;
 }

 function frame(context,input,{yaw=0,pitch=0,blink=false,width=128,height=160}={}){
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const project=([x,y,z])=>{
   const rx=x*cy+z*sy,rz=z*cy-x*sy,ry=y*cp-rz*sp;
   return [rx,ry,rz*cp+y*sp];
  };
  const scale=Math.min(width/3.0,height/4.18);
  const facets=mesh(input,blink).map(face=>{
   const points=face.points.map(project),[a,b,c]=points;
   const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   return {...face,points,depth:points.reduce((sum,pt)=>sum+pt[2],0)/points.length,light:face.value*(.89+Math.max(-.34,Math.min(.19,-ny*.24))+Math.max(-.20,Math.min(.14,-nz*.22)))};
  }).sort((a,b)=>a.depth-b.depth);
  for(const face of facets){
   if(Math.cos(yaw)<-.15&&face.points.every(pt=>pt[2]<-.10))continue;
   context.beginPath();
   face.points.forEach(([x,y,z],i)=>{const perspective=1/(1-z*.085);context[i?'lineTo':'moveTo'](Math.round(width/2+x*scale*perspective),Math.round(height*.438+y*scale*perspective))});
   context.closePath();
   context.fillStyle=tint(face.color,face.light);
   context.fill();
  }
 }
 const cache=new Map();
 function sprite(p,pose){
  p=identity().normalize(p);
  const yaw=((pose.face||0)===3?2.70:(pose.face||0)*.55)*(pose.dir||1),pitch=(pose.nod||0)*.052;
  const key=JSON.stringify(p)+'/'+yaw+'/'+pitch+'/'+Boolean(pose.blink);
  if(cache.has(key))return cache.get(key);
  const cv=root.document.createElement('canvas');cv.width=112;cv.height=140;
  frame(cv.getContext('2d'),p,{yaw,pitch,blink:Boolean(pose.blink),width:112,height:140});
  root.PaintedPortraits?.pigment(cv,p.face+p.hair*3+p.breed*5);
  if(cache.size>=192)cache.delete(cache.keys().next().value);
  cache.set(key,cv);
  return cv;
 }
 function paint(canvas,p,{transparent=false,pose={},background='#28343b'}={}){
  const entry=identity().normalize(p),animal=entry.species!=='human'&&entry.breed===0?entry.species:null;
  if(root.CharacterArt?.employee(canvas,entry,{transparent,pose,background}))return;
  if(animal&&root.PaintedPortraits?.paint(canvas,animal,{transparent,pose,background}))return;
  const c=canvas.getContext('2d'),im=sprite(entry,pose),size=Math.min(canvas.width/112,canvas.height/140);
  c.clearRect(0,0,canvas.width,canvas.height);
  if(!transparent){c.fillStyle=background;c.fillRect(0,0,canvas.width,canvas.height)}
  c.imageSmoothingEnabled=true;c.drawImage(im,(canvas.width-112*size)/2,(canvas.height-140*size)/2,112*size,140*size);
 }
 function person(c,x,y,scale,seed,pose={}){
  const p=typeof seed==='object'?seed:identity().parts(seed,(seed>>>8)&1?'女':'男'),im=sprite(p,pose),s=scale*.71;
  c.imageSmoothingEnabled=true;
  c.drawImage(im,Math.round(x+(pose.sway||0)-56*s),Math.round(y+(pose.breath||0)),112*s,140*s);
 }
 root.LowPoly={mesh,frame,paint,person};
 if(typeof module!=='undefined')module.exports=root.LowPoly;
})(typeof window!=='undefined'?window:globalThis);
