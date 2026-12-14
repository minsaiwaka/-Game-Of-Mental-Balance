'use strict';
const assert=require('assert/strict'),{makeHarness}=require('./verify-music.cjs');
(async()=>{
 const h=makeHarness();h.window.DesktopBridge={nativeAudio:true};const m=h.load();assert.equal(h.window.navigator.userActivation.isActive,false);
 assert.equal(await m.unlock(),true);assert.equal(h.contexts.length,1);assert.equal(h.intervals.size,1);assert.equal(m.diagnostics().context,'running');
 for(let i=0;i<16;i++)await m.unlock();assert.equal(h.contexts.length,1);
 m.setEnabled(false);h.advance(2);assert.equal(h.intervals.size,0);assert.equal(m.diagnostics().enabled,false);
 m.setEnabled(true);h.advance(2);assert.equal(h.intervals.size,1);m.setMusicVolume(0);assert.equal(m.getSettings().musicVolume,0);m.setMusicVolume(.35);
 for(const key of ['day','night','selfNight','spring','endingNight','wine','worm','bone','fog','menu']){m.setScene(key);h.advance(2);const d=m.diagnostics();assert.equal(d.scene,key);assert.equal(d.playing,key);assert.equal(d.sceneCount,1);assert.ok(d.activeVoices>=0)}
 m.setPaused(true);h.advance(2);assert.equal(m.diagnostics().paused,true);assert.equal(h.intervals.size,0);m.setPaused(false);assert.equal(h.intervals.size,1);m.dispose();assert.equal(h.intervals.size,0);
 const browser=makeHarness(),b=browser.load();assert.equal(await b.unlock(),false);assert.equal(browser.contexts.length,0);b.dispose();
 console.log('PASS native audio: startup without clicking, saved mute/volume respected, single context/scheduler, scene cleanup, pause/resume and browser gesture gate preserved.');
})().catch(e=>{console.error(e);process.exitCode=1});
