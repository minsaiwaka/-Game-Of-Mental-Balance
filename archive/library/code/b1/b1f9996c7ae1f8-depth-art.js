(function(root){
 'use strict';
 const images={};
 const files={window:[744,248],clinic:[320,275],junction:[480,270],cabinet:[256,384]};
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const palette={day:[1.04,1.105,1.16],night:[.55,.78,.93],clinic:[.78,.91,.99]};
 function light(source,mode){
  const canvas=make(source.width,source.height),c=canvas.getContext('2d');
  c.drawImage(source,0,0);
  const image=c.getImageData(0,0,canvas.width,canvas.height),data=image.data;
  for(let i=0;i<data.length;i+=4){
   const v=(data[i]*.299+data[i+1]*.587+data[i+2]*.114)/255;
   const value=mode==='night'?Math.pow(v,1.56)*255:v*255;
   for(let j=0;j<3;j++)data[i+j]=value*palette[mode][j]+(mode==='night'?4+j*5:0);
  }
  c.putImageData(image,0,0);
  return canvas;
 }
 function resolve(key,img){
  const source=make(...files[key]),c=source.getContext('2d');
  c.imageSmoothingQuality='medium';c.drawImage(img,0,0,source.width,source.height);
  if(key==='window'){
   images.day=light(source,'day');images.night=light(source,'night');
   for(const mode of ['day','night'])document.documentElement.style.setProperty('--depth-'+mode,'url("'+images[mode].toDataURL()+'")');
  }else images[key]=key==='clinic'?light(source,'clinic'):source;
  if(key==='junction'||key==='cabinet')document.documentElement.style.setProperty('--depth-'+key,'url("'+source.toDataURL()+'")');
 }
 const ready=Promise.all(Object.keys(files).map(key=>new Promise(ok=>{
  const im=new Image();im.onload=()=>{resolve(key,im);ok(key)};im.onerror=()=>ok(null);im.src='assets/depth/'+key+'.png';
 }))).then(keys=>{
  document.documentElement.classList.toggle('depth-ready',Boolean(images.day));
  root.dispatchEvent(new Event('depthready'));
  return keys.filter(Boolean);
 });
 const mode=night=>night?'night':'day',active=()=>Boolean(images.day);
 let viewX=0,viewY=0,targetX=0,targetY=0;
 function aim(x=0,y=0){targetX=x;targetY=y}
 function scene(c,w,h,night,reduced){
  const im=images[mode(night)];if(!im)return false;
  if(reduced)viewX=viewY=0;else{viewX+=(targetX-viewX)*.3;viewY+=(targetY-viewY)*.3}
  c.imageSmoothingEnabled=true;c.drawImage(im,-6+viewX*4,-4+viewY*2,w+12,h+8);
  return true;
 }
 function foreground(c,w,h,night){
  const im=images[mode(night)];if(!im)return;
  const y=Math.floor(h*.865),at=Math.floor(im.height*.865);
  c.drawImage(im,0,at,im.width,im.height-at,-2,y,w+4,h-y);
  c.fillStyle=night?'#1e2830':'#4f5d65';c.fillRect(0,y,w,1);
 }
 function tear(c,w,h,night){
  const state=root.WindowAtmosphere?.state(),event=state?.event;
  if(!event)return;
  const age=state.clock-event.at,im=images[mode(night)];
  if(!im||age>=620||Math.floor(age/85)%3===2)return;
  for(const [y,height,dx] of [[.22,.045,8],[.64,.035,-10]]){
   const at=Math.floor(im.height*y),band=Math.ceil(im.height*height);
   c.drawImage(im,0,at,im.width,band,dx,Math.floor(h*y),w,Math.ceil(h*height));
  }
 }
 function clinic(canvas){
  if(!images.clinic)return false;
  const c=canvas.getContext('2d');c.clearRect(0,0,560,480);c.imageSmoothingEnabled=true;c.drawImage(images.clinic,0,0,560,480);
  return true;
 }
 function deskEdge(c){
  const im=images.clinic;if(!im)return;
  const start=Math.floor(im.height*.74),y=Math.floor(480*.74);
  c.drawImage(im,0,start,im.width,im.height-start,0,y,560,480-y);
 }
 function clock(canvas,minute){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.save();c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.scale(w/96,h/96);
  const disk=(radius,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill()};
  disk(47,'#1a252d');disk(43,'#60747a');disk(39,'#b0c3c6');disk(36,'#d9e0da');
  function hand(angle,r,from,color,width){
   c.beginPath();c.lineWidth=width;c.strokeStyle=color;c.moveTo(Math.sin(angle)*from,-Math.cos(angle)*from);c.lineTo(Math.sin(angle)*r,-Math.cos(angle)*r);c.stroke();
  }
  for(let i=0;i<60;i++)hand(i*Math.PI/30,34,i%5===0?28:31,'#43565d',i%5===0?2:1);
  hand(minute*Math.PI/360,18,-3,'#1b2931',4);
  hand(minute*Math.PI/30,28,-3,'#1b2931',2);
  disk(3,'#2b3942');c.restore();
 }
 root.DepthArt={ready,active,scene,foreground,tear,clinic,deskEdge,clock,aim};
})(window);
