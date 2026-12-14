const fs=require('fs'),path=require('path'),cp=require('child_process');
const root=path.resolve('outputs/精神配平師-0.14.0'),log=path.join(root,'work/verification-0140.log');
try{const out=cp.execFileSync(process.execPath,[path.join(root,'verify-all.cjs')],{cwd:root,encoding:'utf8',windowsHide:true,maxBuffer:4*1024*1024});fs.writeFileSync(log,out);console.log(out.trim().split('\n').slice(-4).join('\n'));}catch(error){fs.writeFileSync(log,String(error.stdout||'')+'\n'+String(error.stderr||''));console.error(String(error.stderr||error.message));process.exitCode=1;}
