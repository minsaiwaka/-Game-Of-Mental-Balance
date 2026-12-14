from pathlib import Path
import re,json
root=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.7')
p=root/'dist/menu.js';s=p.read_text(encoding='utf-8')
start=s.index(' function register(');end=s.index(' function confirmEmployee(',start)
s=s[:start]+r''' function register(input={gender:0,hair:0,eyes:0,nose:0,mouth:0,face:0,accessory:0},draft=G.nickname()){
  let parts=IdentityArt.normalize(input);const fixed=Boolean(G.nickname()),animal=parts.species!=='human',labels={hair:'髮型',eyes:'眼睛',brows:'眉形',nose:'鼻型',mouth:'嘴型',face:'臉型',accessory:'配件',outfit:'衣著'};
  const species='<div class="identity-species"><label for="identity-species">種族</label><select id="identity-species">'+IdentityArt.SPECIES.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('')+'</select></div>';
  const components=animal?'<section class="identity-animal"><div class="breed-heading"><span>品種</span><output id="breed-name"></output></div><div class="breed-grid">'+IdentityArt.BREEDS[parts.species].map((name,i)=>'<button type="button" data-breed="'+i+'" aria-pressed="false">'+esc(name)+'</button>').join('')+'</div></section>':'<div class="identity-sex"><span>性別</span><label><input name="gender" type="radio" value="0">男</label><label><input name="gender" type="radio" value="1">女</label></div><div class="identity-components">'+IdentityArt.FIELDS.map(k=>'<div><span>'+labels[k]+'</span><button type="button" data-part="'+k+'" data-step="-1" aria-label="上一款'+labels[k]+'">◀</button><output id="part-'+k+'"></output><button type="button" data-part="'+k+'" data-step="1" aria-label="下一款'+labels[k]+'">▶</button></div>').join('')+'</div>';
  G.open('<h2 class="modal-title">員工證登記</h2><form id="employee-form"><div class="employee-editor"><div class="identity-preview"><canvas id="identity-canvas" width="256" height="320" aria-label="員工證肖像預覽"></canvas><p>臨港精神衛生中心<br>藥劑科 · 07號窗口</p></div><div class="identity-fields"><label for="nickname-input">姓名</label><input id="nickname-input" class="nickname-input" autocomplete="off" spellcheck="false" maxlength="40" '+(fixed?'readonly':'')+'><div class="nickname-meta"><small>中文或混合最多8字；英文最多20字。</small><output id="nickname-count"></output></div><p id="nickname-error" role="status"></p>'+species+components+'</div></div><div class="modal-actions"><button type="button" class="secondary" id="employee-cancel">返回</button><button type="submit" class="primary">核對員工證 →</button></div></form>','人事登記 · 存檔 '+(G.slot()+1),'employee');
  const inputNode=$('#nickname-input');inputNode.value=draft;const check=()=>{const r=PlayerProfile.validateNickname(inputNode.value);$('#nickname-count').textContent=r.count+' / '+r.limit;$('#nickname-error').textContent=inputNode.value&&!r.valid?r.error:'';return r};
  const paint=()=>{IDPortrait.paint($('#identity-canvas'),parts);if(animal){$('#breed-name').textContent=IdentityArt.BREEDS[parts.species][parts.breed];$$('[data-breed]').forEach(n=>n.setAttribute('aria-pressed',String(Number(n.dataset.breed)===parts.breed)))}else{for(const k of IdentityArt.FIELDS)$('#part-'+k).textContent=IDPortrait.NAMES[k][parts[k]]+' '+(parts[k]+1)+'/'+IDPortrait.NAMES[k].length;$$('[name="gender"]').forEach(n=>n.checked=Number(n.value)===parts.gender)}};
  $('#identity-species').value=parts.species;$('#identity-species').onchange=e=>{const next=e.target.value,remember={...parts.breedMemory,[parts.species]:parts.breed};register({...parts,species:next,breed:remember[next]||0,breedMemory:remember},inputNode.value)};
  $$('[data-part]').forEach(n=>n.onclick=()=>{const k=n.dataset.part,count=IDPortrait.NAMES[k].length;parts={...parts,[k]:(parts[k]+Number(n.dataset.step)+count)%count};paint()});$$('[name="gender"]').forEach(n=>n.onchange=()=>{parts={...parts,gender:Number(n.value)};paint()});$$('[data-breed]').forEach(n=>n.onclick=()=>{parts={...parts,breed:Number(n.dataset.breed)};paint()});inputNode.oninput=check;paint();check();$('#employee-cancel').onclick=()=>{$('#modal').close();showTitle()};$('#employee-form').onsubmit=e=>{e.preventDefault();const r=check();if(!r.valid){$('#nickname-error').textContent=r.error;return}const finalized={...parts};delete finalized.breedMemory;confirmEmployee(r.value,finalized)};
 }
''' + s[end:]
s=s.replace("version:'0.6.0'","version:'0.7.0'");p.write_text(s,encoding='utf-8')
p=root/'dist/scene.js';s=p.read_text(encoding='utf-8');s=s.replace('canvas.width=744;canvas.height=146;','canvas.width=2232;canvas.height=438;')
start=s.index(' function person(');end=s.index(' function draw(',start)
s=s[:start]+''' function person(c,x,y,scale,index,portrait=false,pose={}){return IdentityArt.person(c,x,y,scale,index,portrait,pose)}
'''+s[end:]
s=s.replace('  ctx.imageSmoothingEnabled=false;r(0,0,w,h,', '  ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;r(0,0,w,h,')
s=s.replace("person(ctx,93,59,.78", "person(ctx,93,48,.78").replace("person(ctx,682,56,.82", "person(ctx,682,46,.82").replace("person(ctx,372,35,1.15", "person(ctx,372,19,1.15")
s=s.replace("OneBit.render(canvas,1);", "ctx.restore();OneBit.render(canvas,1);")
start=s.index(' function drawPortrait(');end=s.index(' function portrait()',start)
s=s[:start]+" function drawPortrait(p,index){return IdentityArt.portrait(p,IdentityArt.parts(index,index&256?'女':'男'))}\n"+s[end:]
p.write_text(s,encoding='utf-8')
p=root/'dist/index.html';s=p.read_text(encoding='utf-8').replace('<script src="id-portrait.js"></script>', '<script src="id-portrait.js"></script><script src="animal-portrait.js"></script>');p.write_text(s,encoding='utf-8')
p=root/'dist/app.js';s=p.read_text(encoding='utf-8').replace('parts:{...parts},number:', 'parts:IdentityArt.normalize(parts),number:');p.write_text(s,encoding='utf-8')
p=root/'dist/revision.css';s=p.read_text(encoding='utf-8')+'''
/*0.7 shared portraits and species editor. Animal breeds replace human component rows.*/
#modal .identity-species{display:flex;align-items:center;justify-content:space-between;gap:20px;border-top:1px solid #000;padding:12px 0;font-size:18px}
#modal .identity-species select{min-width:180px;background:#fff;color:#000;border:1px solid #000;padding:6px 12px;font:inherit}
#modal .identity-components{gap:8px;padding-top:12px}
#modal .identity-components>div{grid-template-columns:64px 34px minmax(0,1fr) 34px;min-width:0}
#modal .identity-components output{overflow-wrap:anywhere;font-size:16px;line-height:1.6}
#modal .breed-heading{display:flex;gap:20px;justify-content:space-between;border-block:1px solid #000;padding:14px 0;font-size:18px}
#modal .breed-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:18px}
#modal .breed-grid button{background:#fff;color:#000;border:1px solid #000;font:inherit;font-size:17px;line-height:1.8;padding:12px 6px;overflow-wrap:anywhere}
#modal .breed-grid button[aria-pressed="true"]{background:#000;color:#fff;outline:2px solid #000;outline-offset:2px}
#modal .breed-grid button:focus-visible{outline:3px double #000;outline-offset:3px}
''';p.write_text(s,encoding='utf-8')
p=root/'package.json';obj=json.loads(p.read_text(encoding='utf-8'));obj['version']='0.7.0';p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
for name in ['build-desktop.cjs','verify-desktop.cjs','desktop/PortableLauncher.cs']:
 p=root/name;s=p.read_text(encoding='utf-8').replace('0.6.0.0','0.7.0.0').replace('0.6.0','0.7.0').replace('精神配平師-0.6.exe','精神配平師-0.7.exe').replace('MentalBalance-06-','MentalBalance-07-');p.write_text(s,encoding='utf-8')
p=root/'campaign-metadata.cjs';s=p.read_text(encoding='utf-8').replace('0.6.0','0.7.0');p.write_text(s,encoding='utf-8')
p=root/'verify-offline.cjs';s=p.read_text(encoding='utf-8').replace('scripts.length,24','scripts.length,25').replace('24 parsed scripts','25 parsed scripts');p.write_text(s,encoding='utf-8')
print('Unified scene renderer,2232x438 scene,expanded character editor,three species and version0.7 integrated.')
