'use strict';
const fs=require('node:fs'),path=require('node:path'),Campaign=require('../dist/campaign.js');
class SaveStore{
 constructor(directory){this.directory=directory;this.file=path.join(directory,'save.json');this.backup=path.join(directory,'save.backup.json');this.pending=null;this.timer=null;this.lastChapter=null;fs.mkdirSync(directory,{recursive:true})}
 valid(value){return Boolean(value&&value.format==='mental-balance-save-v1'&&Campaign.validate(value.campaign)&&value.profile&&typeof value.profile==='object'&&value.profile.unlocked&&Array.isArray(value.profile.history))}
 read(){for(const file of [this.file,this.backup])try{const text=fs.readFileSync(file,'utf8'),value=JSON.parse(text);if(this.valid(value)){this.lastChapter=value.campaign.chapter;return text}}catch{}return null}
 queue(text){if(typeof text!=='string'||Buffer.byteLength(text)>3*1024*1024)return false;let value;try{value=JSON.parse(text)}catch{return false}if(!this.valid(value))return false;this.pending=text;if(!this.timer)this.timer=setTimeout(()=>this.flush(),200);return true}
 flush(){if(this.timer){clearTimeout(this.timer);this.timer=null}if(!this.pending)return;const text=this.pending,value=JSON.parse(text),temporary=this.file+'.tmp';if(value.campaign.chapter!==this.lastChapter&&fs.existsSync(this.file)){try{const previous=JSON.parse(fs.readFileSync(this.file,'utf8'));if(this.valid(previous))fs.copyFileSync(this.file,this.backup)}catch{}}fs.writeFileSync(temporary,text,'utf8');fs.renameSync(temporary,this.file);this.lastChapter=value.campaign.chapter;this.pending=null}
}
module.exports=SaveStore;
