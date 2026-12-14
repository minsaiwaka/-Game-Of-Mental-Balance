from pathlib import Path
import json,re
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo')
root=base/'outputs/精神配平師-0.13.0'
def edit(file,old,new):
 p=root/file;s=p.read_text(encoding='utf-8');assert old in s,(file,old[:100]);p.write_text(s.replace(old,new),encoding='utf-8')
for file in ['build-desktop.cjs','verify-desktop.cjs','desktop/PortableLauncher.cs','dist/menu.js','dist/index.html']:
 p=root/file;s=p.read_text(encoding='utf-8').replace('0.12.0','0.13.0').replace('MentalBalance-0120-','MentalBalance-0130-');p.write_text(s,encoding='utf-8')
name_data=json.loads((root/'data/name-locales.json').read_text(encoding='utf-8'))
(root/'dist/patient-names.js').write_text('''/* Explicit fictional-name readings; canonical save data stays unchanged. */
(function(root){'use strict';const data='''+json.dumps(name_data['entries'],ensure_ascii=False,separators=(',',':'))+''';
function hash(...v){let h=2166136261;for(const c of v.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function display(name,locale='zh-Hant',seed=0){const p=data[name];if(!p||locale==='zh-Hant')return name;if(locale==='en')return p.latin;if(p.region==='JP')return p.japanese||p.native||name;if(p.region==='CN')return p.latin;return hash(seed,name,'name-script')%2?(p.kana||p.latin):p.latin}
const api={data,display};root.PatientNames=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
''',encoding='utf-8')
edit('dist/index.html','<link rel="stylesheet" href="localization.css">','<link rel="stylesheet" href="localization.css"><link rel="stylesheet" href="experience.css">')
edit('dist/index.html','<body><div id="stage-shell">','<body><section id="brand-splash" aria-label="Passeriformes"><div class="brand-mark"><svg viewBox="1052 600 500 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Passeriformes 鳥形字標"><image href="assets/brand/passeriformes-source.png" x="0" y="0" width="1754" height="1241"/></svg><p data-l10n-keep>Passeriformes</p></div></section><div id="stage-shell">')
edit('dist/index.html','<script src="locale-data.js"></script>','<script src="patient-names.js"></script><script src="patient-social.js"></script><script src="shift-design.js"></script><script src="locale-data.js"></script>')
edit('dist/index.html','<script src="menu.js"></script>','<script src="menu.js"></script><script src="splash.js"></script>')
edit('dist/index.html','<p id="patient-dept">精神科 · 普通門診</p>','<p id="patient-dept">精神科 · 普通門診</p><p id="patient-social"><span id="patient-occupation"></span><span id="patient-marital"></span></p>')
edit('dist/index.html','<span>就診資料</span><button type="button" id="dossier-detail"','<span>就診資料</span><div class="document-controls"><button type="button" id="patient-inquiry" class="paper-inquiry">問詢</button><button type="button" id="dossier-detail"')
edit('dist/index.html','詳細 ↗ <kbd>1</kbd></button></div>','詳細 ↗ <kbd>1</kbd></button></div></div>')
# Remove the music selector and its handler, rather than simply hiding them.
p=root/'dist/menu.js';s=p.read_text(encoding='utf-8')
s,n=re.subn(r'<div class="option-row"><label for="music-preview">.*?</select></div>','',s);assert n==1
s,n=re.subn(r"\$\('#music-preview'\)\.onchange=async e=>\{.*?\};",'',s);assert n==1
p.write_text(s,encoding='utf-8')
# Attach stable social history to each fictional identity and keep demographics
# stable when an adaptive case template is selected.
edit('dist/npc.js',"function decorate(c,seed){","function decorate(c,seed){\n  const social=root.PatientSocial||(typeof require==='function'?require('./patient-social.js'):null);social?.decorate(c,seed);")
edit('dist/balance.js',"const CAP=85,", "const Shift=root.ShiftDesign||(typeof require==='function'?require('./shift-design.js'):null);\n const CAP=85,")
edit('dist/balance.js',"return level}\n function prepare", "return Shift?Shift.ceiling(s,level):level}\n function prepare")
edit('dist/balance.js',"const base=choices[C.hash(s.seed,c.id,level,'adaptive-template')%choices.length]", "const base=Shift?.pick(s,c,choices)||choices[C.hash(s.seed,c.id,level,'adaptive-template')%choices.length]")
edit('dist/balance.js',"['age','diagnosis','chiefComplaint'", "['diagnosis','chiefComplaint'")
edit('dist/campaign.js',"const state={version:VERSION,", "const state={shiftDesignVersion:1,version:VERSION,")
edit('dist/campaign.js',"function reviewDelay(s)",'''function inquire(s,topic,elapsed=0){
  const c=patient(s);if(s.phase!=='playing'||s.ending||!c||c.inquiry||!['identity','attachments','recent'].includes(topic)||!Number.isFinite(elapsed)||elapsed<0)return{blocked:true};
  const charged=Math.min(limit(s),elapsed+3000);B.syncOrder(s,charged);s.timer.remaining=Math.max(0,limit(s)-charged);
  if(s.stats.p>=B.FORCE){capacityStop(s);return{blocked:true,capacity:true}}
  if(charged>=limit(s))return{blocked:true,expired:true};
  c.inquiry={topic,charged:3000,day:s.day};return{ok:true,inquiry:clone(c.inquiry)};
 }
 function reviewDelay(s)''')
edit('dist/campaign.js',"doctor:c.doctor,difficulty:level", "doctor:c.doctor,occupation:c.occupation||null,maritalStatus:c.maritalStatus||null,inquiry:c.inquiry?clone(c.inquiry):null,difficulty:level")
edit('dist/campaign.js',"configureFox,breathe,audit,reviewDelay", "configureFox,breathe,audit,inquire,reviewDelay")
# Existing 0.12 saves preserve their prepared cases, timers and balance. Future
# shift pacing is enabled only for new campaigns; social data can be added safely.
edit('dist/campaign.js',"N.upgrade(s);return s;", "N.upgrade(s);const social=root.PatientSocial||(typeof require==='function'?require('./patient-social.js'):null);for(const c of s.patients)social?.decorate(c,s.seed);return s;")
# Merge authored three-language strings before compiling translation patterns.
edit('dist/localization.js',"const source=root.LOCALE_DATA||{},patterns={}","const source=root.LOCALE_DATA||{};for(const lang of ['en','ja'])Object.assign(source[lang]||(source[lang]={}),root.PatientSocial?.dictionaries?.[lang],root.ShiftDesign?.dictionaries?.[lang]);let patientSeed=0;const patterns={}")
edit('dist/localization.js',"if(lang==='zh-Hant'||!raw||protectedNames.has(raw.trim()))return raw;", "if(lang==='zh-Hant'||!raw)return raw;if(root.PatientNames?.data[raw.trim()])return raw.replace(raw.trim(),root.PatientNames.display(raw.trim(),lang,patientSeed));if(protectedNames.has(raw.trim()))return raw;")
edit('dist/localization.js',"result=raw.replace(patterns[lang],m=>d[m]);", "result=raw.replace(patterns[lang],m=>d[m]);")
edit('dist/localization.js',"if(cache.size>6000)", "if(root.PatientNames){const namePattern=new RegExp(Object.keys(root.PatientNames.data).sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu');result=result.replace(namePattern,m=>root.PatientNames.display(m,lang,patientSeed))}if(cache.size>6000)")
edit('dist/localization.js',"function node(n){", "function node(n){\n  if(n.nodeType===1&&n.getAttribute?.('data-patient-name')){const value=root.PatientNames?.display(n.getAttribute('data-patient-name'),locale,patientSeed)||n.getAttribute('data-patient-name');if(n.textContent!==value)n.textContent=value;return}")
edit('dist/localization.js',"root.L10n={text,set,get locale()", "root.L10n={text,set,setPatientSeed(value){patientSeed=value>>>0;cache.clear()},patientName(name,lang=locale){return root.PatientNames?.display(name,lang,patientSeed)||name},get locale()")
edit('dist/app.js',"profile=found?found.profile:{unlocked:{},history:[]};", "profile=found?found.profile:{unlocked:{},history:[]};window.L10n?.setPatientSeed(s.seed);")
edit('dist/app.js',"function notify(message)", "function patientMark(value){return '<span data-l10n-keep data-patient-name=\"'+esc(value)+'\">'+esc(window.L10n?.patientName(value)||value)+'</span>'}\n function notify(message)")
edit('dist/app.js',"$('#patient-name').textContent=c.name;", "$('#patient-name').setAttribute('data-patient-name',c.name);$('#patient-name').textContent=window.L10n?.patientName(c.name)||c.name;$('#patient-occupation').textContent='職業：'+c.occupation;$('#patient-marital').textContent='婚姻狀況：'+c.maritalStatus;")
edit('dist/app.js',"$('#rx-number').textContent=c.rxName||c.name;", "$('#rx-number').setAttribute('data-patient-name',c.rxName||c.name);$('#rx-number').textContent=window.L10n?.patientName(c.rxName||c.name)||(c.rxName||c.name);")
edit('dist/app.js',"$('#portrait').getContext('2d').clearRect", "$('#patient-name').removeAttribute('data-patient-name');$('#rx-number').removeAttribute('data-patient-name');$('#portrait').getContext('2d').clearRect")
edit('dist/app.js',"$('#refer-btn').disabled=!active;", "$('#refer-btn').disabled=!active;$('#patient-inquiry').disabled=!active||Boolean(c?.inquiry);")
edit('dist/app.js',"$('#clear-tray').disabled=frozen;", "$('#clear-tray').disabled=frozen;$('#patient-inquiry').disabled=frozen||Boolean(C.patient(s)?.inquiry);")
edit('dist/app.js',"function intro(){", '''function shiftFocus(){const p=ShiftDesign.plan(s.chapter);return p?'<div class="shift-focus"><strong>'+esc(p.title)+'</strong>'+esc(p.note)+'</div>':''}
 function inquiry(){
  if(!canWork())return;const c=C.patient(s);MusicDirector.playEffect('paper');
  function paint(){const a=c.inquiry?ShiftDesign.answer(c,c.inquiry.topic):null;open('<h2 class="modal-title">窗口問詢</h2><div class="referral-slip">'+patientMark(c.name)+'<small>'+esc(c.id)+'</small></div>'+(a?'<div class="inquiry-answer">'+esc(a.body)+(a.name?'<span class="spoken-name">'+patientMark(a.name)+'</span>':'')+'</div>':'<p class="inquiry-cost">'+esc(ShiftDesign.zh('askCost'))+'</p><div class="inquiry-options">'+[['identity','askIdentity'],['attachments','askAttachment'],['recent','askRecent']].map(([id,key])=>'<button class="secondary" data-inquiry="'+id+'">'+esc(ShiftDesign.zh(key))+'</button>').join('')+'</div>')+'<div class="modal-actions"><button id="inquiry-back" class="primary">返回工作臺 →</button></div>','窗口記錄');$('#inquiry-back').onclick=close;$$('[data-inquiry]').forEach(button=>button.onclick=()=>{if(!canWork())return;const result=C.inquire(s,button.dataset.inquiry,C.limit(s)-remaining());if(result.expired){deadline=Date.now();tick();return}if(result.capacity){freeze();tray={};save();if(s.ending)showEnding();else endChapterPanel(true);return}if(!result.ok)return;deadline=Date.now()+s.timer.remaining;save();syncLock();paint()})}
  paint();
 }
 function reviewHtml(r){
  if(!r||r.action==='timeout')return'';const c=s.patients.find(p=>p.id===r.patientId),lines=[];
  if(r.action==='refer'){lines.push('退回理由：'+(GameEngine.REASONS[r.reason]||'—'));lines.push('原始資料：'+(GameEngine.REASONS[c.issue]||ShiftDesign.zh('clear')))}
  else{const wanted=new Set(c.rx.map(x=>x.key||x.inn));for(const item of c.rx){const key=item.key||item.inn,p=bySku.get(key),given=r.tray[key]||0;lines.push((p?.name||key)+' '+(p?.strengthLabel||'')+' — '+ShiftDesign.zh('expected')+' '+item.qty+'；'+ShiftDesign.zh('actual')+' '+given)}for(const[key,count]of Object.entries(r.tray))if(!wanted.has(key)){const p=bySku.get(key);lines.push(ShiftDesign.zh('extra')+'：'+(p?.name||key)+' '+(p?.strengthLabel||'')+' ×'+count)}if(c.issue)lines.push('原始資料：'+(GameEngine.REASONS[c.issue]||c.issue))}
  return '<details class="dispatch-review"><summary>核對記錄</summary><ul>'+lines.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul></details>';
 }
 function intro(){''')
edit('dist/app.js',"esc(T.shiftNotes[s.chapter])+'</p><div class=\"shift-summary\">", "esc(T.shiftNotes[s.chapter])+'</p>'+shiftFocus()+'<div class=\"shift-summary\">")
edit('dist/app.js',"'<div class=\"delta-strip\">幸福感 '", "reviewHtml(r)+'<div class=\"delta-strip\">幸福感 '") if "'<div class=\"delta-strip\">幸福感 '" in (root/'dist/app.js').read_text(encoding='utf-8') else None
# The receipt joins its paragraph and strip in one literal.
edit('dist/app.js',"+'</p><div class=\"delta-strip\">幸福感 '", "+'</p>'+reviewHtml(r)+'<div class=\"delta-strip\">幸福感 '")
edit('dist/app.js',"+'</p><div class=\"modal-actions\">'+(!f&&s.cursor<6?", "+'</p><p class=\"welcome-copy\">'+esc(ShiftDesign.zh(records.every(r=>r.assessment.safe)?'recapExact':'recapErrors'))+'</p><div class=\"modal-actions\">'+(!f&&s.cursor<6?")
# Realistic social history is shown fully in the enlarged file.
edit('dist/app.js',"dossier?[['主訴'", "dossier?[['職業',c.occupation],['婚姻狀況',c.maritalStatus],['主訴'")
edit('dist/app.js',"'<h3>'+esc(c.name)", "'<h3>'+patientMark(c.name)") if "'<h3>'+esc(c.name)" in (root/'dist/app.js').read_text(encoding='utf-8') else None
p=root/'dist/app.js';s=p.read_text(encoding='utf-8');s=s.replace("<h3>'+esc(c.name)+'", "<h3>'+patientMark(c.name)+'");s=s.replace("<div class=\"referral-slip\"><span>'+esc(c.name)+'</span>","<div class=\"referral-slip\">'+patientMark(c.name)+'")
s=s.replace("<div>'+esc(r.name)+'<small>","<div>'+patientMark(r.name)+'<small>")
s=s.replace("aria-label=\"'+esc(r.name)+'的頭像\"",'aria-label="回訪患者頭像"').replace("<div><span>'+esc(r.name)+'</span>","<div>'+patientMark(r.name)+'")
s=s.replace("+'</p>'+((o.attributed||o.correction)?", "+'</p><blockquote class=\"personal-followup\">'+esc(ShiftDesign.personal(p||{},o.kind))+'</blockquote>'+((o.attributed||o.correction)?")
s=s.replace("$('#dispense-btn').onclick=", "$('#patient-inquiry').onclick=inquiry;$('#dispense-btn').onclick=")
s=s.replace("s=C.create(Date.now()>>>0,CASES,PATIENT_NAME_POOLS,stock);tray={};", "s=C.create(Date.now()>>>0,CASES,PATIENT_NAME_POOLS,stock);window.L10n?.setPatientSeed(s.seed);tray={};")
p.write_text(s,encoding='utf-8')
print('Updated original Electron project to0.13.0; no Godot files modified.')
