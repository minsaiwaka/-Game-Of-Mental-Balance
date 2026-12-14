/* Visible tray counts never compare with the prescription. */
(function(root){'use strict';
 function sync(tray={}){const d=root.document;if(!d)return;for(const card of d.querySelectorAll('#shelves .medicine, #fn-medicines .fn-medicine')){const count=Math.max(0,Number(tray[card.dataset.sku??card.dataset.selfSku])||0);let badge=card.querySelector('.medicine-count');if(!badge){badge=d.createElement('span');badge.className='medicine-count';badge.setAttribute('aria-hidden','true');card.appendChild(badge)}badge.hidden=count===0;badge.textContent='×'+count;card.classList.toggle('in-tray',count>0);card.setAttribute('aria-pressed',String(count>0));}}
 const api={sync};root.DeskFeedback=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
