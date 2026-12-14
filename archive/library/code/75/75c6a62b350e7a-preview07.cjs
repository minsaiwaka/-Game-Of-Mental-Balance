'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.resolve(__dirname,'../outputs/精神配平師-0.7'),{createCanvas}=require(path.join(root,'test-support/pixel-canvas.cjs'));
const scene=createCanvas(2232,438),dossier=createCanvas(128,160),box={window:{matchMedia:()=>({matches:true,addEventListener(){}})},document:{createElement:()=>createCanvas(128,160),getElementById:id=>id==='scene'?scene:dossier},requestAnimationFrame(){}};vm.createContext(box);
for(const file of ['one-bit.js','identity-art.js','id-portrait.js','animal-portrait.js','scene.js']){vm.runInContext(fs.readFileSync(path.join(root,'dist',file),'utf8'),box);if(file==='one-bit.js')box.OneBit=box.window.OneBit;if(file==='identity-art.js')box.IdentityArt=box.window.IdentityArt}
const encode=cv=>({width:cv.width,height:cv.height,pixels:cv.raw().toString('base64')});
box.window.Scene.setPatient(38);box.window.Scene.setShift('夜');const data={scene:encode(scene),dossier:encode(dossier),humans:[],cats:[],dogs:[],choices:{}};
for(let n=0;n<8;n++){const p=box.IdentityArt.parts(13+n*23,n%2?'女':'男'),cv=createCanvas(128,160);box.window.IDPortrait.paint(cv,p);data.humans.push({name:(n%2?'女':'男')+' / '+box.IdentityArt.NAMES.hair[p.hair],...encode(cv)})}
for(const [species,key]of [['cat','cats'],['dog','dogs']])for(let n=0;n<12;n++){const cv=createCanvas(128,160);box.window.IDPortrait.paint(cv,{species,breed:n});data[key].push({name:box.IdentityArt.BREEDS[species][n],...encode(cv)})}
for(const field of box.IdentityArt.FIELDS){data.choices[field]=[];for(let i=0;i<box.IdentityArt.NAMES[field].length;i++){const cv=createCanvas(128,160);box.window.IDPortrait.paint(cv,{gender:0,hair:0,eyes:0,brows:0,nose:0,mouth:0,face:0,accessory:0,outfit:0,[field]:i});data.choices[field].push({name:box.IdentityArt.NAMES[field][i],...encode(cv)})}}
fs.writeFileSync(path.join(__dirname,'preview07.json'),JSON.stringify(data));
console.log('Exported production drawing calls:window,dossier,8 humans,24 breeds,96 component variants.');
