const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve('outputs/精神配平師-0.13.0'),b={window:{}};for(const f of ['narrative-content.js','narrative-continuation.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'dist',f),'utf8'),b);
const d=b.window.NarrativeContent;
if(process.argv[2]==='documents')for(const[id,doc]of Object.entries(d.documents))console.log(JSON.stringify({id,title:doc.title['zh-Hant'],source:doc.source['zh-Hant'],paragraphs:(doc.text||[]).map(p=>p['zh-Hant'])}));
else for(const e of Object.values(d.events))console.log(JSON.stringify({id:e.id,title:e.title['zh-Hant'],pages:e.pages.map(p=>p.variant?{variant:p.variant,options:Object.fromEntries(Object.entries(p.options).map(([k,v])=>[k,v.text?.['zh-Hant']]))}:p.text?.['zh-Hant']),documents:e.documents,choices:e.choices?.map(c=>c.kind)}));
