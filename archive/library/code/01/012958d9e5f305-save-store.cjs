'use strict';
const fs=require('node:fs'),path=require('node:path'),Campaign=require('../dist/campaign.js'),Slots=require('../dist/save-slots.js');
class SaveStore{
 constructor(directory){this.directory=directory;this.file=path.join(directory,'save.json');this.backup=path.join(directory,'save.backup.json');this.pending=null;this.timer=null;this.lastChapter=null;fs.mkdirSync(directory,{recursive:true})}
 valid(value){return Slots.valid(value)||Slots.validLegacy(value)||Boolean(value&&value.format==='mental-balance-save-v1'&&Campaign.validate(value.campaign)&&Slots.validProfile(value.profile))}
 checkpoint(value){return value.format===Slots.FORMAT?value.activeSlot+':'+value.slots.map(s=>s?s.campaign.seed+'/'+s.campaign.chapter+'/'+(s.snapshotRevision||0):'empty').join('|'):'legacy:'+value.campaign.chapter}
 read(){for(const file of [this.file,this.backup])try{const text=fs.readFileSync(file,'utf8'),value=JSON.parse(text);if(this.valid(value)){this.lastChapter=this.checkpoint(value);return text}}catch{}return null}
 queue(text){if(typeof text!=='string'||Buffer.byteLength(text)>Slots.MAX_BYTES)return false;let value;try{value=JSON.parse(text)}catch{return false}if(!this.valid(value))return false;this.pending=text;if(!this.timer)this.timer=setTimeout(()=>this.flush(),200);return true}
 flush(){if(this.timer){clearTimeout(this.timer);this.timer=null}if(!this.pending)return;const text=this.pending,value=JSON.parse(text),temporary=this.file+'.tmp',checkpoint=this.checkpoint(value);if(checkpoint!==this.lastChapter&&fs.existsSync(this.file)){try{const previous=JSON.parse(fs.readFileSync(this.file,'utf8'));if(this.valid(previous))fs.copyFileSync(this.file,this.backup)}catch{}}fs.writeFileSync(temporary,text,'utf8');fs.renameSync(temporary,this.file);this.lastChapter=checkpoint;this.pending=null}
}
module.exports=SaveStore;
