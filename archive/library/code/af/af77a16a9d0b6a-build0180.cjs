const fs=require('fs'),path=require('path'),cp=require('child_process');
const task=path.resolve(__dirname,'..'),root=path.join(task,'outputs/精神配平師-0.18.0'),toolchain='C:/Users/USER/Documents/Codex/2026-10-17/w-y/WeFlow/node_modules';
const env={...process.env,ELECTRON_DIST:path.join(toolchain,'electron/dist'),ASAR_MODULE:path.join(toolchain,'@electron/asar/lib/asar.js'),RCEDIT_EXE:path.join(toolchain,'electron-winstaller/vendor/rcedit.exe'),BUILD_WORK_DIR:path.join(task,'work/desktop0180-stage'),PORTABLE_WRAPPER:'dotnet',DESKTOP_OUTPUT:path.join(root,'release-assets/精神配平師-0.18.0-final.exe')};
cp.execFileSync(process.execPath,[path.join(root,'build-desktop.cjs')],{cwd:root,env,stdio:'inherit',windowsHide:true});
cp.execFileSync(process.execPath,[path.join(root,'verify-desktop.cjs')],{cwd:root,env,stdio:'inherit',windowsHide:true});
const info=JSON.parse(fs.readFileSync(path.join(root,'work/last-desktop-build.json'),'utf8')),delivery=path.join(task,'outputs/精神配平師-0.18.0.exe');fs.copyFileSync(info.output,delivery);
fs.writeFileSync(path.join(task,'work/build0180-result.json'),JSON.stringify({...info,delivery,acceptedCopyEdits:44,features:['07-C document comparison','document-linked story rewrite','partial original follow-up filing','shorter interactive onboarding']},null,2));console.log('Deliverable: '+delivery);
