/* Quiet, localised window disturbances; game documents never move. */
(function(root){
 'use strict';
 function create({target,random=Math.random}={}){
  let enabled=true,clock=0,next=60000+random()*70000,event=null;
  const chooseDelay=()=>75000+random()*95000;
  function clear(){event=null;if(target){target.classList.remove('window-dim');target.style.setProperty('--window-jolt','0px')}}
  function tick(delta,active){
   if(!enabled||!active){clear();return}
   clock+=Math.max(0,Math.min(100,Number(delta)||0));
   if(event){const age=clock-event.at;if(age>=event.duration){clear();next=clock+chooseDelay()}else if(target){if(event.kind==='shake')target.style.setProperty('--window-jolt',age<140?'2px':age<280?'-2px':age<400?'1px':'0px');else target.classList.toggle('window-dim',age<240||age>=520&&age<760)}}
   else if(clock>=next){event={kind:random()<.5?'shake':'light',at:clock,duration:800};if(target&&event.kind==='light')target.classList.add('window-dim')}
  }
  return{tick,clear,setEnabled(v){enabled=Boolean(v);clear();next=clock+chooseDelay()},state(){return{enabled,clock,next,event:event?{...event}:null}}};
 }
 const api={create};root.WindowAtmosphere=api;
 if(root.document){const live=create({target:root.document.querySelector('.window-scene')});Object.assign(api,live)}
 if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
