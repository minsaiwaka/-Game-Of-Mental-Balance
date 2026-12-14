const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../outputs/night-window'),p=path.join(root,'dist/app.js');let s=fs.readFileSync(p,'utf8');
s=s.replace("m.form==='liquid'||m.form==='oral-liquid'||m.form==='dropper'","m.form==='liquid'||m.form==='oral-liquid'||m.form==='dropper'||m.form==='bottle'");
s=s.replace('包裝規格來源 ↗</a></div></div>','包裝規格來源 ↗</a>${p.evidenceBoundary?`<p class="package-boundary">${esc(p.evidenceBoundary)}</p>`:""}</div></div>');
s=s.replace('打开本条WHO ATC官方来源 ↗','${m.atc===\'TCM\'?\'打開產品官方資料來源 ↗\':\'打開本條WHO ATC官方來源 ↗\'}');
s=s.replaceAll('24个编写病例','32个编写病例').replaceAll('24个虚构病例','32个虚构病例').replaceAll('3夜编写关卡','4夜编写关卡').replaceAll('state.day%3===0','state.day%4===0');
s=s.replace('32种教学药柜 / ${catalog.length-32}种扩展资料。','32種基礎成分 + 3種液體劑型 + 4種中成藥 / ${catalog.length-32}種擴展成分資料。');
fs.writeFileSync(p,s);
let html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');html=html.replace('<button data-filter="其他">其他</button>','<button data-filter="其他">其他</button><button data-filter="液體">液體</button><button data-filter="中成藥">中成藥</button>');fs.writeFileSync(path.join(root,'dist/index.html'),html);
