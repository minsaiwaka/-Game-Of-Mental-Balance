'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=require('./test-support/game.cjs'),Hall=require('./dist/service-hall.js'),Art=require('./dist/package-art.js');
global.IdentityArt=require('./dist/identity-art.js');
const LowPoly=require('./dist/low-poly.js');
const s=G.run27(11,{live:false}),saved=G.copy(s.records);
s.phase='intro';s.chapter=23;
const original=Hall.inspect(s,'tray');
assert.ok(saved.some(r=>r.id===original.reference&&r.chapter<s.chapter));
assert.equal(Hall.echo(s).recordId,original.reference);
const copied=G.C.upgrade(G.copy(s),G.stock);
assert.equal(Hall.inspect(copied,'tray','en').reference,original.reference);
assert.equal(Hall.inspect(copied,'tray','ja').reference,original.reference);
assert.deepEqual(s.records,saved);
s.phase='playing';assert.equal(Hall.inspect(s,'speaker'),null);
const revisit=G.make(7);
const initial=Hall.inspect(revisit,'speaker','en');
revisit.chapter=15;
assert.notEqual(initial.text,Hall.inspect(revisit,'speaker','en').text);
assert.equal(initial.reference,null);
assert.equal(Hall.echo(revisit),null);

const human=global.IdentityArt.parts(789,'女'),plain=LowPoly.mesh(human),blink=LowPoly.mesh(human,true);
assert.ok(plain.length>130);
assert.ok(plain.length>blink.length);
assert.notDeepEqual(LowPoly.mesh({...human,species:'cat',breed:4}),LowPoly.mesh({...human,species:'dog',breed:4}));
const paint=(callback)=>{
 const calls=[];
 const context=new Proxy({},{
  get(o,k){return o[k]||((...values)=>calls.push([k,...values]))}
 });
 callback(context);
 return JSON.stringify(calls);
};
assert.notEqual(paint(c=>LowPoly.frame(c,human)),paint(c=>LowPoly.frame(c,human,{yaw:1.1})));
assert.ok(new Set(G.stock.map(p=>Art.material(p)[0])).size>=8);
for(const pack of G.stock){
 const image=paint(ctx=>Art.render(ctx,pack,'zh-Hant'));
 for(const label of [pack.name,pack.enLabel,pack.strengthLabel])assert.ok(image.includes(label));
}
for(const form of ['blister','capsule','carton','bottle','oral-vial'])assert.ok(G.stock.some(p=>p.form===form));
const read=file=>fs.readFileSync(path.join(__dirname,'dist',file),'utf8');
const css=read('depth.css');
assert.ok(css.includes('grid-template-rows:60px minmax(0,1fr) 46px')&&css.includes('.desk-topline{display:none}'));
for(const id of ['window','clinic','junction','cabinet'])assert.ok(fs.statSync(path.join(__dirname,'dist/assets/depth',id+'.png')).size>10000);
assert.ok(read('app.js').includes('window.PackageArt?.url(p)'));
assert.ok(read('final-night-ui.js').includes('window.PackageArt?.url(p)'));
assert.ok(read('desk-feedback.js').includes('dataset.selfSku'));
console.log('PASS depth: animated geometry, all localized color packages, preserved desk rows, safe chapter-gated story objects and real persisted final provenance.');
