const fs=require('fs'),vm=require('vm'),path=require('path');const dir=path.resolve('outputs/精神配平師-0.10.0/dist'),box={window:{}};
for(const f of ['locale-data.js','localization.js','catalog.js','packages.js','cases.js','story-content.js','expanded-achievements.js'])vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),box);
const L=box.window.L10n,miss=new Map();function check(s,group){if(!s)return;const t=L.text(s,'en');if(/[\u3400-\u9fff]/u.test(t)&&!box.window.LOCALE_DATA.keep.includes(s))miss.set(s,{group,t})}
for(const c of box.window.CASES)for(const k of ['diagnosis','allergy','extra','story','quote','note','reply','thanks','chiefComplaint','presentIllness'])check(c[k],k);
for(const p of box.window.PACKAGES)for(const k of ['name','strengthLabel','category','unit','evidenceBoundary'])check(p[k],k);
const T=box.window.STORY_CONTENT;for(const k of ['negative','positive','timeout'])for(const x of T[k])for(const f of ['title','text'])check(x[f],k);
for(const e of Object.values(T.endings)){check(e.title,'ending');check(e.subtitle,'ending');e.paragraphs.forEach(s=>check(s,'ending'))}for(const a of T.achievements)check(a.description,'achievement');T.shiftNotes.forEach(s=>check(s,'shift'));
fs.writeFileSync('work/l10n-missing.json',JSON.stringify([...miss],null,2));console.log('Remaining English Han:',miss.size);for(const[s,{group,t}]of miss)console.log(group+'\t'+s+'\t=> '+t);
