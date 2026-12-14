from pathlib import Path
import re

project = Path('outputs/精神配平師-Godot-0.1.0')
path = project / 'scripts/main.gd'
source = path.read_text(encoding='utf-8')

def replace(name, value):
    global source
    pattern = rf'^func {name}\([^\n]*\n.*?(?=^func |\Z)'
    source, count = re.subn(pattern, lambda _: value.strip()+'\n', source, flags=re.M|re.S)
    assert count == 1, (name, count)

source = source.replace('var diagnostic=false', '''var diagnostic=false
var modal_panel: Panel
var modal_scroll: ScrollContainer
var modal_header: Control
var modal_width=1160.0
var modal_max_height=940.0
var editor_outputs={}
var nickname_count: Label
var preview_music=""
var self_confirmation=false
var ambient_preview_index=0
''')

replace('label', '''func label(raw,parent: Node,pos=Vector2.ZERO,dimensions=Vector2(500,40),font_size=26,white=false,keep=false) -> Label:
	var node=Label.new();node.text=str(raw) if keep else tx(raw);node.add_theme_font_size_override("font_size",font_size);node.add_theme_color_override("font_color",Color.BLACK if white or is_paper(parent) else Color.WHITE);node.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;node.mouse_filter=Control.MOUSE_FILTER_IGNORE;place(node,parent,pos,dimensions);return node
''')
replace('button', '''func button(raw,parent: Node,pos: Vector2,dimensions: Vector2,callback: Callable,white=false) -> Button:
	var node=Button.new();node.text=tx(raw);node.clip_text=true;node.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS;node.add_theme_font_size_override("font_size",18);place(node,parent,pos,dimensions);style_button(node,white or is_paper(parent));node.pressed.connect(callback);return node
''')
replace('dialog', '''func dialog(title_text: String,pauses: bool=true,eyebrow="MENTAL BALANCE"):
	close_modal();modal_pauses=pauses
	modal=Control.new();modal.name="Dialog";place(modal,self,Vector2.ZERO,Vector2(1920,1080))
	var scrim=ColorRect.new();scrim.color=Color(0,0,0,.58);place(scrim,modal,Vector2.ZERO,Vector2(1920,1080))
	var docked=screen_mode=="game";modal_width=1300.0 if docked else 1160.0;modal_max_height=840.0 if docked else 940.0
	modal_panel=Panel.new();modal_panel.name="OriginalPaperDialog";modal_panel.set_meta("paper",true);modal_panel.add_theme_stylebox_override("panel",box_style(true,3));place(modal_panel,modal,Vector2(60 if docked else 380,70),Vector2(modal_width,modal_max_height))
	modal_header=Control.new();place(modal_header,modal_panel,Vector2(3,3),Vector2(modal_width-6,52));var band=ColorRect.new();band.color=Color.BLACK;place(band,modal_header,Vector2.ZERO,modal_header.size)
	label(eyebrow,modal_header,Vector2(27,12),Vector2(modal_width-240,28),13).add_theme_color_override("font_color",Color.WHITE)
	var close=button("×  Esc",modal_header,Vector2(modal_width-125,8),Vector2(96,36),dismiss_dialog);style_button(close,false);close.add_theme_font_size_override("font_size",19)
	modal_scroll=ScrollContainer.new();modal_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;place(modal_scroll,modal_panel,Vector2(32 if docked else 38,80 if docked else 85),Vector2(modal_width-(64 if docked else 76),modal_max_height-120))
	modal_body=VBoxContainer.new();modal_body.name="PaperContent";modal_body.add_theme_constant_override("separation",18);modal_body.size_flags_horizontal=Control.SIZE_EXPAND_FILL;modal_scroll.add_child(modal_body)
	paragraph(title_text,null,31 if docked else 34)
	call_deferred("fit_dialog",modal)
	if pauses:audio.set_paused(true)
''')
replace('paragraph', '''func paragraph(raw,parent: Node=null,font_size: int=19,keep=false) -> Label:
	if parent==null:parent=modal_body
	var node=Label.new();node.text=str(raw) if keep else tx(raw);node.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;node.add_theme_font_size_override("font_size",font_size);node.add_theme_constant_override("line_spacing",int(font_size*.45));node.add_theme_color_override("font_color",Color.BLACK if is_paper(parent) else Color.WHITE);node.size_flags_horizontal=Control.SIZE_EXPAND_FILL;parent.add_child(node);return node
''')
replace('row_button', '''func row_button(raw,callback: Callable,parent: Node=null) -> Button:
	if parent==null:parent=modal_body
	var node=Button.new();node.text=tx(raw);node.custom_minimum_size=Vector2(0,48);node.clip_text=true;node.alignment=HORIZONTAL_ALIGNMENT_LEFT;node.add_theme_font_size_override("font_size",18);node.size_flags_horizontal=Control.SIZE_EXPAND_FILL;parent.add_child(node);style_button(node,is_paper(parent));node.pressed.connect(callback);return node
''')
replace('close_modal', '''func close_modal():
	if preview_music!="" and is_instance_valid(audio):audio.set_scene(preview_music);preview_music=""
	if is_instance_valid(modal):remove_child(modal);modal.queue_free()
	modal=null;modal_pauses=false;modal_locked=false
	if is_instance_valid(audio):audio.set_paused(false)
''')
replace('show_title', '''func show_title():
	save_current();wipe();screen_mode="title";audio.hospital=false;audio.set_scene("menu")
	var wall=Control.new();wall.set_script(load("res://scripts/title_wall.gd"));place(wall,page,Vector2.ZERO,Vector2(1920,1080))
	var has_employee=bool(profile.get("employee"));var height=730+(42 if has_employee else 0);var paper=Panel.new();paper.name="OriginalTitleChart";paper.set_meta("paper",true);paper.add_theme_stylebox_override("panel",box_style(true,3));place(paper,page,Vector2(680,(1080-height)/2.0),Vector2(560,height))
	var clip=Panel.new();place(clip,paper,Vector2(235,-14),Vector2(90,22));clip.add_theme_stylebox_override("panel",box_style(false,5))
	var hospital=label("臨 港 精 神 衛 生 中 心",paper,Vector2(46,32),Vector2(468,36),15);hospital.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;rule(paper,Vector2(46,76),468,Color.BLACK,2)
	label("精神科 / 值班病歷",paper,Vector2(46,89),Vector2(300,26),12);var number=label("NO. 0007",paper,Vector2(360,89),Vector2(154,26),12);number.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	var title_label=label("精神配平師",paper,Vector2(46,137),Vector2(468,72),46);title_label.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	var english=label("MENTAL BALANCE",paper,Vector2(46,215),Vector2(468,28),12,false,true);english.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	var y=263
	if has_employee:label("值班員",paper,Vector2(46,y),Vector2(90,34),15);label(profile.employee.name,paper,Vector2(150,y),Vector2(364,34),15,false,true);rule(paper,Vector2(46,y+37),468,Color.BLACK);y+=42
	label("接診時間",paper,Vector2(46,y),Vector2(100,34),15);label("26.11.03—26.11.30",paper,Vector2(150,y),Vector2(364,34),15,false,true);rule(paper,Vector2(46,y+38),468,Color.BLACK);y+=55
	var ended=not game.state.is_empty() and bool(game.state.get("ending"));var can_continue=not game.state.is_empty() and not ended and has_employee
	var entries=[["繼續" if can_continue else "重新開始" if ended else "開始",func():resume_screen() if can_continue else restart_campaign() if ended else start_new()],["存檔／讀檔",func():save_slots(0)],["成就",show_achievements],["選項",options],["致謝",credits],["退出",exit_game]]
	for i in entries.size():
		var b=button(entries[i][0],paper,Vector2(46,y+i*51),Vector2(468,48),entries[i][1],true);b.add_theme_font_size_override("font_size",22);b.add_theme_stylebox_override("normal",box_style(true,0));label("%02d"%(i+1),b,Vector2(17,15),Vector2(40,18),11,true,true)
	y+=321;rule(paper,Vector2(46,y),468,Color.BLACK);label("科普模擬",paper,Vector2(46,y+12),Vector2(230,24),11);var version=label("Godot 0.1.0",paper,Vector2(294,y+12),Vector2(220,24),11,false,true);version.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
''')
replace('character_editor', '''func character_editor():
	dialog("員工證登記",true,"人事登記 · 存檔 "+str(editor_slot+1));editor_outputs.clear()
	var body=Control.new();body.name="OriginalEmployeeEditor";body.custom_minimum_size=Vector2(0,648);modal_body.add_child(body);var field_width=modal_width-76-350
	var preview=Panel.new();preview.add_theme_stylebox_override("panel",box_style(true,3));place(preview,body,Vector2(0,4),Vector2(320,455));edit_preview=image(employee_texture(editor_parts),preview,Vector2(32,25),Vector2(256,320))
	var caption=label("臨港精神衛生中心\\n藥劑科 · 07號窗口",preview,Vector2(12,364),Vector2(296,70),15);caption.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	label("姓名",body,Vector2(350,0),Vector2(field_width,28),18)
	name_input=LineEdit.new();name_input.name="NicknameInput";name_input.text=editor_name;name_input.add_theme_font_size_override("font_size",24);name_input.add_theme_stylebox_override("normal",box_style(true,2));name_input.add_theme_stylebox_override("focus",box_style(true,2));name_input.add_theme_color_override("font_color",Color.BLACK);name_input.add_theme_color_override("caret_color",Color.BLACK);place(name_input,body,Vector2(350,34),Vector2(field_width,48));name_input.text_changed.connect(func(value):editor_name=value;validate_nickname())
	label("中文或混合最多8字；英文最多20字。",body,Vector2(350,94),Vector2(field_width-90,24),13);nickname_count=label("",body,Vector2(350+field_width-80,94),Vector2(80,24),13);nickname_count.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	nickname_error=label("",body,Vector2(350,122),Vector2(field_width,24),15)
	rule(body,Vector2(350,154),field_width,Color.BLACK);label("種族",body,Vector2(350,169),Vector2(150,30),18)
	var species=paper_select(body,Vector2(350+field_width-180,162),Vector2(180,40),["人類","貓","狗"],["human","cat","dog"].find(editor_parts.species));species.name="SpeciesSelect";species.item_selected.connect(func(index):editor_parts.species=["human","cat","dog"][index];editor_parts.breed=0;character_editor())
	if editor_parts.species=="human":
		rule(body,Vector2(350,214),field_width,Color.BLACK);rule(body,Vector2(350,264),field_width,Color.BLACK);label("性別",body,Vector2(350,226),Vector2(80,30),18)
		var group=ButtonGroup.new()
		for i in 2:
			var radio=CheckBox.new();radio.name="GenderRadio"+str(i);radio.text=tx("男" if i==0 else "女");radio.button_group=group;radio.button_pressed=int(editor_parts.gender)==i;paper_check(radio);radio.add_theme_font_size_override("font_size",18);place(radio,body,Vector2(455+i*105,220),Vector2(90,38));radio.pressed.connect(func():editor_parts.gender=i;refresh_editor())
		var fields=["hair","eyes","brows","nose","mouth","face","accessory","outfit"];var names=["髮型","眼睛","眉形","鼻型","嘴型","臉型","配件","衣著"]
		for i in fields.size():
			var key=fields[i];var y=278+i*34;label(names[i],body,Vector2(350,y+4),Vector2(64,30),17)
			button("◀",body,Vector2(419,y),Vector2(34,28),func():step_component(key,-1)).add_theme_font_size_override("font_size",14)
			var out=label("",body,Vector2(458,y+3),Vector2(field_width-148,30),16);out.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;editor_outputs[key]=out
			button("▶",body,Vector2(350+field_width-34,y),Vector2(34,28),func():step_component(key,1)).add_theme_font_size_override("font_size",14)
	else:
		rule(body,Vector2(350,214),field_width,Color.BLACK);label("品種",body,Vector2(350,226),Vector2(100,30),18);var breeds=game.data.appearance.breeds[editor_parts.species];label(breeds[int(editor_parts.breed)],body,Vector2(480,226),Vector2(field_width-130,30),18)
		for i in breeds.size():
			var b=button(breeds[i],body,Vector2(350+(i%3)*(field_width+10)/3,280+int(i/3)*62),Vector2((field_width-20)/3,52),func():editor_parts.breed=i;character_editor());b.add_theme_font_size_override("font_size",17);style_button(b,i!=int(editor_parts.breed))
	button("返回",body,Vector2(480,586),Vector2(180,50),show_title);var next=button("核對員工證 →",body,Vector2(680,586),Vector2(field_width+350-680,50),confirm_employee);style_button(next,false)
	refresh_editor();validate_nickname()
''')
replace('refresh_editor', '''func refresh_editor():
	edit_preview.texture=employee_texture(editor_parts)
	for key in editor_outputs:
		var names=game.data.appearance.names[key];editor_outputs[key].text=tx(names[int(editor_parts[key])])+" %d/%d"%[int(editor_parts[key])+1,names.size()]
''')
replace('validate_nickname', '''func validate_nickname():
	if is_instance_valid(nickname_error):nickname_error.text="" if editor_name.strip_edges()=="" or nickname_valid() else tx("中文或混合暱稱最多8字。")+" / "+tx("英文暱稱最多20字。")
	if is_instance_valid(nickname_count):nickname_count.text=str(editor_name.strip_edges().length())+" / "+str(20 if editor_name.is_valid_ascii_identifier() else 8)
''')
replace('credits', '''func credits():
	dialog("致謝",true,"CREDITS")
	var article=VBoxContainer.new();article.size_flags_horizontal=Control.SIZE_EXPAND_FILL;article.add_theme_constant_override("separation",0);modal_body.add_child(article)
	for entry in [["核心製作","Codex"],["數值設計","xoowjo"],["視覺設計","MinsaiWaka"],["流程決策","梦醉琉璃夜"],["特別顧問","Wdvghyu"],["文案設計","JaneQ"]]:
		var row=Control.new();row.custom_minimum_size=Vector2(0,76);article.add_child(row);label(entry[0],row,Vector2(70,19),Vector2(330,40),19);label(entry[1],row,Vector2(430,15),Vector2(530,44),25,false,true);rule(row,Vector2(70,73),900,Color.BLACK)
	modal_actions([["返回標題",show_title]])
''')
replace('options', '''func options():
	dialog("選項",true,"選項");modal_body.add_theme_constant_override("separation",0)
	var row=option_row("語言 / Language");var languages=paper_select(row,Vector2(modal_width-76-260,6),Vector2(240,38),["繁體中文","English","日本語"],["zh-Hant","en","ja"].find(locale));languages.item_selected.connect(set_language)
	option_toggle("音訊","enabled",true)
	for item in [["音樂","musicVolume",.35],["操作音效","effectVolume",.4],["雨聲","rainVolume",.18],["醫院環境音","ambientVolume",.28]]:
		var r=option_row(item[0]);var right=modal_width-76;var value=label("%d%%"%int(settings.get(item[1],item[2])*100),r,Vector2(right-137,14),Vector2(66,30),17)
		var slider=HSlider.new();slider.name=item[1];slider.min_value=0;slider.max_value=100;slider.step=1;slider.value=settings.get(item[1],item[2])*100;place(slider,r,Vector2(right*.48,13),Vector2(right*.52-154,28));paper_slider(slider)
		slider.value_changed.connect(func(v):settings[item[1]]=v/100;value.text="%d%%"%int(v);audio.apply();store.write(false))
		if item[1] in ["effectVolume","ambientVolume"]:
			var b=button("試聽",r,Vector2(right-70,10),Vector2(70,34),func():preview_effect(item[1]));b.add_theme_font_size_override("font_size",15)
	option_toggle("遠處人聲","eerieEnabled",true);option_toggle("窗口異動","motion",true);option_toggle("會診面孔","clinicFace",true)
	row=option_row("音樂試聽");var score_ids=["menu","day","night","lateDay","lateNight","deepDay","deepNight","lastDay","lastNight","selfNight","spring","endingNight","wine","worm","bone","fog"];var select=paper_select(row,Vector2(modal_width-76-260,6),Vector2(240,38),["標題","日班","夜班","後段日班","後段夜班","深段日班","深段夜班","末段日班","末段夜班","終夜 · 空診室","歸檔Ⅰ","歸檔Ⅱ","歸檔Ⅲ","歸檔Ⅳ","歸檔Ⅴ","歸檔Ⅵ"],0);select.item_selected.connect(func(i):if preview_music=="":preview_music=audio.current;audio.set_scene(score_ids[i]))
	row=option_row("全螢幕");button("退出全螢幕" if settings.get("fullscreen",false) else "進入全螢幕",row,Vector2(modal_width-76-240,6),Vector2(240,38),func():toggle_fullscreen();options())
	option_toggle("整數像素縮放","integerScale",false);option_toggle("背景網點","grain",true);modal_actions([["返回",close_modal]])
''')
replace('save_slots', '''func save_slots(index_page: int):
	save_current();slot_page=clampi(index_page,0,3);dialog("存檔／讀檔",true,"人事檔案室");var width=modal_width-(64 if screen_mode=="game" else 76)
	var nav=Control.new();nav.custom_minimum_size=Vector2(0,54);modal_body.add_child(nav);rule(nav,Vector2.ZERO,width,Color.BLACK);rule(nav,Vector2(0,53),width,Color.BLACK)
	button("上一頁",nav,Vector2(0,9),Vector2(120,36),func():save_slots(slot_page-1)).disabled=slot_page==0;var range_text=label("%02d–%02d / 20"%[slot_page*5+1,slot_page*5+5],nav,Vector2(160,12),Vector2(width-320,35),17,false,true);range_text.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;button("下一頁",nav,Vector2(width-120,9),Vector2(120,36),func():save_slots(slot_page+1)).disabled=slot_page==3
	var grid=GridContainer.new();grid.name="OriginalSaveGrid";grid.columns=2;grid.add_theme_constant_override("h_separation",12);grid.add_theme_constant_override("v_separation",12);modal_body.add_child(grid)
	for i in range(slot_page*5,slot_page*5+5):
		var slot=store.bank.slots[i];var cell=Panel.new();cell.custom_minimum_size=Vector2((width-12)/2,191);cell.set_meta("paper",true);cell.add_theme_stylebox_override("panel",box_style(true,3 if i==int(store.bank.activeSlot) else 1));grid.add_child(cell)
		label("檔案 %02d"%(i+1),cell,Vector2(16,12),Vector2(180,25),13);if i==int(store.bank.activeSlot):label("使用中 · 自動保存",cell,Vector2(210,12),Vector2((width-12)/2-230,25),13)
		rule(cell,Vector2(16,40),(width-12)/2-32,Color.BLACK)
		if slot:
			var c=slot.campaign;label(slot.profile.get("employee",{}).get("name",slot.profile.get("nickname","")),cell,Vector2(16,48),Vector2((width-12)/2-32,34),20,false,true);label(slot_caption(c)+" · "+str(c.records.size())+tx("份單據"),cell,Vector2(16,83),Vector2((width-12)/2-32,26),15,false,true);label(str(slot.get("updatedAt","—")).replace("T"," ").left(16),cell,Vector2(16,113),Vector2(450,22),12,false,true)
			var actions=[["存入",func():confirm("覆寫檔案","此欄進度將由目前進度取代。",func():save_to_slot(i))],["記錄",func():store.bank.activeSlot=i;store.write();load_active(false);records_panel()],["刪除",func():confirm("刪除檔案","此欄進度將被刪除。",func():delete_slot(i))],["讀取",func():store.bank.activeSlot=i;store.write();load_active()]]
			for j in actions.size():
				var b=button(actions[j][0],cell,Vector2(16+j*88,147),Vector2(80,31),actions[j][1]);b.add_theme_font_size_override("font_size",14);if j==0:b.disabled=not profile.get("employee")
		else:
			label("空白檔案",cell,Vector2(16,49),Vector2(400,34),20);label("—",cell,Vector2(16,85),Vector2(400,26),15)
			button("新建值班員",cell,Vector2(16,147),Vector2(160,31),func():editor_slot=i;editor_name="";character_editor()).add_theme_font_size_override("font_size",14)
			var b=button("存入",cell,Vector2(190,147),Vector2(90,31),func():save_to_slot(i));b.add_theme_font_size_override("font_size",14);b.disabled=not profile.get("employee")
	modal_actions([["匯入舊版存檔",import_save],["返回",close_modal]])
''')
replace('show_achievements', '''func show_achievements():
	dialog("成就");paragraph(str(profile.unlocked.size())+" / 48",null,15,true)
	var grid=GridContainer.new();grid.name="OriginalAchievementGrid";grid.columns=2;grid.add_theme_constant_override("h_separation",18);grid.add_theme_constant_override("v_separation",14);grid.size_flags_horizontal=Control.SIZE_EXPAND_FILL;modal_body.add_child(grid);var w=(modal_width-(64 if screen_mode=="game" else 76)-18)/2
	for i in game.data.story.achievements.size():
		var a=game.data.story.achievements[i];var unlocked=profile.unlocked.has(a.id);var card=Panel.new();card.custom_minimum_size=Vector2(w,120);card.add_theme_stylebox_override("panel",box_style(true,1));grid.add_child(card);var index=i if unlocked else 48;image(region(load("res://assets/achievements.png"),Rect2((index%16)*48,(index/16)*48,48,48)),card,Vector2(14,20),Vector2(64,64));label(a.title if unlocked else "？",card,Vector2(94,14),Vector2(w-110,48),18 if unlocked else 30,false,unlocked)
		if unlocked:label(a.description,card,Vector2(94,64),Vector2(w-110,50),14)
	modal_actions([["返回",close_modal]])
''')

# Extra helpers keep all popup controls white, and measure content before centering.
source += '''
func is_paper(node: Node) -> bool:
	while node!=null:
		if node.has_meta("paper"):return bool(node.get_meta("paper"))
		node=node.get_parent()
	return false
func style_button(node: Button,paper: bool):
	node.add_theme_stylebox_override("normal",box_style(paper,1 if paper else 2));node.add_theme_stylebox_override("hover",box_style(not paper,1));node.add_theme_stylebox_override("pressed",box_style(not paper,2));node.add_theme_stylebox_override("focus",box_style(paper,2));node.add_theme_stylebox_override("disabled",box_style(paper,1))
	for key in ["font_color","font_focus_color","font_disabled_color"]:node.add_theme_color_override(key,Color.BLACK if paper else Color.WHITE)
	for key in ["font_hover_color","font_pressed_color","font_hover_pressed_color"]:node.add_theme_color_override(key,Color.WHITE if paper else Color.BLACK)
func rule(parent: Node,pos: Vector2,width: float,ink=Color.WHITE,height=1):
	var line=ColorRect.new();line.mouse_filter=Control.MOUSE_FILTER_IGNORE;line.color=ink;place(line,parent,pos,Vector2(width,height));return line
func fit_dialog(expected: Control):
	await get_tree().process_frame
	if not is_instance_valid(expected) or modal!=expected:return
	var padding=28 if screen_mode=="game" else 34;var h=min(modal_max_height,modal_scroll.position.y+modal_body.get_combined_minimum_size().y+padding)
	modal_panel.size.y=h;modal_panel.position.y=(1080-h)/2;modal_scroll.size.y=h-modal_scroll.position.y-padding
func paper_select(parent: Node,pos: Vector2,dimensions: Vector2,items: Array,selected=0) -> OptionButton:
	var node=OptionButton.new();node.add_theme_font_size_override("font_size",18);place(node,parent,pos,dimensions);style_button(node,true)
	for item in items:node.add_item(tx(item))
	node.select(max(0,selected));var popup=node.get_popup();popup.add_theme_stylebox_override("panel",box_style(true,1));popup.add_theme_stylebox_override("hover",box_style(false,0));popup.add_theme_color_override("font_color",Color.BLACK);popup.add_theme_color_override("font_hover_color",Color.WHITE)
	var arrow=Image.create(9,5,false,Image.FORMAT_RGBA8);arrow.fill(Color(0,0,0,0))
	for y in 5:
		for x in range(y,9-y):arrow.set_pixel(x,y,Color.BLACK)
	node.add_theme_icon_override("arrow",ImageTexture.create_from_image(arrow));return node
func paper_check(node: CheckBox):
	for key in ["font_color","font_hover_color","font_pressed_color","font_hover_pressed_color","font_focus_color"]:node.add_theme_color_override(key,Color.BLACK)
	for key in ["checked","unchecked","checked_disabled","unchecked_disabled","radio_checked","radio_unchecked","radio_checked_disabled","radio_unchecked_disabled"]:node.add_theme_icon_override(key,check_icon("unchecked" not in key,false))
func paper_slider(node: HSlider):
	var track=StyleBoxFlat.new();track.bg_color=Color.BLACK;track.content_margin_top=4;track.content_margin_bottom=4
	for key in ["slider","grabber_area","grabber_area_highlight"]:node.add_theme_stylebox_override(key,track)
	var thumb=Image.create(18,26,false,Image.FORMAT_RGBA8);thumb.fill(Color.BLACK)
	for key in ["grabber","grabber_highlight","grabber_disabled"]:node.add_theme_icon_override(key,ImageTexture.create_from_image(thumb))
func modal_actions(actions: Array):
	var row=HBoxContainer.new();row.alignment=BoxContainer.ALIGNMENT_END;row.add_theme_constant_override("separation",14);row.custom_minimum_size.y=54;modal_body.add_child(row)
	for entry in actions:
		var b=row_button(entry[0],entry[1],row);b.size_flags_horizontal=Control.SIZE_SHRINK_END;b.custom_minimum_size.x=150;b.alignment=HORIZONTAL_ALIGNMENT_CENTER
		if entry==actions.back():style_button(b,false)
	return row
func step_component(key: String,step: int):
	var count=game.data.appearance.names[key].size();editor_parts[key]=posmod(int(editor_parts[key])+step,count);refresh_editor()
func confirm_employee():
	if not nickname_valid():nickname_error.text=tx("請輸入有效姓名。");return
	dialog("領取員工證",true,"人事登記");employee_badge({"name":editor_name.strip_edges(),"parts":editor_parts,"number":"待發證"});paragraph("姓名和肖像將隨這份存檔歸檔。確認發證後不再更改。")
	modal_actions([["返回核對",character_editor],["確認領證，開始值班",issue_certificate]])
func employee_badge(employee: Dictionary,parent: Node=null):
	if parent==null:parent=modal_body
	var badge=Panel.new();badge.set_meta("paper",true);badge.add_theme_stylebox_override("panel",box_style(true,3));badge.custom_minimum_size=Vector2(660,270);badge.size_flags_horizontal=Control.SIZE_SHRINK_CENTER;parent.add_child(badge);var band=rule(badge,Vector2(3,3),654,Color.BLACK,46);label("臨港精神衛生中心",band,Vector2(18,9),Vector2(600,32),18).add_theme_color_override("font_color",Color.WHITE)
	image(employee_texture(employee.parts),badge,Vector2(28,72),Vector2(128,160));label("藥劑科 · 07號窗口",badge,Vector2(188,68),Vector2(430,30),15);label(employee.name,badge,Vector2(188,110),Vector2(430,50),32,false,true);label(employee.get("number",""),badge,Vector2(188,169),Vector2(430,32),18,false,true);rule(badge,Vector2(188,213),430,Color.BLACK);label("員 工 證",badge,Vector2(188,224),Vector2(430,32),19)
func restart_campaign():
	game.new_game(int(Time.get_unix_time_from_system()*1000)&0xffffffff);tray={};checked=[];cabinet_open=false;game.start_chapter();save_current();resume_screen()
func slot_caption(c: Dictionary) -> String:
	if c.get("ending"):return tx(game.data.story.endings.get(c.ending,{}).get("title","已歸檔"))
	return tx("交班歸檔" if c.chapter>=28 else "終夜" if c.chapter==27 else Game.chapter_label(c.chapter))
func option_row(text: String) -> Control:
	var row=Control.new();row.custom_minimum_size=Vector2(0,50);modal_body.add_child(row);label(text,row,Vector2(0,12),Vector2(modal_width*.42,32),20);rule(row,Vector2(0,49),modal_width-(64 if screen_mode=="game" else 76),Color.BLACK);return row
func option_toggle(text: String,key: String,fallback: bool):
	var row=option_row(text);var check=CheckBox.new();paper_check(check);check.button_pressed=settings.get(key,fallback);place(check,row,Vector2(modal_width-76-45,8),Vector2(40,36));check.toggled.connect(func(value):settings[key]=value;audio.apply();apply_display();store.write(false))
func toggle_fullscreen():
	settings.fullscreen=not settings.get("fullscreen",false);DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if settings.fullscreen else DisplayServer.WINDOW_MODE_WINDOWED);store.write(false)
func apply_display():
	get_window().content_scale_stretch=Window.CONTENT_SCALE_STRETCH_INTEGER if settings.get("integerScale",false) else Window.CONTENT_SCALE_STRETCH_FRACTIONAL
	if is_instance_valid(page):page.queue_redraw()
func preview_effect(key: String):
	if key=="effectVolume":audio.effect("achievement")
	else:
		var id=["telephone","footsteps","bed"][ambient_preview_index%3];ambient_preview_index+=1;audio.ambience.stream=load("res://assets/audio/fx_"+id+".wav");audio.ambience.play()
'''

path.write_text(source,encoding='utf-8')
