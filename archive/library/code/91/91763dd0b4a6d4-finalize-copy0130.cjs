const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve('outputs/精神配平师-中文文案审稿-0.13.0');
const manifestPath=path.join(root,'_原文映射.json');
const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const expected=new Map(manifest.rows.map(r=>[r.id,r]));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const seen=new Set();
for(const file of fs.readdirSync(root).filter(f=>/^0[1-8]-.*\.md$/.test(f))){
 const text=fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
 if(/[\u3040-\u30ff]/.test(text)||/class=|aria-label=|data-step=|<\/?(?:div|span|button)/.test(text))throw Error('Unclean text '+file);
 for(const chunk of text.split(/^## /m).slice(1)){
  const id=chunk.split('\n')[0].trim(),row=expected.get(id);
  if(!row||seen.has(id))throw Error('Unexpected or duplicate ID '+id);
  const pair=chunk.match(/\n原文：\n\n([\s\S]*?)\n\n修改后：\n\n([\s\S]*?)\n\n修改说明（可留空）：/);
  if(!pair||!pair[1].trim()||pair[1]!==pair[2])throw Error('Invalid editable block '+id);
  row.reviewSimplified=pair[1].split('\n').map(l=>l.replace(/^> ?/,'')).join('\n');
  if(hash(row.original)!==row.originalHash)throw Error('Raw original changed '+id);
  seen.add(id);
 }
}
if(seen.size!==manifest.rows.length)throw Error('Entry count mismatch');
for(const [file,expectedHash]of Object.entries(manifest.files))if(hash(fs.readFileSync(path.resolve('outputs/精神配平師-0.13.0',file)))!==expectedHash)throw Error('Source changed '+file);
const main=manifest.rows.find(r=>r.id==='MX-0002').reviewSimplified;
if(!main.includes('铁槽')||main.includes('鐵槽'))throw Error('Simplification failed');
manifest.reviewStatus='Simplified Chinese, checked, awaiting author edits';
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2));
const guide=path.join(root,'00-阅读与修改说明.md');
fs.writeFileSync(guide,fs.readFileSync(guide,'utf8').replace('所有审稿正文将转换为简体。','所有审稿正文已统一为简体。'));
console.log(JSON.stringify({checked:seen.size,markdownFiles:9,rawOriginalsPreserved:true,sourceFilesVerified:Object.keys(manifest.files).length}));
