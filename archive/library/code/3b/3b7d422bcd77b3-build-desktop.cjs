'use strict';
// Uses installed build tools only; never downloads a runtime during packaging.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),os=require('node:os');
const root=__dirname,workspace=root,output=path.join(root,'release-assets');
fs.mkdirSync(output,{recursive:true});
const moduleRoot=name=>path.dirname(require.resolve(name+'/package.json'));
const runtime=process.env.ELECTRON_DIST||path.join(moduleRoot('electron'),'dist');
const asarModule=process.env.ASAR_MODULE||require.resolve('@electron/asar');
const rcedit=process.env.RCEDIT_EXE||path.join(moduleRoot('electron-winstaller'),'vendor/rcedit.exe');
const makensis=process.env.MAKENSIS_EXE||path.join(root,'tools/nsis/makensis.exe');
const wrapper=process.env.PORTABLE_WRAPPER||'dotnet';if(!['nsis','dotnet'].includes(wrapper))throw Error('Unknown PORTABLE_WRAPPER.');
for(const file of [path.join(runtime,'electron.exe'),asarModule,rcedit,...(wrapper==='nsis'?[makensis]:[]),path.join(root,'desktop/icon.ico')])if(!fs.existsSync(file))throw Error('Missing build dependency: '+file);
function copyTree(source,destination,skip=()=>false){fs.mkdirSync(destination,{recursive:true});for(const item of fs.readdirSync(source,{withFileTypes:true})){const from=path.join(source,item.name),to=path.join(destination,item.name);if(skip(from))continue;if(item.isDirectory())copyTree(from,to,skip);else fs.copyFileSync(from,to)}}
const stage=path.join(process.env.BUILD_WORK_DIR||os.tmpdir(),'mental-balance-build-'+Date.now()),app=path.join(stage,'app'),target=path.join(stage,'runtime'),exeName='精神配平師.exe';
fs.mkdirSync(stage,{recursive:true});fs.mkdirSync(app);copyTree(runtime,target,p=>p.endsWith('default_app.asar'));
for(const folder of ['dist','desktop'])copyTree(path.join(root,folder),path.join(app,folder));
const metadata=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));metadata.scripts={};fs.writeFileSync(path.join(app,'package.json'),JSON.stringify(metadata));
async function build(){
 const archiveStream=await require(asarModule).createPackage(app,path.join(target,'resources/app.asar'));
 if(archiveStream?.once&&!archiveStream.closed)await new Promise((resolve,reject)=>{archiveStream.once('close',resolve);archiveStream.once('error',reject)});
 const exe=path.join(target,exeName),temporaryExe=path.join(target,'electron.exe');
 const stagedIcon=path.join(stage,'icon.ico');fs.copyFileSync(path.join(root,'desktop/icon.ico'),stagedIcon);
 cp.execFileSync(rcedit,[temporaryExe,'--set-icon',stagedIcon,'--set-file-version','0.23.0.0','--set-product-version','0.23.0.0','--set-version-string','ProductName','精神配平師','--set-version-string','FileDescription','精神配平師 · 07號窗口','--set-version-string','CompanyName','Mental Balance','--set-version-string','OriginalFilename',exeName],{stdio:'inherit'});
 fs.renameSync(temporaryExe,exe);
 const destination=process.env.DESKTOP_OUTPUT?path.resolve(process.env.DESKTOP_OUTPUT):path.join(output,'精神配平師-0.23.0.exe'),script=path.join(stage,'portable.nsi');
 const nsi=`Unicode true
Name "精神配平師"
OutFile "${destination}"
RequestExecutionLevel user
SilentInstall silent
AutoCloseWindow true
SetCompressor /SOLID zlib
Icon "${path.join(root,'desktop/icon.ico')}"
VIProductVersion "0.23.0.0"
VIAddVersionKey /LANG=1033 "ProductName" "精神配平師"
VIAddVersionKey /LANG=1033 "FileDescription" "精神配平師 · 便攜版"
VIAddVersionKey /LANG=1033 "FileVersion" "0.23.0"
VIAddVersionKey /LANG=1033 "ProductVersion" "0.23.0"
VIAddVersionKey /LANG=1033 "LegalCopyright" "Mental Balance"
!include "FileFunc.nsh"
Section
 InitPluginsDir
 SetOutPath "$PLUGINSDIR\\game"
 File /r "${target}\\*"
 \${GetParameters} $0
 ExecWait '"$PLUGINSDIR\\game\\${exeName}" $0' $1
 SetErrorLevel $1
SectionEnd
`;
 let wrapperInfo={wrapper:'nsis'};if(wrapper==='dotnet')wrapperInfo=require('./build-portable-wrapper.cjs').build({root,stage,target,destination});else{fs.writeFileSync(script,'\ufeff'+nsi);cp.execFileSync(makensis,['/V2',script],{stdio:'inherit'})}
 const info={version:metadata.version,output:destination,bytes:fs.statSync(destination).size,stage,runtimeExecutable:exe,...wrapperInfo,sha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(destination)).digest('hex')};
 fs.writeFileSync(path.join(output,'精神配平師-構建記錄.json'),JSON.stringify({version:info.version,platform:'win-x64',host:'Electron'+fs.readFileSync(path.join(runtime,'version'),'utf8').trim(),wrapper:info.wrapper,requirements:wrapper==='dotnet'?['Windows10/11 x64','.NET Framework4.5+ (Windows10/11 normally includes4.8)']:['Windows10/11 x64'],bytes:info.bytes,sha256:info.sha256,desktopStartupVerification:'pending'},null,2));fs.mkdirSync(path.join(workspace,'work'),{recursive:true});fs.writeFileSync(path.join(workspace,'work/last-desktop-build.json'),JSON.stringify(info));
 console.log('Built Windows portable EXE: '+destination+' ('+(info.bytes/1024/1024).toFixed(1)+' MiB)');
}
build().catch(e=>{console.error(e);process.exitCode=1});
