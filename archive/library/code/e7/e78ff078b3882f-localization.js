/* Offline presentation localisation. Canonical state, IDs and medical quantities
 * are never translated. Text-node records allow repeated live locale changes. */
(function(root){
 'use strict';
 const locales=['zh-Hant','en','ja'],store='mental-balance-options-v1';
 let locale='zh-Hant';try{const saved=JSON.parse(localStorage.getItem(store));if(locales.includes(saved?.locale))locale=saved.locale}catch{}
 const source=root.LOCALE_DATA||{};for(const lang of ['en','ja'])Object.assign(source[lang]||(source[lang]={}),root.MedicationNotes?.dictionaries?.[lang],root.PatientSocial?.dictionaries?.[lang],root.ShiftDesign?.dictionaries?.[lang],root.NarrativeContent?.dictionaries?.[lang]);let patientSeed=0;const patterns={},records=new WeakMap(),attrs=new WeakMap();
 const protectedNames=new Set(source.keep||[]),cache=new Map();let namePattern=null;
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 for(const lang of ['en','ja'])patterns[lang]=new RegExp(Object.keys(source[lang]||{}).filter(k=>k.length>=2&&!protectedNames.has(k)).sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu');
 function text(value,lang=locale){
  const raw=String(value??'');if(lang==='zh-Hant'||!raw)return raw;if(root.PatientNames?.data[raw.trim()]||root.PatientNames?.legacy?.[raw.trim()])return raw.replace(raw.trim(),root.PatientNames.display(raw.trim(),lang,patientSeed));if(protectedNames.has(raw.trim()))return raw;
  const key=lang+'\0'+raw;if(cache.has(key))return cache.get(key);const d=source[lang]||{};
  const trimmed=raw.trim();let result=Object.hasOwn(d,trimmed)?raw.replace(trimmed,d[trimmed]):null;
  if(result===null){
   const rules=lang==='en'?[
    [/^(男|女)(?=\s*[/／])/u,(_,g)=>g==='男'?'Male':'Female'],
    [/第\s*(\d+)\s*日/gu,(_,n)=>'Day '+n],[/第\s*(\d+)\s*夜/gu,(_,n)=>'Night '+n],
    [/(\d+)歲/gu,(_,n)=>'Age '+n],[/(\d+)\s*秒/gu,'$1 s'],[/(\d+)\s*人/gu,'$1 patients'],
    [/([\d.]+)\s*(mg|g|mL)\s*\/\s*片/gu,'$1 $2 / tablet'],[/([\d.]+)\s*(mg|g)\s*\/\s*粒/gu,'$1 $2 / capsule'],
    [/([\d.]+)\s*mL\s*\/\s*支/gu,'$1 mL / vial'],[/(\d+)\s*盒/gu,'$1 box'],[/(\d+)\s*瓶/gu,'$1 bottle'],[/(\d+)\s*支/gu,'$1 vial'],
    [/(\d+)\s*款/gu,'$1 packs'],[/(\d+)\s*種/gu,'$1 medicines'],[/(\d+)\s*份/gu,'$1 slips'],[/(\d+)\s*次/gu,'$1 times'],
   ]:[[/^(男|女)(?=\s*[/／])/u,(_,g)=>g==='男'?'男性':'女性'],[/(\d+)歲/gu,'$1歳'],[/第\s*(\d+)\s*日/gu,'第$1日'],[/第\s*(\d+)\s*夜/gu,'第$1夜'],
    [/([\d.]+)\s*(mg|g|mL)\s*\/\s*片/gu,'$1 $2 / 錠'],[/([\d.]+)\s*(mg|g)\s*\/\s*粒/gu,'$1 $2 / カプセル'],
    [/([\d.]+)\s*mL\s*\/\s*支/gu,'$1 mL / 本'],[/(\d+)\s*盒/gu,'$1 箱'],[/(\d+)\s*支/gu,'$1 本'],[/(\d+)\s*款/gu,'$1点'],[/(\d+)\s*種/gu,'$1種類'],[/(\d+)\s*份/gu,'$1件']];
   // Translate authored passages before small fragments or grammar. One pass
   // avoids reinterpreting Japanese kanji as untranslated Chinese.
   result=raw.replace(patterns[lang],m=>d[m]);
   for(const[r,v]of rules)result=result.replace(r,v);
   if(lang==='en')result=result.replace(/\s*([，。；：])/gu,(_,p)=>({'，':', ','。':'. ','；':'; ','：':': '}[p])).replace(/「/g,'“').replace(/」/g,'”');
  }
  if(root.PatientNames){namePattern=namePattern||new RegExp(Object.keys({...root.PatientNames.legacy,...root.PatientNames.data}).sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu');result=result.replace(namePattern,m=>root.PatientNames.display(m,lang,patientSeed))}if(cache.size>6000)cache.clear();cache.set(key,result);return result;
 }
 const skip=n=>['SCRIPT','STYLE','TEXTAREA','INPUT'].includes(n?.tagName)||Boolean(n?.closest?.('[data-l10n-keep]'));
 function node(n){
  if(n.nodeType===1&&n.getAttribute?.('data-patient-name')){const value=root.PatientNames?.display(n.getAttribute('data-patient-name'),locale,patientSeed)||n.getAttribute('data-patient-name');if(n.textContent!==value)n.textContent=value;return}
  if(n.nodeType===3){if(skip(n.parentElement))return;const old=records.get(n),now=n.nodeValue,original=old&&old.output===now?old.original:now,output=text(original);records.set(n,{original,output});if(output!==now)n.nodeValue=output;return}
  if(n.nodeType!==1||skip(n))return;
  const previous=attrs.get(n)||{};for(const key of ['aria-label','title','placeholder','label']){const now=n.getAttribute(key);if(now===null)continue;const old=previous[key],original=old&&old.output===now?old.original:now,output=text(original);previous[key]={original,output};if(now!==output)n.setAttribute(key,output)}attrs.set(n,previous);
  if(n.tagName==='IMG'&&root.PACKAGES){const src=n.getAttribute('src'),p=root.PACKAGES.find(p=>p.image===src||Object.values(p.images||{}).includes(src));if(p){const next=locale==='zh-Hant'?p.image:p.images?.[locale]||p.image;if(src!==next)n.setAttribute('src',next)}}
  for(const child of n.childNodes||[])node(child);
 }
 function flush(scope=document.body){if(scope)node(scope)}
 function set(value){if(!locales.includes(value))return false;locale=value;try{const saved=JSON.parse(localStorage.getItem(store))||{};saved.locale=locale;localStorage.setItem(store,JSON.stringify(saved))}catch{}document.documentElement.lang=locale;cache.clear();flush();document.title=text('精神配平師 · 07號窗口');root.dispatchEvent?.(new CustomEvent('languagechange',{detail:{locale}}));return true}
 root.L10n={text,set,setPatientSeed(value){patientSeed=value>>>0;cache.clear()},patientName(name,lang=locale){return root.PatientNames?.display(name,lang,patientSeed)||name},get locale(){return locale},locales,flush};
 if(typeof document!=='undefined'){
  document.documentElement.lang=locale;
  const start=()=>{flush();new MutationObserver(changes=>{const roots=new Set();for(const r of changes){if(r.type==='characterData')roots.add(r.target);else if(r.type==='attributes')roots.add(r.target);else for(const n of r.addedNodes)roots.add(n)}for(const n of roots)if(n.isConnected!==false)node(n)}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder','label','src']});document.title=text('精神配平師 · 07號窗口')};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 }
})(typeof window!=='undefined'?window:globalThis);
