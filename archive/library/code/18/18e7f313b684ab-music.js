/* 精神配平師 — original, dependency-free Web Audio score. */
(function (global) {
  'use strict';

  if (global.MusicDirector && typeof global.MusicDirector.dispose === 'function') {
    global.MusicDirector.dispose();
  }

  const STORAGE_KEY = '精神配平師音樂v1';
  const DEFAULTS = { enabled: true, musicVolume: 0.35, rainVolume: 0.18, effectVolume: 0.40, ambientVolume: 0.28, eerieEnabled:true };
  const TICK_MS = 60;
  const LOOKAHEAD = 0.20;
  const SCENE_FADE = 0.48;
  let settings = readSettings();
  let context = null;
  let graph = null;
  let unlocked = false;
  let unlocking = null;
  let paused = false;
  let disposed = false;
  let sceneKey = 'menu';
  let activeScene = null;
  let intervalId = null;
  const scenes = new Set();
  const cleanupTimers = new Set();
  const effectVoices = new Set();
  const EFFECTS = {paper:0.19,cabinetOpen:0.25,cabinetClose:0.17,take:0.11,return:0.12,arrival:1.2,achievement:1.1};
  const AMBIENCE = {telephone:3.6,footsteps:4.9,bed:6.5,ghost:4.8,crying:5.2,laughter:3.8},ambientVoices=new Set();
  let nextAmbientAt=null,nextVocalAt=null,lastGeneral=null,lastVocal=null;
  const GENERAL=['telephone','footsteps','bed'],VOCALS=['ghost','crying','laughter'];

  // One token is an eighth-note; /N sustains for N eighth-notes, - is a rest.
  // Shift phrases are eight bars; the terminal chapter is sixteen. Original arrangements.
  const SONGS = {
    menu: {
      bpm: 60, lead: 'square', cutoff: 1750, echo: 0.14, bassStyle: 'held',
      melody: [
        'D5/2 A4 C5 F5/2 E5/2', 'D5/3 - C5/2 A4/2',
        'Bb4/2 D5 F5 A5/2 G5/2', 'F5/2 E5/2 D5/2 -/2',
        'G5/2 F5 E5 D5/2 Bb4/2', 'A4/3 - C5/2 E5/2',
        'F5/2 E5 D5 C#5/2 A4/2', 'D5/5 -/3'
      ],
      chords: ['D3 F3 A3', 'D3 F3 A3', 'Bb2 D3 F3', 'F3 A3 C4',
        'G2 Bb2 D3', 'A2 C3 E3', 'A2 C#3 E3', 'D3 F3 A3'],
      bass: ['D2', 'D2', 'Bb1', 'F2', 'G1', 'A1', 'A1', 'D2'],
      drums: ['k - - h - - - h', '- - - h - - - -'], arp: [2, 6]
    },
    day: {
      bpm: 72, lead: 'square', cutoff: 2350, echo: 0.085, bassStyle: 'walking',
      melody: [
        'E5 G5 F#5/2 B4/2 -/2', 'E5/2 D5 B4 A4/2 B4/2',
        'G5/2 B5 A5 G5 F#5 E5 -', 'F#5/3 E5 D#5/2 B4/2',
        'E5/2 B4 E5 G5/2 F#5/2', 'A5 G5 F#5 E5 D5/2 B4/2',
        'C5 E5 D#5/2 F#5/2 B4/2', 'E5/4 B4/2 -/2'
      ],
      chords: ['E3 G3 B3', 'C3 E3 G3', 'G3 B3 D4', 'B2 D#3 F#3',
        'E3 G3 B3', 'A2 C3 E3', 'B2 D#3 F#3', 'E3 G3 B3'],
      bass: ['E2', 'C2', 'G2', 'B1', 'E2', 'A1', 'B1', 'E2'],
      drums: ['k h - h s h - h'], arp: [1, 3, 5, 7]
    },
    night: {
      bpm: 54, lead: 'triangle', cutoff: 1550, echo: 0.22, bassStyle: 'sparse',
      melody: [
        'G#5/3 - E5/2 -/2', 'D#5/2 C#5/3 -/3',
        'E5/2 A5/2 G#5/2 E5/2', 'D#5/4 -/2 B4/2',
        'C#5/2 E5 G#5 B5/2 -/2', 'A5/3 G#5 F#5/2 -/2',
        'E5/2 D#5/2 B#4/2 G#4/2', 'C#5/5 -/3'
      ],
      chords: ['C#3 E3 G#3', 'C#3 E3 G#3', 'A2 C#3 E3', 'E3 G#3 B3',
        'C#3 E3 G#3', 'F#2 A2 C#3', 'G#2 B#2 D#3', 'C#3 E3 G#3'],
      bass: ['C#2', 'C#2', 'A1', 'E2', 'C#2', 'F#1', 'G#1', 'C#2'],
      drums: ['k - - - - - h -', '- - h - - - - -'], arp: [3, 7]
    },
    candle: {
      bpm: 44, lead: 'triangle', cutoff: 1220, echo: 0.17, bassStyle: 'sparse',
      melody: [
        'D5/4 C5/2 A4/2', 'Bb4/3 A4 G4/2 -/2',
        'A4/2 G4/2 F4/3 -', 'E4/4 -/4',
        'F4/3 G4 A4/2 C5/2', 'Bb4/2 A4/2 G4/2 E4/2',
        'F4/2 E4/2 C#4/3 -', 'D4/6 -/2'
      ],
      chords: ['D3 F3 A3', 'Bb2 D3 F3', 'G2 Bb2 D3', 'A2 C#3 E3',
        'D3 F3 A3', 'G2 Bb2 D3', 'A2 C#3 E3', 'D3 F3 A3'],
      bass: ['D2', 'Bb1', 'G1', 'A1', 'D2', 'G1', 'A1', 'D2'],
      drums: ['k - - - - - - -', '- - - - - - - -'], arp: [4]
    },
    spring: {
      bpm: 68, lead: 'square', cutoff: 2750, echo: 0.17, bassStyle: 'walking',
      melody: [
        'D5 F5 A5/2 G5 F5 E5 -', 'D5/2 E5 F5 G5/2 A5/2',
        'B5 A5 G5/2 E5/2 D5/2', 'E5 G5 C6/2 B5 A5 G5 -',
        'A5/2 D6 C6 A5/2 F5/2', 'G5 A5 B5/2 A5 G5 E5 -',
        'F5/2 E5 D5 E5/2 C5/2', 'D5/5 A4 -/2'
      ],
      chords: ['D3 F3 A3', 'D3 F3 A3', 'G3 B3 D4', 'C3 E3 G3',
        'D3 F3 A3', 'G3 B3 D4', 'A2 C3 E3', 'D3 F3 A3'],
      bass: ['D2', 'D2', 'G2', 'C2', 'D2', 'G2', 'A1', 'D2'],
      drums: ['k h - h s - h h', 'k - h h s - h -'], arp: [1, 3, 5, 7]
    },
    bone: {
      bpm: 78, lead: 'square', cutoff: 2050, echo: 0.07, bassStyle: 'broken',
      melody: [
        'F#4 G4 F#4/2 C5/2 -/2', 'F#5/2 G5 F#5 E5 C5/2 -',
        'B4 C5 B4/2 G4 F#4 -/2', 'C#5/3 C5 B4/2 -/2',
        'F#4/2 G4 C5 F#5/2 E5/2', 'G5/2 F#5 E5 C5/2 B4/2',
        'G4 F#4 E4/2 C5/2 C#5/2', 'F#4/3 G4 F#4/2 -/2'
      ],
      chords: ['F#2 A2 C#3', 'G2 B2 D3', 'B2 D3 F#3', 'C#3 E3 G3',
        'F#2 A2 C#3', 'G2 B2 D3', 'C#3 E3 G3', 'F#2 A2 C#3'],
      bass: ['F#1', 'G1', 'B1', 'C#2', 'F#1', 'G1', 'C#2', 'F#1'],
      drums: ['k - h k - h s -', 'k h - s - h k h'], arp: [2, 3, 6]
    },
    fog: {
      bpm: 50, lead: 'triangle', cutoff: 1650, echo: 0.28, bassStyle: 'drifting',
      melody: [
        'F5/3 Gb5 Ab5/2 -/2', 'C6/2 B5/2 Bb5/3 -',
        'Ab5/3 G5 F5/2 -/2', 'E5/2 F5/3 -/3',
        'Bb5/2 Ab5 G5 Gb5/2 F5/2', 'G5/3 B5 C6/2 -/2',
        'Ab5/2 Gb5/2 E5/2 G5/2', 'F5/3 E5 -/4'
      ],
      chords: ['F3 Ab3 C4', 'Db3 F3 Ab3', 'Eb3 G3 Bb3', 'E3 G3 B3',
        'Bb2 Db3 F3', 'C3 E3 G3', 'Db3 F3 Ab3', 'F3 Ab3 C4'],
      bass: ['F2', 'Db2', 'Eb2', 'E2', 'Bb1', 'C2', 'Db2', 'F2'],
      drums: ['- - h - - - - h', 'k - - - - h - -'], arp: [1, 6]
    }
  };

  Object.assign(SONGS,global.ADDITIONAL_SCORES||{});if(global.ADDITIONAL_SCORES)delete SONGS.candle;
  Object.keys(SONGS).forEach(function (key) {
    const song = SONGS[key];
    song.events = [];
    song.melody.forEach(function (bar) {
      let used = 0;
      bar.split(/\s+/).forEach(function (token) {
        const parts = token.split('/');
        const length = Number(parts[1] || 1);
        song.events.push(parts[0] === '-' ? null : { note: parts[0], length: length });
        for (let n = 1; n < length; n++) song.events.push(null);
        used += length;
      });
      if (used !== 8) throw new Error('Invalid eight-note phrase: ' + key);
    });
    song.chords = song.chords.map(function (chord) { return chord.split(' '); });
    song.drums = song.drums.map(function (bar) { return bar.split(' '); });
  });

  function clamp(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : fallback;
  }

  function readSettings() {
    try {
      const value = JSON.parse(global.localStorage.getItem(STORAGE_KEY) || 'null');
      if (value && typeof value === 'object') {
        return {
          enabled: typeof value.enabled === 'boolean' ? value.enabled : DEFAULTS.enabled,
          musicVolume: clamp(value.musicVolume, DEFAULTS.musicVolume),
          rainVolume: clamp(value.rainVolume, DEFAULTS.rainVolume),
          effectVolume: clamp(value.effectVolume, DEFAULTS.effectVolume),
          ambientVolume: clamp(value.ambientVolume, DEFAULTS.ambientVolume),
          eerieEnabled:typeof value.eerieEnabled==='boolean'?value.eerieEnabled:true
        };
      }
    } catch (_) { /* file:// and restricted storage still allow an in-memory score. */ }
    return Object.assign({}, DEFAULTS);
  }

  function getSettings() { return Object.assign({}, settings); }

  function saveSettings() {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
  }

  function disconnect(node) { try { node.disconnect(); } catch (_) {} }
  function stop(source, when) { try { source.stop(when); } catch (_) {} }

  function ramp(parameter, value, duration) {
    const now = context.currentTime;
    if (typeof parameter.cancelAndHoldAtTime === 'function') parameter.cancelAndHoldAtTime(now);
    else {
      parameter.cancelScheduledValues(now);
      parameter.setValueAtTime(parameter.value, now);
    }
    parameter.linearRampToValueAtTime(value, now + duration);
  }

  function makeNoise(seconds, seed) {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate);
    const data = buffer.getChannelData(0);
    let state = seed >>> 0;
    let smooth = 0;
    for (let i = 0; i < data.length; i++) {
      state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
      const white = (state >>> 0) / 2147483648 - 1;
      smooth = smooth * 0.72 + white * 0.28;
      data[i] = white * 0.40 + smooth * 0.65;
    }
    // A short wrap crossfade avoids a repetitive click in the rain loop.
    const fade = Math.min(Math.floor(context.sampleRate * 0.04), Math.floor(data.length / 4));
    for (let n = 0; n < fade; n++) {
      const mix = n / fade;
      data[data.length - fade + n] = data[data.length - fade + n] * (1 - mix) + data[n] * mix;
    }
    return buffer;
  }

  function buildGraph() {
    const master = context.createGain();
    const limiter = context.createDynamicsCompressor();
    const music = context.createGain();
    const rain = context.createGain();
    const effects = context.createGain();
    const ambience = context.createGain();
    const rainSource = context.createBufferSource();
    const rainHighpass = context.createBiquadFilter();
    const rainLowpass = context.createBiquadFilter();
    const rainTexture = context.createGain();
    const rainLfo = context.createOscillator();
    const rainLfoDepth = context.createGain();
    master.gain.value = 0.78;
    music.gain.value = 0;
    rain.gain.value = 0;
    effects.gain.value = 0;
    ambience.gain.value = 0;
    limiter.threshold.value = -14;
    limiter.knee.value = 10;
    limiter.ratio.value = 3;
    limiter.attack.value = 0.012;
    limiter.release.value = 0.24;
    music.connect(master);
    rain.connect(master);
    effects.connect(master);
    ambience.connect(master);
    master.connect(limiter);
    limiter.connect(context.destination);
    const outputMeter=global.DesktopBridge?.audioQA?context.createAnalyser?.():null,musicMeter=global.DesktopBridge?.audioQA?context.createAnalyser?.():null;
    if(outputMeter){outputMeter.fftSize=2048;limiter.connect(outputMeter)}
    if(musicMeter){musicMeter.fftSize=2048;music.connect(musicMeter)}
    rainSource.buffer = makeNoise(6.73, 0x7c312e95);
    rainSource.loop = true;
    rainSource.loopStart = 0.04;
    rainHighpass.type = 'highpass';
    rainHighpass.frequency.value = 520;
    rainHighpass.Q.value = 0.25;
    rainLowpass.type = 'lowpass';
    rainLowpass.frequency.value = 4600;
    rainLowpass.Q.value = 0.35;
    rainTexture.gain.value = 0.78;
    rainLfo.type = 'sine';
    rainLfo.frequency.value = 0.047;
    rainLfoDepth.gain.value = 0.13;
    rainSource.connect(rainHighpass);
    rainHighpass.connect(rainLowpass);
    rainLowpass.connect(rainTexture);
    rainTexture.connect(rain);
    rainLfo.connect(rainLfoDepth);
    rainLfoDepth.connect(rainTexture.gain);
    rainSource.start();
    rainLfo.start();
    graph = {
      outputMeter,musicMeter,master: master, music: music, rain: rain, effects: effects, ambience:ambience,ambientBuffers:new Map(),effectBuffers: new Map(), sources: [rainSource, rainLfo],
      percussion: makeNoise(0.16, 0x513f4b29),
      nodes: [...[outputMeter,musicMeter].filter(Boolean),master, limiter, music, rain, effects, ambience, rainSource, rainHighpass,
        rainLowpass, rainTexture, rainLfo, rainLfoDepth]
    };
  }

  function updateVolumes() {
    if (!graph) return;
    const audible = unlocked && settings.enabled;
    ramp(graph.music.gain, audible && !paused ? settings.musicVolume * 0.66 : 0, 0.20);
    ramp(graph.rain.gain, audible ? settings.rainVolume * 0.34 * (paused ? 0.10 : sceneKey==='selfNight' ? 0.35 : sceneKey==='fog' ? 0.30 : 1) : 0, 0.30);
    ramp(graph.effects.gain, audible ? settings.effectVolume * 0.42 : 0, 0.03);
    ramp(graph.ambience.gain,audible&&!paused?settings.ambientVolume*.50:0,.15);
  }

  function ambientBuffer(kind){
    if(graph.ambientBuffers.has(kind))return graph.ambientBuffers.get(kind);
    const duration=AMBIENCE[kind],buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate),data=buffer.getChannelData(0),rate=context.sampleRate;
    let seed=0x18470+kind.length*137,low=0,held=0;
    for(let i=0;i<data.length;i++){
      const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;if(i%4===0)held=(seed/2147483648)-1;low=low*.92+held*.08;let v=0;
      if(kind==='telephone'){
        const phase=t%1.9,ring=phase<1.15?Math.min(phase/.025,1)*Math.min((1.15-phase)/.07,1):0;
        v=(Math.sin(t*2*Math.PI*438)+.48*Math.sin(t*2*Math.PI*578)+.22*Math.sin(t*2*Math.PI*1379))*ring*(.7+.3*Math.sin(t*2*Math.PI*21))*.21;
      }else if(kind==='footsteps'){
        for(let step=0;step<7;step++){const u=t-step*.64;if(u>=0&&u<.4)v+=(Math.sin(u*2*Math.PI*(step%2?89:104))*.42+low*.9+held*.1)*Math.exp(-u*19)*Math.min(u/.009,1)*(.55+.20*Math.sin(step/6*Math.PI));}
        if(i>Math.floor(rate*.13))v+=data[i-Math.floor(rate*.13)]*.18;
      }else if(VOCALS.includes(kind)){
        const envelope=Math.sin(Math.PI*t/duration)**2;
        const f=kind==='ghost'?143+26*Math.sin(t*1.7):kind==='crying'?204+38*Math.sin(t*4.6):126+18*Math.sin(t*11);
        const gate=kind==='ghost'?.65+.35*Math.sin(t*2.3):kind==='crying'?Math.max(0,Math.sin(t*5.4))**2:Math.max(0,Math.sin(t*15.8))**3;
        const voice=Math.sin(2*Math.PI*t*f)*.09+Math.sin(2*Math.PI*t*f*2.03)*.045+Math.sin(2*Math.PI*t*f*4.1)*.022;
        v=(voice*gate+low*.065)*envelope;
      }else{
        const envelope=Math.sin(Math.PI*t/duration)**2;
        v=(low*.48+Math.sin(t*2*Math.PI*72)*.035)*(0.65+.35*Math.sin(t*2*Math.PI*6.4))*envelope;
        for(let n=0;n<5;n++){const u=t-.5-n*1.12;if(u>=0&&u<.18)v+=(Math.sin(u*2*Math.PI*341)+.3*Math.sin(u*2*Math.PI*897))*Math.exp(-u*32)*.13;}
        v+=Math.sin(t*2*Math.PI*(526+11*Math.sin(t*4)))*Math.exp(-Math.pow((t-3.2)/.24,2))*.09;
      }
      data[i]=Math.round(Math.max(-.8,Math.min(.8,v))*192)/192*Math.min(t/.02,1,(duration-t)/.06);
    }
    graph.ambientBuffers.set(kind,buffer);return buffer;
  }
  function stopAmbience(){nextAmbientAt=null;nextVocalAt=null;ambientVoices.forEach(v=>{stop(v.source,context.currentTime);v.source.onended=null;v.nodes.forEach(disconnect)});ambientVoices.clear()}
  function playAmbience(kind){
    if((VOCALS.includes(kind)&&!settings.eerieEnabled)||disposed||!unlocked||!settings.enabled||paused||settings.ambientVolume<=0||!graph||context.state!=='running'||!Object.hasOwn(AMBIENCE,kind))return false;
    // A distant sound must never stack with another hospital cue.
    if(ambientVoices.size)return false;
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),pan=context.createStereoPanner?context.createStereoPanner():null,nodes=[source,filter],voice={source,nodes};
    source.buffer=ambientBuffer(kind);filter.type='lowpass';filter.frequency.value=kind==='telephone'?1900:1450;filter.Q.value=.35;source.connect(filter);
    if(pan){nodes.push(pan);pan.pan.setValueAtTime(kind==='telephone'?-.48:-.7,context.currentTime);pan.pan.linearRampToValueAtTime(kind==='telephone'?-.48:.7,context.currentTime+AMBIENCE[kind]);filter.connect(pan);pan.connect(graph.ambience)}else filter.connect(graph.ambience);
    ambientVoices.add(voice);source.onended=()=>{ambientVoices.delete(voice);source.onended=null;nodes.forEach(disconnect)};source.start();source.stop(context.currentTime+AMBIENCE[kind]+.02);if(VOCALS.includes(kind))lastVocal=kind;else lastGeneral=kind;return true;
  }
  function ambientTick(now){
    if(!/^(day|night|lateDay|lateNight|deepDay|deepNight|lastDay|lastNight)$/.test(sceneKey)||settings.ambientVolume<=0)return;
    const night=/night$/i.test(sceneKey);
    if(nextAmbientAt===null)nextAmbientAt=now+12+Math.random()*12;
    if(nextVocalAt===null)nextVocalAt=now+80+Math.random()*60;
    if(now>=nextAmbientAt){const kinds=GENERAL.filter(k=>k!==lastGeneral);playAmbience(kinds[Math.floor(Math.random()*kinds.length)]);nextAmbientAt=now+(night?40:28)+Math.random()*(night?45:37)}
    if(settings.eerieEnabled&&now>=nextVocalAt){const kinds=VOCALS.filter(k=>k!==lastVocal);playAmbience(kinds[Math.floor(Math.random()*kinds.length)]);nextVocalAt=now+(night?110:150)+Math.random()*(night?80:90)}
  }

  function effectBuffer(kind) {
    if(graph.effectBuffers.has(kind))return graph.effectBuffers.get(kind);
    const duration=EFFECTS[kind],buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate),samples=buffer.getChannelData(0);
    let seed=kind.length*7919+kind.charCodeAt(0),held=0,low=0;
    for(let i=0;i<samples.length;i++){
      const t=i/context.sampleRate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      if(i%6===0)held=Math.round(((seed/4294967296)*2-1)*12)/12;low=low*.72+held*.28;
      let value;
      if(kind==='arrival'){const phase=t%.46,f=t<.46?1046.5:t<.92?783.99:659.25;value=(Math.asin(Math.sin(t*f*6.283))*.13+Math.sin(t*f*2*6.283)*.035)*Math.exp(-phase*7)*Math.min(phase/.006,1)}
      else if(kind==='achievement'){const age=t<.42?t:t-.42,f=t<.42?659.25:493.88;value=(Math.sign(Math.sin(t*f*6.283))*.085+Math.sin(t*f*2*6.283)*.025)*Math.exp(-age*6)*Math.min(age/.012,1)}
      else if(kind==='paper')value=(held-low)*(.5+.5*Math.sin(t*125))*Math.sin(Math.PI*u)*.42;
      else if(kind==='cabinetOpen'||kind==='cabinetClose'){const f=kind==='cabinetOpen'?164:112;value=(Math.sin(t*f*6.283)*.38+Math.sin(t*f*2.63*6.283)*.14+low*.32)*Math.exp(-u*7)*(Math.min(t/.004,1));}
      else {const f=kind==='take'?920:630,envelope=Math.exp(-u*16)+.45*Math.exp(-Math.abs(u-.4)*45);value=(held*.34+Math.sign(Math.sin(t*f*6.283))*.13)*envelope*Math.min(t/.002,1);}
      samples[i]=value*Math.min((1-u)*25,1);
    }
    graph.effectBuffers.set(kind,buffer);return buffer;
  }

  function destroyEffect(voice){effectVoices.delete(voice);voice.source.onended=null;voice.nodes.forEach(disconnect)}
  function playEffect(kind){
    if(disposed||!unlocked||!settings.enabled||settings.effectVolume<=0||!graph||context.state!=='running'||!Object.prototype.hasOwnProperty.call(EFFECTS,kind))return false;
    if(effectVoices.size>=12){const oldest=effectVoices.values().next().value;stop(oldest.source,context.currentTime);destroyEffect(oldest)}
    const source=context.createBufferSource(),gain=context.createGain(),voice={source:source,nodes:[source,gain]};source.buffer=effectBuffer(kind);gain.gain.value=1;source.connect(gain);gain.connect(graph.effects);effectVoices.add(voice);source.onended=function(){destroyEffect(voice)};source.start();source.stop(context.currentTime+EFFECTS[kind]+.015);return true;
  }

  function createScene(key) {
    const song = SONGS[key];
    const input = context.createGain();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const send = context.createGain();
    const delay = context.createDelay(4);
    const echoFilter = context.createBiquadFilter();
    const echo = context.createGain();
    const feedback = context.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = song.cutoff;
    filter.Q.value = 0.45;
    gain.gain.value = 0;
    send.gain.value = 0.55;
    delay.delayTime.value = song.delaySeconds || 60 / song.bpm * 0.75;
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1250;
    echo.gain.value = song.echo;
    feedback.gain.value = song.feedback || 0.19;
    input.connect(filter);
    filter.connect(gain);
    gain.connect(graph.music);
    send.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(echo);
    echo.connect(input);
    echoFilter.connect(feedback);
    feedback.connect(delay);
    const scene = {
      key: key, song: song, input: input, gain: gain, send: send,
      step: 0, nextAt: context.currentTime + 0.045, voices: new Set(), retired: false,
      nodes: [input, filter, gain, send, delay, echoFilter, echo, feedback]
    };
    if(song.atmosphere==='hollow'){
      const far=context.createDelay(4),air=context.createBiquadFilter(),tail=context.createGain();far.delayTime.value=2.41;air.type='highpass';air.frequency.value=620;air.Q.value=.25;tail.gain.value=.17;send.connect(far);far.connect(air);air.connect(tail);tail.connect(input);scene.nodes.push(far,air,tail);
    }
    scenes.add(scene);
    ramp(gain.gain, 1, SCENE_FADE);
    return scene;
  }

  function registerVoice(scene, source, nodes, at, endAt) {
    const voice = { source: source, nodes: nodes, endAt: endAt };
    scene.voices.add(voice);
    source.onended = function () {
      nodes.forEach(disconnect);
      scene.voices.delete(voice);
    };
    source.start(at);
    source.stop(endAt);
    return voice;
  }

  function frequency(note) {
    const match = /^([A-G])([#b]?)(-?\d+)$/.exec(note);
    const pitch = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[match[1]];
    const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
    const midi = (Number(match[3]) + 1) * 12 + pitch + accidental;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function playTone(scene, note, at, duration, level, type, pan, withEcho, cents=0) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const panner = typeof context.createStereoPanner === 'function' ? context.createStereoPanner() : null;
    const hollow=['hollow','open'].includes(scene.song.atmosphere),release=hollow?Math.min(3.8,duration*.8):Math.min(0.20,duration*.30);
    const endAt = at + duration + release;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency(note)*Math.pow(2,cents/1200), at);
    envelope.gain.setValueAtTime(0.0001, at);
    if(hollow){const attack=Math.min(1.1,duration*.32);envelope.gain.linearRampToValueAtTime(level,at+attack);envelope.gain.exponentialRampToValueAtTime(Math.max(.0002,level*.48),at+duration);envelope.gain.exponentialRampToValueAtTime(.0001,endAt)}
    else{envelope.gain.linearRampToValueAtTime(level, at + 0.007);envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, level * 0.62), at + Math.min(0.13, duration * 0.45));envelope.gain.setValueAtTime(Math.max(0.0002, level * 0.52), at + duration);envelope.gain.exponentialRampToValueAtTime(0.0001, endAt)}
    oscillator.connect(envelope);
    const output = panner || envelope;
    if (panner) {
      panner.pan.value = pan;
      envelope.connect(panner);
    }
    output.connect(scene.input);
    if (withEcho) output.connect(scene.send);
    registerVoice(scene, oscillator, panner ? [oscillator, envelope, panner] : [oscillator, envelope], at, endAt + 0.015);
  }

  function playDrum(scene, kind, at) {
    if (kind === '-') return;
    const envelope = context.createGain();
    if (kind === 'k') {
      const oscillator = context.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(104, at);
      oscillator.frequency.exponentialRampToValueAtTime(38, at + 0.115);
      envelope.gain.setValueAtTime(0.0001, at);
      envelope.gain.linearRampToValueAtTime(0.105, at + 0.004);
      envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
      oscillator.connect(envelope);
      envelope.connect(scene.input);
      registerVoice(scene, oscillator, [oscillator, envelope], at, at + 0.17);
      return;
    }
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const hat = kind === 'h';
    source.buffer = graph.percussion;
    source.playbackRate.value = hat ? 1.6 : 0.82;
    filter.type = hat ? 'highpass' : 'bandpass';
    filter.frequency.value = hat ? 6100 : 1750;
    filter.Q.value = hat ? 0.5 : 0.65;
    const duration = hat ? 0.035 : 0.095;
    envelope.gain.setValueAtTime(hat ? 0.022 : 0.050, at);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(scene.input);
    registerVoice(scene, source, [source, filter, envelope], at, at + duration + 0.012);
  }

  function scheduleStep(scene) {
    const song = scene.song;
    const step = scene.step;
    const bar = Math.floor(step / 8);
    const position = step % 8;
    const at = scene.nextAt;
    const eighth = 30 / song.bpm;
    const melody = song.events[step];
    if(song.atmosphere==='open'){
      if(melody)playTone(scene,melody.note,at,melody.length*eighth*.82,.10,'triangle',bar%2?.25:-.25,true);
      if(position===0&&bar%4===0)playTone(scene,song.chords[bar][0],at,eighth*4,.025,'sine',-.4,true);
      if(position===4&&bar%4===2)playTone(scene,song.bass[bar],at,eighth*3,.032,'triangle',0,false);
      scene.step=(step+1)%song.events.length;scene.nextAt+=eighth;return;
    }
    if(song.atmosphere==='hollow'){
      if(melody)playTone(scene,melody.note,at,melody.length*eighth*.92,.065,'triangle',bar%2?.38:-.38,true);
      const chord=song.chords[bar];
      if(position===0){playTone(scene,chord[0],at,eighth*7.4,.027,'triangle',-.6,true,-5);playTone(scene,chord[1],at+eighth*.5,eighth*7.2,.022,'sine',.6,true,5);if(bar%2===0)playTone(scene,song.bass[bar],at,eighth*12,.042,'sine',0,false)}
      if(position===6&&bar%4===2)playTone(scene,chord[2].replace(/\d+$/,n=>String(Number(n)+2)),at,eighth*2.5,.010,'square',.48,true);
      scene.step=(step+1)%song.events.length;scene.nextAt+=eighth;return;
    }
    if (melody) {
      playTone(scene, melody.note, at, melody.length * eighth * 0.86,
        song.lead === 'triangle' ? 0.23 : 0.115, song.lead, -0.09, true);
    }
    const chord = song.chords[bar];
    if (song.arp.indexOf(position) !== -1) {
      const index = (Math.floor(position / 2) + bar) % 3;
      playTone(scene, chord[index], at, eighth * 0.62, 0.037, 'square', 0.23, false);
    }
    let bassLength = 0;
    let bassNote = song.bass[bar];
    if (position === 0) bassLength = song.bassStyle === 'sparse' ? 5.6 : 3.3;
    if (song.bassStyle === 'held' && position === 4) bassLength = 2.8;
    if (song.bassStyle === 'walking' && position === 4) {
      bassNote = chord[2].replace(/\d+$/, function (octave) { return String(Number(octave) - 1); });
      bassLength = 2.5;
    }
    if (song.bassStyle === 'broken' && (position === 3 || position === 6)) bassLength = 1.2;
    if (song.bassStyle === 'drifting' && position === 5) {
      bassNote = chord[1].replace(/\d+$/, function (octave) { return String(Number(octave) - 1); });
      bassLength = 2.0;
    }
    if (bassLength) playTone(scene, bassNote, at, eighth * bassLength, 0.15, 'triangle', 0, false);
    playDrum(scene, song.drums[bar % song.drums.length][position], at);
    scene.step = (step + 1) % song.events.length;
    scene.nextAt += eighth;
  }

  function tick() {
    if (disposed || !unlocked || !settings.enabled || paused || !context || context.state !== 'running') return;
    const scene = activeScene;
    if (!scene || scene.retired) return;
    const now = context.currentTime;
    ambientTick(now);
    // A throttled tab resumes the phrase without scheduling a burst of missed notes.
    if (scene.nextAt < now - 0.25) scene.nextAt = now + 0.025;
    let scheduled = 0;
    while (scene.nextAt < now + LOOKAHEAD && scheduled++ < 16) scheduleStep(scene);
  }

  function stopScheduler() {
    if (intervalId !== null) {
      global.clearInterval(intervalId);
      intervalId = null;
    }
  }

  function silenceVoices(scene, at) {
    scene.voices.forEach(function (voice) { stop(voice.source, Math.min(voice.endAt, at)); });
  }

  function destroyScene(scene) {
    if (!scenes.has(scene)) return;
    scene.retired = true;
    scene.voices.forEach(function (voice) {
      voice.source.onended = null;
      stop(voice.source, context.currentTime);
      voice.nodes.forEach(disconnect);
    });
    scene.voices.clear();
    scene.nodes.forEach(disconnect);
    scenes.delete(scene);
  }

  function retireScene(scene) {
    if (!scene || scene.retired) return;
    scene.retired = true;
    ramp(scene.gain.gain, 0, SCENE_FADE);
    silenceVoices(scene, context.currentTime + SCENE_FADE + 0.015);
    const timer = global.setTimeout(function () {
      cleanupTimers.delete(timer);
      destroyScene(scene);
    }, (SCENE_FADE + 0.10) * 1000);
    cleanupTimers.add(timer);
  }

  function syncPlayback() {
    if (!context || disposed) return;
    updateVolumes();
    if (!unlocked || !settings.enabled || paused || context.state !== 'running') {
      stopAmbience();
      stopScheduler();
      return;
    }
    if (!activeScene || activeScene.key !== sceneKey || activeScene.retired) {
      retireScene(activeScene);
      activeScene = createScene(sceneKey);
    }
    if (intervalId === null) {
      // A rapid pause/resume cannot revive the old notes inside the fade window.
      scenes.forEach(function (scene) { silenceVoices(scene, context.currentTime); });
      activeScene.nextAt = context.currentTime + 0.045;
      ramp(activeScene.gain.gain, 1, 0.28);
      tick();
      intervalId = global.setInterval(tick, TICK_MS);
    }
  }

  function unlock() {
    if (disposed) return Promise.resolve(false);
    if (unlocking) return unlocking;
    // Browser previews require a real gesture. The native host explicitly permits autoplay.
    if (!unlocked && !global.DesktopBridge?.nativeAudio && global.navigator && global.navigator.userActivation &&
        global.navigator.userActivation.isActive === false) return Promise.resolve(false);
    if (!context) {
      const Constructor = global.AudioContext || global.webkitAudioContext;
      if (!Constructor) return Promise.resolve(false);
      try {
        context = new Constructor();
        buildGraph();
        context.onstatechange = function () {
          if (disposed) return;
          if (context.state === 'running') syncPlayback();
          else stopScheduler();
        };
      } catch (_) {
        if (context && typeof context.close === 'function') context.close().catch(function () {});
        context = null;
        graph = null;
        return Promise.resolve(false);
      }
    }
    let resume;
    try { resume = context.state === 'running' ? Promise.resolve() : context.resume(); }
    catch (_) { return Promise.resolve(false); }
    unlocking = Promise.resolve(resume).then(function () {
      if (disposed || context.state !== 'running') return false;
      unlocked = true;
      syncPlayback();
      return true;
    }).catch(function () { return false; }).finally(function () { unlocking = null; });
    return unlocking;
  }

  function setScene(key) {
    if (disposed || !Object.prototype.hasOwnProperty.call(SONGS, key)) return false;
    if (sceneKey === key) return true;
    sceneKey = key;
    if(context)stopAmbience();
    syncPlayback();
    return true;
  }

  function setMusicVolume(value) {
    if (disposed) return getSettings();
    settings.musicVolume = clamp(value, settings.musicVolume);
    saveSettings();
    updateVolumes();
    return getSettings();
  }

  function setRainVolume(value) {
    if (disposed) return getSettings();
    settings.rainVolume = clamp(value, settings.rainVolume);
    saveSettings();
    updateVolumes();
    return getSettings();
  }

  function setEnabled(value) {
    if (disposed) return getSettings();
    const enabled = Boolean(value);
    if (settings.enabled !== enabled) {
      settings.enabled = enabled;
      saveSettings();
      if (!enabled && activeScene && context) silenceVoices(activeScene, context.currentTime + 0.22);
      syncPlayback();
    }
    return getSettings();
  }

  function setEffectVolume(value){if(disposed)return getSettings();settings.effectVolume=clamp(value,settings.effectVolume);saveSettings();updateVolumes();return getSettings()}
  function setAmbientVolume(value){if(disposed)return getSettings();settings.ambientVolume=clamp(value,settings.ambientVolume);saveSettings();updateVolumes();if(context&&settings.ambientVolume<=0)stopAmbience();return getSettings()}

  function setEerieEnabled(value){settings.eerieEnabled=Boolean(value);saveSettings();if(context)stopAmbience();return getSettings()}

  function setPaused(value) {
    if (disposed || paused === Boolean(value)) return;
    paused = Boolean(value);
    if (paused && activeScene && context) {
      ramp(activeScene.gain.gain, 0, 0.12);
      silenceVoices(activeScene, context.currentTime + 0.14);
    }
    syncPlayback();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stopScheduler();
    cleanupTimers.forEach(function (timer) { global.clearTimeout(timer); });
    cleanupTimers.clear();
    if (context) {
      stopAmbience();
      effectVoices.forEach(function(voice){stop(voice.source,context.currentTime);destroyEffect(voice)});
      scenes.forEach(destroyScene);
      if (graph) {
        graph.sources.forEach(function (source) { stop(source, context.currentTime); });
        graph.nodes.forEach(disconnect);
      }
      context.onstatechange = null;
      try { context.close().catch(function () {}); } catch (_) {}
    }
    graph = null;
    activeScene = null;
    unlocked = false;
  }

  function diagnostics(){
    function measure(node){if(!node)return null;const a=new Float32Array(node.fftSize);node.getFloatTimeDomainData(a);let peak=0,power=0;for(const x of a){peak=Math.max(peak,Math.abs(x));power+=x*x}return{peak,rms:Math.sqrt(power/a.length)}}
    return {scene:sceneKey,playing:activeScene?.key||null,context:context?.state||'not-created',unlocked,enabled:settings.enabled,paused,musicVolume:settings.musicVolume,sceneCount:scenes.size,activeVoices:activeScene?.voices.size||0,clock:context?.currentTime||0,music:measure(graph?.musicMeter),output:measure(graph?.outputMeter)};
  }
  global.MusicDirector = Object.freeze({
    diagnostics,
    unlock: unlock,
    setScene: setScene,
    setMusicVolume: setMusicVolume,
    setRainVolume: setRainVolume,
    setEffectVolume: setEffectVolume,
    playEffect: playEffect,
    setAmbientVolume:setAmbientVolume,
    playAmbience:playAmbience,
    setEerieEnabled:setEerieEnabled,
    setEnabled: setEnabled,
    setPaused: setPaused,
    getSettings: getSettings,
    preview: setScene,
    dispose: dispose
  });
})(window);
