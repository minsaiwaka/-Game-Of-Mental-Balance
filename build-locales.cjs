'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=__dirname,dist=path.join(root,'dist'),context={window:{}};
for(const f of ['npc.js','story-content.js','expanded-achievements.js'])vm.runInNewContext(fs.readFileSync(path.join(dist,f),'utf8'),context);
const names=Object.values(context.window.NPCs.POOLS).flatMap(p=>p.names),keep=[...new Set([...names,...context.window.NPCs.DOCTORS,...context.window.STORY_CONTENT.achievements.map(a=>a.title)])];
const data={version:1,defaultLocale:'zh-Hant',keep};
for(const lang of ['en','ja']){data[lang]=JSON.parse(fs.readFileSync(path.join(root,'data/locales',lang+'.json'),'utf8'));for(const[k,v]of Object.entries(data[lang]))if(typeof v!=='string'||!v.trim())throw Error('Empty translation: '+lang+' '+k)}
fs.writeFileSync(path.join(dist,'locale-data.js'),'/* Authored offline display dictionaries. See docs/LOCALIZATION.md. */\nwindow.LOCALE_DATA = '+JSON.stringify(data)+';\n');
// Package identifiers and quantities stay canonical. Asset paths are separate
// presentation fields and are included in the standalone offline bundle too.
const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(dist,'packages.js'),'utf8'),box);
for(const p of box.window.PACKAGES)p.images={en:'assets/medicines/en/'+p.id+'.png',ja:'assets/medicines/ja/'+p.id+'.png'};
fs.writeFileSync(path.join(dist,'packages.js'),'window.PACKAGES = '+JSON.stringify(box.window.PACKAGES)+';\n');
console.log('Built offline locale tables: '+Object.keys(data.en).length+' English, '+Object.keys(data.ja).length+' Japanese; '+box.window.PACKAGES.length+' package variants.');
