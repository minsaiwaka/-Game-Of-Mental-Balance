const fs=require('fs'),path=require('path'),cp=require('child_process');
const folder=__dirname,original=fs.readFileSync(path.join(folder,'create-native0130-qa.cjs'),'utf8');
const script=original.replaceAll("'desktop0130-qa'","'review-copy-qa'").replaceAll("'desktop0130-temp'","'review-copy-temp'");
fs.writeFileSync(path.join(folder,'create-reviewed-qa.cjs'),script);
cp.execFileSync(process.execPath,[path.join(folder,'create-reviewed-qa.cjs')],{stdio:'inherit',windowsHide:true});
const helper=fs.readFileSync(path.join(folder,'Native0130QA.cs'),'utf8').replaceAll('class Native0130QA','class ReviewedCopyQA').replace('outputs\\精神配平師-0.13.0\\release-assets\\精神配平師-0.13.0.exe','outputs\\精神配平師-文案修訂版-20261021.exe').replaceAll('desktop0130-qa','review-copy-qa').replaceAll('desktop0130-temp','review-copy-temp').replaceAll('desktop0130-exit','review-copy-exit').replaceAll('desktop0130-launch-error','review-copy-launch-error');
fs.writeFileSync(path.join(folder,'ReviewedCopyQA.cs'),helper);
cp.execFileSync('C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe',['/nologo','/target:winexe','/platform:x64','/optimize+','/out:'+path.join(folder,'ReviewedCopyQA.exe'),path.join(folder,'ReviewedCopyQA.cs')],{stdio:'inherit',windowsHide:true});
console.log('Prepared isolated native QA helper and ten scene snapshots.');
