const fs=require('fs'),path=require('path');
const folder=path.resolve('outputs/精神配平师-中文文案审稿-0.13.0');
const file=path.join(folder,'08-人物名称与职业.md');
const m=JSON.parse(fs.readFileSync(path.join(folder,'_原文映射.json'),'utf8'));
const map=new Map(m.rows.filter(r=>r.group==='NP').map(r=>[r.id,r]));
const text=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const changed=[],notes=[],issues=[],seen=new Set();
const unquote=s=>s.split('\n').map(l=>l.replace(/^> ?/,'')).join('\n').trim();
for(const block of text.split(/^## /m).slice(1)){
 const id=block.split('\n')[0].trim(),r=map.get(id);
 if(!r||seen.has(id)){issues.push('Unexpected ID '+id);continue;}seen.add(id);
 const match=block.match(/\n原文：\n\n([\s\S]*?)\n\n修改后：\n\n([\s\S]*?)\n\n修改说明（可留空）：([\s\S]*?)(?:\n---|$)/);
 if(!match){issues.push('Unreadable block '+id);continue;}
 const original=unquote(match[1]),edited=unquote(match[2]),note=match[3].trim();
 if(edited!==r.reviewSimplified)changed.push({id,before:r.reviewSimplified,after:edited,contexts:r.contexts,references:r.references,original:r.original});
 if(note)notes.push({id,note});
 if(original!==r.reviewSimplified)issues.push('Original changed '+id);
}
console.log(JSON.stringify({file,mtime:fs.statSync(file).mtime,expected:map.size,read:seen.size,changed,notes,issues},null,2));
fs.writeFileSync(path.resolve('work/review08-diff.json'),JSON.stringify({changed,notes,issues,read:seen.size,expected:map.size},null,2));
