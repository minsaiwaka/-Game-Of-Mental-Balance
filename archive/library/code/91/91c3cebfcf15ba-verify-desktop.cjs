'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');
const root=__dirname,info=JSON.parse(fs.readFileSync(path.join(root,'work/last-desktop-build.json'),'utf8'));
const asar=require(process.env.ASAR_MODULE||require.resolve('@electron/asar')),archive=path.join(path.dirname(info.runtimeExecutable),'resources/app.asar');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');let verified=0;
function walk(folder){for(const entry of fs.readdirSync(path.join(root,folder),{withFileTypes:true})){const relative=folder+'/'+entry.name;if(entry.isDirectory())walk(relative);else{assert.equal(digest(asar.extractFile(archive,path.normalize(relative))),digest(fs.readFileSync(path.join(root,relative))),relative+' matches latest source');verified++}}}
walk('dist');walk('desktop');
const files=asar.listPackage(archive);assert.equal(files.filter(f=>/assets[\\/]medicines[\\/].*\.png$/.test(f)).length,201);
const content=fs.readFileSync(info.output);assert.equal(content.subarray(0,2).toString(),'MZ');assert.equal(crypto.createHash('sha256').update(content).digest('hex'),info.sha256);assert.equal(JSON.parse(asar.extractFile(archive,'package.json')).version,'0.11.0');
if(info.wrapper==='dotnet-framework-x64'){
 const quote=x=>"'"+x.replace(/'/g,"''")+"'",powershell=path.join(process.env.SystemRoot||'C:/Windows','System32/WindowsPowerShell/v1.0/powershell.exe');
 const code="$ErrorActionPreference='Stop';Add-Type -AssemblyName System.IO.Compression;function Hash-Stream($stream){$sha=[Security.Cryptography.SHA256]::Create();try{([BitConverter]::ToString($sha.ComputeHash($stream))).Replace('-','').ToLowerInvariant()}finally{$sha.Dispose()}};$assembly=[Reflection.Assembly]::LoadFile("+quote(info.output)+");$stream=$assembly.GetManifestResourceStream('MentalBalance.Payload');$payload=Hash-Stream $stream;$stream.Position=0;$zip=[IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Read);try{$asar=$zip.GetEntry('resources/app.asar').Open();$exe=$zip.GetEntry('精神配平師.exe').Open();try{@{payload=$payload;asar=(Hash-Stream $asar);exe=(Hash-Stream $exe);version=$assembly.GetName().Version.ToString()}|ConvertTo-Json -Compress}finally{$asar.Dispose();$exe.Dispose()}}finally{$zip.Dispose();$stream.Dispose()}";
 const embedded=JSON.parse(cp.execFileSync(powershell,['-NoProfile','-NonInteractive','-Command',code],{encoding:'utf8'}));
 assert.equal(embedded.payload,info.payloadSHA256);assert.equal(embedded.asar,digest(fs.readFileSync(archive)));assert.equal(embedded.exe,digest(fs.readFileSync(info.runtimeExecutable)));assert.equal(embedded.version,'0.11.0.0');assert.equal(content.readUInt16LE(content.readUInt32LE(0x3c)+4),0x8664);
 console.log('PASS x64 wrapper: embedded payload, Electron executable and app.asar hashes match; assembly version0.11.0.0. No game process started.');
}
console.log('PASS desktop package: PE executable, SHA256, version0.11.0,201 package images and all '+verified+' game/host files match. Native startup remains a separate check.');
