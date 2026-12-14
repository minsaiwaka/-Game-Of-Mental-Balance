from pathlib import Path
import re
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd')
s=p.read_text(encoding='utf-8')
def replace(name,v):
 global s
 s,n=re.subn(rf'^func {name}\([^\n]*\n.*?(?=^func |\Z)',lambda _:v.strip()+'\n',s,flags=re.M|re.S)
 assert n==1,name
s=s.replace('var ambient_preview_index=0','var ambient_preview_index=0\nvar referral_reason=""\nvar reference_ui: Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://data/ui-reference.json"))')
replace('pause_menu','''func pause_menu():
	dialog("暫停值班",true,"PAUSED / 計時暫停");paragraph(tx("餘下")+" "+str(int(ceil(game.state.timer.remaining/1000)))+" "+tx("秒") if game.state.get("phase")=="playing" else tx("下一位尚未到窗"),null,19,true);paragraph("單據與藥櫃暫停。資料室仍開放。",null,18);modal_actions([["返回標題",show_title],["存檔／讀檔",func():save_slots(0)],["選項",options],["繼續值班 →",close_modal]])
''')
replace('refer_menu','''func refer_menu():
	if not can_work():return
	audio.effect("paper");dialog("退回會診",false,"退回聯");referral_reason="";var c=game.patient();paragraph(c.name+"    "+c.id,null,24,true);paragraph("退回原因",null,20);var group=ButtonGroup.new();var confirm_button: Button
	var radios=[]
	for item in [["allergy","過敏記錄衝突"],["monitor","監測附件缺少"],["signature","醫師未簽名"],["expired","單據已過有效期"],["identity","身份資料不一致"],["unclear","藥名或件數不清"]]:
		var radio=CheckBox.new();radio.text=tx(item[1]);radio.button_group=group;radio.add_theme_font_size_override("font_size",19);radio.custom_minimum_size.y=40;paper_check(radio);modal_body.add_child(radio);radio.set_meta("reason",item[0]);radios.append(radio)
	var row=modal_actions([["繼續核對",close_modal],["確認退回",func():if referral_reason!="":submit("refer",referral_reason)]]);confirm_button=row.get_child(1);confirm_button.disabled=true
	for radio in radios:radio.pressed.connect(func():referral_reason=radio.get_meta("reason");confirm_button.disabled=false)
''')
replace('manual','''func manual(index: int=0):
	var item=reference_ui.manual[index];dialog(item.title,false,"07號窗口 · 值班手冊");paragraph("臨港精神衛生中心 · 藥劑科   %02d / 06"%(index+1),null,15)
	for line in item.text:paragraph(line,null,21)
	var actions=modal_actions([["上一頁",func():manual(index-1)],["下一頁",func():manual(index+1)],["資料來源",knowledge],["合上手冊",close_modal]]);actions.get_child(0).disabled=index==0;actions.get_child(1).disabled=index==5
''')
replace('archive','''func archive(filter_index: int=0):
	if screen_mode!="game":return
	dialog("藥物資料室",false,"DRUG ARCHIVE");paragraph("50種藥物",null,17);var row=Control.new();row.custom_minimum_size.y=44;modal_body.add_child(row);var filter=paper_select(row,Vector2.ZERO,Vector2(330,40),["全部資料","教學藥櫃","N05 精神安定類","N06 精神興奮類","中成藥製劑"],filter_index);filter.item_selected.connect(archive)
	var items=game.data.catalog.filter(func(c):return c.get("scope")=="core" and (filter_index<2 or str(c.get("atc","")).begins_with(["","","N05","N06","TCM"][filter_index]) or filter_index==4 and c.get("category")=="中成藥"));paragraph(str(items.size())+" / 50",null,15,true)
	var grid=GridContainer.new();grid.columns=3;grid.add_theme_constant_override("h_separation",12);grid.add_theme_constant_override("v_separation",12);modal_body.add_child(grid);var width=(modal_width-100)/3
	for c in items:
		var b=Button.new();b.custom_minimum_size=Vector2(width,130);style_button(b,true);grid.add_child(b);label(c.get("atc","中成藥"),b,Vector2(12,10),Vector2(width-24,23),13);label(c.name,b,Vector2(12,40),Vector2(width-24,49),18);label(c.inn,b,Vector2(12,95),Vector2(width-24,25),12,false,true);b.pressed.connect(func():drug_file(c))
''')
replace('intro_panel','''func intro_panel():
	if game.state.get("pendingBatch"):report_panel();return
	dialog("夜班簽到" if int(game.state.chapter)%2 else "日班簽到",true,"交班登記");modal_locked=true;paragraph(Game.chapter_label(game.state.chapter),null,17);paragraph(game.data.story.shiftNotes[int(game.state.chapter)],null,21);paragraph(profile.employee.name+"    "+tx("候診序號")+" 06",null,18,true);modal_actions([["返回標題",show_title],["開始接診 →",begin_shift]])
''')
replace('records_panel','''func records_panel():
	if game.state.is_empty():dialog("值班記錄");paragraph("尚無記錄。");return
	if game.state.chapter==27 and not game.state.get("finalNight",{}).get("result"):notify("本輪尚未歸檔。");return
	dialog(profile.employee.name+" · "+tx("值班記錄"),true,"本份存檔");paragraph(tx("處理")+" %d "%game.state.records.size()+tx("份單據")+" / "+tx("好轉回訪")+" %d"%int(game.state.metrics.helped),null,17,true);modal_actions([["匯出本輪",export_run],["開始新一輪",func():dialog("重新值班？");paragraph("本輪進度會重置，這份存檔的員工證、成就和通關歷史保留。");modal_actions([["取消",records_panel],["開始新一輪",restart_campaign]])]])
	var records=game.state.records.duplicate();records.reverse()
	for r in records:
		var block=VBoxContainer.new();modal_body.add_child(block);var title=row_button(tx(Game.chapter_label(int(r.chapter)))+" / "+r.name+" / "+tx("核對無誤" if r.assessment.safe else "調配差異"),func():pass,block);title.add_theme_font_size_override("font_size",17);var content=VBoxContainer.new();content.visible=false;block.add_child(content);title.pressed.connect(func():content.visible=not content.visible)
		if r.get("outcome"):report_letter(r,content)
		else:paragraph("七日回訪尚未送達。",content,17)
''')
replace('report_panel','''func report_panel():
	dialog("七日追蹤 · 院方回覆",true,"回訪歸檔");modal_locked=true;var batch={}
	for b in game.state.batches:
		if b.id==game.state.pendingBatch:batch=b;break
	for id in batch.get("records",[]):
		for r in game.state.records:
			if r.id==id:report_letter(r,modal_body)
	modal_actions([["僅收存摘要",func():game.acknowledge(false);update_unlocks();save_current();resume_screen()],["逐份閱讀並收存",func():game.acknowledge(true);update_unlocks();save_current();resume_screen()]])
''')
# Detail switching has its own action row, rather than a differently structured screen.
s=s.replace('or game.patient().is_empty() or modal:return','or game.patient().is_empty():return')
a=s.index('func document_detail(');b=s.index('func refer_menu(',a)
segment=s[a:b]
segment=segment.replace('if c.get("story","")!="":paragraph(c.story,null,24)','for key in ["story","quote","reply"]:\n\t\t\tif c.get(key,"")!="":paragraph(c[key],null,24)')
segment+='\tmodal_actions([["查看患者檔案" if rx else "查看藥品調配單",func():document_detail(not rx)],["返回工作臺 →",close_modal]])\n'
s=s[:a]+segment+s[b:]
s=s.replace('2+x if not right else 6-x','6-x if not right else 2+x')
s=s.replace('var paper=Panel.new();paper.name=node_name;','var paper=Panel.new();paper.name=node_name;')
s=s.replace('paper_dossier(c,page,Vector2(24,516),Vector2(651,452));paper_rx(c,page,Vector2(693,516),Vector2(703,452))','paper_dossier(c if s.phase not in ["intro","transition","chapterEnd"] else {},page,Vector2(24,516),Vector2(651,452));paper_rx(c if s.phase not in ["intro","transition","chapterEnd"] else {},page,Vector2(693,516),Vector2(703,452))')
s=s.replace('"PatientDossier",false);paper_top(rows,','"PatientDossier",false)\n\tif c.is_empty():return\n\tpaper_top(rows,').replace('"Prescription",true);paper_top(rows,','"Prescription",true)\n\tif c.is_empty():return\n\tpaper_top(rows,')
s+='''
func report_letter(r: Dictionary,parent: Node):
	var letter=VBoxContainer.new();letter.add_theme_constant_override("separation",12);parent.add_child(letter);var patients=game.state.patients.filter(func(p):return p.id==r.patientId);var person=Control.new();person.custom_minimum_size.y=80;letter.add_child(person);image(patient_texture(patients[0].get("avatar",0) if not patients.is_empty() else 0),person,Vector2.ZERO,Vector2(64,80));label(r.name,person,Vector2(84,5),Vector2(700,37),23,false,true);label(r.patientId+" / "+tx(Game.chapter_label(r.chapter)),person,Vector2(84,46),Vector2(700,30),15,false,true)
	var o=r.outcome
	if o.kind=="stable":paragraph("繼續觀察",letter,23);paragraph("本次回訪未見明顯變化，醫療團隊安排繼續隨訪。",letter,18)
	else:
		for story in game.data.story.negative if o.kind=="bad" else game.data.story.positive:
			if story.id==o.storyId:paragraph(story.title,letter,23);paragraph(story.text,letter,18)
func drug_file(c: Dictionary):
	dialog(c.name,false,"DRUG FILE");var packages=game.stock.filter(func(item):return item.get("ingredientId",item.id)==c.id)
	for item in packages:
		var row=HBoxContainer.new();row.add_theme_constant_override("separation",28);modal_body.add_child(row);var picture=TextureRect.new();picture.texture=med_texture(item);picture.custom_minimum_size=Vector2(370,250);picture.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;picture.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;row.add_child(picture);var words=VBoxContainer.new();words.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(words);paragraph(item.name,words,28);paragraph(item.get("enLabel",item.inn),words,20,true);paragraph(item.strengthLabel,words,22);if item.get("source"):row_button("包裝資料來源 ↗",func():OS.shell_open(item.source),words)
	for key in ["usage","caution"]:
		if c.get(key):paragraph(c[key],null,21)
	modal_actions([["返回資料室",archive]])
func knowledge():
	dialog("科普依據與遊戲設定",false,"EDUCATION / 藥房小冊");paragraph("本作收錄50種藥物，介紹基本分類、常見用途與注意事項。每款包裝都有中英文名稱、規格和來源；病例與患者故事為虛構。")
	var data=JSON.parse_string(FileAccess.get_file_as_string("res://data/knowledge-base.json"))
	for item in data.get("sources",[]):row_button(item.title+" ↗",func():OS.shell_open(item.url))
	modal_actions([["返回",close_modal]])
func export_run():
	var picker=FileDialog.new();picker.file_mode=FileDialog.FILE_MODE_SAVE_FILE;picker.access=FileDialog.ACCESS_FILESYSTEM;picker.filters=PackedStringArray(["*.json ; JSON"]);picker.current_file="精神配平師-本輪記錄.json";picker.use_native_dialog=true;add_child(picker);picker.file_selected.connect(func(file_path):var file=FileAccess.open(file_path,FileAccess.WRITE);if file:file.store_string(JSON.stringify({"employee":profile.employee,"seed":game.state.seed,"stats":game.state.stats,"metrics":game.state.metrics,"records":game.state.records,"chapters":game.state.chapters,"finalNight":game.state.get("finalNight"),"ending":game.state.get("ending")},"\\t")));picker.popup_centered_ratio(.7)
'''
p.write_text(s,encoding='utf-8')
