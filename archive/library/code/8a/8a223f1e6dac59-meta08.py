from pathlib import Path
import json,re
p=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.8')
f=p/'dist/revision.css';s=f.read_text(encoding='utf-8');s+='\n/* Local black/white window disturbances. */\n#scene{transform:translateX(var(--window-jolt,0px))}.window-scene:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:4;display:none;background:repeating-conic-gradient(#000 0% 25%,transparent 0% 50%) 0 0/4px 4px}.window-scene.window-dim:after{display:block}@media(prefers-reduced-motion:reduce){#scene{transform:none!important}.window-scene:after{display:none!important}}\n';f.write_text(s,encoding='utf-8')
for name in ['package.json','build-desktop.cjs','verify-desktop.cjs','desktop/PortableLauncher.cs','dist/menu.js','campaign-metadata.cjs']:
 f=p/name;s=f.read_text(encoding='utf-8').replace('0.7.0.0','0.8.0.0').replace('0.7.0','0.8.0').replace('0.7','0.8').replace('Balance07','Balance08');f.write_text(s,encoding='utf-8')
f=p/'dist/index.html';s=f.read_text(encoding='utf-8').replace('版本 0.6','版本 0.8').replace('class="version" hidden>0.7','class="version" hidden>0.8');f.write_text(s,encoding='utf-8')
f=p/'dist/ui-library.js';s=f.read_text(encoding='utf-8');start=s.index(" {title:'三個數字'");end=s.index('\n',start)
s=s[:start]+" {title:'三個數字',text:['幸福感、壓力與道德值隨工作時間變動，最高85%。壓力會逐漸累積；幸福感和道德值會影響累積速度。正確處理會帶來短暫回饋，差錯則留下更久的負擔。','狀態穩定、連續正確時，下一份單據可能更複雜，藥櫃內的相近規格也更多。壓力偏高或接連出錯時會緩和。正在處理的單據不會中途改寫。','兩位患者之間可以換氣。每班一次，幸福感−4、壓力−8。壓力到82%必須交班；若同時幸福感或道德值低於10%，本輪值守中止。下一班壓力回到50%，其餘數值緩慢恢復。']},"+s[end:];f.write_text(s,encoding='utf-8')
f=p/'dist/story-content.js';s=f.read_text(encoding='utf-8');s=s.replace('壓力未達90%','壓力未達82%').replace('壓力達90%','壓力達82%').replace('道德值首次達到100%。','道德值保持在78%以上，累計連續工作30秒。').replace('壓力至少80%','壓力至少70%')
mapping={'selfHandover':'終夜在幸福感或道德值低於35，或壓力至少70時，獨立封存自己的藥袋。','selfReadBoth':'完成終夜會診，領到寫著自己姓名的調配聯。','selfClarify':'在普通班次，對15份有疑點的單據先主動複核，再正確退回。','selfVerified':'終夜獨立完成劑量核對，所選兩種成分都曾由自己正確調配。'}
for k,v in mapping.items():s=re.sub(r'("id": "'+k+r'",.*?"description": ")[^"]*',lambda m:m[1]+v,s,flags=re.S)
f.write_text(s,encoding='utf-8')
for f in p.glob('verify*.cjs'):
 s=f.read_text(encoding='utf-8').replace("'packages.js','people.js'","'packages.js','npc.js','people.js'").replace("'packages.js', 'people.js'","'packages.js', 'npc.js', 'people.js'")
 f.write_text(s,encoding='utf-8')
