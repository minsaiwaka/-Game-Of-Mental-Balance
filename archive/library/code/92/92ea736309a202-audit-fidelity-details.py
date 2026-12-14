from pathlib import Path
import re
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd');s=p.read_text(encoding='utf-8-sig')
def replace(name,v):
 global s
 s,n=re.subn(rf'^func {name}\([^\n]*\n.*?(?=^func |\Z)',lambda _:v.strip()+'\n',s,flags=re.M|re.S);assert n==1
s=s.replace('var breed_memory={"cat":0,"dog":0,"human":0}','var breed_memory={"cat":0,"dog":0,"human":0}\nvar cabinet_caption: Label\nvar audit_button: Button\nvar breathe_button: Button')
s=s.replace('place(modal,self,Vector2.ZERO,Vector2(1920,1080))','place(modal,self,Vector2.ZERO,Vector2(1920,1080));modal.mouse_filter=Control.MOUSE_FILTER_IGNORE')
s=s.replace('var docked=screen_mode=="game";modal_width=', 'var docked=screen_mode=="game"\n\tif docked:scrim.color=Color(0,0,0,0);scrim.mouse_filter=Control.MOUSE_FILTER_IGNORE\n\tmodal_width=')
s=s.replace('label(Game.chapter_label(s.chapter),page,','label(tx(Game.chapter_label(s.chapter))+" · "+game_date(s.chapter),page,')
s=s.replace('bar.max_value=85;bar.show_percentage=false;','bar.max_value=100;bar.show_percentage=false;')
s=s.replace('label("本院教學藥櫃",cabinet,','cabinet_caption=label("50種 · 67款",cabinet,')
s=s.replace('label("本班完成 %d / 6"%int(s.cursor),page,','label(game_date(s.chapter),page,')
s=s.replace('progress.max_value=6;progress.value=s.cursor','progress.max_value=28;progress.value=s.chapters.size()')
s=s.replace('button("主動復核",cabinet,','audit_button=button("主動復核",cabinet,').replace('button("換氣  H−4 / P−8",cabinet,','breathe_button=button("換氣  H−4 / P−8",cabinet,')
# The original methods chain font overrides, so assign the actual Buttons first.
s=s.replace('audit_button=button("主動復核",cabinet,Vector2(15,790),Vector2(231,50),audit_order).add_theme_font_size_override("font_size",15);','audit_button=button("主動復核",cabinet,Vector2(15,790),Vector2(231,50),audit_order);audit_button.add_theme_font_size_override("font_size",15);')
s=s.replace('breathe_button=button("換氣  H−4 / P−8",cabinet,Vector2(254,790),Vector2(231,50),func():if game.breathe():refresh_stats();update_unlocks();save_current()).add_theme_font_size_override("font_size",15);','breathe_button=button("換氣  H−4 / P−8",cabinet,Vector2(254,790),Vector2(231,50),func():if game.breathe():refresh_stats();update_unlocks();save_current());breathe_button.add_theme_font_size_override("font_size",15);')
s=s.replace('var memo=c.get("story",c.get("memo",""));if memo!="":paragraph(memo,rows,13)','var memo=c.get("story",c.get("memo",""))+"　"+tx("患者自述")+"：「"+c.get("quote","")+"」";if memo!="":paragraph(memo,rows,13)')
replace('paper_rx','''func paper_rx(c: Dictionary,parent: Node,pos: Vector2,dimensions: Vector2):
	var rows=paper_content(parent,pos,dimensions,"Prescription",true)
	if c.is_empty():return
	paper_top(rows,"醫院會診單","藥品調配單","℞",true)
	var meta=Control.new();meta.custom_minimum_size.y=27;rows.add_child(meta);label(patient_name(c.get("rxName",c.get("name",""))),meta,Vector2.ZERO,Vector2(dimensions.x-210,24),12,false,true);label_right("已過有效期" if c.get("issue")=="expired" else "本日有效",meta,Vector2(dimensions.x-205,0),Vector2(170,24),12)
	var dense=c.get("rx",[]).size()>=4
	for i in c.get("rx",[]).size():
		var rx=c.rx[i];var p=game.by_key.get(rx.get("key",rx.inn),{});var row=Control.new();row.custom_minimum_size.y=50 if dense else 78;rows.add_child(row);label("%02d"%(i+1),row,Vector2(0,4),Vector2(20,24),12)
		label(p.get("name",rx.inn),row,Vector2(29,2),Vector2(dimensions.x-150 if locale=="en" or not dense else dimensions.x-300,25),14 if dense and locale=="en" else 16 if dense else 18)
		label(tx(p.get("strengthLabel",""))+" · "+tx(package_form(p)),row,Vector2(29,26 if dense else 31),Vector2(dimensions.x-150,21),11 if dense else 12,false,true)
		if not dense or locale!="en":label(p.get("enLabel",p.get("inn",rx.inn)),row,Vector2(dimensions.x-260,3) if dense else Vector2(29,53),Vector2(140 if dense else dimensions.x-150,21),10 if dense else 12,false,true)
		label_right(("___" if rx.get("unclear",false) else str(int(rx.qty)))+" "+tx(p.get("unit","盒")),row,Vector2(dimensions.x-120,7),Vector2(80,28),15 if dense else 17,true)
	paragraph(c.get("note",""),rows,11 if dense else 12)
	var signature=HBoxContainer.new();rows.add_child(signature);paragraph(tx("醫師")+" "+c.get("doctor","—"),signature,12,true);var status=paragraph("簽名：________" if c.get("issue")=="signature" else "已簽名",signature,12);status.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	var checks_box=HFlowContainer.new();checks_box.add_theme_constant_override("h_separation",14);checks_box.add_theme_constant_override("v_separation",8);rows.add_child(checks_box)
	for item in [["身份一致","identity"],["過敏 / 附件","history"],["單據完整","order"]]:
		var check=CheckBox.new();check.text=tx(item[0]);paper_check(check);check.add_theme_font_size_override("font_size",11 if dense else 12);check.button_pressed=item[1] in checked;checks_box.add_child(check);check.toggled.connect(func(value):mark_check(value,item[1]))
''')
replace('refresh_shelves','''func refresh_shelves():
	if not is_instance_valid(shelf_scroll):return
	for child in shelf_scroll.get_children():shelf_scroll.remove_child(child);child.queue_free()
	if not cabinet_open:
		if is_instance_valid(cabinet_caption):cabinet_caption.text=tx("50種 · 67款")
		var door=Control.new();door.set_script(load("res://scripts/cabinet_door.gd"));door.name="OriginalCabinetDoor";door.custom_minimum_size=Vector2(454,464);shelf_scroll.add_child(door);var badge=Panel.new();badge.set_meta("paper",true);badge.add_theme_stylebox_override("panel",box_style(true,0));place(badge,door,Vector2(144,88),Vector2(166,114));var cross=label("╋",badge,Vector2(0,0),Vector2(166,110),72,true);cross.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;var number=label("B – 07",door,Vector2(122,224),Vector2(210,48),30,true,true);number.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;button("打開藥櫃",door,Vector2(122,322),Vector2(210,60),toggle_cabinet);return
	var ordered=game.cabinet(int(game.state.cabinetOpens));if is_instance_valid(cabinet_caption):cabinet_caption.text=tx(str(ordered.size())+"款封裝")
	var grid=GridContainer.new();grid.name="OriginalThreeColumnShelves";grid.columns=3;grid.add_theme_constant_override("h_separation",8);grid.add_theme_constant_override("v_separation",8);shelf_scroll.add_child(grid)
	for p in ordered:
		var cell=Button.new();cell.name="Medicine_"+p.id;cell.custom_minimum_size=Vector2(140,100);cell.clip_contents=true;style_button(cell,true);grid.add_child(cell);image(med_texture(p),cell,Vector2(4,6),Vector2(132,88));cell.pressed.connect(func():take_medicine(p.sku));cell.gui_input.connect(func(event):if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_RIGHT:package_detail(p))
''')
s=s.replace('func refresh_stats():\n\tif game.state.is_empty():return','func refresh_stats():\n\tif game.state.is_empty():return\n\tif is_instance_valid(audit_button):audit_button.disabled=game.state.phase!="playing" or game.state.get("currentAudit",false) or modal_pauses;audit_button.text=tx("已復核" if game.state.get("currentAudit",false) else "主動復核")\n\tif is_instance_valid(breathe_button):breathe_button.disabled=game.state.phase not in ["intro","transition"] or game.state.daily.get("breathed",false) or game.state.stats.h<8 or modal_pauses')
s=s.replace('tx("關上藥櫃" if cabinet_open else "打開藥櫃")','tx("關閉藥櫃 ▴" if cabinet_open else "打開藥櫃 ▾")')
s=s.replace('dialog("藥物資料室",false,"DRUG ARCHIVE")','dialog("藥物資料室",modal_pauses,"DRUG ARCHIVE")').replace('dialog(c.name,false,"DRUG FILE")','dialog(c.name,modal_pauses,"DRUG FILE")').replace('dialog(item.title,false,"07號窗口 · 值班手冊")','dialog(item.title,modal_pauses,"07號窗口 · 值班手冊")')
s+='''
func game_date(chapter: int) -> String:return "26.11.%02d"%(3+mini(chapter,27))
func package_form(p: Dictionary) -> String:
	var text=p.get("name","")+" "+p.get("enLabel","")+" "+p.get("releaseType","");var form=p.get("form","");var dosage=p.get("dosageForm","");var er=RegEx.create_from_string("緩釋|\\\\b(?:ER|SR|XR)\\\\b|extended").search(text)!=null;var ec="腸溶" in text or "delayed" in text
	if "濃縮" in text:return "口服濃縮液"
	if "顆粒" in text:return "顆粒劑"
	if "液" in text or form in ["bottle","oral-vial","liquid","oral-liquid"] or dosage=="solution":return "口服液"
	if "膠囊" in text or "capsule" in dosage:return "腸溶膠囊" if ec else "緩釋膠囊" if er else "膠囊"
	return "緩釋片" if er else "腸溶片" if ec else "普通片"
'''
p.write_text(s,encoding='utf-8')
