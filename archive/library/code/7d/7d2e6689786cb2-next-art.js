/* Generated plates stay below actors, hands, text and controls. */
(function(root){
 'use strict';
 const assets={day:['window-day.png',744,250],night:['window-night.png',744,250],cabinet:['cabinet.png',224,336],paper:['case-paper.png',256,342],clinic:['clinic.png',280,240],clock:['clock.png',96,96]},loaded={},failures=[];
 function ink(source,w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;c.drawImage(source,0,0,w,h);const im=c.getImageData(0,0,w,h),p=im.data;for(let i=0;i<p.length;i+=4){const v=(p[i]+p[i+1]+p[i+2])/3>=156?255:0;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}c.putImageData(im,0,0);return cv}
 const promises=Object.entries(assets).map(([key,[file,w,h]])=>new Promise(resolve=>{const img=new Image();img.onload=()=>{try{loaded[key]=ink(img,w,h);const name={day:'window-day',night:'window-night',cabinet:'cabinet',paper:'paper',clinic:'clinic',clock:'clock'}[key];document.documentElement.style.setProperty('--art-'+name,'url("'+loaded[key].toDataURL('image/png')+'")')}catch(e){failures.push(key+': '+e.message)}resolve()};img.onerror=()=>{failures.push(key);resolve()};img.src='assets/next/'+file}));
 function plate(c,key,x,y,w,h){const im=loaded[key];if(!im)return false;c.imageSmoothingEnabled=false;c.drawImage(im,x,y,w,h);return true}
 function scene(c,w,h,night){return plate(c,night?'night':'day',0,0,w,h)}
 function foreground(c,w,h,night){const im=loaded[night?'night':'day'];if(!im)return;const at=Math.floor(im.height*.84),y=Math.floor(h*.84);c.drawImage(im,0,at,im.width,im.height-at,0,y,w,h-y)}
 function tear(c,w,h,night){const state=root.WindowAtmosphere?.state?.(),event=state?.event;if(!event)return false;const age=state.clock-event.at;if(age>620||Math.floor(age/90)%3===2)return false;const im=loaded[night?'night':'day'];if(!im)return false;for(const [y,hh,offset]of [[.30,.025,5],[.57,.035,-4]]){const sy=Math.floor(im.height*y),sh=Math.max(1,Math.floor(im.height*hh));c.drawImage(im,0,sy,im.width,sh,offset,Math.floor(h*y),w,Math.max(2,Math.floor(h*hh)))}return true}
 function clinic(canvas){if(!loaded.clinic)return false;const c=canvas.getContext('2d');c.clearRect(0,0,560,480);plate(c,'clinic',0,0,560,480);return true}
 function clockFace(canvas){if(!loaded.clock)return false;const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);return plate(c,'clock',0,0,canvas.width,canvas.height)}
 const api={scene,foreground,tear,clinic,clock:clockFace,status:()=>({loaded:Object.keys(loaded),failed:failures.slice()}),ready:null};root.NextArt=api;
 api.ready=Promise.all(promises).then(()=>{document.documentElement.classList.add('next-art-ready');root.dispatchEvent(new Event('nextartready'));return api.status()});
})(window);