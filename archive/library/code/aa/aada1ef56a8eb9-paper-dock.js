/* The slips are objects on the counter; drawing them never pauses the clock. */
(function(root){
 'use strict';
 const KINDS=['dossier','prescription'],views=new Map(),timers=new Map(),doc=root.document;
 const labels={
  'zh-Hant':{dossier:'患者檔案',prescription:'藥品調配單',pull:'抽出'},
  en:{dossier:'Patient file',prescription:'Dispensing order',pull:'Draw'},
  ja:{dossier:'患者記録',prescription:'調剤票',pull:'引き出す'}
 };
 let session=null,reduced=Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
 const media=root.matchMedia?.('(prefers-reduced-motion: reduce)');media?.addEventListener?.('change',e=>{reduced=e.matches;if(reduced)clearMotion()});
 const patient=s=>root.Campaign?.patient(s),language=()=>root.L10n?.locale||'zh-Hant',words=()=>labels[language()]||labels['zh-Hant'];
 function active(s){return Boolean(s&&s.phase==='playing'&&!s.ending&&patient(s))}
 function normalize(value,fallback){return Object.fromEntries(KINDS.map(k=>[k,typeof value?.[k]==='boolean'?value[k]:fallback]))}
 function prepare(state,{restore=false,drawn}={}){clearMotion();session={state,id:active(state)?patient(state).id:null,drawn:normalize(drawn,Boolean(restore)),save:null};return snapshot(state)}
 function valid(state){return Boolean(session&&session.state===state&&active(state)&&session.id===patient(state).id)}
 function scale(){try{return Number(root.getComputedStyle?.(doc.documentElement)?.getPropertyValue('--ui-scale'))||1}catch{return 1}}
 function usable(){return Boolean(session&&valid(session.state)&&!doc.querySelector('#game')?.hidden&&!doc.querySelector('#modal')?.open&&!doc.querySelector('.workstation')?.inert&&!doc.querySelector('#documents')?.inert)}
 function clearMotion(){for(const [paper,timer]of timers){root.clearTimeout?.(timer);paper.classList.remove('paper-dock-opening')}timers.clear()}
 function ensure(kind){const paper=doc?.querySelector('#'+kind);if(!paper||!doc.createElement)return null;const old=views.get(kind);if(old?.paper===paper&&old.content.parentNode===paper)return old;
  const content=doc.createElement('div');content.className='paper-dock-content';for(const node of Array.from(paper.childNodes||[]))content.appendChild(node);paper.appendChild(content);
  const handle=doc.createElement('button');handle.type='button';handle.className='paper-dock-handle';handle.id='paper-pull-'+kind;handle.setAttribute('data-paper-pull',kind);handle.setAttribute('data-l10n-keep','');paper.insertBefore(handle,content);
  let drag=null,suppressClick=false;
  handle.addEventListener('pointerdown',e=>{if(!usable()||(e.button!==undefined&&e.button!==0))return;drag={y:e.clientY,pointer:e.pointerId};suppressClick=false;try{handle.setPointerCapture?.(e.pointerId)}catch{}});
  handle.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pointer)return;const distance=(e.clientY-drag.y)/scale();handle.style.transform='translateY('+Math.round(Math.max(0,Math.min(7,distance)))+'px)'});
  handle.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pointer)return;const distance=(e.clientY-drag.y)/scale();drag=null;handle.style.transform='';suppressClick=Math.abs(distance)>6;if(distance>=30)draw(kind)});
  const cancel=()=>{if(drag)suppressClick=true;drag=null;handle.style.transform=''};handle.addEventListener('pointercancel',cancel);handle.addEventListener('lostpointercapture',cancel);
  handle.addEventListener('click',e=>{e.stopPropagation?.();if(suppressClick){suppressClick=false;return}draw(kind)});
  const value={paper,content,handle};views.set(kind,value);return value;
 }
 function hydrate(state,{save}={}){if(!valid(state)){const c=patient(state),saved=state.workbench?.patientId===c?.id?state.workbench?.drawn:null;session={state,id:active(state)?c.id:null,drawn:normalize(saved,true),save:save||null}}else if(save)session.save=save;
  const present=active(state),t=words();for(const kind of KINDS){const view=ensure(kind);if(!view)continue;const drawn=present&&session.drawn[kind];view.paper.classList.add('paper-dock');view.paper.classList.toggle('paper-dock-shut',present&&!drawn);view.paper.classList.toggle('paper-dock-idle',!present);view.content.hidden=!drawn;view.content.inert=!drawn;view.handle.hidden=!present||drawn;view.handle.disabled=!present;view.handle.textContent=t[kind]+'　'+(patient(state)?.id||'');view.handle.setAttribute('aria-label',language()==='en'?t.pull+' '+t[kind]:t.pull+t[kind]);view.handle.setAttribute('aria-expanded',String(Boolean(drawn)));}
  return present?snapshot(state):null;
 }
 function animate(view){if(reduced)return;const old=timers.get(view.paper);if(old)root.clearTimeout?.(old);view.paper.classList.add('paper-dock-opening');const timer=root.setTimeout?.(()=>{view.paper.classList.remove('paper-dock-opening');timers.delete(view.paper)},170);if(timer!==undefined)timers.set(view.paper,timer)}
 function openKinds(kinds){if(!usable())return false;const changed=kinds.filter(k=>KINDS.includes(k)&&!session.drawn[k]);if(!changed.length)return false;for(const kind of changed)session.drawn[kind]=true;hydrate(session.state);for(const kind of changed){const view=views.get(kind);if(view)animate(view)}root.MusicDirector?.playEffect('paper');session.save?.();return true}
 function draw(kind){return openKinds([kind])}
 function drawBoth(){return openKinds(KINDS)}
 function snapshot(state=session?.state){return valid(state)?{...session.drawn}:null}
 function reset(){clearMotion();session=null}
 doc?.addEventListener?.('keydown',e=>{if(e.code!=='Space'&&e.key!==' ')return;if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const target=doc.activeElement,typing=target?.isContentEditable||['BUTTON','A','INPUT','SELECT','TEXTAREA'].includes(target?.tagName);if(typing)return;if(drawBoth())e.preventDefault()});
 root.addEventListener?.('languagechange',()=>{if(session)hydrate(session.state)});
 const api={prepare,hydrate,draw,drawBoth,snapshot,reset};root.PaperDock=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
