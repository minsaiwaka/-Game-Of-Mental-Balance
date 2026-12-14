'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../outputs/精神配平師-0.13.0');
function edit(file,old,next){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');if(!s.includes(old))throw Error(file+' missing '+old.slice(0,40));fs.writeFileSync(p,s.replace(old,next))}
edit('verify-prescription-signature.cjs',"classList:{toggle(){}},getContext", "classList:{toggle(){}},setAttribute(){},removeAttribute(){},getContext");
edit('verify-prescription-signature.cjs',"const env={C:G.C", "const env={window:{},patientMark:value=>UI.esc(value),C:G.C");
edit('dist/localization.js',"const protectedNames=new Set(source.keep||[]),cache=new Map();", "const protectedNames=new Set(source.keep||[]),cache=new Map();let namePattern=null;");
edit('dist/localization.js',"if(root.PatientNames){const namePattern=new RegExp", "if(root.PatientNames){namePattern=namePattern||new RegExp");
edit('dist/shift-design.js',"const dictionaries={en:{},ja:{}}", "const dictionaries={en:{'問詢':'Enquire','窗口記錄':'Window record','返回工作臺 →':'Return to desk →'},ja:{'問詢':'確認','窗口記錄':'窓口記録','返回工作臺 →':'作業台へ戻る →'}}");
