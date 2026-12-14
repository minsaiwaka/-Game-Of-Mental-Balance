'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=__dirname,info=JSON.parse(fs.readFileSync(path.join(root,'../../work/last-desktop-build.json'),'utf8'));
const asar=require(process.env.ASAR_MODULE||'C:/Users/USER/Documents/Codex/2026-10-17/w-y/WeFlow/node_modules/@electron/asar/lib/asar.js'),archive=path.join(path.dirname(info.runtimeExecutable),'resources/app.asar');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');let verified=0;
function walk(folder){for(const entry of fs.readdirSync(path.join(root,folder),{withFileTypes:true})){const relative=folder+'/'+entry.name;if(entry.isDirectory())walk(relative);else{assert.equal(digest(asar.extractFile(archive,path.normalize(relative))),digest(fs.readFileSync(path.join(root,relative))),relative+' matches latest source');verified++}}}
walk('dist');walk('desktop');
const files=asar.listPackage(archive);assert.equal(files.filter(f=>/assets[\\/]medicines[\\/].*\.png$/.test(f)).length,67);
const content=fs.readFileSync(info.output);assert.equal(content.subarray(0,2).toString(),'MZ');assert.equal(crypto.createHash('sha256').update(content).digest('hex'),info.sha256);assert.equal(JSON.parse(asar.extractFile(archive,'package.json')).version,'0.5.0');
console.log('PASS desktop package: PE executable, SHA256, version0.5.0, 67 packages and all '+verified+' game/host files match. Native startup remains a separate check.');
