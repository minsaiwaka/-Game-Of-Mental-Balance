(function(root){
 'use strict';
 const W=()=>root.ShiftWork,$=s=>root.document.querySelector(s),$$=s=>[...root.document.querySelectorAll(s)];
 const lang=()=>root.L10n?.locale||'zh-Hant',esc=v=>root.GameUI.esc(v);
 const words={
  'zh-Hant':{delivery:'交付去向',night:'夜班外送名冊',original:'白班原聯',copy:'外送登記',action:'窗口處置',scope:'本人同意',save:'按填寫送出',forward:'照副聯送出',hold:'暫扣副聯',done:'已按交接單送達。',recalled:'去向不符，藥袋已追回窗口。',back:'返回',corrected:'已更正',mismatch:'有差異',pending:'待核實',newShift:'開始接診',title:'返回標題',empty:'本輪未送出名冊。'},
  en:{delivery:'Delivery route',night:'Night dispatch register',original:'Day-shift original',copy:'Outgoing register',action:'Window disposition',scope:'Personal consent',save:'Send edited entries',forward:'Send supplied copy',hold:'Hold the copy',done:'Delivered as requested.',recalled:'The route did not match. The bag was recalled to the window.',back:'Back',corrected:'Corrected',mismatch:'Discrepancy',pending:'Verification pending',newShift:'Open the window',title:'Main menu',empty:'No night register has been sent this run.'},
  ja:{delivery:'引き渡し先',night:'夜間送付名簿',original:'昼勤務の原票',copy:'送付名簿',action:'窓口の処置',scope:'本人同意',save:'記入した内容で送付',forward:'控えどおり送付',hold:'送付を保留',done:'引継票どおり渡した。',recalled:'引き渡し先が違うため、薬袋は窓口に戻った。',back:'戻る',corrected:'訂正済み',mismatch:'相違あり',pending:'確認待ち',newShift:'受付を開始',title:'タイトルへ',empty:'この勤務で送付した名簿はない。'}
 };
 const copy=()=>words[lang()]||words['zh-Hant'];
 function paper(s,patient){
  const el=$('#dispatch-order');
  if(!el)return;
  const item=patient&&W().deliveryOrder(s,patient);
  el.hidden=!item;
  el.textContent=item?copy().delivery+'　'+W().display(item.instruction,lang()):'';
 }
 function receipt(s,record){
  const data=record.dispatch;
  if(!data||!W().active(s))return '';
  const c=copy(),message=data.result?c[data.result==='correct'?'done':'recalled']:W().display(W().instructions[data.route],lang());
  return '<section class="dispatch-slip" data-l10n-keep><h3>'+esc(c.delivery)+'</h3><p'+(data.result?' role="status"':'')+'>'+esc(message)+'</p>'+(data.result?'':'<div class="dispatch-ports">'+W().DAY_ROUTES.map(route=>'<button type="button" class="secondary" data-dispatch-route="'+route+'">'+esc(W().text(route,lang()))+'</button>').join('')+'</div>')+'</section>';
 }
 function bindReceipt(s,record,save,changed){
  $$('[data-dispatch-route]').forEach(button=>button.onclick=()=>{
   if(W().deliver(s,record.id,button.dataset.dispatchRoute)){root.MusicDirector?.playEffect('paper');save();changed();$('#receipt-next')?.focus?.()}
  });
 }
 function select(kind,selected,options,label){
  return '<label><span>'+esc(label)+'</span><select data-register-field="'+kind+'">'+options.map(key=>'<option value="'+key+'"'+(key===selected?' selected':'')+'>'+esc(W().text(key,lang()))+'</option>').join('')+'</select></label>';
 }
 function buildRow(state,row,c){
  const name=root.L10n?.patientName(row.patient)||row.patient;
  return '<article class="register-row" data-register-row="'+esc(row.id)+'"><header><b>'+esc(name)+'</b><small>'+esc(row.id)+'</small></header><div class="register-columns"><section class="register-source"><h3>'+esc(c.original)+'</h3><dl><div><dt>'+esc(c.action)+'</dt><dd>'+esc(W().text(row.action,lang()))+'</dd></div><div><dt>'+esc(c.scope)+'</dt><dd>'+esc(W().text(row.consent,lang()))+'</dd></div>'+(row.dispatch?'<div><dt>'+esc(c.delivery)+'</dt><dd>'+esc(W().text(row.dispatch,lang()))+'</dd></div>':'')+'</dl></section><section class="register-draft"><h3>'+esc(c.copy)+'</h3>'+select('action',row.filedAction,W().ACTIONS,c.action)+select('consent',row.filedConsent,(W().reviewConsents?.(state)||W().CONSENTS),c.scope)+'</section></div></article>';
 }
 function night(s,{open,save,done,title}){
  if(!W().pending(s))return false;
  const c=copy(),intro=root.WorkStory?.note(s,lang()),rows=W().rows(s),docket=root.Docket?.registerNote(s,rows,lang()),notice=docket||intro;
  open('<section class="register-panel" data-l10n-keep><h2 class="modal-title">'+esc(c.night)+'</h2>'+(notice?'<p class="shift-dialogue">'+esc(notice)+'</p>':'')+rows.map(row=>buildRow(s,row,c)).join('')+'<div class="modal-actions"><button id="register-title" class="secondary">'+esc(c.title)+'</button><button data-register-mode="defer" class="secondary">'+esc(c.hold)+'</button><button data-register-mode="forward" class="secondary">'+esc(c.forward)+'</button><button data-register-mode="edit" class="primary">'+esc(c.save)+'</button></div></section>',c.night,'night-register');
  $('#register-title').onclick=title;
  $$('[data-register-mode]').forEach(button=>button.onclick=()=>{
   const changes=Object.fromEntries($$('[data-register-row]').map(row=>[row.dataset.registerRow,Object.fromEntries([...row.querySelectorAll('[data-register-field]')].map(field=>[field.dataset.registerField,field.value]))]));
   const result=W().review(s,{mode:button.dataset.registerMode,changes});
   if(!result)return;
   root.MusicDirector?.playEffect('paper');save();done(result);
  });
  return true;
 }
 function reviewSummary(review){
  if(!review)return '';
  const c=copy();
  return '<div class="register-strip" data-l10n-keep>'+review.changes.map(r=>'<span><small>'+esc(r.id)+'</small><b>'+esc(c[r.result])+'</b></span>').join('')+'</div>';
 }
 function archive(s,{open,back}){
  const c=copy(),reviews=Object.values(s.shiftWork?.reviews||{}).reverse();
  open('<section class="register-panel" data-l10n-keep><h2 class="modal-title">'+esc(c.night)+'</h2>'+(reviews.length?reviews.map(r=>reviewSummary(r)).join(''):'<p>'+esc(c.empty)+'</p>')+'<div class="modal-actions"><button class="primary" id="register-back">'+esc(c.back)+'</button></div></section>',c.night);
  $('#register-back').onclick=back;
 }
 root.ShiftWorkUI={paper,receipt,bindReceipt,night,reviewSummary,archive};
})(window);
