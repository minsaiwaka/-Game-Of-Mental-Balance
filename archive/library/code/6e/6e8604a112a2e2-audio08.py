from pathlib import Path
p=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.8')
f=p/'dist/music.js';s=f.read_text(encoding='utf-8')
s=s.replace('ambientVolume: 0.28 };','ambientVolume: 0.28, eerieEnabled:true };')
s=s.replace('arrival:1.2};','arrival:1.2,achievement:1.1};')
s=s.replace('bed:6.5},ambientVoices','bed:6.5,ghost:4.8,crying:5.2,laughter:3.8},ambientVoices')
s=s.replace('let nextAmbientAt=null,lastAmbience=null;','let nextAmbientAt=null,nextVocalAt=null,lastGeneral=null,lastVocal=null;\n  const GENERAL=[\'telephone\',\'footsteps\',\'bed\'],VOCALS=[\'ghost\',\'crying\',\'laughter\'];')
s=s.replace('ambientVolume: clamp(value.ambientVolume, DEFAULTS.ambientVolume)','ambientVolume: clamp(value.ambientVolume, DEFAULTS.ambientVolume),\n          eerieEnabled:typeof value.eerieEnabled===\'boolean\'?value.eerieEnabled:true')
s=s.replace("      }else{\n        const envelope=Math.sin(Math.PI*t/duration)**2;", """      }else if(VOCALS.includes(kind)){
        const envelope=Math.sin(Math.PI*t/duration)**2;
        const f=kind==='ghost'?143+26*Math.sin(t*1.7):kind==='crying'?204+38*Math.sin(t*4.6):126+18*Math.sin(t*11);
        const gate=kind==='ghost'?.65+.35*Math.sin(t*2.3):kind==='crying'?Math.max(0,Math.sin(t*5.4))**2:Math.max(0,Math.sin(t*15.8))**3;
        const voice=Math.sin(2*Math.PI*t*f)*.09+Math.sin(2*Math.PI*t*f*2.03)*.045+Math.sin(2*Math.PI*t*f*4.1)*.022;
        v=(voice*gate+low*.065)*envelope;
      }else{
        const envelope=Math.sin(Math.PI*t/duration)**2;""")
s=s.replace('function stopAmbience(){nextAmbientAt=null;','function stopAmbience(){nextAmbientAt=null;nextVocalAt=null;')
s=s.replace("if(disposed||!unlocked||!settings.enabled||paused||settings.ambientVolume<=0", "if((VOCALS.includes(kind)&&!settings.eerieEnabled)||disposed||!unlocked||!settings.enabled||paused||settings.ambientVolume<=0")
s=s.replace("lastAmbience=kind;return true;", "if(VOCALS.includes(kind))lastVocal=kind;else lastGeneral=kind;return true;")
a=s.index('  function ambientTick(now){');b=s.index('\n  function effectBuffer',a)
s=s[:a]+"""  function ambientTick(now){
    if(!/^(day|night|lateDay|lateNight|deepDay|deepNight|lastDay|lastNight)$/.test(sceneKey)||settings.ambientVolume<=0)return;
    const night=/night$/i.test(sceneKey);
    if(nextAmbientAt===null)nextAmbientAt=now+12+Math.random()*12;
    if(nextVocalAt===null)nextVocalAt=now+80+Math.random()*60;
    if(now>=nextAmbientAt){const kinds=GENERAL.filter(k=>k!==lastGeneral);playAmbience(kinds[Math.floor(Math.random()*kinds.length)]);nextAmbientAt=now+(night?40:28)+Math.random()*(night?45:37)}
    if(settings.eerieEnabled&&now>=nextVocalAt){const kinds=VOCALS.filter(k=>k!==lastVocal);playAmbience(kinds[Math.floor(Math.random()*kinds.length)]);nextVocalAt=now+(night?110:150)+Math.random()*(night?80:90)}
  }
"""+s[b:]
s=s.replace("      else if(kind==='paper')", "      else if(kind==='achievement'){const age=t<.42?t:t-.42,f=t<.42?659.25:493.88;value=(Math.sign(Math.sin(t*f*6.283))*.085+Math.sin(t*f*2*6.283)*.025)*Math.exp(-age*6)*Math.min(age/.012,1)}\n      else if(kind==='paper')")
s=s.replace('  function setPaused(value) {',"  function setEerieEnabled(value){settings.eerieEnabled=Boolean(value);saveSettings();if(context)stopAmbience();return getSettings()}\n\n  function setPaused(value) {")
s=s.replace('    playAmbience:playAmbience,','    playAmbience:playAmbience,\n    setEerieEnabled:setEerieEnabled,')
f.write_text(s,encoding='utf-8')
f=p/'dist/scene.js';s=f.read_text(encoding='utf-8').replace('  requestAnimationFrame(loop);','  window.WindowAtmosphere?.tick(delta,present&&!paused&&!reduce);\n  requestAnimationFrame(loop);')
s=s.replace('setPresent(v){present=Boolean(v);draw()}',"setPresent(v){present=Boolean(v);if(!present)window.WindowAtmosphere?.clear();draw()}")
s=s.replace('pause(v){paused=Boolean(v);if(v)draw()}',"pause(v){paused=Boolean(v);if(v){window.WindowAtmosphere?.clear();draw()}}")
f.write_text(s,encoding='utf-8')
f=p/'dist/menu.js';s=f.read_text(encoding='utf-8').replace('grain:true,integerScale:false','grain:true,integerScale:false,windowEffects:true').replace('integerScale:Boolean(saved.integerScale)','integerScale:Boolean(saved.integerScale),windowEffects:saved.windowEffects!==false')
s=s.replace("function apply(){", "function apply(){window.WindowAtmosphere?.setEnabled(options.windowEffects);")
s=s.replace('<div class="option-row"><label for="music-preview">','<div class="option-row"><label for="eerie-option">遠處人聲</label><input id="eerie-option" type="checkbox"></div><div class="option-row"><label for="window-effects">窗口異動</label><input id="window-effects" type="checkbox"></div><div class="option-row"><label for="music-preview">')
s=s.replace("  let preview=0;", "  $('#eerie-option').checked=a.eerieEnabled;$('#eerie-option').onchange=e=>M.setEerieEnabled(e.target.checked);$('#window-effects').checked=options.windowEffects;$('#window-effects').onchange=e=>{options.windowEffects=e.target.checked;apply()};\n  let preview=0;")
s=s.replace("M.playEffect('arrival')", "M.playEffect('achievement')")
f.write_text(s,encoding='utf-8')
f=p/'dist/index.html';s=f.read_text(encoding='utf-8').replace('<script src="scene.js"','<script src="atmosphere.js"></script><script src="scene.js"');f.write_text(s,encoding='utf-8')
f=p/'dist/onebit.css';s=f.read_text(encoding='utf-8');s+='\n/* Window-only disturbance: black/white dithering, never a full-screen flash. */\n#scene{transform:translateX(var(--window-jolt,0px))}.window-scene:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:4;display:none;background:repeating-conic-gradient(#000 0% 25%,transparent 0% 50%) 0 0/4px 4px}.window-scene.window-dim:after{display:block}@media(prefers-reduced-motion:reduce){#scene{transform:none!important}.window-scene:after{display:none!important}}\n';f.write_text(s,encoding='utf-8')
