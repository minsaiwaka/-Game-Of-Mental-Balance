/* Failure stays visible until the host confirms a successful write. */
(function(root){'use strict';const words={'zh-Hant':['存檔未寫入','重試'],en:['Save not written','Retry'],ja:['保存できませんでした','再試行']};let failed=false,retrying=false;
 function render(){const d=root.document,n=d?.querySelector('#save-alert');if(!n)return;const t=words[root.L10n?.locale]||words['zh-Hant'];n.hidden=!failed;n.querySelector('span').textContent=t[0];const b=n.querySelector('button');b.textContent=t[1];b.disabled=retrying;b.onclick=retry}
 async function retry(){if(retrying)return;retrying=true;render();try{const index=root.NightGame?.slot();if(Number.isInteger(index))await root.NightGame.saveSnapshot(index)}finally{retrying=false;render()}}
 root.addEventListener?.('desktop-save-error',()=>{failed=true;render()});root.addEventListener?.('desktop-save-recovered',()=>{failed=false;render()});root.addEventListener?.('languagechange',render);
 root.SaveFeedback={render,get failed(){return failed},retry};
})(typeof window!=='undefined'?window:globalThis);
