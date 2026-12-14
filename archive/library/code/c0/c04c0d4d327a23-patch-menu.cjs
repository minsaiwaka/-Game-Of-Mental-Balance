const fs=require('node:fs'),path=require('node:path');const p=path.join(__dirname,'../outputs/night-window/dist/app.js');let s=fs.readFileSync(p,'utf8');
s=s.replace("Scene.setPatient(parseInt(c.id.slice(1),10)-1)","Scene.setPatient(c.avatar??parseInt(c.id.slice(1),10)-1)");
s=s.replace("`${c.gender} / ${c.age}岁 / ${c.visit}`","`${c.gender} / ${c.age}岁 / ${c.visit} / ${c.region||''}`");
const start=s.indexOf(' refresh();\n if(state.index>=8)');if(start<0)throw Error('Startup marker absent');
s=s.slice(0,start)+` window.NightGame={start(){if(state.index>=8)showSummary();else refresh()},hasProgress(){return state.records.length>0},records:showRecords,open,close,notify};\n refresh();\n})();\n`;
fs.writeFileSync(p,s);
