'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'dist'),calls=[],customProperties=new Map(),events=[];
function context(){
 const own={
  getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4)}},
  drawImage(image,...args){calls.push({tag:'image',image,args})},
  rotate(angle){calls.push({tag:'rotation',angle})}
 };
 return new Proxy(own,{get:(obj,key)=>obj[key]||(()=>{})});
}
const canvas=()=>({width:96,height:96,getContext:context,toDataURL:()=> 'data:image/png;base64,stub'});
const document={createElement:canvas,documentElement:{classList:{toggle(){}},style:{setProperty:(key,value)=>customProperties.set(key,value)}}};
class Image{
 set src(value){
  assert.ok(fs.statSync(path.join(root,value)).size>10000,value);
  this.width=1846;this.height=864;
  this.actual=value;queueMicrotask(()=>this.onload());
 }
}
const window={dispatchEvent:e=>events.push(e.type)};
vm.runInNewContext(fs.readFileSync(path.join(root,'depth-art.js'),'utf8'),{window,document,Image,Event});
(async()=>{
 const art=window.DepthArt,files=[...await art.ready];
 assert.deepEqual(files,['window','clinic','junction','cabinet','clock','endings','materials']);
 assert.deepEqual(events,['depthready']);
 const windowPlate=calls.find(c=>c.image.actual==='assets/workroom/window.png');
 const cropHeight=864*.59,cropWidth=cropHeight*(744/276);
 assert.deepEqual(windowPlate.args,[(1846-cropWidth)/2,864*.20,cropWidth,cropHeight,0,0,744,276],
  'The loaded window art trims the letterbox and keeps the enlarged view proportional');
 for(const file of ['consultation','services','cupboard']){
  assert.ok(calls.some(c=>c.image.actual==='assets/workroom/'+file+'.png'),file);
 }
 const css=fs.readFileSync(path.join(root,'workroom.css'),'utf8');
 assert.match(css,/\.workstation\s*\{[^}]*grid-template-rows: 52% minmax\(0, 1fr\)/s);
 assert.match(css,/\.documents\s*\{[^}]*perspective\(1540px\) rotateX\(12deg\)/s);
 assert.match(css,/\.documents\.vacant > \.paper\s*\{\s*visibility: hidden/s);
 assert.ok(fs.statSync(path.join(root,'assets/workroom/worktop.png')).size>10000);
 for(const id of ['day','night','case','rx','tray','badge','cabinet','junction'])assert.ok(customProperties.has('--depth-'+id),id);
 const models=['spring','night','wine','worm','bone','fog'].map(id=>{
  assert.ok(art.ending(canvas(),id),id);
  return calls.at(-1).image;
 });
 assert.equal(new Set(models).size,6);
 const wheel=canvas();
 for(const minute of [540,726.25,1019,1455]){
  calls.length=0;art.clock(wheel,minute);
  assert.equal(calls[0].tag,'image','The textured shell must be painted beneath live moving hands');
  const hands=calls.filter(e=>e.tag==='rotation').map(e=>e.angle);
  assert.equal(hands.length,2);
  assert.equal(hands[0],minute*Math.PI/360);
  assert.equal(hands[1],minute*Math.PI/30);
 }
 assert.ok(fs.statSync(path.join(root,'assets/brand/mental-balance-logo.png')).size>10000);
 console.log('PASS 0.20 art: seven production inputs, four mapped surfaces, six different ending plates and raw-clock texture beneath live independent hour/minute hands.');
})().catch(error=>{console.error(error);process.exitCode=1});
