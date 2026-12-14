'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict'),{createCanvas}=require('./test-support/pixel-canvas.cjs');
const env={window:{},document:{createElement:()=>createCanvas(128,160)}};vm.createContext(env);for(const f of ['identity-art.js','id-portrait.js','clinic-face.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'dist',f),'utf8'),env);const F=env.window.ClinicFace;let n=0;function test(name,fn){fn();n++;console.log('PASS physician face: '+name)}
test('twelve successive identities and intermediate transitions are visibly different',()=>{const hashes=new Set();for(let i=0;i<12;i++){const cv=createCanvas();F.paint(cv,42,i*F.CYCLE);hashes.add(cv.hash())}assert.equal(hashes.size,12);const transitions=new Set();for(const t of [0,1600,2600,3600,4800]){const cv=createCanvas();F.paint(cv,42,t);transitions.add(cv.hash())}assert.equal(transitions.size,5)});
test('all changing pixels stay in the face region; coat, hair crown and room retain two inks',()=>{const base=createCanvas();F.paint(base,7,0);const first=base.raw(),m=F.MASK;let changed=0;for(const t of [1600,3000,5200,10400,17000]){const cv=createCanvas();F.paint(cv,7,t);const pixels=cv.raw();for(let y=0;y<160;y++)for(let x=0;x<128;x++){const at=(y*128+x)*4,v=pixels[at];assert.ok(v===0||v===255);assert.equal(pixels[at+1],v);assert.equal(pixels[at+2],v);assert.equal(pixels[at+3],255);if(x<m.x||x>=m.x+m.w||y<m.y||y>=m.y+m.h)assert.equal(pixels.readUInt32LE(at),first.readUInt32LE(at));else if(pixels[at]!==first[at])changed++}}assert.ok(changed>100)});
test('saved phase is deterministic, different seeds vary features, cache stays bounded',()=>{const a=createCanvas(),b=createCanvas(),c=createCanvas();F.paint(a,42,17400);F.paint(b,42,17400);F.paint(c,43,17400);assert.equal(a.hash(),b.hash());assert.notEqual(a.hash(),c.hash());for(let i=0;i<100;i++)F.paint(b,i,i*7000);assert.ok(F.cacheSize()<=8);const p=F.parts(42,0),q=F.parts(42,1);assert.equal(p.hair,q.hair);assert.equal(p.outfit,q.outfit);assert.equal(p.accessory,q.accessory);for(const k of ['eyes','brows','nose','mouth','face'])assert.notEqual(p[k],q[k])});
test('local identity fault can be suppressed without freezing the slow face cycle',()=>{const a=createCanvas(),b=createCanvas(),c=createCanvas();F.paint(a,42,2350,{glitch:true});F.paint(b,42,2350,{glitch:false});F.paint(c,42,7000,{glitch:false});assert.notEqual(a.hash(),b.hash());assert.notEqual(b.hash(),c.hash())});
test('the original portrait can sit on a colored room without a white rectangle',()=>{
 const paper=createCanvas(),overlay=createCanvas();
 F.paint(paper,42,2350);
 F.paint(overlay,42,2350,{transparent:true});
 const rgba=overlay.raw();
 assert.equal(rgba[3],0);
 let opaque=0,clear=0;
 for(let i=0;i<rgba.length;i+=4){
  if(rgba[i+3]===0){clear++;continue}
  opaque++;
  assert.ok(rgba[i]===0||rgba[i]===255);
  assert.equal(rgba[i],rgba[i+1]);
  assert.equal(rgba[i],rgba[i+2]);
 }
 assert.ok(opaque>2000&&clear>2000);
 assert.notEqual(overlay.hash(),paper.hash());
});
console.log('Physician face verification complete: '+n+' suites.');
