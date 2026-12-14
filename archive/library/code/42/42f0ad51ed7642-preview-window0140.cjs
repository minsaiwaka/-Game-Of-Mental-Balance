const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve('outputs/精神配平師-0.14.0'),{createCanvas}=require(path.join(root,'test-support/pixel-canvas.cjs'));
const scene=createCanvas(744,146),portrait=createCanvas(128,160),window={matchMedia:()=>({matches:false,addEventListener(){}})};
const box={window,document:{createElement:()=>createCanvas(128,160),getElementById:id=>id==='scene'?scene:portrait},OneBit:{render(){}},requestAnimationFrame(){}};
for(const file of ['identity-art.js','id-portrait.js','animal-portrait.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'dist',file),'utf8'),box);
box.IdentityArt=window.IdentityArt;vm.runInNewContext(fs.readFileSync(path.join(root,'dist/scene.js'),'utf8'),box);
const out=path.join(root,'work/window-preview');fs.mkdirSync(out,{recursive:true});
for(const [label,shift]of [['day','日'],['night','夜']]){window.Scene.setPatient(278);window.Scene.setShift(shift);const data=scene.snapshot();fs.writeFileSync(path.join(out,label+'.pgm'),Buffer.concat([Buffer.from('P5\n'+scene.width+' '+scene.height+'\n255\n'),Buffer.from(Array.from(data,v=>v?255:0))]));}
console.log(out);
