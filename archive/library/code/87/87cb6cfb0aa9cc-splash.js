/* The supplied artwork is shown through an SVG viewport, without redrawing it. */
(function(){
 'use strict';
 const splash=document.getElementById('brand-splash'),stage=document.getElementById('stage');
 if(!splash||!stage)return;
 let done=false,timer;
 function finish(event){if(event&&event.type==='keydown'&&!['Enter',' ','Escape'].includes(event.key))return;if(done)return;done=true;clearTimeout(timer);event?.preventDefault();event?.stopImmediatePropagation();splash.hidden=true;stage.inert=false;document.getElementById('title-start')?.focus();document.removeEventListener('keydown',finish,true)}
 stage.inert=true;splash.addEventListener('click',finish);document.addEventListener('keydown',finish,true);
 const ready=Promise.all([document.fonts.ready,new Promise(resolve=>{const img=new Image();img.onload=img.onerror=resolve;img.src='assets/brand/passeriformes-source.png'})]);
 ready.then(()=>{if(!done){splash.classList.add('ready');timer=setTimeout(finish,3200)}});
 setTimeout(()=>{if(!done&&!timer){splash.classList.add('ready');timer=setTimeout(finish,3200)}},5000);
 window.BrandSplash={finish,get active(){return !done}};
})();
