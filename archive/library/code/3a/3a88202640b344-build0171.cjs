const fs=require('fs'),path=require('path'),cp=require('child_process');
const task=path.resolve(__dirname,'..'),root=path.join(task,'outputs/精神配平師-0.17.1'),toolchain='C:/Users/USER/Documents/Codex/2026-10-17/w-y/WeFlow/node_modules';
const env={...process.env,ELECTRON_DIST:path.join(toolchain,'electron/dist'),ASAR_MODULE:path.join(toolchain,'@electron/asar/lib/asar.js'),RCEDIT_EXE:path.join(toolchain,'electron-winstaller/vendor/rcedit.exe'),BUILD_WORK_DIR:path.join(task,'work/desktop0171-stage'),PORTABLE_WRAPPER:'dotnet',DESKTOP_OUTPUT:path.join(root,'release-assets/精神配平師-0.17.1-final.exe')};
cp.execFileSync(process.execPath,[path.join(root,'build-desktop.cjs')],{cwd:root,env,stdio:'inherit',windowsHide:true});
cp.execFileSync(process.execPath,[path.join(root,'verify-desktop.cjs')],{cwd:root,env,stdio:'inherit',windowsHide:true});
const info=JSON.parse(fs.readFileSync(path.join(root,'work/last-desktop-build.json'),'utf8')),delivery=path.join(task,'outputs/精神配平師-0.17.1.exe');fs.copyFileSync(info.output,delivery);
fs.writeFileSync(path.join(task,'work/build0171-result.json'),JSON.stringify({...info,delivery,acceptedCopyEdits:44,features:['pixel scales game emblem','loose medicines on left pan','brain on right pan','multiresolution Windows icon']},null,2));console.log('Deliverable: '+delivery);
