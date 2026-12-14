from pathlib import Path
import re,json
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd')
s=p.read_text(encoding='utf-8').replace('var translation_keys: Dictionary={}','var translation_keys: Dictionary={}\nvar translation_cache: Dictionary={}')
s=s.replace('font.fallbacks=[fallback]','font.fallbacks=[fallback];font.opentype_feature_overrides={"liga":0,"clig":0,"calt":0};fallback.opentype_feature_overrides={"liga":0,"clig":0,"calt":0}')
new='''func tx(raw) -> String:
	var text=str(raw)
	if locale=="zh-Hant" or text in locales.get("keep",[]):return text
	var cache_key=locale+"\\n"+text
	if translation_cache.has(cache_key):return translation_cache[cache_key]
	var dictionary=locales.get(locale,{})
	if dictionary.has(text):return dictionary[text]
	if not translation_keys.has(locale):
		var trie={}
		for key in dictionary:
			if str(key).length()<2 or key in locales.get("keep",[]):continue
			var branch=trie
			for character in str(key):
				if not branch.has(character):branch[character]={}
				branch=branch[character]
			branch["END"]=dictionary[key]
		translation_keys[locale]=trie
	var result="";var index=0
	while index<text.length():
		var branch=translation_keys[locale];var end=index;var match_end=index;var replacement=""
		while end<text.length() and branch.has(text[end]):
			branch=branch[text[end]];end+=1
			if branch.has("END"):match_end=end;replacement=branch.END
		if match_end>index:result+=replacement;index=match_end
		else:result+=text[index];index+=1
	var rules=[["第\\\\s*(\\\\d+)\\\\s*日","Day $1"],["第\\\\s*(\\\\d+)\\\\s*夜","Night $1"],["(\\\\d+)歲","Age $1"],["(\\\\d+)\\\\s*秒","$1 s"],["(\\\\d+)\\\\s*人","$1 patients"],["(\\\\d+)\\\\s*盒","$1 box"],["(\\\\d+)\\\\s*瓶","$1 bottle"]] if locale=="en" else [["(\\\\d+)歲","$1歳"]]
	for rule_value in rules:result=RegEx.create_from_string(rule_value[0]).sub(result,rule_value[1],true)
	if translation_cache.size()>6000:translation_cache.clear()
	translation_cache[cache_key]=result;return result
'''
s,n=re.subn(r'^func tx\([^\n]*\n.*?(?=^func )',lambda _:new,s,flags=re.M|re.S);assert n==1
s=s.replace('c.get("visit","復診")','c.get("region","")').replace('paragraph(p.get("inn",line.inn),null,20,true)','paragraph(p.get("enLabel",p.get("inn",line.inn)),null,20,true)')
s=s.replace('paper_field(rows,pair[0],c.get(pair[1],""),70,12,14)','paper_field(rows,pair[0],c.get(pair[1],""),92 if locale=="en" else 70,12,13 if locale=="en" else 14)')
s=s.replace('var self_scores=game.state.get("selfScores",{})','var self_scores=game.evaluation() if game.state.get("finalNight",{}).get("result") else {}')
s=s.replace('for c in game.state.chapters:average+=float(c.get("peakPressure",50))','for c in game.state.dayHistory:average+=float(c.get("peak",50))').replace('average/=maxi(1,game.state.chapters.size())','average/=maxi(1,game.state.dayHistory.size())')
s=s.replace('button("音訊 "+("開" if settings.get("enabled",true) else "關")','button(tx("音訊")+" "+tx("開" if settings.get("enabled",true) else "關")')
p.write_text(s,encoding='utf-8')
q=Path('outputs/精神配平師-Godot-0.1.0/data/locales.json');d=json.loads(q.read_text(encoding='utf-8'))
extra={
'值班臺':('Duty desk','当直台'),'歲':(' years','歳'),'等候':('Waiting','待機'),
'當班有效':('Valid this shift','この当直で有効'),'本班完成':('Completed this shift','この当直の処理'),
'空白檔案':('Empty file','空のファイル'),'請輸入有效姓名。':('Enter a valid name.','有効な名前を入力してください。'),
'下一位尚未到窗':('The next patient has not arrived.','次の患者はまだ来ていない。'),
'單據與藥櫃暫停。資料室仍開放。':('Slips and cabinet are paused. The archive remains open.','伝票と薬棚は停止中。資料室は開いている。'),
'好轉回訪':('Improving follow-ups','改善の報告'),'中文或混合暱稱最多8字。':('Up to 8 mixed characters.','日本語・混在は8文字まで。'),
'英文暱稱最多20字。':('Up to 20 English letters.','英字のみは20文字まで。'),
'人事登記 · 存檔':('Personnel registration · Save','職員登録 · セーブ'),
'使用中 · 自動保存':('Active · Autosave','使用中 · 自動保存'),
'暫停值班':('Shift paused','当直を一時停止'),
'已留下復核記號。':('Review mark recorded.','再確認の印を記録した。'),
'醫師未簽名':('Doctor signature missing','医師の署名がない'),
'藥名或件數不清':('Medicine or quantity unclear','薬名または数量が不明'),
'本次會診不計入接診效率。':('This consultation is not counted toward efficiency.','この診察は受付効率に含まれない。'),
}
for k,(en,ja) in extra.items():d['en'][k]=en;d['ja'][k]=ja
q.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
