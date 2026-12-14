const fs=require('fs'),path=require('path');
const root=path.resolve('outputs/精神配平师-中文文案审稿-0.13.0');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'_原文映射.json'),'utf8'));
const rows=manifest.rows||manifest.entries;
console.log('Manifest keys',Object.keys(manifest));
console.log('Rows',rows.length);
for(const [name,re] of [['kana',/[\u3040-\u30ff]/],['markup',/[<>]|class=|id=|aria-label=|data-step=/]]) {
 const found=rows.filter(r=>re.test(r.reviewText||r.original));
 console.log(name,found.length,JSON.stringify(found.slice(0,20).map(r=>({id:r.id,text:r.reviewText||r.original}))));
}
