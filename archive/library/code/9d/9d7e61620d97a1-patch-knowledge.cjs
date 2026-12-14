const fs=require('node:fs'),path=require('node:path');const file=path.join(__dirname,'../outputs/night-window/dist/app.js');let s=fs.readFileSync(file,'utf8');
const mark=" $('#catalog-count').textContent=catalog.length;";
if(!s.includes(mark))throw Error('Patch target absent');
const fn=`
 function showKnowledge(){
  const kb=window.KNOWLEDGE_BASE;
  open('<span class="result-tag issue">知识库 0.1 / 待专业审校</span><h2 class="modal-title">每条知识，都有来处。</h2><p class="modal-intro">资料核验日期：'+esc(kb.checked)+' · 分类核对与临床审校分别记录</p><div class="stats-grid"><div><strong>'+kb.counts.ingredients+'</strong>成分分类已核对</div><div><strong>'+kb.counts.cases+'</strong>虚构病例</div><div><strong>0</strong>已获专业审校病例</div></div><div class="guide-grid"><div class="guide-card"><b>药物条目</b><p>通用名、ATC编码、国际分类与逐条来源。适应证、剂量、禁忌、相互作用和中国上市状态尚未核证，字段保留为空。</p></div><div class="guide-card"><b>病例与规则</b><p>病例引用稳定药物ID、核对规则和事实依据。目前只判断单据与托盘是否一致，临床方案合理性待药师或精神科医师审校。</p></div></div><p class="welcome-copy" style="font-size:11px">'+kb.facts.map(f=>esc(f.id)+' / '+esc(f.statement)).join('<br>')+'</p><div class="learning-note">资料室共261个不同成分：N05 147种、N06 92种、相关N03 7种、成瘾治疗N07B 15种。国际分类涵盖历史与区域性条目，不能等同于中国医院现行药品目录。\n真实监测流程与患者的处理方式，需要遵循属地制度及医疗团队决定。</div><div class="source-list">'+kb.sources.map(r=>'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.title)+' ↗</a><br><span>'+esc(r.supports)+'</span><br>').join('')+'</div><div class="modal-actions"><button class="secondary" id="export-kb">导出审校数据 JSON ↓</button><button class="primary" id="knowledge-back">返回值班台 →</button></div>','EVIDENCE LIBRARY / 可追溯知识库');
  $('#knowledge-back').onclick=close;
  $('#export-kb').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(kb,null,2)],{type:'application/json;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='夜班药窗-知识库-0.1.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);notify('已导出含来源与审校状态的知识库。')};
 }
 $('#knowledge-btn').onclick=showKnowledge;
`;
s=s.replace(mark,fn+'\n'+mark);
const clinicalMark='<div><dt>游戏用途</dt><dd>';
if(!s.includes(clinicalMark))throw Error('Detail target absent');
s=s.replace(clinicalMark,'<div><dt>核验状态</dt><dd>成分分类：已核对官方分组 / 临床知识：待审校 / 中国上市状态：未核证</dd></div>'+clinicalMark);
const learnMark='<strong>本次科普记录</strong>';
s=s.replace(learnMark,'<strong>本次科普记录 <small>／ 虚构病例，临床方案待专业审校</small></strong>');
fs.writeFileSync(file,s);
