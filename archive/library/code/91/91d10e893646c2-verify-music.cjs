'use strict';

// Run: node verify-music.cjs
// Deterministic API/lifecycle verification; this does not replace browser listening.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const musicPath = path.join(__dirname, 'dist', 'music.js');
const musicSource = fs.readFileSync(musicPath, 'utf8');
const musicScript = new vm.Script(musicSource, { filename: musicPath });
const storageKey = '精神配平師音樂v1';
const sceneKeys = ['menu','day','night','lateDay','lateNight','deepDay','deepNight','lastDay','lastNight','selfNight','spring','endingNight','wine','worm','bone','fog'];

function makeHarness(options = {}) {
  let clock = 0;
  let nextTimer = 0;
  const contexts = [];
  const intervals = new Map();
  const timeouts = new Map();
  const activeSources = new Set();
  const storage = options.storage || new Map();

  class AudioParam {
    constructor(value = 0) {
      this.value = value;
      this.events = [];
    }
    record(type, value, at) {
      assert(Number.isFinite(value), 'audio parameter value must be finite');
      assert(Number.isFinite(at) && at >= 0, 'audio event time must be valid');
      this.value = value;
      this.events.push({ type, value, at });
      return this;
    }
    setValueAtTime(value, at) { return this.record('set', value, at); }
    linearRampToValueAtTime(value, at) { return this.record('linear', value, at); }
    exponentialRampToValueAtTime(value, at) {
      assert(value > 0, 'exponential envelope values must remain above zero');
      return this.record('exponential', value, at);
    }
    cancelScheduledValues(at) {
      assert(Number.isFinite(at) && at >= 0);
      return this;
    }
    cancelAndHoldAtTime(at) { return this.cancelScheduledValues(at); }
  }

  class AudioNode {
    constructor(context, kind) {
      this.context = context;
      this.kind = kind;
      this.connections = [];
      this.disconnected = false;
      context.nodes.push(this);
    }
    connect(target) {
      assert(target, 'connections must have a destination');
      this.connections.push(target);
      return target;
    }
    disconnect() {
      this.connections.length = 0;
      this.disconnected = true;
    }
  }

  class ScheduledSource extends AudioNode {
    constructor(context, kind) {
      super(context, kind);
      this.frequency = new AudioParam(440);
      this.playbackRate = new AudioParam(1);
      this.started = false;
      this.ended = false;
      this.loop = false;
      this.stopAt = Infinity;
      this.onended = null;
      context.sources.push(this);
    }
    start(at = this.context.currentTime) {
      assert(!this.started, 'an audio source cannot be started twice');
      assert(Number.isFinite(at) && at >= 0);
      this.started = true;
      this.startAt = at;
      this.initialFrequency = this.frequency.value;
      activeSources.add(this);
    }
    stop(at = this.context.currentTime) {
      assert(this.started, 'Web Audio stop() requires a preceding start()');
      assert(Number.isFinite(at) && at >= 0);
      this.stopAt = at;
    }
    get endAt() {
      const naturalEnd = this.buffer && !this.loop
        ? this.startAt + this.buffer.duration / this.playbackRate.value
        : Infinity;
      return Math.min(this.stopAt, naturalEnd);
    }
  }

  class AudioContext {
    constructor() {
      this.createdAt = clock;
      this.nodes = [];
      this.sources = [];
      this.state = 'suspended';
      this.sampleRate = 8000;
      this.destination = new AudioNode(this, 'destination');
      this.onstatechange = null;
      contexts.push(this);
    }
    get currentTime() { return clock - this.createdAt; }
    createGain() {
      const node = new AudioNode(this, 'gain');
      node.gain = new AudioParam(1);
      return node;
    }
    createBiquadFilter() {
      const node = new AudioNode(this, 'filter');
      node.frequency = new AudioParam();
      node.Q = new AudioParam();
      return node;
    }
    createDelay() {
      const node = new AudioNode(this, 'delay');
      node.delayTime = new AudioParam();
      return node;
    }
    createDynamicsCompressor() {
      const node = new AudioNode(this, 'compressor');
      for (const property of ['threshold', 'knee', 'ratio', 'attack', 'release']) {
        node[property] = new AudioParam();
      }
      return node;
    }
    createOscillator() { return new ScheduledSource(this, 'oscillator'); }
    createBufferSource() { return new ScheduledSource(this, 'buffer'); }
    createStereoPanner() {
      const node = new AudioNode(this, 'panner');
      node.pan = new AudioParam();
      return node;
    }
    createBuffer(channels, length, sampleRate) {
      assert(channels > 0 && length > 0 && sampleRate > 0);
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return { duration: length / sampleRate, getChannelData: index => data[index] };
    }
    resume() {
      if (options.rejectResume) return Promise.reject(new Error('Simulated autoplay rejection'));
      this.state = 'running';
      if (this.onstatechange) this.onstatechange();
      return Promise.resolve();
    }
    close() {
      this.state = 'closed';
      activeSources.forEach(source => {
        if (source.context === this) activeSources.delete(source);
      });
      return Promise.resolve();
    }
  }

  const window = {
    navigator: { userActivation: { isActive: false } },
    localStorage: {
      getItem(key) {
        if (options.blockStorage) throw new Error('Simulated restricted localStorage');
        return storage.get(key) || null;
      },
      setItem(key, value) {
        if (options.blockStorage) throw new Error('Simulated restricted localStorage');
        storage.set(key, value);
      }
    },
    setInterval(callback, milliseconds) {
      assert(milliseconds >= 25 && milliseconds <= 100, 'scheduler interval must stay bounded');
      const id = ++nextTimer;
      intervals.set(id, { callback, delay: milliseconds / 1000, due: clock + milliseconds / 1000 });
      assert(intervals.size <= 1, 'only one music scheduler may run');
      return id;
    },
    clearInterval(id) { intervals.delete(id); },
    setTimeout(callback, milliseconds) {
      const id = ++nextTimer;
      timeouts.set(id, { callback, due: clock + milliseconds / 1000 });
      return id;
    },
    clearTimeout(id) { timeouts.delete(id); }
  };
  if (!options.noAudioContext) {
    window[options.webkitOnly ? 'webkitAudioContext' : 'AudioContext'] = AudioContext;
  }
  const sandbox = vm.createContext({ window });

  function load() {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/score-data.js'),'utf8'),sandbox);musicScript.runInContext(sandbox);
    return window.MusicDirector;
  }

  function advance(seconds) {
    const target = clock + seconds;
    while (clock < target - 1e-9) {
      clock = Math.min(target, clock + 0.03);
      for (const [id, timer] of [...intervals]) {
        while (intervals.has(id) && timer.due <= clock + 1e-9) {
          timer.due += timer.delay;
          timer.callback();
        }
      }
      for (const source of [...activeSources]) {
        if (!source.ended && source.endAt <= source.context.currentTime + 1e-9) {
          source.ended = true;
          activeSources.delete(source);
          if (source.onended) source.onended();
        }
      }
      for (const [id, timer] of [...timeouts]) {
        if (timer.due <= clock + 1e-9) {
          timeouts.delete(id);
          timer.callback();
        }
      }
    }
  }

  return { window, storage, contexts, intervals, timeouts, load, advance };
}

function plain(value) { return JSON.parse(JSON.stringify(value)); }
function pitched(source) { return source.kind === 'oscillator' && source.initialFrequency > 150; }
function musical(source) {
  return source.kind === 'buffer' ? !source.loop : source.initialFrequency > 1;
}

function assertDisposed(harness, context) {
  assert.equal(harness.intervals.size, 0, 'dispose must clear the scheduler');
  assert.equal(harness.timeouts.size, 0, 'dispose must clear pending scene cleanup timers');
  assert.equal(context.state, 'closed', 'dispose must close its AudioContext');
  assert(context.nodes.filter(node => node.kind !== 'destination').every(node => node.disconnected),
    'dispose must disconnect scene, voice, rain and master nodes');
}

async function main() {
  const harness = makeHarness();
  const music = harness.load();
  const defaults = { enabled: true, musicVolume: 0.35, rainVolume: 0.18, effectVolume: 0.40, ambientVolume: 0.28, eerieEnabled:true };
  assert.equal(music.playEffect('paper'),false,'effects cannot bypass user activation');
  assert.deepEqual(plain(music.getSettings()), defaults);
  const copiedSettings = music.getSettings();
  copiedSettings.musicVolume = 0;
  assert.equal(music.getSettings().musicVolume, 0.35, 'getSettings must return a copy');
  assert.equal(harness.contexts.length, 0, 'loading the module must not autoplay');
  assert.equal(music.setScene('missing-scene'), false);
  music.setScene('night');
  assert.equal(harness.contexts.length, 0, 'setScene cannot unlock audio');
  assert.equal(await music.unlock(), false, 'an inactive user gesture must not unlock audio');
  assert.equal(harness.contexts.length, 0);
  music.setScene('menu');

  harness.window.navigator.userActivation.isActive = true;
  const unlockResults = await Promise.all([music.unlock(), music.unlock()]);
  assert.deepEqual(unlockResults, [true, true]);
  assert.equal(harness.contexts.length, 1, 'concurrent unlock calls share one context');
  assert.equal(harness.intervals.size, 1);
  const context = harness.contexts[0];
  assert(context.sources.some(source => source.kind === 'buffer' && source.loop), 'rain uses looping noise');
  assert(context.nodes.some(node => node.kind === 'filter' && node.type === 'highpass'), 'rain is filtered');

  const profiles = [];
  const noteCounts = {};
  for (const key of sceneKeys) {
    const sourceOffset = context.sources.length;
    music.setScene(key);
    const nodeCount = context.nodes.length;
    const sourceCount = context.sources.length;
    music.setScene(key);
    assert.equal(context.nodes.length, nodeCount, key + ': same scene must not rebuild nodes');
    assert.equal(context.sources.length, sourceCount, key + ': same scene must not restart notes');
    assert.equal(harness.intervals.size, 1, key + ': scene changes share one scheduler');

    // Two virtual minutes cross two complete phrases even for the slowest sparse score.
    harness.advance(120);
    const notes = context.sources.slice(sourceOffset).filter(pitched);
    const pitches = new Set(notes.map(source => Math.round(source.initialFrequency)));
    assert(notes.length >= (key==='fog'?20:45), key + ': score must contain a continuing melody, not one drone');
    assert(pitches.size >= 5, key + ': score needs multiple distinct notes');
    const profile = notes.slice(0, 24).map(source => Math.round(source.initialFrequency)).join(',');
    profiles.push(profile);
    noteCounts[key] = notes.length;
    const laterOffset = context.sources.length;
    harness.advance(12);
    assert(context.sources.slice(laterOffset).some(pitched), key + ': scheduling must continue after looping');
  }
  assert.equal(new Set(profiles).size, 16, 'all sixteen scenes must have different note sequences');
  assert.equal(harness.contexts.length, 1, 'scene switches must retain the original AudioContext');

  music.setScene('selfNight');
  const finalOffset=context.sources.length;harness.advance(6);const finalTones=context.sources.slice(finalOffset).filter(pitched);assert.ok(finalTones.some(v=>Math.abs(v.initialFrequency-164.81)<3));assert.ok(context.nodes.some(n=>n.kind==='delay'&&n.delayTime.value===1.43));assert.ok(context.nodes.some(n=>n.kind==='delay'&&n.delayTime.value===2.41));
  const selfDefinition=harness.window.ADDITIONAL_SCORES.selfNight;assert.equal(selfDefinition.melody.length,16);assert.equal(selfDefinition.bpm,36);assert.equal(selfDefinition.drums[0].join(' '),'- - - - - - - -');assert.equal(selfDefinition.events.length,128);assert.equal(selfDefinition.atmosphere,'hollow');
  music.setPaused(true);
  assert.equal(harness.intervals.size, 0, 'pause must stop scheduling');
  const pausedSourceCount = context.sources.length;
  harness.advance(2);
  assert.equal(context.sources.length, pausedSourceCount, 'no notes may be created while paused');
  music.setPaused(true);
  music.setPaused(false);
  assert.equal(harness.intervals.size, 1);
  const resumedNodeCount = context.nodes.length;
  music.setPaused(false);
  assert.equal(context.nodes.length, resumedNodeCount, 'repeated resume must be idempotent');

  // Retiring scenes are deliberately present during these immediate pause/resume calls.
  music.setScene('bone');
  music.setScene('fog');
  for (let cycle = 0; cycle < 20; cycle++) {
    music.setPaused(true);
    assert.equal(harness.intervals.size, 0);
    const oldNotes = context.sources.filter(musical);
    music.setPaused(false);
    assert.equal(harness.intervals.size, 1, 'resume cannot stack scheduler intervals');
    assert(oldNotes.every(source => source.ended || source.stopAt <= context.currentTime),
      'resume must cancel old notes even when their fade window has not elapsed');
  }

  music.setEnabled(false);
  assert.equal(harness.intervals.size, 0, 'disabled music must not keep scheduling');
  const mutedSourceCount = context.sources.length;
  harness.advance(2);
  assert.equal(context.sources.length, mutedSourceCount);
  music.setEnabled(true);
  assert.equal(harness.intervals.size, 1);
  music.setMusicVolume(7);
  music.setRainVolume(-3);
  assert.equal(music.getSettings().musicVolume, 1, 'music volume is clamped');
  assert.equal(music.getSettings().rainVolume, 0, 'rain volume is clamped');
  music.setMusicVolume(0.73);
  music.setRainVolume(0.26);
  music.setMusicVolume(NaN);
  music.setRainVolume(Infinity);
  assert.deepEqual(plain(music.getSettings()), { enabled: true, musicVolume: 0.73, rainVolume: 0.26, effectVolume: 0.40, ambientVolume: 0.28, eerieEnabled:true });
  assert.deepEqual(JSON.parse(harness.storage.get(storageKey)), plain(music.getSettings()),
    'both independent volume settings must persist under the specified key');

  music.setScene('menu');
  music.setScene('spring');
  const effectKinds=['paper','cabinetOpen','cabinetClose','take','return','arrival','achievement'],effectSignatures=[];
  for(const kind of effectKinds){const count=context.sources.length;assert.equal(music.playEffect(kind),true);const source=context.sources[count];assert.equal(source.kind,'buffer');assert.ok(source.buffer.duration<=1.3);const samples=source.buffer.getChannelData(0);assert.ok(samples.some(v=>Math.abs(v)>.01));effectSignatures.push(JSON.stringify([...samples.slice(0,500)].map(v=>Math.round(v*1000))))}
  assert.equal(new Set(effectSignatures).size,7,'each action must have a distinct effect');
  const previousVolumes=music.getSettings();music.setEffectVolume(0);assert.equal(music.playEffect('take'),false);assert.equal(music.getSettings().musicVolume,previousVolumes.musicVolume);assert.equal(music.getSettings().rainVolume,previousVolumes.rainVolume);music.setEffectVolume(.4);assert.equal(music.playEffect('unknown'),false);for(let i=0;i<30;i++)music.playEffect('take');
  assert(harness.timeouts.size > 0, 'cleanup test must exercise pending scene retirement');
  music.dispose();
  assertDisposed(harness, context);
  music.dispose();
  assert.equal(await music.unlock(), false, 'a disposed director must not recreate audio');

  const restored = harness.load();
  assert.deepEqual(plain(restored.getSettings()), { enabled: true, musicVolume: 0.73, rainVolume: 0.26, effectVolume: 0.40, ambientVolume: 0.28, eerieEnabled:true });
  assert.equal(harness.contexts.length, 1, 'reloading saved settings must remain silent');
  restored.setEnabled(false);
  const reloaded = harness.load();
  assert.equal(reloaded.getSettings().enabled, false, 'enabled state must persist too');
  assert.equal(await reloaded.unlock(), true);
  assert.equal(harness.intervals.size, 0, 'unlocking while disabled must remain muted');
  reloaded.setEnabled(true);
  assert.equal(harness.intervals.size, 1);
  const secondContext = harness.contexts[1];
  reloaded.dispose();
  assertDisposed(harness, secondContext);

  const restricted = makeHarness({ blockStorage: true, webkitOnly: true });
  const restrictedMusic = restricted.load();
  restrictedMusic.setMusicVolume(0.4);
  restricted.window.navigator.userActivation.isActive = true;
  assert.equal(await restrictedMusic.unlock(), true, 'restricted storage and webkit prefix stay usable');
  restrictedMusic.dispose();
  assertDisposed(restricted, restricted.contexts[0]);

  const unavailable = makeHarness({ noAudioContext: true });
  const silentMusic = unavailable.load();
  unavailable.window.navigator.userActivation.isActive = true;
  assert.equal(await silentMusic.unlock(), false, 'unsupported audio fails gracefully');
  silentMusic.dispose();
  const denied = makeHarness({ rejectResume: true });
  const deniedMusic = denied.load();
  denied.window.navigator.userActivation.isActive = true;
  assert.equal(await deniedMusic.unlock(), false, 'browser autoplay rejection is respected');
  assert.equal(denied.intervals.size, 0);
  deniedMusic.dispose();
  assertDisposed(denied, denied.contexts[0]);

  const hospital=makeHarness(),amb=hospital.load();hospital.window.navigator.userActivation.isActive=true;assert.equal(amb.playAmbience('telephone'),false);await amb.unlock();
  const hc=hospital.contexts[0],cues=()=>hc.sources.filter(s=>s.kind==='buffer'&&!s.loop&&s.buffer.duration>=3.5);
  const cueHashes=[];
  for(const kind of ['telephone','footsteps','bed','ghost','crying','laughter']){assert.equal(amb.playAmbience(kind),true);assert.equal(amb.playAmbience('telephone'),false,'hospital cues do not overlap');const src=cues().at(-1);const data=src.buffer.getChannelData(0);assert.ok(data.some(v=>Math.abs(v)>.01));assert.ok(data.every(Number.isFinite));cueHashes.push(require('node:crypto').createHash('sha256').update(Buffer.from(data.buffer)).digest('hex'));hospital.advance(7)}
  assert.equal(new Set(cueHashes).size,6);assert.equal(amb.playAmbience('other'),false);const cueCount=cues().length;hospital.advance(150);assert.equal(cues().length,cueCount,'title scene has no random hospital cues');
  amb.setEerieEnabled(false);assert.equal(amb.playAmbience('ghost'),false);assert.equal(amb.getSettings().eerieEnabled,false);amb.setScene('day');hospital.advance(11);assert.equal(cues().length,cueCount);hospital.advance(14);assert.equal(cues().length,cueCount+1,'first cue occurs12–24seconds after hospital entry');hospital.advance(180);
  const auto=cues().slice(cueCount);assert.ok(auto.length>=3&&auto.length<=8);for(let i=1;i<auto.length;i++){const delta=auto[i].startAt-auto[i-1].startAt;assert.ok(delta>=28&&delta<=66);assert.notEqual(auto[i].buffer,auto[i-1].buffer)}
  amb.setEerieEnabled(true);const rareStart=cues().length;hospital.advance(79);assert.equal(cues().slice(rareStart).filter(v=>[4.8,5.2,3.8].some(d=>Math.abs(v.buffer.duration-d)<.002)).length,0);hospital.advance(200);const rare=cues().slice(rareStart).filter(v=>[4.8,5.2,3.8].some(d=>Math.abs(v.buffer.duration-d)<.002));assert.ok(rare.length>=1&&rare.length<=2);for(let i=1;i<rare.length;i++)assert.ok(rare[i].startAt-rare[i-1].startAt>=150);const totalBeforeMute=cues().length;
  const beforeAmbientMute=amb.getSettings();amb.setAmbientVolume(0);hospital.advance(100);assert.equal(cues().length,totalBeforeMute);assert.equal(amb.getSettings().musicVolume,beforeAmbientMute.musicVolume);assert.equal(amb.getSettings().rainVolume,beforeAmbientMute.rainVolume);assert.equal(amb.getSettings().effectVolume,beforeAmbientMute.effectVolume);
  amb.setAmbientVolume(.43);assert.equal(JSON.parse(hospital.storage.get(storageKey)).ambientVolume,.43);amb.setPaused(true);assert.equal(amb.playAmbience('bed'),false);hospital.advance(100);assert.equal(cues().length,totalBeforeMute);amb.setPaused(false);amb.setScene('night');hospital.advance(25);assert.ok(cues().length>totalBeforeMute);amb.dispose();assertDisposed(hospital,hc);
  console.log('PASS hospital ambience: six unique waveforms, sparse random schedule, no consecutive repeats/overlap, scene gating, separate volume, pause/mute/disposal.');
  console.log('PASS verify-music: 16 distinct looping scores, gesture gate, independent persistent volumes,');
  console.log('same-scene idempotency, 20 rapid pause/resume cycles, one scheduler, mute and full disposal.');
  console.log('PASS effects: seven distinct waveforms including arrival and achievement chimes, user activation, separate volume, mute and voice cap.');
  console.log('PASS fallbacks: restricted storage, webkit AudioContext, unsupported audio, rejected resume.');
  console.log('Virtual pitched notes by scene: ' + JSON.stringify(noteCounts));
}

module.exports={makeHarness};
if(require.main===module)main().catch(error => {
  console.error('FAIL verify-music:', error.stack || error);
  process.exitCode = 1;
});
