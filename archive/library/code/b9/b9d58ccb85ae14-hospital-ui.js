(function(root){
 'use strict';
 const H=root.HospitalRound,S=root.HospitalStory;
 const esc=value=>root.GameUI.esc(value),$=q=>root.document.querySelector(q);
 function label(id,lang){return S.text(S.words[id],lang)}
 function exhibitControls(evidence,completed){
  const {slips,solved,checked,canCompare,question,hint,action}=evidence;
  const papers=slips.map(({id,label})=>{
   const selected=checked.includes(id);
   return '<button type="button" data-hospital-exhibit="'+esc(id)+'" aria-pressed="'+selected+'"'+(completed||solved||checked.length===2&&!selected?' disabled':'')+'>'+esc(label)+'</button>';
  }).join('');
  return '<div class="hospital-exhibits"><p>'+esc(question)+'</p><div class="hospital-copies">'+papers+'</div><div class="hospital-compare"><span role="status">'+esc(hint)+'</span>'+(!completed&&!solved?'<button type="button" id="hospital-compare"'+(canCompare?'':' disabled')+'>'+esc(action)+'</button>':'')+'</div></div>';
 }
 function html(state,lang='zh-Hant'){
  const view=H.inspect(state,lang);
  if(!view)return '';
  const {round,incident,result}=view,l=id=>esc(label(id,lang));
  const site=view.sites.some(({id})=>id===round.site)?round.site:'reception';
  const nav=view.sites.map(({id,name})=>'<button type="button" data-hospital-site="'+id+'"'+(id===round.site?' aria-current="location"':'')+(id===view.due?' data-due="true"':'')+'>'+esc(name)+'</button>').join('');
  const papers=incident?.evidence?exhibitControls(incident.evidence,Boolean(result)):'<div class="hospital-copies"><dl><dt>'+l('original')+'</dt><dd>'+esc(incident?.original)+'</dd></dl><dl><dt>'+l('outbound')+'</dt><dd>'+esc(incident?.copy)+'</dd></dl></div>';
  const comparison=incident?'<div class="hospital-incident"><div class="hospital-dispatch"><h3>'+esc(incident.heading)+'</h3>'+(incident.reference?'<span>'+esc(incident.reference)+'</span>':'')+'</div><p>'+esc(incident.scene)+'</p>'+papers+'</div>':'';
  const buttons=view.choices.map(({id,label,locked})=>'<button type="button" data-hospital-action="'+id+'"'+(locked?' disabled':'')+'>'+esc(label)+'</button>').join('');
  const delta=result?.actual?['h','p','m'].filter(key=>Math.abs(result.actual[key])>=.05).map(key=>'<span>'+l(key)+' '+(result.actual[key]>0?'+':'')+result.actual[key].toFixed(1)+'</span>').join(''):'';
  return '<section class="hospital-round" data-site="'+round.site+'" data-night="'+Boolean(state.chapter%2)+'" data-incident="'+Boolean(incident)+'" data-inquiry="'+Boolean(incident?.evidence)+'" data-l10n-keep>'+
   '<nav class="hospital-destinations" aria-label="'+l('round')+'">'+nav+'</nav>'+
   '<div class="hospital-scene"><img class="hospital-plate" src="assets/hospital/'+site+'.png" alt="" draggable="false"><div class="hospital-caption"><h2>'+esc(view.place)+'</h2>'+(!incident?'<p>'+esc(view.description)+'</p>':'')+'</div></div>'+
   comparison+
   (buttons?'<div class="hospital-choices">'+buttons+'</div>':'')+
   (result?'<div class="hospital-result" role="status"><p>'+esc(result.text)+'</p><div>'+delta+'</div></div>':'')+
   '<footer class="hospital-footer"><button type="button" id="hospital-title">'+l('leave')+'</button><div><span>'+l('remaining')+'　'+view.left+'</span>'+(view.due?'<small>'+l('awaiting')+'</small>':'')+'</div><button type="button" id="hospital-finish" class="primary"'+(view.canFinish?'':' disabled')+'>'+l(round.kind==='arrival'?'toWork':'depart')+' →</button></footer></section>';
 }
 function show({state,open,save,done,title,stats}){
  if(!H.current(state))return false;
  const lang=root.L10n?.locale||'zh-Hant',context={state,open,save,done,title,stats};
  open(html(state,lang),label(H.current(state).kind==='arrival'?'arrival':'round',lang),'hospital-round');
  root.document.querySelectorAll('[data-hospital-site]').forEach(button=>button.onclick=()=>{
   if(!H.move(state,button.dataset.hospitalSite))return;
   root.MusicDirector?.playEffect('arrival');save();show(context);
   $('[aria-current="location"]')?.focus?.({preventScroll:true});
  });
  root.document.querySelectorAll('[data-hospital-exhibit]').forEach(button=>button.onclick=()=>{
   const id=button.dataset.hospitalExhibit;
   if(!H.toggleExhibit(state,id))return;
   root.MusicDirector?.playEffect('paper');save();show(context);
   $('[data-hospital-exhibit="'+id+'"]')?.focus?.({preventScroll:true});
  });
  const compare=$('#hospital-compare');
  if(compare)compare.onclick=()=>{
   if(!H.compareExhibits(state))return;
   root.MusicDirector?.playEffect('paper');save();show(context);
   ($('#hospital-compare')||$('[data-hospital-action="fixed"]'))?.focus?.({preventScroll:true});
  };
  root.document.querySelectorAll('[data-hospital-action]').forEach(button=>button.onclick=()=>{
   if(!H.perform(state,button.dataset.hospitalAction))return;
   root.MusicDirector?.playEffect('paper');stats();save();show(context);
   const next=$('#hospital-finish');
   (next?.disabled?$('[data-hospital-site][data-due="true"]')||$('[aria-current="location"]'):next)?.focus?.({preventScroll:true});
  });
  $('#hospital-title').onclick=title;
  $('#hospital-finish').onclick=()=>{const result=H.finish(state);if(result)done(result)};
  return true;
 }
 root.HospitalUI={html,show};
 if(typeof module!=='undefined')module.exports=root.HospitalUI;
})(typeof window!=='undefined'?window:globalThis);
