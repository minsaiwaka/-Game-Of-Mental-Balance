from pathlib import Path
p=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.9')
for name in ['package.json','build-desktop.cjs','verify-desktop.cjs','desktop/PortableLauncher.cs','dist/menu.js','campaign-metadata.cjs']:
 f=p/name;s=f.read_text(encoding='utf-8').replace('0.8.0.0','0.9.0.0').replace('0.8.0','0.9.0').replace('0.8.exe','0.9.exe').replace('MentalBalance-08-','MentalBalance-09-');f.write_text(s,encoding='utf-8')
f=p/'dist/score-data.js';s=f.read_text(encoding='utf-8');s=s.replace("window.ADDITIONAL_SCORES={",'''window.ADDITIONAL_SCORES={
 selfNight:{bpm:36,lead:'triangle',cutoff:1750,echo:.36,feedback:.43,delaySeconds:1.43,atmosphere:'hollow',bassStyle:'sparse',
 melody:['E5/3 -/5','-/4 D#5/2 -/2','Bb4/4 -/4','-/6 F5/2','E5/2 -/2 D#5/2 -/2','-/8','B5/3 -/5','A#5/2 -/6','F5/4 -/4','-/3 E5/2 -/3','D#5/3 -/5','-/6 Bb4/2','E5/2 -/6','-/4 F5/2 -/2','D#5/2 -/2 E5/2 -/2','F5/3 -/5'],
 chords:['E3 F3 Bb3','E3 F3 B3','Eb3 E3 A3','E3 F3 Bb3','D3 Eb3 A3','Eb3 E3 Bb3','E3 F3 B3','F3 Gb3 C4','E3 F3 Bb3','Eb3 E3 A3','D3 Eb3 Ab3','Eb3 E3 Bb3','E3 F3 B3','F3 Gb3 C4','Eb3 E3 A3','E3 F3 Bb3'],
 bass:['E2','E2','Eb2','E2','D2','Eb2','E2','F2','E2','Eb2','D2','Eb2','E2','F2','Eb2','E2'],drums:['- - - - - - - -'],arp:[]},''');f.write_text(s,encoding='utf-8')
f=p/'dist/music.js';s=f.read_text(encoding='utf-8').replace('context.createDelay(2)','context.createDelay(4)').replace('60 / song.bpm * 0.75','song.delaySeconds || 60 / song.bpm * 0.75').replace('feedback.gain.value = 0.19','feedback.gain.value = song.feedback || 0.19')
s=s.replace('    scenes.add(scene);', '''    if(song.atmosphere==='hollow'){
      const far=context.createDelay(4),air=context.createBiquadFilter(),tail=context.createGain();far.delayTime.value=2.41;air.type='highpass';air.frequency.value=620;air.Q.value=.25;tail.gain.value=.17;send.connect(far);far.connect(air);air.connect(tail);tail.connect(input);scene.nodes.push(far,air,tail);
    }
    scenes.add(scene);''')
s=s.replace('withEcho) {','withEcho, cents=0) {').replace('const release = Math.min(0.20, duration * 0.30);',"const hollow=scene.song.atmosphere==='hollow',release=hollow?Math.min(3.8,duration*.8):Math.min(0.20,duration*.30);")
s=s.replace('frequency(note), at);','frequency(note)*Math.pow(2,cents/1200), at);')
a=s.index('    envelope.gain.setValueAtTime(0.0001, at);',s.index('  function playTone('));b=s.index('    oscillator.connect(envelope);',a)
s=s[:a]+'''    envelope.gain.setValueAtTime(0.0001, at);
    if(hollow){const attack=Math.min(1.1,duration*.32);envelope.gain.linearRampToValueAtTime(level,at+attack);envelope.gain.exponentialRampToValueAtTime(Math.max(.0002,level*.48),at+duration);envelope.gain.exponentialRampToValueAtTime(.0001,endAt)}
    else{envelope.gain.linearRampToValueAtTime(level, at + 0.007);envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, level * 0.62), at + Math.min(0.13, duration * 0.45));envelope.gain.setValueAtTime(Math.max(0.0002, level * 0.52), at + duration);envelope.gain.exponentialRampToValueAtTime(0.0001, endAt)}
'''+s[b:]
s=s.replace('    if (melody) {', '''    if(song.atmosphere==='hollow'){
      if(melody)playTone(scene,melody.note,at,melody.length*eighth*.92,.065,'triangle',bar%2?.38:-.38,true);
      const chord=song.chords[bar];
      if(position===0){playTone(scene,chord[0],at,eighth*7.4,.027,'triangle',-.6,true,-5);playTone(scene,chord[1],at+eighth*.5,eighth*7.2,.022,'sine',.6,true,5);if(bar%2===0)playTone(scene,song.bass[bar],at,eighth*12,.042,'sine',0,false)}
      if(position===6&&bar%4===2)playTone(scene,chord[2].replace(/\\d+$/,n=>String(Number(n)+2)),at,eighth*2.5,.010,'square',.48,true);
      scene.step=(step+1)%song.events.length;scene.nextAt+=eighth;return;
    }
    if (melody) {''')
s=s.replace('(step + 1) % 64','(step + 1) % song.events.length');f.write_text(s,encoding='utf-8')
f=p/'dist/final-night-ui.js';s=f.read_text(encoding='utf-8').replace(' let session=null,view=null;',''' let session=null,view=null,faceRequest=null,faceLast=null,facePaint=-Infinity,facePaused=false,portrait=null;
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');let reduced=Boolean(motion?.matches);
 function stopFace(){if(faceRequest!==null)window.cancelAnimationFrame(faceRequest);faceRequest=null;faceLast=null}
 function doctorVisible(){return active()&&['topics','branch','reply'].includes(session.state.finalNight.stage)&&!document.hidden&&!$('#modal')?.open&&!facePaused}
 function drawDoctor(canvas){if(!portrait){portrait=document.createElement('canvas');portrait.width=128;portrait.height=160}const f=session.state.finalNight,ms=reduced?Math.floor(f.faceElapsed/ClinicFace.CYCLE)*ClinicFace.CYCLE:f.faceElapsed;ClinicFace.paint(portrait,session.state.seed,ms);const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(portrait,214,128,160,200)}
 function faceLoop(ts){faceRequest=null;if(!doctorVisible())return;const f=session.state.finalNight;f.faceElapsed+=faceLast===null?0:Math.min(100,Math.max(0,ts-faceLast));faceLast=ts;if(f.faceElapsed-facePaint>=100){drawDoctor($('#fn-room'));facePaint=f.faceElapsed}faceRequest=window.requestAnimationFrame(faceLoop)}
 function startFace(){stopFace();facePaint=-Infinity;if(!reduced&&doctorVisible())faceRequest=window.requestAnimationFrame(faceLoop)}
 function pauseFace(value){facePaused=Boolean(value);if(facePaused)stopFace();else startFace()}
 function hide(){stopFace();host().hidden=true}
 motion?.addEventListener?.('change',e=>{reduced=e.matches;stopFace();if(doctorVisible()){drawDoctor($('#fn-room'));startFace()}});
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stopFace();else startFace()});window.addEventListener?.('blur',stopFace);window.addEventListener?.('focus',startFace);
''')
s=s.replace("session=options;view=null;const f=F.init(session.state);", "stopFace();session=options;view=null;facePaused=false;const f=F.init(session.state);if(!Number.isFinite(f.faceElapsed))f.faceElapsed=0;")
s=s.replace("MusicDirector.setPaused(false);MusicDirector.setScene('lastNight');", "MusicDirector.setScene('selfNight');MusicDirector.setPaused(false);")
s=s.replace("()=>TitleMenu.settings()", "()=>{pauseFace(true);TitleMenu.settings()}")
a=s.index("if(doctor){const portrait=document.createElement('canvas');");b=s.index('\n  r(40,330',a);s=s[:a]+"if(doctor)drawDoctor(canvas);"+s[b:]
s=s.replace("room($('#fn-room'));bindHeader()", "room($('#fn-room'));bindHeader();startFace()")
s=s.replace('  const s=session.state,f=F.init(s);if(view?', '  stopFace();const s=session.state,f=F.init(s);if(view?')
s=s.replace('window.FinalNightUI={show,active};','window.FinalNightUI={show,active,hide,pause:pauseFace};');f.write_text(s,encoding='utf-8')
f=p/'dist/app.js';s=f.read_text(encoding='utf-8').replace("const stage=s.chapter>=21?", "if(s.chapter===27)return'selfNight';const stage=s.chapter>=21?").replace("FinalNightUI.active()?'lastNight'", "FinalNightUI.active()?'selfNight'").replace("function endSettings(){rawClose();", "function endSettings(){rawClose();if(FinalNightUI.active())FinalNightUI.pause(false);");f.write_text(s,encoding='utf-8')
f=p/'dist/menu.js';s=f.read_text(encoding='utf-8').replace("function showTitle(){G.suspend();", "function showTitle(){window.FinalNightUI?.hide();G.suspend();").replace('<option value="lastNight">末段夜班</option>','<option value="lastNight">末段夜班</option><option value="selfNight">終夜 · 空診室</option>');f.write_text(s,encoding='utf-8')
f=p/'dist/index.html';s=f.read_text(encoding='utf-8').replace('版本 0.8','版本 0.9').replace('class="version" hidden>0.8','class="version" hidden>0.9').replace('<script src="final-night-ui.js">','<script src="clinic-face.js"></script><script src="final-night-ui.js">');f.write_text(s,encoding='utf-8')
f=p/'verify-offline.cjs';s=f.read_text(encoding='utf-8').replace('scripts.length,28','scripts.length,29').replace('28 parsed scripts','29 parsed scripts');f.write_text(s,encoding='utf-8')
f=p/'campaign-metadata.cjs';s=f.read_text(encoding='utf-8').replace('soundtracks:15','soundtracks:16,finalNightTrack:"selfNight",finalNightPhysician:"continuous_two_ink_face_morph"');f.write_text(s,encoding='utf-8')
