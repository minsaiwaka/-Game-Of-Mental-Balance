(function(root){
 'use strict';
 const images={};
 const files={window:[744,276],clinic:[320,275],junction:[480,270],cabinet:[256,384],clock:[144,144],endings:[864,648],materials:[576,576]};
 const workroom={window:'window',clinic:'consultation',junction:'services',cabinet:'cupboard'};
 const outcomes=['spring','night','wine','worm','bone','fog'],surfaces=['case','rx','tray','badge'];
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const palette={
  day:{shadow:[5,27,29],mid:[67,129,121],light:[240,244,214],gamma:.97,chroma:.98},
  night:{shadow:[6,12,29],mid:[36,79,101],light:[173,211,205],gamma:1.27,chroma:.84},
  clinic:{shadow:[8,21,34],mid:[52,108,124],light:[223,236,224],gamma:1.13,chroma:.9}
 };
 function light(source,mode,retainColor=false){
  const canvas=make(source.width,source.height),c=canvas.getContext('2d');
  c.drawImage(source,0,0);
  const image=c.getImageData(0,0,canvas.width,canvas.height),data=image.data;
  const tone=palette[mode];
  for(let i=0;i<data.length;i+=4){
   const v=(data[i]*.299+data[i+1]*.587+data[i+2]*.114)/255;
   const value=Math.pow(v,tone.gamma),bright=value>.47;
   const start=bright?tone.mid:tone.shadow,end=bright?tone.light:tone.mid;
   const mix=bright?(value-.47)/.53:value/.47;
   for(let j=0;j<3;j++){
    const original=retainColor?(data[i+j]-v*255)*tone.chroma:0;
    data[i+j]=start[j]+(end[j]-start[j])*mix+original;
   }
  }
  c.putImageData(image,0,0);
  return canvas;
 }
 function region(source,index,columns,rows,w,h){
  const canvas=make(w,h),c=canvas.getContext('2d');
  const stepX=source.width/columns,stepY=source.height/rows;
  c.drawImage(source,index%columns*stepX+2,Math.floor(index/columns)*stepY+2,stepX-4,stepY-4,0,0,w,h);
  return canvas;
 }
 function cssImage(key,image){document.documentElement.style.setProperty('--depth-'+key,'url("'+image.toDataURL('image/png')+'")')}
 function resolve(key,img,reworked){
  const source=make(...files[key]),c=source.getContext('2d');
  c.imageSmoothingQuality='medium';
  if(key==='window'&&reworked){
   // Keep the vertical glass opening and sill at the taller counter's aspect.
   const viewHeight=img.height*.59,viewWidth=Math.min(img.width,viewHeight*source.width/source.height);
   c.drawImage(img,(img.width-viewWidth)/2,img.height*.20,viewWidth,viewHeight,0,0,source.width,source.height);
  }else c.drawImage(img,0,0,source.width,source.height);
  if(key==='window'){
   images.day=light(source,'day',reworked);images.night=light(source,'night',reworked);
   for(const mode of ['day','night'])cssImage(mode,images[mode]);
  }else if(key==='materials'){
   surfaces.forEach((name,i)=>cssImage(name,region(source,i,2,2,256,256)));
  }else if(key==='endings'){
   outcomes.forEach((name,i)=>{images['ending-'+name]=region(source,i,2,3,432,216)});
  }else if(key==='clinic'){
   images.clinic=light(source,'clinic',reworked);
   images.clinicEdge=reworked?.762:.74;
  }else images[key]=source;
  if(key==='junction'||key==='cabinet')cssImage(key,source);
 }
 const ready=Promise.all(Object.keys(files).map(key=>new Promise(ok=>{
  const im=new Image();
  function load(reworked){
   const fallback=()=>reworked?load(false):ok(null);
   im.onload=()=>{try{resolve(key,im,reworked);ok(key)}catch{fallback()}};
   im.onerror=fallback;
   im.src=reworked?'assets/workroom/'+workroom[key]+'.png':'assets/depth/'+key+'.png';
  }
  load(Boolean(workroom[key]));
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
  const edge=images.clinicEdge,start=Math.floor(im.height*edge),y=Math.floor(480*edge);
  c.drawImage(im,0,start,im.width,im.height-start,0,y,560,480-y);
 }
 function clock(canvas,minute){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.save();c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.scale(w/96,h/96);
  const disk=(radius,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill()};
  if(images.clock){
   c.imageSmoothingEnabled=true;c.drawImage(images.clock,-51,-51,102,102);
  }else{
   disk(47,'#283840');disk(43,'#80959b');disk(38,'#d6e1d7');
   for(let i=0;i<60;i++){
    c.save();c.rotate(i*Math.PI/30);c.fillStyle='#415359';c.fillRect(-.65,-35,1.3,i%5===0?7:3);c.restore()
   }
  }
  function hand(angle,length,width){
   c.save();c.rotate(angle);
   c.fillStyle='#172a3155';c.fillRect(-width/2+.8,-length+.8,width, length+4);
   c.beginPath();c.moveTo(-width*.5,4);c.lineTo(-width*.45,-length+3);c.lineTo(0,-length);c.lineTo(width*.45,-length+3);c.lineTo(width*.5,4);c.closePath();
   c.fillStyle='#203136';c.fill();
   c.fillStyle='#6b8889';c.fillRect(-width*.4,-length+5,Math.max(.55,width*.22),length-4);
   c.restore();
  }
  hand(minute*Math.PI/360,17,4.5);
  hand(minute*Math.PI/30,27,2.6);
  disk(3.3,'#263940');disk(1.65,'#95a8a8');c.restore();
 }
 function ending(canvas,kind){
  const im=images['ending-'+kind];if(!im)return false;
  const c=canvas.getContext('2d'),scale=Math.max(canvas.width/im.width,canvas.height/im.height),w=im.width*scale,h=im.height*scale;
  c.imageSmoothingEnabled=true;c.drawImage(im,(canvas.width-w)/2,(canvas.height-h)/2,w,h);return true;
 }
 function iconMaterial(kind){
  const tones=[
   ['#8faeb4','#dce3d5','#4b727b'],['#b4a692','#edcc95','#83765a'],
   ['#b48e99','#e7c4b6','#84515f'],['#91aa93','#cad6aa','#4c705c'],
   ['#98a1c0','#d6d9ee','#5b698c']
  ];
  const n=[...kind].reduce((i,c)=>i+c.charCodeAt(0),0);
  return kind==='locked'?tones[0]:tones[n%tones.length];
 }
 root.DepthArt={ready,active,scene,foreground,tear,clinic,deskEdge,clock,ending,iconMaterial,aim};
})(window);
