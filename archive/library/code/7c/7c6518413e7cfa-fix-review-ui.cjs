const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../outputs/night-window');let s=fs.readFileSync(path.join(root,'dist/app.js'),'utf8');
s=s.replace("$('#cabinet-search').value=m.inn;","$('#cabinet-search').value=m.inn||m.name;");
s=s.replace('<dt>ATC編碼</dt><dd>${esc(m.atc)}','<dt>分類編碼</dt><dd>${m.atc===\'TCM\'?\'中成藥製劑（不適用ATC單成分計數）\':esc(m.atc)}');
s=s.replace('成分分類：已核對官方分組 / 臨床知識：待審校 / 中國上市狀態：未核證','${m.atc===\'TCM\'?\'製劑規格：已查企業正式資料\':\'成分分類：已核對官方分組\'} / 臨床知識：待審校 / 中國現行上市狀態：未核證');
s=s.replace('ATC是分類系統。收錄不等于目前在中國獲批或常規使用，也不能證明某個人適合使用。未核對的中文譯名保留官方英文名稱。','${m.atc===\'TCM\'?\'中成藥是成品製劑，與單一化學成分分開記錄。企業產品資料不等於個體療效結論。\':\'ATC是分類系統。收錄不等於目前在中國獲批或常規使用，也不能證明某個人適合使用。未核對的中文譯名保留官方英文名稱。\'}');
s=s.replace('本院教學藥櫃 · ${list.length} 種','本院教學藥櫃 · ${list.length} 包裝');
fs.writeFileSync(path.join(root,'dist/app.js'),s);
let menu=fs.readFileSync(path.join(root,'dist/menu.js'),'utf8');menu=menu.replace("NightGame.hasProgress()?'繼續值班':'開始'","'開始'");fs.writeFileSync(path.join(root,'dist/menu.js'),menu);
