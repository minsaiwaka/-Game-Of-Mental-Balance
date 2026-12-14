/* The supplied bird mark is shown only before the title screen. */
(function(){'use strict';const splash=document.getElementById('brand-splash'),stage=document.getElementById('stage');if(!splash||!stage)return;let done=false,timer;
function finish(){if(done)return;done=true;clearTimeout(timer);splash.hidden=true;stage.inert=false;document.getElementById('title-start')?.focus()}
stage.inert=true;const ready=Promise.all([document.fonts.ready,document.fonts.load('24px FusionPixel','墊囊喹唑酞'),...[...splash.querySelectorAll('image')].map(n=>new Promise(resolve=>{const i=new Image();i.onload=i.onerror=resolve;i.src=n.getAttribute('href')}))]);
ready.then(()=>{splash.classList.add('ready');timer=setTimeout(finish,4200)});window.BrandSplash={get active(){return !done}}})();
