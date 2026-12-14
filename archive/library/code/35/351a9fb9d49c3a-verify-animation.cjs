'use strict';

// Run: node verify-animation.cjs
// Dependency-free geometry and animation checks. This is a virtual Canvas test,
// not a browser antialiasing or visual-layout screenshot test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const scenePath = path.join(__dirname, 'dist', 'scene.js');
const originalSource = fs.readFileSync(scenePath, 'utf8');
new vm.Script(originalSource, { filename: scenePath });

// Expose private helpers only inside the test VM; production source is untouched.
const exportMarker = /window\.Scene\s*=\s*\{/;
assert.match(originalSource, exportMarker, 'Scene public API marker is missing');
const testSource = originalSource.replace(exportMarker,
  'window.__animationTest={person,posture,state:()=>({' +
  'elapsed,paused,reaction:reaction?{...reaction}:null})};window.Scene={');

const {createCanvas}=require('./test-support/pixel-canvas.cjs');

function createApp(reduced = false) {
  const scene = createCanvas(744, 146);
  const portrait = createCanvas(54, 64);
  let callback, onMotionChange, now = 0, renders = 0;
  const sandbox = {
    window: {
      matchMedia(query) {
        assert.equal(query, '(prefers-reduced-motion: reduce)');
        return {
          matches: reduced,
          addEventListener(event, fn) { assert.equal(event, 'change'); onMotionChange = fn; }
        };
      }
    },
    document: {createElement:()=>createCanvas(128,160),
      getElementById(id) {
        assert.ok(id === 'scene' || id === 'portrait', 'Unexpected DOM dependency: ' + id);
        return id === 'scene' ? scene : portrait;
      }
    },
    OneBit: {
      render(target, density) {
        assert.ok(target === scene || target === portrait);
        assert.equal(density, 1, 'Final render must use OneBit.render(canvas, 1)');
        target.assertBalanced();
        renders++;
      }
    },
    requestAnimationFrame(fn) { callback = fn; }
  };
  vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/identity-art.js'),'utf8'),sandbox);sandbox.IdentityArt=sandbox.window.IdentityArt;vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/id-portrait.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/animal-portrait.js'),'utf8'),sandbox);
  vm.runInContext(testSource, sandbox, { filename: scenePath });sandbox.window.Scene.setPatient(22);
  assert.equal(typeof callback, 'function');
  callback(0); // Establish the first frame timestamp while initially paused.
  return {
    scene, portrait,identity:sandbox.IdentityArt,idPortrait:sandbox.window.IDPortrait,
    api: sandbox.window.Scene,
    internals: sandbox.window.__animationTest,
    advance(milliseconds) {
      assert.ok(milliseconds >= 0);
      const end = now + milliseconds;
      while (now < end) { now = Math.min(end, now + 50); callback(now); }
      scene.assertBalanced(); portrait.assertBalanced();
    },
    setReduced(value) {
      assert.equal(typeof onMotionChange, 'function', 'Motion preference changes are not observed');
      onMotionChange({ matches: value });
    },
    renderCount() { return renders; }
  };
}

function renderPerson(app, pose, portrait = false) {
  const canvas = createCanvas(100, 100);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 100, 100);
  app.internals.person(ctx, 50, 10, 1, 22, portrait, pose);
  canvas.assertBalanced();
  return canvas.snapshot();
}

function mirror(pixels, axisOffset = 0) {
  const result = Buffer.alloc(pixels.length, 1);
  for (let y = 0; y < 100; y++) {
    for (let x = 0; x < 100; x++) {
      const mirroredX = 99 - x + axisOffset;
      if (mirroredX >= 0 && mirroredX < 100) result[y * 100 + x] = pixels[y * 100 + mirroredX];
    }
  }
  return result;
}

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS ' + name); }

test('JavaScript parses and existing public APIs are preserved', () => {
  const app = createApp();
  for (const name of ['setPatient', 'setShift', 'pause', 'react']) assert.equal(typeof app.api[name], 'function');
  app.api.setPatient(22); app.api.setShift('夜'); app.api.setShift('日');
  assert.ok(app.renderCount() >= 5);
});

test('Four distinct front / three-quarter / profile / back-side geometries', () => {
  const app = createApp();
  const poses = [0, 1, 2, 3].map(face => renderPerson(app, { face, dir: 1 }));
  for (let a = 0; a < poses.length; a++) {
    for (let b = a + 1; b < poses.length; b++) {
      assert.ok(!poses[a].equals(poses[b]), 'Identical poses: ' + a + ', ' + b);
      for (const offset of [0, 1]) {
        assert.ok(!mirror(poses[a], offset).equals(poses[b]), 'Pose is only a mirror: ' + a + ', ' + b);
      }
    }
  }
});

test('Automatic blink, breath, sway, nod and turns occur; seeds vary timing', () => {
  const app = createApp();
  const frames = Array.from({ length: 500 }, (_, i) => app.internals.posture(22, i * 100));
  assert.ok(frames.some(p => p.blink), 'No automatic blink');
  assert.ok(frames.some(p => p.nod === 2), 'No automatic nod');
  assert.ok(frames.some(p => p.face === 2), 'No automatic profile');
  assert.ok(frames.some(p => p.face === 3), 'No automatic back-side turn');
  assert.ok(new Set(frames.map(p => p.breath)).size > 1, 'Breathing is static');
  assert.ok(new Set(frames.map(p => p.sway)).size > 1, 'Sway is static');
  const other = frames.map((_, i) => app.internals.posture(23, i * 100));
  assert.notEqual(JSON.stringify(frames), JSON.stringify(other), 'Patient timing is identical');
  const neutral = renderPerson(app, {});
  for (const pose of [{ blink: true }, { breath: -1 }, { sway: 1 }]) {
    assert.ok(!neutral.equals(renderPerson(app, pose)), 'Pose has no visible pixel effect: ' + JSON.stringify(pose));
  }
});

test('react(nod) peaks, returns to rest, and completes at 1000 ms', () => {
  const app = createApp(); app.api.pause(false);
  assert.equal(app.api.react('nod'), true);
  assert.equal(app.internals.state().reaction.duration, 1000);
  app.advance(500);
  assert.equal(app.internals.posture(0, app.internals.state().elapsed, true).nod, 3);
  app.advance(499); assert.equal(app.internals.state().reaction.kind, 'nod');
  app.advance(1); assert.equal(app.internals.state().reaction, null);
  assert.equal(app.internals.posture(0, 1000, true).nod, app.internals.posture(0,1000,false).nod);
});

test('react(turn) reaches the back-side view and completes at 2200 ms', () => {
  const app = createApp(); app.api.pause(false);
  assert.equal(app.api.react('turn'), true);
  assert.equal(app.internals.state().reaction.duration, 2200);
  app.advance(1100);
  assert.equal(app.internals.posture(0, app.internals.state().elapsed, true).face, 3);
  app.advance(1099); assert.equal(app.internals.state().reaction.kind, 'turn');
  app.advance(1); assert.equal(app.internals.state().reaction, null);
  assert.equal(app.internals.posture(0, 2200, true).face, 0);
});

test('pause(true) freezes the canvas and action clock, then resumes correctly', () => {
  const app = createApp(); app.api.pause(false); app.api.react('nod'); app.advance(400);
  app.api.pause(true);
  const frozen = app.scene.hash(), elapsed = app.internals.state().elapsed;
  app.advance(2000);
  assert.equal(app.scene.hash(), frozen);
  assert.equal(app.internals.state().elapsed, elapsed);
  assert.equal(app.api.react('turn'), false, 'Paused reactions must not change the scene');
  assert.equal(app.scene.hash(), frozen);
  app.api.pause(false); app.advance(600);
  assert.equal(app.internals.state().elapsed, 1000);
  // Resume changes the paint cadence; expired reactions clear on the next
  // 100 ms draw, while their animation clock has already reached its end.
  app.advance(100);
  assert.equal(app.internals.state().reaction, null);
});

test('Portrait stays static and frontal during nods and turns', () => {
  const app = createApp(); app.api.setPatient(22);
  const before = app.portrait.hash();
  app.api.pause(false); app.api.react('nod'); app.advance(1100);
  app.api.react('turn'); app.advance(2300);
  assert.equal(app.portrait.hash(), before);
  assert.ok(renderPerson(app, {}, true).equals(renderPerson(app,
    { face: 3, dir: -1, sway: 3, breath: -1, nod: 2, blink: true }, true)));
});

test('Reduced-motion retains slow head bob and blinks while suppressing large motion', () => {
  const app = createApp(true); app.api.pause(false);
  const before = app.scene.hash(); app.advance(5000);
  assert.equal(app.internals.state().elapsed, 5000);
  const frames=Array.from({length:150},(_,i)=>app.internals.posture(22,i*100));
  assert.ok(frames.some(p=>p.blink));assert.ok(frames.some(p=>!p.blink));
  assert.ok(new Set(frames.map(p=>p.nod)).size>1);assert.ok(frames.every(p=>Math.abs(p.nod)<=1&&p.sway===0&&p.breath===0&&p.face===0));
  assert.equal(app.api.react('nod'), true);
  assert.equal(app.api.react('turn'), false);
  assert.notEqual(app.scene.hash(),before);
});

test('Live motion preference changes suppress turns without freezing character life', () => {
  const app = createApp(); app.api.pause(false); app.api.react('turn'); app.advance(500);
  app.setReduced(true);
  assert.equal(app.internals.state().reaction, null);
  const before = app.scene.hash(), elapsed = app.internals.state().elapsed;
  app.advance(2000);
  assert.equal(app.internals.state().elapsed, elapsed+2000);
  assert.equal(app.internals.posture(22,2500).face,0);
  assert.equal(app.api.react('nod'), true);
  app.setReduced(false); app.advance(200);
  assert.equal(app.internals.state().elapsed, elapsed + 2200);
  assert.equal(app.api.react('nod'), true);
});

test('Unknown reactions are ignored without changing state', () => {
  const app = createApp(); app.api.pause(false);
  assert.equal(app.api.react('unknown'), false);
  assert.equal(app.internals.state().reaction, null);
});

test('All 256 appearance presets have different static portrait pixels',()=>{
 const app=createApp(),hashes=new Set(),gallery=[];
 for(let i=0;i<256;i++){const cv=createCanvas(54,64),c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,54,64);app.internals.person(c,27,7,.78,i,true,{});const pixels=cv.snapshot(),hash=crypto.createHash('sha256').update(pixels).digest('hex');assert.ok(!hashes.has(hash),'Repeated appearance '+i);hashes.add(hash);if(process.argv.includes('--gallery'))gallery.push({id:i,pixels:[...pixels]})}
 assert.equal(hashes.size,256);if(gallery.length)fs.writeFileSync(path.join(__dirname,'work/portrait-gallery.json'),JSON.stringify(gallery));
});
test('256 actual dossier portraits remain distinct after display-size rasterization',()=>{const app=createApp(),seen=new Set();for(let n=0;n<256;n++){const cv=createCanvas(54,64);app.api.drawPortrait(cv,n);assert.ok(!seen.has(cv.hash()),'Repeated dossier '+n);seen.add(cv.hash())}assert.equal(seen.size,256)});
test('empty handover window contains no people and motion resumes on patient arrival',()=>{const app=createApp();const occupied=app.scene.hash();app.api.setPresent(false);const vacant=app.scene.hash();assert.notEqual(occupied,vacant);app.api.setPresent(true);assert.equal(app.scene.hash(),occupied)});
test('all eight human components have distinct rendered choices; employee gender is visible',()=>{const app=createApp(),base={gender:0,hair:0,eyes:0,nose:0,mouth:0,face:0,accessory:0};for(const field of app.identity.FIELDS){const hashes=new Set();for(let n=0;n<app.identity.NAMES[field].length;n++){const cv=createCanvas(128,160);app.idPortrait.paint(cv,{...base,[field]:n});hashes.add(cv.hash())}assert.equal(hashes.size,app.identity.NAMES[field].length,field)}const m=createCanvas(128,160),f=createCanvas(128,160);app.idPortrait.paint(m,base);app.idPortrait.paint(f,{...base,gender:1});assert.notEqual(m.hash(),f.hash());assert.equal(app.identity.valid({...base,eyes:12}),false)});
console.log('\n' + passed + ' animation checks passed. No production files modified.');
