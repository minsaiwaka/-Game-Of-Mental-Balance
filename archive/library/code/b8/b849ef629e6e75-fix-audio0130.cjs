const fs=require('fs'),base='outputs/精神配平師-0.13.0/';const read=f=>fs.readFileSync(base+f,'utf8'),write=(f,s)=>fs.writeFileSync(base+f,s);
let music=read('dist/music.js');music=music.replace("// No autoplay listener, timer, silent media element, or synthetic gesture bypass.","// Browser previews require a real gesture. The native host explicitly permits autoplay.");music=music.replace("if (!unlocked && global.navigator && global.navigator.userActivation &&","if (!unlocked && !global.DesktopBridge?.nativeAudio && global.navigator && global.navigator.userActivation &&");
music=music.replace('limiter.connect(context.destination);',`limiter.connect(context.destination);
    const outputMeter=context.createAnalyser?.(),musicMeter=context.createAnalyser?.();
    if(outputMeter){outputMeter.fftSize=2048;limiter.connect(outputMeter)}
    if(musicMeter){musicMeter.fftSize=2048;music.connect(musicMeter)}`);
music=music.replace('master: master, music: music,','outputMeter,musicMeter,master: master, music: music,').replace('nodes: [master, limiter,','nodes: [...[outputMeter,musicMeter].filter(Boolean),master, limiter,');
music=music.replace('  global.MusicDirector = Object.freeze({',`  function diagnostics(){
    function measure(node){if(!node)return null;const a=new Float32Array(node.fftSize);node.getFloatTimeDomainData(a);let peak=0,power=0;for(const x of a){peak=Math.max(peak,Math.abs(x));power+=x*x}return{peak,rms:Math.sqrt(power/a.length)}}
    return {scene:sceneKey,playing:activeScene?.key||null,context:context?.state||'not-created',unlocked,enabled:settings.enabled,paused,musicVolume:settings.musicVolume,sceneCount:scenes.size,activeVoices:activeScene?.voices.size||0,clock:context?.currentTime||0,music:measure(graph?.musicMeter),output:measure(graph?.outputMeter)};
  }
  global.MusicDirector = Object.freeze({
    diagnostics,`);write('dist/music.js',music);
let preload=read('desktop/preload.cjs').replace("contextBridge.exposeInMainWorld('DesktopBridge',{","contextBridge.exposeInMainWorld('DesktopBridge',{\n nativeAudio:true,\n audioStatus:status=>ipcRenderer.send('audio:status',status),");write('desktop/preload.cjs',preload);
let main=read('desktop/main.cjs').replace('spellcheck:false','spellcheck:false,autoplayPolicy:\'no-user-gesture-required\'');main=main.replace("  ipcMain.on('game:error',",`  if(process.argv.includes('--qa-ui')&&qaDirectory)ipcMain.on('audio:status',(_event,status)=>{const file=path.join(app.getPath('userData'),'audio-status.jsonl');if(status&&typeof status==='object')fs.appendFileSync(file,JSON.stringify({at:new Date().toISOString(),...status}).slice(0,3000)+'\\n')});
  ipcMain.on('game:error',`);write('desktop/main.cjs',main);
let menu=read('dist/menu.js').replaceAll('FusionPixel,FusionPixel','FusionPixel');menu=menu.replace("if(D)document.fonts.ready.then",`if(D?.nativeAudio){M.unlock();if(D.audioStatus)setInterval(()=>D.audioStatus(M.diagnostics()),1000)}if(D)document.fonts.ready.then`);write('dist/menu.js',menu);
let splash=read('dist/splash.js').replace('Promise.all([document.fonts.ready,',`Promise.all([document.fonts.ready,document.fonts.load('24px FusionPixel','墊囊喹唑酞'),`);write('dist/splash.js',splash);
for(const file of fs.readdirSync(base+'dist'))if(/\.(js|html|css)$/.test(file)){let t=read('dist/'+file).replaceAll('FusionPixel,FusionPixel','FusionPixel').replaceAll('苯二氮?類','苯二氮卓類');write('dist/'+file,t)}
console.log('Native BGM autoplay now follows saved mute/volume; added actual Web Audio music/output meters for QA.');
