/* One physician, unstable features. All frames retain the shared two-ink portrait style. */
(function(root){
 'use strict';
 const CYCLE=5200,MASK={x:22,y:43,w:84,h:86},BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],cache=new Map();
 const hash=(seed,k)=>{let n=Math.imul((Number(seed)||0)^Math.imul(k+1,0x9e3779b9),0x85ebca6b);return(n^(n>>>16))>>>0};
 function frame(seed,time=0){const ms=Math.max(0,Number(time)||0),cycle=Math.floor(ms/CYCLE),phase=ms%CYCLE/CYCLE;return{from:cycle%48,to:(cycle+1)%48,mix:Math.max(0,Math.min(1,(phase-.18)/.70)),seed:seed>>>0,fault:(ms%CYCLE>=2300&&ms%CYCLE<2480)||(ms%CYCLE>=4300&&ms%CYCLE<4420)}}
 function parts(seed,index){const I=root.IdentityArt,p=I.normalize({gender:0,hair:4,accessory:1,outfit:0});for(const [i,k]of ['eyes','brows','nose','mouth','face'].entries())p[k]=(hash(seed,i)+index*(i%2?5:7))%I.NAMES[k].length;return p}
 function image(seed,index){const key=seed+'/'+index;let im=cache.get(key);if(im){cache.delete(key);cache.set(key,im);return im}const cv=document.createElement('canvas');cv.width=128;cv.height=160;root.IDPortrait.paint(cv,parts(seed,index));im=cv.getContext('2d').getImageData(0,0,128,160);cache.set(key,im);while(cache.size>8)cache.delete(cache.keys().next().value);return im}
 function paint(canvas,seed,time=0,options={}){const q=frame(seed,time),base=image(q.seed,0),a=image(q.seed,q.from),b=image(q.seed,q.to),fault=options.glitch!==false&&q.fault?image(q.seed,(q.from+11)%48):null,out={width:128,height:160,data:new Uint8ClampedArray(base.data)};for(let y=MASK.y;y<MASK.y+MASK.h;y++)for(let x=MASK.x;x<MASK.x+MASK.w;x++){const at=(y*128+x)*4,source=fault|| (q.mix>(BAYER[(y%4)*4+x%4]+.5)/16?b:a);out.data.set(source.data.subarray(at,at+4),at)}const c=canvas.getContext('2d'),im=c.createImageData?c.createImageData(128,160):c.getImageData(0,0,128,160);im.data.set(out.data);c.putImageData(im,0,0);return q}
 const api={CYCLE,MASK,frame,parts,paint,cacheSize:()=>cache.size};root.ClinicFace=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
