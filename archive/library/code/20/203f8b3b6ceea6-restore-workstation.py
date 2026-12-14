from pathlib import Path
import re
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd')
s=p.read_text(encoding='utf-8')
def replace(name,v):
 global s
 s,n=re.subn(rf'^func {name}\([^\n]*\n.*?(?=^func |\Z)',lambda _:v.strip()+'\n',s,flags=re.M|re.S)
 assert n==1,name
s=s.replace('bool(profile.get("employee"))','profile.get("employee")!=null').replace('bool(game.state.get("ending"))','game.state.get("ending")!=null')
replace('show_game','''func show_game():
	wipe();screen_mode="game";audio.hospital=true;audio.set_scene(audio_scene())
	var s=game.state;var c=game.patient();var frame=Panel.new();frame.add_theme_stylebox_override("panel",box_style(false,2));place(frame,page,Vector2.ZERO,Vector2(1920,1080))
	var cross=rule(page,Vector2(28,22),44,Color.WHITE,44);label("十",cross,Vector2(1,-2),Vector2(44,48),38,true)
	label("精神配平師",page,Vector2(88,15),Vector2(440,38),29);label("MENTAL BALANCE / 07",page,Vector2(88,55),Vector2(450,22),12,false,true);label(Game.chapter_label(s.chapter),page,Vector2(740,28),Vector2(460,34),16)
	button("手冊  H",page,Vector2(1430,23),Vector2(110,40),manual).add_theme_font_size_override("font_size",14);button("音訊 "+("開" if settings.get("enabled",true) else "關"),page,Vector2(1549,23),Vector2(98,40),func():settings.enabled=not settings.get("enabled",true);audio.apply();store.write(false);show_game()).add_theme_font_size_override("font_size",14);button("選項",page,Vector2(1656,23),Vector2(87,40),options).add_theme_font_size_override("font_size",14);button("暫停 Esc",page,Vector2(1752,21),Vector2(140,44),pause_menu).add_theme_font_size_override("font_size",14)
	rule(page,Vector2(0,87),1920,Color.WHITE,2);var station=rule(page,Vector2(2,90),1916,Color.WHITE,34);station.set_meta("paper",true);label("臨港精神衛生中心 ／ 精神科藥房",station,Vector2(26,7),Vector2(950,24),13);var status=label("07號窗口 · 夜間開放" if int(s.chapter)%2 else "07號窗口 · 日間開放",station,Vector2(1360,7),Vector2(530,24),13);status.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	room=Room.new();room.avatar=c.get("avatar",0);room.night=int(s.chapter)%2==1;room.minutes=game.clock_minutes();room.present=s.phase not in ["intro","transition","chapterEnd"];place(room,page,Vector2(2,126),Vector2(1416,276))
	var scene_id=rule(page,Vector2(32,154),116,Color.BLACK,69);label("PHARMACY",scene_id,Vector2(7,6),Vector2(102,23),12);label("07",scene_id,Vector2(7,26),Vector2(102,40),29)
	var light=Panel.new();light.set_meta("paper",true);light.add_theme_stylebox_override("panel",box_style(true,3));place(light,page,Vector2(398,141),Vector2(208,62));label("夜間取藥處" if int(s.chapter)%2 else "日間取藥處",light,Vector2(13,6),Vector2(182,29),19);label("請出示會診單",light,Vector2(13,36),Vector2(182,20),12)
	var sticker=rule(page,Vector2(34,273),205,Color.BLACK,52);label("請在標線外等候",sticker,Vector2(9,6),Vector2(188,24),14);label("一人一窗 · 保護隱私",sticker,Vector2(9,31),Vector2(188,19),11)
	label("等候 %02d 人"%max(0,6-int(s.cursor)-1),page,Vector2(1220,376),Vector2(175,22),12)
	var vitals=Panel.new();vitals.add_theme_stylebox_override("panel",box_style(false,1));place(vitals,page,Vector2(24,414),Vector2(1372,62))
	var keys=["h","p","m"];var names=["幸福感","壓力值","道德值"]
	for i in 3:
		var x=16+i*393;stat_labels[keys[i]]=label(names[i],vitals,Vector2(x,9),Vector2(369,26),14);var bar=ProgressBar.new();bar.max_value=85;bar.show_percentage=false;place(bar,vitals,Vector2(x,40),Vector2(369,7));stat_bars[keys[i]]=bar
	timer_label=label("",vitals,Vector2(1204,4),Vector2(150,31),23);timer_bar=ProgressBar.new();timer_bar.show_percentage=false;timer_bar.max_value=game.limit();place(timer_bar,vitals,Vector2(1204,36),Vector2(150,4));label("每張單據",vitals,Vector2(1204,43),Vector2(150,17),10)
	label("值班臺 / "+tx("檔案")+" %03d"%(int(s.chapter)*6+int(s.cursor)+1),page,Vector2(24,486),Vector2(800,20),12,false,true);var verify=label("● 待核對",page,Vector2(1160,486),Vector2(236,20),12);verify.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	paper_dossier(c,page,Vector2(24,516),Vector2(651,452));paper_rx(c,page,Vector2(693,516),Vector2(703,452))
	button("提前收班",page,Vector2(24,978),Vector2(170,46),func():if not modal:chapter_end()).add_theme_font_size_override("font_size",16);button("↩  退回會診  R",page,Vector2(210,978),Vector2(230,46),refer_menu).add_theme_font_size_override("font_size",16);button("接診" if s.phase=="intro" else "復核並發藥  →  Enter",page,Vector2(1016,978),Vector2(380,46),func():begin_shift() if s.phase=="intro" else submit("dispense"),true).add_theme_font_size_override("font_size",16)
	var cabinet=Panel.new();cabinet.name="OriginalCabinet";cabinet.set_meta("paper",true);cabinet.add_theme_stylebox_override("panel",box_style(true,1));place(cabinet,page,Vector2(1418,126),Vector2(500,910));label("藥 品 櫃",cabinet,Vector2(21,16),Vector2(350,44),26);label("B–07",cabinet,Vector2(400,24),Vector2(76,30),14)
	cabinet_button=button("關上藥櫃 ▴" if cabinet_open else "打開藥櫃 ▾",cabinet,Vector2(15,68),Vector2(470,38),toggle_cabinet);style_button(cabinet_button,false);cabinet_button.add_theme_font_size_override("font_size",16);label("本院教學藥櫃",cabinet,Vector2(15,114),Vector2(470,18),11)
	var shelves=Panel.new();shelves.add_theme_stylebox_override("panel",box_style(true,2));place(shelves,cabinet,Vector2(15,140),Vector2(470,480));shelf_scroll=ScrollContainer.new();shelf_scroll.name="CabinetScroll";place(shelf_scroll,shelves,Vector2(7,7),Vector2(456,466));shelf_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	var tray_panel=Panel.new();tray_panel.set_meta("paper",false);place(tray_panel,cabinet,Vector2(15,628),Vector2(470,154));label("調配托盤",tray_panel,Vector2(8,8),Vector2(380,22),13);button("清空",tray_panel,Vector2(418,5),Vector2(44,24),func():if can_work():tray.clear();refresh_tray();audio.effect("return")).add_theme_font_size_override("font_size",11)
	var tray_scroll=ScrollContainer.new();place(tray_scroll,tray_panel,Vector2(8,35),Vector2(454,111));tray_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;tray_box=VBoxContainer.new();tray_box.size_flags_horizontal=Control.SIZE_EXPAND_FILL;tray_scroll.add_child(tray_box)
	button("主動復核",cabinet,Vector2(15,790),Vector2(231,50),audit_order).add_theme_font_size_override("font_size",15);button("換氣  H−4 / P−8",cabinet,Vector2(254,790),Vector2(231,50),func():if game.breathe():refresh_stats();update_unlocks();save_current()).add_theme_font_size_override("font_size",15);button("打開藥物資料室  ↗",cabinet,Vector2(15,848),Vector2(470,50),archive).add_theme_font_size_override("font_size",15)
	rule(page,Vector2(2,1036),1916,Color.WHITE,2);label("本班完成 %d / 6"%int(s.cursor),page,Vector2(28,1048),Vector2(230,24),13);var progress=ProgressBar.new();progress.max_value=6;progress.value=s.cursor;progress.show_percentage=false;place(progress,page,Vector2(260,1057),Vector2(110,6));label("好轉回訪 "+str(int(s.metrics.helped)),page,Vector2(392,1048),Vector2(350,24),13);button("值班記錄  %02d  ↗"%s.records.size(),page,Vector2(1650,1042),Vector2(240,32),records_panel).add_theme_font_size_override("font_size",13)
	refresh_stats();refresh_tray();refresh_shelves()
''')
replace('paper_dossier','''func paper_dossier(c: Dictionary,parent: Node,pos: Vector2,dimensions: Vector2):
	var rows=paper_content(parent,pos,dimensions,"PatientDossier",false);paper_top(rows,"就診資料","患者檔案",c.get("id",""),false)
	if c.is_empty():return
	var person=Control.new();person.custom_minimum_size=Vector2(0,80);rows.add_child(person);image(patient_texture(c.get("avatar",0)),person,Vector2.ZERO,Vector2(64,80));var w=dimensions.x-30
	var name=label(c.get("name",""),person,Vector2(90,0),Vector2(w-90,30),22,false,true);name.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT;label_right(tx(c.get("gender",""))+" / "+str(int(c.get("age",0)))+tx("歲")+" / "+tx(c.get("visit","復診")),person,Vector2(90,35),Vector2(w-90,21),13);label_right("精神科 · 普通門診",person,Vector2(90,59),Vector2(w-90,21),13)
	for pair in [["主訴","chiefComplaint"],["現病史","presentIllness"],["會診記錄","diagnosis"],["過敏記錄","allergy"],["附帶資料","extra"]]:paper_field(rows,pair[0],c.get(pair[1],""),70,12,14)
	var memo=c.get("story",c.get("memo",""));if memo!="":paragraph(memo,rows,13)
''')
replace('paper_rx','''func paper_rx(c: Dictionary,parent: Node,pos: Vector2,dimensions: Vector2):
	var rows=paper_content(parent,pos,dimensions,"Prescription",true);paper_top(rows,"醫院會診單","藥品調配單","℞",true)
	if c.is_empty():return
	var meta=Control.new();meta.custom_minimum_size.y=27;rows.add_child(meta);label(c.get("id","")+" / "+c.get("rxName",c.get("name","")),meta,Vector2.ZERO,Vector2(dimensions.x-210,24),12,false,true);label_right("已過期" if c.get("issue")=="expired" else "當班有效",meta,Vector2(dimensions.x-205,0),Vector2(170,24),12)
	var dense=c.get("rx",[]).size()>=4
	for i in c.get("rx",[]).size():
		var rx=c.rx[i];var p=game.by_key.get(rx.get("key",rx.inn),{});var row=Control.new();row.custom_minimum_size.y=53 if dense else 76;rows.add_child(row);label("%02d"%(i+1),row,Vector2(0,4),Vector2(20,26),12);label(p.get("name",rx.inn),row,Vector2(29,2),Vector2(dimensions.x-150,28),16 if dense else 18);label(p.get("inn",rx.inn),row,Vector2(29,27),Vector2(dimensions.x-150,20),10 if dense else 12,false,true);label(short_strength(p),row,Vector2(29,46 if not dense else 32),Vector2(dimensions.x-170,23),11 if dense else 12);label_right("× "+str(int(rx.qty)),row,Vector2(dimensions.x-120,10),Vector2(80,26),15 if dense else 17)
	paragraph(c.get("note",""),rows,11 if dense else 12)
	var signature=HBoxContainer.new();rows.add_child(signature);paragraph(tx("醫師")+" "+c.get("doctor","—"),signature,12,true);var status=paragraph("簽名：________" if c.get("issue")=="signature" else "已簽名",signature,12);status.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	var checks_box=HFlowContainer.new();checks_box.add_theme_constant_override("h_separation",14);checks_box.add_theme_constant_override("v_separation",8);rows.add_child(checks_box)
	for item in [["身份一致","identity"],["過敏 / 附件","history"],["單據完整","order"]]:
		var check=CheckBox.new();check.text=tx(item[0]);paper_check(check);check.add_theme_font_size_override("font_size",11 if dense else 12);check.button_pressed=item[1] in checked;checks_box.add_child(check);check.toggled.connect(func(value):mark_check(value,item[1]))
''')
replace('refresh_shelves','''func refresh_shelves():
	if not is_instance_valid(shelf_scroll):return
	for child in shelf_scroll.get_children():shelf_scroll.remove_child(child);child.queue_free()
	if not cabinet_open:return
	var grid=GridContainer.new();grid.name="OriginalThreeColumnShelves";grid.columns=3;grid.add_theme_constant_override("h_separation",8);grid.add_theme_constant_override("v_separation",8);shelf_scroll.add_child(grid)
	for p in game.cabinet(int(game.state.cabinetOpens)):
		var cell=Button.new();cell.name="Medicine_"+p.id;cell.custom_minimum_size=Vector2(140,100);cell.clip_contents=true;style_button(cell,true);grid.add_child(cell);image(med_texture(p),cell,Vector2(4,6),Vector2(132,88))
		cell.pressed.connect(func():take_medicine(p.sku));cell.gui_input.connect(func(event):if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_RIGHT:package_detail(p))
''')
replace('document_detail','''func document_detail(rx: bool):
	if screen_mode!="game" or game.patient().is_empty() or modal:return
	audio.effect("paper");var c=game.patient();dialog("藥品調配單" if rx else "患者檔案",false,"檔案閱覽")
	if rx:
		paragraph(c.get("id","")+" / "+c.get("rxName",c.name),null,22,true)
		for line in c.rx:
			var p=game.by_key.get(line.get("key",line.inn),{});paragraph(p.get("name",line.inn),null,30);paragraph(p.get("inn",line.inn),null,20,true);paragraph(tx(p.get("strengthLabel",""))+"  × "+str(int(line.qty)),null,25,true)
		paragraph(c.get("note",""),null,24);paragraph(tx("醫師")+"  "+c.get("doctor",""),null,22,true);paragraph("簽名：________" if c.get("issue")=="signature" else "已簽名",null,20)
	else:
		var person=Control.new();person.custom_minimum_size=Vector2(0,160);modal_body.add_child(person);image(patient_texture(c.avatar),person,Vector2.ZERO,Vector2(128,160));label_right(c.name,person,Vector2(170,12),Vector2(modal_width-250,60),32,true);label_right(tx(c.get("gender",""))+" / "+str(int(c.age))+tx("歲"),person,Vector2(170,90),Vector2(modal_width-250,45),22)
		for pair in [["主訴","chiefComplaint"],["現病史","presentIllness"],["會診記錄","diagnosis"],["過敏記錄","allergy"],["附帶資料","extra"]]:paper_field(modal_body,pair[0],c.get(pair[1],""),130,22,24)
		if c.get("story","")!="":paragraph(c.story,null,24)
''')
s=s.replace('b.add_theme_font_size_override("font_size",21)','b.add_theme_font_size_override("font_size",14)').replace('paragraph("托盤裡還沒有藥品",tray_box,21)','paragraph("托盤裡還沒有藥品",tray_box,13)')
s+='''
func paper_content(parent: Node,pos: Vector2,dimensions: Vector2,node_name: String,rx: bool) -> VBoxContainer:
	var paper=Panel.new();paper.name=node_name;paper.set_meta("paper",true);paper.add_theme_stylebox_override("panel",box_style(true,1));place(paper,parent,pos,dimensions)
	var scroll=ScrollContainer.new();scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;place(scroll,paper,Vector2(15,12),dimensions-Vector2(30,24));var rows=VBoxContainer.new();rows.size_flags_horizontal=Control.SIZE_EXPAND_FILL;rows.add_theme_constant_override("separation",8);scroll.add_child(rows)
	return rows
func paper_top(rows: VBoxContainer,tab: String,title_text: String,code: String,rx: bool):
	var top=HBoxContainer.new();rows.add_child(top);paragraph(tab,top,11);var detail=row_button("詳細 ↗  "+("2" if rx else "1"),func():document_detail(rx),top);detail.custom_minimum_size=Vector2(100,26);detail.size_flags_horizontal=Control.SIZE_SHRINK_END;detail.add_theme_font_size_override("font_size",12)
	var row=HBoxContainer.new();rows.add_child(row);paragraph(title_text,row,22);var right=paragraph(code,row,12,true);right.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
func paper_field(rows: Node,key: String,value: String,key_width: int,key_size: int,value_size: int):
	var row=HBoxContainer.new();row.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_theme_constant_override("separation",10);rows.add_child(row);var title=paragraph(key,row,key_size);title.custom_minimum_size.x=key_width;title.size_flags_horizontal=Control.SIZE_SHRINK_BEGIN;paragraph(value,row,value_size)
func label_right(raw,parent: Node,pos: Vector2,dimensions: Vector2,font_size: int,keep=false):
	var node=label(raw,parent,pos,dimensions,font_size,false,keep);node.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT;return node
'''
p.write_text(s,encoding='utf-8')
