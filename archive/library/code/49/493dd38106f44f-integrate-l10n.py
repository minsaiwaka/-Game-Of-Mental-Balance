from pathlib import Path
import json,re
r=Path('outputs/精神配平師-0.10.0'); d=r/'dist'
p=d/'index.html';s=p.read_text(encoding='utf-8');s=s.replace('</head>','<link rel="stylesheet" href="localization.css"></head>');s=s.replace('<script src="catalog.js">','<script src="locale-data.js"></script><script src="localization.js"></script><script src="catalog.js">');p.write_text(s,encoding='utf-8')
p=d/'menu.js';s=p.read_text(encoding='utf-8');s=s.replace('clinicFace:true','clinicFace:true,locale:window.L10n?.locale||\'zh-Hant\'');s=s.replace('clinicFace:saved.clinicFace!==false','clinicFace:saved.clinicFace!==false,locale:window.L10n?.locale||\'zh-Hant\'');s=s.replace('<h2 class="modal-title">選項</h2><div','<h2 class="modal-title">選項</h2><div class="option-row"><label for="language-option">語言 / Language</label><select id="language-option" data-l10n-keep><option value="zh-Hant">繁體中文</option><option value="en">English</option><option value="ja">日本語</option></select></div><div');s=s.replace("$('#clinic-face-option').checked=options.clinicFace;","$('#language-option').value=options.locale;$('#language-option').onchange=e=>{options.locale=e.target.value;window.L10n.set(options.locale);apply();G.persist()};\n  $('#clinic-face-option').checked=options.clinicFace;");s=s.replace("clinicFaceEnabled:options.clinicFace,loaded:true","clinicFaceEnabled:options.clinicFace,locale:options.locale,loaded:true");p.write_text(s,encoding='utf-8')
p=d/'final-night-ui.js';s=p.read_text(encoding='utf-8');s=s.replace("c.fillText(doctor?'會診室':'藥房內側',394,53)","c.fillText(window.L10n?.text(doctor?'會診室':'藥房內側')||(doctor?'會診室':'藥房內側'),394,53,120)");s=s.replace("c.fillText(doctor?'值班醫師':'無人值守',250,369)","c.fillText(window.L10n?.text(doctor?'值班醫師':'無人值守')||(doctor?'值班醫師':'無人值守'),250,369,64)");s=s.replace('window.FinalNightUI={',"window.addEventListener?.('languagechange',()=>{if(active())render()});\n window.FinalNightUI={");p.write_text(s,encoding='utf-8')
# Generated initialised data is loaded locally before any game display.
corpus=json.loads(Path('work/l10n-corpus.json').read_text(encoding='utf-8'));byid={str(x['i']):x['zh'] for x in corpus};en={};ja={}
for row in Path('work/l10n-rows.tsv').read_text(encoding='utf-8').splitlines():
 if not row.strip():continue
 i,e,j=row.split('|');key=byid[i]
 # HTML string fragments can begin midway through an attribute.
 if '>' in key:key=key.rsplit('>',1)[-1]
 if key.endswith('\">'):key=key[:-2]
 if key:en[key]=e;ja[key]=j
extra={
 '語言 / Language':['Language','言語 / Language'], '歷史記錄':['History','履歴'],'刪除':['Delete','削除'],'選擇檔案':['Select file','ファイルを選択'],'新建值班員':['New dispenser','新しい担当者'], '試聽':['Preview','試聴'],'上一頁':['Previous page','前の頁'],'下一頁':['Next page','次の頁'],'包裝資料來源 ↗':['Package source ↗','包装の出典 ↗'],'科普依據 ↗':['Educational source ↗','学習資料の出典 ↗'], '完整藥品標籤':['Full medicine label','薬の完全なラベル'], '日本':['Japan','日本'],'韓國':['Korea','韓国'], '陳醫師':['Dr Chen','陳医師'], '放回一件':['Return one: ','一つ戻す：'], '放回':['Return: ','戻す：'], '上一款':['Previous ','前の'], '下一款':['Next ','次の'], '像素包裝':[' pixel package','のドット包装'],'的頭像':["'s portrait",'の肖像'], '像素結局畫面':[' pixel ending scene','のドット結末画面'], '（製劑裝量）':['(fill weight)','（製剤充填量）'], '（按去甲替林計）':['(as nortriptyline)','（ノルトリプチリンとして）'], '（按多塞平計）':['(as doxepin)','（ドキセピンとして）'], '（按苯乙肼計）':['(as phenelzine)','（フェネルジンとして）'], '（按反苯環丙胺計）':['(as tranylcypromine)','（トラニルシプロミンとして）'], '（按去甲文拉法辛計）':['(as desvenlafaxine)','（デスベンラファキシンとして）'], '（按舍曲林計）':['(as sertraline)','（セルトラリンとして）'], '（按丙戊酸計）':['(as valproic acid)','（バルプロ酸として）']
}
for k,(e,j) in extra.items():en[k]=e;ja[k]=j
(r/'data/locales').mkdir(parents=True,exist_ok=True)
for lang,table in [('en',en),('ja',ja)]: (r/f'data/locales/{lang}.json').write_text(json.dumps(table,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Integrated runtime and',len(en),'translation entries')
