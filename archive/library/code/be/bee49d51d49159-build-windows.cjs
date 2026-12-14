'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const root=__dirname,workspace=path.resolve(root,'../..'),out=path.dirname(root),stage=path.join(workspace,'work/windows-build-'+Date.now());
const sdk=process.env.WEBVIEW2_SDK_DIR||'C:/Program Files/Microsoft Office/root/Office16/ADDINS/Microsoft Power Query for Excel Integrated/bin';
const csc=process.env.CSC_EXE||'C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe';
const makensis=process.env.MAKENSIS_EXE||'C:/Users/USER/Documents/Codex/2026-10-17/w-y/work/electron-builder-cache/nsis-3.0.4.1/nsis-3.0.4.1-1mx3n/makensis.exe';
const libraries=['Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll'];
for(const f of [...libraries.map(x=>path.join(sdk,x)),csc,makensis])if(!fs.existsSync(f))throw Error('Missing build dependency: '+f);
fs.mkdirSync(stage,{recursive:true});const payload=path.join(stage,'game');fs.mkdirSync(payload);fs.cpSync(path.join(root,'dist'),path.join(payload,'dist'),{recursive:true});
for(const lib of libraries)fs.copyFileSync(path.join(sdk,lib),path.join(payload,lib));fs.copyFileSync(path.join(root,'desktop/icon.ico'),path.join(payload,'icon.ico'));
if(fs.existsSync(path.join(root,'THIRD-PARTY.md')))fs.copyFileSync(path.join(root,'THIRD-PARTY.md'),path.join(payload,'THIRD-PARTY.md'));
const executable=path.join(payload,'MentalBalance.exe');
cp.execFileSync(csc,['/nologo','/target:winexe','/platform:x64','/optimize+','/utf8output','/out:'+executable,'/win32icon:'+path.join(root,'desktop/icon.ico'),'/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:System.Web.Extensions.dll',...libraries.slice(0,2).map(l=>'/r:'+path.join(payload,l)),path.join(root,'desktop/Program.cs')],{stdio:'inherit'});
const destination=path.join(out,'精神配平師.exe'),script=path.join(stage,'portable.nsi');
fs.writeFileSync(script,'\ufeff'+`Unicode true
Name "精神配平師"
OutFile "${destination}"
RequestExecutionLevel user
SilentInstall silent
AutoCloseWindow true
SetCompressor /SOLID lzma
Icon "${path.join(root,'desktop/icon.ico')}"
VIProductVersion "0.4.0.0"
VIAddVersionKey /LANG=1033 "ProductName" "精神配平師"
VIAddVersionKey /LANG=1033 "FileDescription" "精神配平師 · 便攜版"
VIAddVersionKey /LANG=1033 "FileVersion" "0.4.0"
VIAddVersionKey /LANG=1033 "LegalCopyright" "Mental Balance"
!include "FileFunc.nsh"
Section
 InitPluginsDir
 SetOutPath "$PLUGINSDIR\\game"
 File /r "${payload}\\*"
 \${GetParameters} $0
 ExecWait '"$PLUGINSDIR\\game\\MentalBalance.exe" $0' $1
 SetErrorLevel $1
SectionEnd
`);cp.execFileSync(makensis,['/V2',script],{stdio:'inherit'});
const info={version:'0.4.0',platform:'win-x64',host:'WinForms / WebView2',requirements:['Windows10/11','Microsoft .NET Framework4.8','Microsoft Edge WebView2 Runtime'],output:destination,bytes:fs.statSync(destination).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex'),stage,runtimeExecutable:executable};
fs.writeFileSync(path.join(workspace,'work/last-windows-build.json'),JSON.stringify(info));fs.writeFileSync(path.join(out,'精神配平師-構建記錄.json'),JSON.stringify({...info,stage:undefined,runtimeExecutable:undefined},null,2));console.log('Built portable Windows EXE: '+destination+' ('+(info.bytes/1024/1024).toFixed(1)+' MiB)');
