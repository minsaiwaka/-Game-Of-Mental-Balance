(function(root){
 'use strict';
 const groups=root.CharacterAtlas||{},loaded=new Map(),cache=new Map(),employees=new Map();
 const regional={
  '中國':'cn','中国':'cn','日本':'jp','韓國':'kr','韩国':'kr','俄羅斯':'ru','俄罗斯':'ru',
  '英國 / 美國':'anglo','英国 / 美国':'anglo','法國 / 德國':'europe','法国 / 德国':'europe'
 };
 const clothes=[[0,0,0],[-13,-9,-4],[-12,-4,8],[13,7,-3],[7,5,2],[15,11,2],[10,7,2],[-17,-13,-8],[18,9,1],[-6,4,12],[-15,-4,6],[-8,-8,-8]];
 const hairShape=[0,8,5,-3,7,-8,3,12,1,-4,10,6,-6,13,-10,9];
 const fit=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function hash(value){let n=2166136261;for(const c of String(value)){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return (n^(n>>>16))>>>0}
 function patientKey(patient){
  if(!patient)return null;
  if(patient.fox)return 'fox';
  if(patient.npcId==='NPC-SIMA'||patient.featured==='sima')return 'sima';
  const sex=patient.gender==='女'?'f':'m',region=regional[patient.region]||'cn';
  const age=Number(patient.age)||30;
  const local=Object.keys(groups).filter(key=>key.startsWith(region+'-'+sex+'-'));
  local.sort((a,b)=>Math.abs(groups[a].age-age)-Math.abs(groups[b].age-age));
  const id=patient.npcId||patient.id||patient.name||'';
  const seed=hash(id+'|'+patient.avatar);
  const nearby=local.filter(key=>Math.abs(groups[key].age-age)<=Math.abs(groups[local[0]]?.age-age)+19);
  return {key:nearby[seed%nearby.length],seed};
 }
 function crop(key){
  const spec=groups[key],source=spec&&loaded.get(spec.sheet);
  if(!source)return null;
  if(!spec.canvas){
   const cv=root.document.createElement('canvas');cv.width=spec.box[2];cv.height=spec.box[3];
   cv.getContext('2d').drawImage(source,...spec.box,0,0,cv.width,cv.height);
   spec.canvas=cv;
  }
  return spec;
 }
 function bitmap(key,profile,blink){
  const frame=crop(key);
  if(!frame)return null;
  if(!profile&&!blink)return frame.canvas;
  const signature=JSON.stringify([key,profile,blink]);
  if(cache.has(signature))return cache.get(signature);
  const source=frame.canvas,w=source.width,h=source.height;
  const cv=root.document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d'),sourceContext=source.getContext('2d');
  const pixels=sourceContext.getImageData(0,0,w,h),out=c.createImageData(w,h);
  const [faceX,eyeY,eyeDistance,mouthY]=frame.face||[.5,.33,.18,.50];
  const landmarks=[
   [faceX-eyeDistance/2,eyeY],[faceX+eyeDistance/2,eyeY],
   [faceX-eyeDistance/2,eyeY-.040],[faceX+eyeDistance/2,eyeY-.040],
   [faceX,eyeY+(mouthY-eyeY)*.64],[faceX,mouthY]
  ];
  const p=profile?.parts,o=p?clothes[p.outfit]:[0,0,0],seed=profile?.seed||0;
  const weights=p?[
   [((p.eyes*5)%13-6)*.033,((p.eyes*3)%11-5)*.075],
   [((p.eyes*5)%13-6)*.033,((p.eyes*3)%11-5)*.075],
   [p.brows*.028,(p.brows-3)*.08],[p.brows*.028,(p.brows-3)*.08],
   [((p.nose*5)%13-6)*.040,((p.nose*3)%11-5)*.095],
   [((p.mouth*5)%13-6)*.046,((p.mouth*3)%11-5)*.075]
  ]:null;
  const hair=p&&!crop('hair-'+p.hair)?hairShape[p.hair]:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,head=1-fit((v-mouthY)/.16,0,1);
   const crown=fit((eyeY+.006-v)/Math.max(.12,eyeY),0,1);
   let sx=u,sy=v;
   if(p){
    sx=faceX+(u-faceX)*(1-(p.face%3-1)*.054*head-hair*.006*crown);
    sy-=crown*(1-crown*.55)*hair*.004;
   }else if(seed){
    sx=faceX+(u-faceX)*(1-((seed>>>6)%7-3)*.019*head);
   }
   for(let i=0;i<landmarks.length;i++){
    const [fx,fy]=landmarks[i],isEye=i<2;
    if(!weights&&(!blink||!isEye))continue;
    const rx=isEye?.075:i<4?.085:.109,ry=isEye?.036:i<4?.032:.064;
    const dx=u-fx,dy=v-fy,edge=1-(dx/rx)**2-(dy/ry)**2;
    if(edge<=0)continue;
    const f=edge*edge;
    if(weights){sx-=dx*weights[i][0]*f;sy-=dy*weights[i][1]*f}
    // Briefly pull each upper lid toward its lower rim.
    if(blink&&isEye)sy-=(dy*.72+.023)*f;
   }
   const from=(fit(Math.round(sy*h),0,h-1)*w+fit(Math.round(sx*w),0,w-1))*4,to=(y*w+x)*4;
   const a=pixels.data[from+3];
   if(!a)continue;
   const shirt=fit((v-mouthY-.076)/.24,0,1),personal=seed?((seed>>>11)%13-6)*(head*.24+shirt):0;
   const shade=p?hair*crown*.55:0;
   for(let k=0;k<3;k++)out.data[to+k]=pixels.data[from+k]+shirt*o[k]+shade+personal*(k===1?.58:1);
   out.data[to+3]=a;
  }
  c.putImageData(out,0,0);
  if(p)accessory(c,frame,p.accessory);
  if(cache.size>=124)cache.delete(cache.keys().next().value);
  cache.set(signature,cv);
  return cv;
 }
 function accessory(c,frame,type){
  if(!type)return;
  const {width:w,height:h}=frame.canvas,[cx,cy,eyeDistance,lip]=frame.face;
  const x=cx*w,y=cy*h,d=eyeDistance*w;
  c.save();c.lineWidth=Math.max(1,w*.006);c.strokeStyle='#24282b';c.fillStyle='#bfa675';
  if([1,2,8].includes(type)){
   const half=d*.45,tall=d*.28;
   for(const side of [-1,1]){
    const middle=x+side*d/2;
    c.beginPath();
    if(type===2)c.ellipse(middle,y+1,half,tall,0,0,Math.PI*2);
    else if(type===8){c.moveTo(middle-half,y+1);c.lineTo(middle-half*.92,y-tall*.72);c.lineTo(middle+half*.92,y-tall*.72);c.lineTo(middle+half,y+1)}
    else c.rect(middle-half,y-tall*.8,half*2,tall*1.65);
    c.stroke();
   }
   c.beginPath();c.moveTo(x-d*.07,y-.5);c.lineTo(x+d*.07,y-.5);c.stroke();
  }else if(type===3||type===9){
   for(const side of type===9?[-1,1]:[1]){c.beginPath();c.ellipse(x+side*d*1.28,y+h*.075,w*.010,h*.011,0,0,Math.PI*2);c.fill()}
  }else if(type===7){
   const low=lip*h+h*.07;c.fillStyle='#98adb0';c.beginPath();c.moveTo(x-d*1.10,y+h*.063);c.lineTo(x,y+h*.048);c.lineTo(x+d*1.10,y+h*.063);c.lineTo(x+d*.65,low);c.lineTo(x-d*.65,low);c.closePath();c.fill();
   c.strokeStyle='#71878a';for(let i=1;i<=3;i++){const at=y+h*.066+(low-y-h*.066)*i/5;c.beginPath();c.moveTo(x-d*.71,at);c.lineTo(x+d*.71,at);c.stroke()}
  }else if(type===10)c.fillRect(x-d*.18,y+h*.045,d*.36,h*.025);
  else if(type===6){c.fillStyle='#49362e';c.fillRect(x+d*.78,y+h*.075,2,2)}
  else{
   c.strokeStyle=type===11?'#554841a0':'#785c5099';c.beginPath();
   const left=type===4?x-d*.75:type===5?x+d*.49:x-d*.38,top=type===4?y-h*.074:type===5?y+h*.040:lip*h-h*.026;
   c.moveTo(left,top);c.lineTo(left+d*(type===11?.76:.28),top+h*(type===4?.046:.012));c.stroke();
  }
  c.restore();
 }
 function blit(c,image,x,y,w,h,pose={},atBottom=true){
  const turn=fit(pose.face||0,0,3),scale=Math.min(w/image.width,h/image.height);
  const ww=image.width*scale,hh=image.height*scale;
  const left=x+(w-ww)/2+(pose.sway||0),top=y+(atBottom?h-hh:(h-hh)/2)+(pose.nod||0)*h*.012+(pose.breath||0);
  c.save();c.imageSmoothingEnabled=true;
  if(turn){
   c.translate(left+ww*.5+turn*(pose.dir||1)*ww*.018,top);
   c.transform(1-turn*.066,0,(pose.dir||1)*turn*.014,1,0,0);
   c.drawImage(image,-ww/2,0,ww,hh);
  }else c.drawImage(image,left,top,ww,hh);
  c.restore();
 }
 function draw(c,appearance,x,y,w,h,pose={},variant='front'){
  if(!appearance)return false;
  const key=typeof appearance==='string'?appearance:appearance.key;
  let pick=key,nextPose=pose;
  if(key==='sima'||key==='wang'){
   const frame=pose.blink?'blink':key==='sima'&&pose.face?(pose.dir<0?'left':'right'):variant;
   pick=key+'-'+frame;
   if(frame==='left'||frame==='right')nextPose={...pose,face:0};
  }
  const image=bitmap(pick,typeof appearance==='object'?appearance:null,pose.blink&&pick===key);
  if(!image)return false;
  blit(c,image,x,y,w,h,nextPose);
  return true;
 }
 function paint(canvas,appearance,{transparent=false,pose={},variant='front',background='#28343b'}={}){
  if(!appearance)return false;
  const c=canvas.getContext('2d');
  const key=typeof appearance==='string'?appearance:appearance.key;
  if(!crop(key==='sima'||key==='wang'?key+'-front':key))return false;
  c.clearRect(0,0,canvas.width,canvas.height);
  if(!transparent){c.fillStyle=background;c.fillRect(0,0,canvas.width,canvas.height)}
  return draw(c,appearance,0,0,canvas.width,canvas.height,pose,variant);
 }
 function staffBust(parts){
  const saved=JSON.stringify(parts);
  if(employees.has(saved))return employees.get(saved);
  const model=parts.gender*4+parts.face%4;
  const base=crop('staff-head-'+model),hair=crop('hair-'+parts.hair),shirt=crop('outfit-'+parts.outfit);
  const key=base&&hair&&shirt?'staff-head-'+model:'employee-'+model;
  const face=bitmap(key,{parts},false);
  if(!face||!base||!hair||!shirt)return face;
  const cv=root.document.createElement('canvas'),w=face.width,h=face.height,top=Math.round(h*.09);
  cv.width=w;cv.height=h+top;
  const c=cv.getContext('2d'),[cx,ey,spacing,lip]=base.face;
  const x=cx*w,neck=(lip+(lip-ey)*1.03)*h;
  c.drawImage(shirt.canvas,0,top+neck,w,h-neck);
  c.save();
  c.beginPath();
  c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,top+neck+h*.025);
  c.lineTo(x+w*.155,top+neck+h*.025);c.lineTo(x+w*.102,top+neck+h*.098);
  c.lineTo(x,top+neck+h*.155);c.lineTo(x-w*.104,top+neck+h*.098);
  c.lineTo(x-w*.155,top+neck+h*.025);c.lineTo(0,top+neck+h*.025);c.closePath();c.clip();
  c.drawImage(face,0,top);
  c.restore();
  const longer=[1,4,7,11,13,15].includes(parts.hair);
  const width=w*spacing*(longer?2.91:2.68),height=width*hair.canvas.height/hair.canvas.width;
  const raise=parts.hair===4?h*.093:parts.hair===10?h*.075:h*.044;
  c.drawImage(hair.canvas,x-width/2,top-raise,width,height);
  if(employees.size>=32)employees.delete(employees.keys().next().value);
  employees.set(saved,cv);
  return cv;
 }
 function employee(canvas,parts,{transparent,pose,background}){
  const human=parts.species==='human';
  const frame=human?staffBust(parts):bitmap(parts.species+'-'+parts.breed,null,false);
  if(!frame)return false;
  const c=canvas.getContext('2d'),{width:w,height:h}=canvas;
  c.clearRect(0,0,w,h);
  if(!transparent){c.fillStyle=background;c.fillRect(0,0,w,h)}
  blit(c,frame,w*.025,h*.02,w*.95,h*.98,pose);
  return true;
 }
 const ready=Promise.all([...new Set(Object.values(groups).map(spec=>spec.sheet))].map(sheet=>new Promise(resolve=>{
  const image=new root.Image();
  image.onload=()=>{loaded.set(sheet,image);resolve(true)};
  image.onerror=()=>resolve(false);
  image.src='assets/characters/'+sheet+'.png';
 }))).then(results=>{
  root.dispatchEvent(new Event('characterartready'));
  return results.filter(Boolean).length;
 });
 root.CharacterArt={ready,patientKey,draw,paint,employee};
})(window);
