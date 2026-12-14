const fs=require('fs'),path=require('path'),cp=require('child_process'),assert=require('assert/strict');
const task=path.resolve(__dirname,'..'),info=JSON.parse(fs.readFileSync(path.join(__dirname,'review-delivery-build.json'),'utf8'));
const output=path.join(__dirname,'review-copy-native-verification.json');
const directory=path.join(__dirname,'review-copy-hidden-qa'),temp=path.join(__dirname,'review-copy-hidden-temp');
for(const folder of [directory,temp])fs.mkdirSync(folder,{recursive:true});
const env={...process.env,MENTAL_BALANCE_QA_DATA:directory,MENTAL_BALANCE_QA_OUTPUT:output,TEMP:temp,TMP:temp};
const started=new Date().toISOString();
try{cp.execFileSync(info.delivery,['--verify'],{cwd:task,env,windowsHide:true,timeout:45000,stdio:'pipe'});}catch(error){fs.writeFileSync(path.join(__dirname,'review-copy-native-error.json'),JSON.stringify({started,message:error.message,status:error.status,code:error.code,stdout:String(error.stdout||''),stderr:String(error.stderr||'')},null,2));if(!fs.existsSync(output))throw error;}
assert.ok(fs.existsSync(output),'No native renderer readiness result');const result=JSON.parse(fs.readFileSync(output,'utf8'));console.log(JSON.stringify(result));assert.equal(result.status,'passed');
