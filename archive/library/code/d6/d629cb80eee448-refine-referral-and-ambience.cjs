const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../outputs/night-window');
function edit(file,fn){const p=path.join(root,file);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
edit('dist/app.js',s=>{
 const a=s.indexOf(' function refer(){'),b=s.indexOf(' function endChapterPanel(',a);
 const block=` function referralText(c,reason,safe){
  const label=GameEngine.REASONS[reason]||'退回原因未記錄';
  const dispositions={allergy:'原處方已暫緩，由醫師重新評估過敏記錄。',monitor:'已通知會診室補齊監測結果，複核前暫不發藥。',signature:'已送回會診室補核醫師簽名。',expired:'已請患者回診確認，原單不再調配。',identity:'已轉交掛號處核實身份，核對前暫不發藥。',unclear:'已請開單醫師確認藥名及件數，藥房不代填。'};
  return label+'。'+(safe?dispositions[reason]:'會診室複核：退回理由與原始資料不符，已要求重新核對。')+'本窗口未發出藥品。';
 }
 function refer(){
  if(s.phase!=='playing')return;const c=C.patient(s);MusicDirector.playEffect('paper');
  open('<h2 class="modal-title">退回會診</h2><div class="referral-slip"><span>'+esc(c.name)+'</span><small>'+esc(c.id)+' ／ '+(c.issue==='signature'?'簽名未核':'陳醫師')+'</small></div><fieldset class="reason-options"><legend>退回原因</legend>'+Object.entries(GameEngine.REASONS).filter(([k])=>k!=='none').map(([k,v])=>'<label><input type="radio" name="reason" value="'+k+'">'+esc(v)+'</label>').join('')+'</fieldset><div class="modal-actions"><button class="secondary" id="cancel-refer">繼續核對</button><button class="primary" id="confirm-refer" disabled>確認退回</button></div>','退回聯','info');
  $('#cancel-refer').onclick=close;$$('input[name="reason"]').forEach(r=>r.onchange=()=>{$('#confirm-refer').disabled=false});$('#confirm-refer').onclick=()=>{const r=$('input[name="reason"]:checked');if(r)commit('refer',r.value)};
 }
`;
 s=s.slice(0,a)+block+s.slice(b);
 s=s.replace("timed?result.timeoutStory.text:a.safe?c.thanks:","timed?result.timeoutStory.text:action==='refer'?referralText(c,reason,a.safe):a.safe?c.thanks:");
 s=s.replace("beep(a.safe?'success':'error');","beep(a.safe?'success':'error');if(action==='refer')MusicDirector.playEffect('paper');");
 s=s.replace("MusicDirector.playEffect('take')};b.oncontextmenu", "MusicDirector.playEffect('take');save()};b.oncontextmenu");
 return s;
});
edit('dist/menu.js',s=>s.replace('<div class="option-row"><label for="music-preview">','<div class="option-row"><label for="ambient-volume">醫院環境音</label><div class="option-control"><input id="ambient-volume" type="range" min="0" max="100"><output id="ambient-volume-value"></output><button id="ambient-preview" class="secondary">試聽</button></div></div><div class="option-row"><label for="music-preview">').replace("['rainVolume','rain-volume','setRainVolume']","['rainVolume','rain-volume','setRainVolume'],['ambientVolume','ambient-volume','setAmbientVolume']").replace("$('#effect-preview').onclick=", "let ambiencePreviewIndex=0;$('#ambient-preview').onclick=async()=>{await M.unlock();M.playAmbience(['telephone','footsteps','bed'][ambiencePreviewIndex++%3])};$('#effect-preview').onclick="));
edit('dist/monochrome.css',s=>s+'\n#modal .referral-slip{display:flex;justify-content:space-between;align-items:center;gap:20px;border-block:1px solid #000;padding:14px 0;font-size:24px;margin:15px 0}#modal .referral-slip small{font-size:18px}#modal fieldset.reason-options{border:0;margin:24px 0;padding:0}#modal .reason-options legend{font-size:20px;margin-bottom:14px}#modal .reason-options label{display:flex;align-items:center;gap:14px}#modal #confirm-refer:disabled{opacity:.45;cursor:default}#modal .option-row{padding:6px 0}\n');
edit('verify-music.cjs',s=>s.replaceAll('effectVolume: 0.40','effectVolume: 0.40, ambientVolume: 0.28'));
console.log('Referrals have receipts; hospital ambience has a separate saved volume and preview.');
