const fs=require('fs'),path=require('path'),vm=require('vm');
const acorn=require('C:/Users/USER/Documents/Codex/2026-10-17/w-y/WeFlow/node_modules/acorn');
const root=path.resolve('outputs/精神配平師-0.10.0'),all=new Map();
function put(s,file){if(!/[\u3400-\u9fff]/u.test(s))return;const k=s.trim();if(!k)return;if(!all.has(k))all.set(k,[]);if(!all.get(k).includes(file))all.get(k).push(file)}
function html(s,file){const text=s.replace(/<[^>]*>/g,'\n');for(const x of text.split('\n'))put(x,file);for(const m of s.matchAll(/(?:aria-label|title|placeholder|label)=["']([^"']+)["']/g))put(m[1],file)}
for(const file of ['index.html','menu.js','app.js','ui-library.js','ending-screen.js','expanded-achievements.js','final-night-ui.js','final-night.js','campaign.js','engine.js','player-profile.js','identity-art.js','id-portrait.js','npc.js','catalog.js','packages.js','cases.js','story-content.js']){
 const s=fs.readFileSync(path.join(root,'dist',file),'utf8');if(file.endsWith('.html')){html(s,file);continue}
 const ast=acorn.parse(s,{ecmaVersion:'latest'});
 function walk(n,parent){if(!n||typeof n!=='object')return;if(n.type==='Literal'&&typeof n.value==='string'){if(n.value.includes('<'))html(n.value,file);else put(n.value,file)}for(const[k,v]of Object.entries(n)){if(k==='start'||k==='end')continue;if(Array.isArray(v))v.forEach(x=>walk(x,n));else if(v&&typeof v==='object')walk(v,n)}}walk(ast);
}
// Add the on-screen educational guides, not historical regulatory metadata.
const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'dist/knowledge.js'),'utf8'),{window:w});
function strings(o){if(typeof o==='string')put(o,'learningGuides');else if(o&&typeof o==='object')Object.values(o).forEach(strings)}strings(w.KNOWLEDGE_BASE.learningGuides);
const rows=[...all].map(([zh,files],i)=>({i,zh,files}));fs.writeFileSync('work/l10n-corpus.json',JSON.stringify(rows,null,2));
for(const group of ['ui','cases','story','npc','drugs']){
 const files=group==='ui'?['index.html','menu.js','app.js','ui-library.js','ending-screen.js','expanded-achievements.js','final-night-ui.js','final-night.js','campaign.js','engine.js','player-profile.js','identity-art.js','id-portrait.js']:group==='drugs'?['catalog.js','packages.js','learningGuides']:group==='cases'?['cases.js']:group==='story'?['story-content.js']:['npc.js'];
 const subset=rows.filter(r=>r.files.some(f=>files.includes(f)));fs.writeFileSync('work/l10n-'+group+'.txt',subset.map(r=>r.i+'\t'+r.zh).join('\n'));console.log(group,subset.length);
}
