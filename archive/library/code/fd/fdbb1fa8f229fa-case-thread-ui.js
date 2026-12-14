(function(root){
 'use strict';
 const current=()=>root.CaseThread,locale=()=>root.L10n?.locale||'zh-Hant',esc=v=>root.GameUI.esc(v);
 const words={
  'zh-Hant':{prior:'前次聯',received:'送達副本',original:'窗口原聯',close:'收起',book:'經手留底',legacy:'舊留底夾',empty:'尚無經手的回條。',source:'原始回訪',summary:'上報彙總',reportRead:'核對原始回訪',reportKeep:'保留原始回訪，繼續',reportAccept:'按彙總簽收',record:'處理記錄',retained:'已留存',retain:'按原聯留底',accept:'按彙總簽收',hold:'分列待核',dispense:'已發藥',refer:'已退回會診',timeout:'已轉交其他窗口',back:'返回',stamp:'收存方式'},
  en:{prior:'Previous slip',received:'Delivered copy',original:'Window original',close:'Close',book:'Handled papers',legacy:'Earlier retained papers',empty:'No handled replies yet.',source:'Original follow-up',summary:'Filed summary',reportRead:'Check original follow-ups',reportKeep:'Retain original follow-ups',reportAccept:'Sign for the summary',record:'Handling record',retained:'Retained',retain:'Original retained',accept:'Summary accepted',hold:'Filed separately for review',dispense:'Dispensed',refer:'Returned for consultation',timeout:'Handed to another window',back:'Back',stamp:'Filing decision'},
  ja:{prior:'前回の票',received:'届いた写し',original:'窓口の原票',close:'閉じる',book:'取扱書類の控え',legacy:'以前の控え',empty:'取り扱った返答票はまだない。',source:'元の経過報告',summary:'上申用の集計',reportRead:'元の経過報告を照合',reportKeep:'元の報告を残して続ける',reportAccept:'集計版を受領',record:'取扱記録',retained:'保管済み',retain:'原票を保管',accept:'集計版を受領',hold:'別記・確認待ち',dispense:'薬を交付',refer:'診察へ差し戻し',timeout:'別窓口へ引き継ぎ',back:'戻る',stamp:'保管方法'}
 };
 let bookSession=null;
 const w=(key,lang=locale())=>(words[lang]||words['zh-Hant'])[key]||key;
 function enabled(s){return Boolean(current()?.enabled(s))}
 function lines(value){if(value===null||value===undefined)return[];if(Array.isArray(value))return value.flatMap(lines);if(typeof value==='object'){if(value.paragraphs)return lines(value.paragraphs);if(value.lines)return lines(value.lines);if(value.text)return lines(value.text);if(value.body)return lines(value.body);return[]}return[String(value)]}
 function prose(value){return lines(value).map(t=>'<p>'+esc(t).replace(/\n/g,'<br>')+'</p>').join('')}
 function pair(item,lang){if(!item)return'';const actual=item.actual??item.original,claimed=item.claimed??item.copy,hasActual=lines(actual).length>0,hasClaimed=lines(claimed).length>0;if(!hasActual&&!hasClaimed)return'';return '<div class="thread-pair'+(hasActual&&hasClaimed?'':' single-paper')+'">'+(hasActual?'<section><small>'+esc(item.actualLabel||item.originalLabel||w('original',lang))+'</small>'+prose(actual)+'</section>':'')+(hasClaimed?'<section><small>'+esc(item.claimedLabel||item.copyLabel||w('received',lang))+'</small>'+prose(claimed)+'</section>':'')+'</div>'}
 function heading(item,fallback=''){return item.title||fallback}
 function form(table){
  if(!table)return '';
  return '<table class="routing-form" data-l10n-keep><caption>'+esc(table.title)+'<small>'+esc(table.reference)+'</small></caption><thead><tr>'+table.head.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+table.rows.map(([label,original,received])=>'<tr><th scope="row">'+esc(label)+'</th><td>'+esc(original)+'</td><td>'+esc(received)+'</td></tr>').join('')+'</tbody>'+(table.following?'<tfoot><tr><td colspan="3">'+esc(table.following)+'</td></tr></tfoot>':'')+'</table>'
 }
 function stampHint(id,lang){
  const words=root.RoutingStory?.words(lang);
  return words?.[id+'Hint']||''
 }
 function brief(s,lang=locale()){if(!enabled(s))return'';const value=current().brief?.(s,lang);return lines(value).length?'<div class="thread-brief" data-l10n-keep>'+prose(value)+'</div>':''}
 function attachment(s,c,lang=locale()){if(!enabled(s)||!c?.thread)return'';const card=current().card?.(s,c,lang);if(!card)return'';return '<button type="button" id="thread-prior" class="thread-reference" data-l10n-keep>'+esc(card.linkLabel||card.label||w('prior',lang))+' <span>'+esc(card.reference||card.priorRecordId||'')+'</span> ↗</button>'}
 function bindAttachment(options){const n=root.document.querySelector('#thread-prior');if(n)n.onclick=()=>openCard(options)}
 function openCard({state,patient,open,close}){
  const lang=locale(),card=current()?.card?.(state,patient,lang);
  if(!card)return false;
  const original=card.actual||[card.previous?.name,card.previous?.action?w(card.previous.action,lang):null,card.previous?.items,card.previous?.outcome];
  const delivered=card.claimed||card.attachments?.flatMap(item=>[item.title,...lines(item.paragraphs)]);
  const aligned=root.Docket?.active(state)?'':form(current().alignment?.(patient.thread,lang));
  const comparison=pair({...card,actual:original,claimed:aligned?null:delivered},lang);
  root.MusicDirector?.playEffect('paper');
  open('<article class="thread-packet" data-l10n-keep><header><small>'+esc(card.reference||card.priorRecordId||'')+'</small><h2>'+esc(heading(card,w('prior',lang)))+'</h2></header>'+prose(card.paragraphs||card.body)+comparison+aligned+(card.note?'<p class="thread-note">'+esc(card.note)+'</p>':'')+'</article><div class="modal-actions" data-l10n-keep><button id="thread-packet-close" class="primary">'+esc(w('close',lang))+'</button></div>',w('prior',lang),'info');
  root.document.querySelector('#thread-packet-close').onclick=close;
  return true
 }
 function receipt(s,r,lang=locale()){
  if(!enabled(s))return '';
  const item=current().receipt?.(s,r,lang);
  if(!item)return '';
  const selected=item.selected||r.thread?.stamp?.kind||r.thread?.stamp||null,options=item.options||[];
  const aligned=root.Docket?.active(s)?'':form(current().alignment?.(r.thread?.packet,lang));
  const comparison=aligned||prose(item.paragraphs||item.body)+pair(item,lang);
  const buttons=options.map(option=>{
   const hint=aligned?stampHint(option.id,lang):'';
   return '<button type="button" class="secondary'+(selected===option.id?' is-stamped':'')+'" data-thread-stamp="'+esc(option.id)+'" '+(selected?'disabled':'')+'>'+esc(option.label)+(hint?'<small>'+esc(hint)+'</small>':'')+'</button>';
  });
  return '<section class="thread-receipt" data-l10n-keep>'+(!aligned?'<header><small>'+esc(item.reference||r.id)+'</small><h3>'+esc(heading(item,w('record',lang)))+'</h3></header>':'')+comparison+(item.note?'<p class="thread-note">'+esc(item.note)+'</p>':'')+(buttons.length?'<div class="thread-stamps" aria-label="'+esc(w('stamp',lang))+'">'+buttons.join('')+'</div>':'')+'</section>'
 }
 function canAdvance(s,r){return !enabled(s)||current().canAdvance?.(s,r)!==false}
 function bindReceipt({state,record,save,changed}){root.document.querySelectorAll('[data-thread-stamp]').forEach(button=>button.onclick=()=>{if(current()?.stamp?.(state,record.id,button.dataset.threadStamp)){root.MusicDirector?.playEffect('paper');save();changed()}})}
 function report(s,batch,lang=locale()){if(!enabled(s))return'';const items=current().reportItems?.(s,batch,lang)||[];return items.length?'<section class="thread-report" data-l10n-keep>'+items.map(item=>'<article><header><small>'+esc(item.reference||item.recordId||'')+'</small><h3>'+esc(heading(item,w('source',lang)))+'</h3></header>'+prose(item.paragraphs||item.body)+pair({...item,actualLabel:item.actualLabel||w('source',lang),claimedLabel:item.claimedLabel||w('summary',lang)},lang)+'</article>').join('')+'</section>':''}
 function reportLabel(s,batch,key,lang=locale()){return enabled(s)&&(current().reportItems?.(s,batch,lang)||[]).length?w(key,lang):null}
 function book(options){bookSession={...options,chain:''};paintBook()}
 function paintBook(){
  if(!bookSession)return;
  const {state,open,chain}=bookSession,lang=locale();
  const journal=current()?.journal?.(state,lang)||[],records=new Map(state.records.map(r=>[r.id,r.thread]));
  const source=entry=>records.get(entry.id?.split(':')[0]);
  const categories=[...new Set(journal.map(entry=>source(entry)?.chain).filter(Boolean))];
  const labels=root.RoutingStory?.words(lang);
  const all=({'zh-Hant':'全部',en:'All',ja:'すべて'})[lang]||'全部';
  const filters=categories.length>1?'<nav class="thread-ledger-filters" aria-label="'+esc(w('book',lang))+'">'+['',...categories].map(key=>'<button type="button" class="secondary" data-thread-filter="'+key+'" aria-pressed="'+(chain===key)+'">'+esc(key?labels?.[({worker:'roster',caregiver:'appointment',printer:'title'})[key]]||key:all)+'</button>').join('')+'</nav>':'';
  const entries=chain?journal.filter(entry=>source(entry)?.chain===chain):journal;
  const list=entries.map(entry=>{
   const aligned=entry.id?.endsWith(':report')?'':form(current().alignment?.(source(entry)?.packet,lang));
   return '<details class="thread-ledger-entry"><summary>'+esc(heading(entry,entry.id||w('record',lang)))+'<small>'+esc(entry.reference||entry.recordId||'')+'</small></summary>'+prose(entry.paragraphs||entry.body||entry.text)+pair(entry,lang)+aligned+(entry.status||entry.selected?'<p class="thread-status">'+esc(entry.status||w(entry.selected,lang))+'</p>':'')+'</details>'
  });
  open('<article class="thread-ledger" data-l10n-keep><h2>'+esc(w('book',lang))+'</h2>'+filters+(list.length?'<div class="thread-ledger-list">'+list.join('')+'</div>':'<p>'+esc(w('empty',lang))+'</p>')+'</article><div class="modal-actions" data-l10n-keep>'+(bookSession.legacy&&Object.keys(state.narrative?.evidence||{}).length?'<button id="thread-legacy-book" class="secondary">'+esc(w('legacy',lang))+'</button>':'')+'<button id="thread-book-back" class="primary">'+esc(w('back',lang))+'</button></div>',w('book',lang),'thread-book');
  const doc=root.document;
  doc.querySelector('#thread-book-back').onclick=closeBook;
  const legacy=doc.querySelector('#thread-legacy-book');
  if(legacy)legacy.onclick=()=>bookSession?.legacy?.();
  doc.querySelectorAll('[data-thread-filter]').forEach(button=>button.onclick=()=>{
   bookSession.chain=button.dataset.threadFilter;
   paintBook();
   doc.querySelectorAll('[data-thread-filter]').forEach(b=>{if(b.dataset.threadFilter===bookSession.chain)b.focus?.()})
  });
 }
 function closeBook(){const old=bookSession;bookSession=null;old?.done()}
 function resumeBook(){paintBook()}
 function reset(){bookSession=null}
 root.addEventListener?.('languagechange',()=>{if(bookSession&&root.document.querySelector('.thread-ledger'))paintBook()});
 const api={enabled,w,brief,attachment,bindAttachment,openCard,receipt,canAdvance,bindReceipt,report,reportLabel,book,openBook:book,closeBook,resumeBook,reset,form};root.CaseThreadUI=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
