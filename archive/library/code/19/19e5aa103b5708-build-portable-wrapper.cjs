'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const literal=value=>"'"+value.replace(/'/g,"''")+"'";
function build({root,stage,target,destination}){
 const system=process.env.SystemRoot||'C:/Windows',powershell=path.join(system,'System32/WindowsPowerShell/v1.0/powershell.exe'),csc=process.env.CSC_EXE||path.join(system,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),payload=path.join(stage,'payload.zip');
 for(const file of [powershell,csc])if(!fs.existsSync(file))throw Error('Missing optional x64 wrapper tool: '+file);
 const command="$ErrorActionPreference='Stop';Add-Type -AssemblyName System.IO.Compression,System.IO.Compression.FileSystem;$root="+literal(target)+";$zip=[IO.Compression.ZipFile]::Open("+literal(payload)+",[IO.Compression.ZipArchiveMode]::Create);try{Get-ChildItem -LiteralPath $root -Recurse -File|ForEach-Object{$name=$_.FullName.Substring($root.Length+1).Replace('\\','/');[void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$_.FullName,$name,[IO.Compression.CompressionLevel]::Optimal)}}finally{$zip.Dispose()}";
 cp.execFileSync(powershell,['-NoProfile','-NonInteractive','-Command',command],{stdio:'inherit'});
 const stagedExe=path.join(stage,'portable.exe');
 cp.execFileSync(csc,['/nologo','/target:winexe','/platform:x64','/optimize+','/utf8output','/out:'+stagedExe,'/win32icon:'+path.join(stage,'icon.ico'),'/r:System.Windows.Forms.dll','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/resource:'+payload+',MentalBalance.Payload',path.join(root,'desktop/PortableLauncher.cs')],{stdio:'inherit'});
 fs.copyFileSync(stagedExe,destination);
 return{wrapper:'dotnet-framework-x64',payloadArchive:payload,payloadSHA256:crypto.createHash('sha256').update(fs.readFileSync(payload)).digest('hex')};
}
module.exports={build};
