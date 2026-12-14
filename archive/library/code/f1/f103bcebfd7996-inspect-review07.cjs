const fs=require('fs'),path=require('path');
const group=process.argv[2]||'UI',stems={MX:'01-主线与交班文书',CA:'02-患者病例与自述',RV:'03-七日回访与超时',FN:'04-终夜会诊',ED:'05-结局文本',AC:'06-成就与历史记录',UI:'07-界面手册与提示',NP:'08-人物名称与职业'},stem=stems[group];
const folder=path.resolve('outputs/精神配平师-中文文案审稿-0.13.0'),file=path.join(folder,stem+'.md');
const manifest=JSON.parse(fs.readFileSync(path.join(folder,'_原文映射.json'),'utf8'));
const map=new Map(manifest.rows.filter(r=>r.group===group).map(r=>[r.id,r]));
const text=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),changed=[],notes=[],issues=[],seen=new Set();
const unquote=s=>s.split('\n').map(l=>l.replace(/^> ?/,'')).join('\n').trim();
for(const block of text.split(/^## /m).slice(1)){
 const id=block.split('\n')[0].trim(),r=map.get(id);
 if(!r||seen.has(id)){issues.push('Unexpected ID '+id);continue;}seen.add(id);
 const pair=block.match(/\n原文：\n\n([\s\S]*?)\n\n修改后：\n\n([\s\S]*?)\n\n修改说明（可留空）：([\s\S]*?)(?:\n---|$)/);
 if(!pair){issues.push('Unreadable block '+id);continue;}
 const original=unquote(pair[1]),edited=unquote(pair[2]),note=pair[3].trim();
 if(edited!==r.reviewSimplified)changed.push({...r,before:r.reviewSimplified,after:edited});
 if(note)notes.push({id,note});if(original!==r.reviewSimplified)issues.push('Original changed '+id);
}
const result={file,expected:map.size,read:seen.size,changed,notes,issues};
fs.writeFileSync(path.resolve('work/review'+stem.slice(0,2)+'-diff.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,changed:changed.map(r=>({id:r.id,before:r.before,after:r.after,contexts:r.contexts,references:r.references}))},null,2));
