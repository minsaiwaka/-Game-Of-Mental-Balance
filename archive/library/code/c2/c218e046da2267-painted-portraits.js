(function(root){
 'use strict';
 const clamp=n=>Math.max(0,Math.min(255,n));
 const frames=new Map();
 const sets={
  sima:['front','left','right','blink'],wang:['front','cheek','eyes','mouth','blink'],
  worker:['front','blink'],caregiver:['front','blink'],cat:['front','left','blink'],dog:['front','left','blink']
 };
 function pigment(canvas,seed=0,weight=1){
  seed=Number.isFinite(seed)?seed:0;
  const w=canvas.width,h=canvas.height,c=canvas.getContext('2d');
  const image=c.getImageData(0,0,w,h),pixels=image.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   if(!pixels[i+3])continue;
   const gray=.28*pixels[i]+.55*pixels[i+1]+.17*pixels[i+2];
   const bands=Math.sin(y*.17+x*.085+seed)*1.6+Math.cos(y*.33-x*.24+seed)*.65;
   const fleck=(Math.imul((x+(y<<7))^seed,0x45d9f3b)>>>28)/15-.5;
   const value=(bands+fleck*2.6)*weight,light=Math.max(-1,Math.min(1,(gray-118)/89));
   pixels[i]=clamp(pixels[i]+value+light*7*weight);
   pixels[i+1]=clamp(pixels[i+1]+value+2.2*weight);
   pixels[i+2]=clamp(pixels[i+2]+value-light*7*weight);
  }
  c.putImageData(image,0,0);
 }
 function personKey(patient){
  if(patient?.npcId==='NPC-SIMA'||patient?.featured==='sima')return 'sima';
  if(patient?.thread?.chain==='worker'&&patient.gender==='男')return 'worker';
  if(patient?.thread?.chain==='caregiver'&&patient.gender==='女')return 'caregiver';
  return null;
 }
 function choose(key,pose,variant){
  const group=sets[key];
  if(!group)return null;
  if(pose.blink&&group.includes('blink'))return 'blink';
  if(key==='sima'&&pose.face)return pose.dir<0?'left':'right';
  if(pose.face&&group.includes('left'))return 'left';
  if(key==='wang'&&group.includes(variant))return variant;
  return 'front';
 }
 function draw(c,key,x,y,w,h,pose={},variant=null){
  const kind=choose(key,pose,variant);
  const source=frames.get(key+'-'+kind)||frames.get(key+'-front');
  if(!source)return false;
  const size=Math.min(w/source.width,h/source.height),dy=(pose.nod||0)*h*.014+(pose.breath||0),dx=pose.sway||0;
  c.imageSmoothingEnabled=true;
  const left=x+(w-source.width*size)/2+dx,top=y+h-source.height*size+dy;
  if(kind==='left'&&key!=='sima'&&pose.dir>0){
   c.save();c.translate(left+source.width*size,top);c.scale(-1,1);c.drawImage(source,0,0,source.width*size,source.height*size);c.restore();
  }else c.drawImage(source,left,top,source.width*size,source.height*size);
  return true;
 }
 function paint(canvas,key,{transparent=false,pose={},variant=null,background='#28343b'}={}){
  if(!frames.has(key+'-front'))return false;
  const c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  if(!transparent){c.fillStyle=background;c.fillRect(0,0,canvas.width,canvas.height)}
  return draw(c,key,0,0,canvas.width,canvas.height,pose,variant);
 }
 const ready=Promise.all(Object.entries(sets).flatMap(([key,variants])=>variants.map(variant=>new Promise(resolve=>{
  const id=key+'-'+variant,im=new root.Image();
  im.onerror=()=>resolve(false);
  im.onload=()=>{
   try{
    const canvas=root.document.createElement('canvas');canvas.width=320;canvas.height=320;
    const c=canvas.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(im,0,0,320,320);
    pigment(canvas,key.length,.95);frames.set(id,canvas);resolve(true);
   }catch{resolve(false)}
  };
  im.src='assets/portraits/'+id+'.png';
 })))).then(results=>{
  root.dispatchEvent(new Event('paintedportraitsready'));
  return results.filter(Boolean).length;
 });
 root.PaintedPortraits={ready,personKey,draw,paint,pigment};
})(window);
