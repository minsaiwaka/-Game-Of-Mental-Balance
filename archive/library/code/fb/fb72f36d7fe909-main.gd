extends Control
## Native Control tree; no HTML, browser, JavaScript interpreter or WebView.
const Game=preload("res://scripts/game.gd")
const Store=preload("res://scripts/store.gd")
const Portrait=preload("res://scripts/portrait.gd")
const Room=preload("res://scripts/room.gd")
const Sound=preload("res://scripts/audio.gd")
var game=Game.new()
var store=Store.new()
var painter=Portrait.new()
var audio
var locales: Dictionary
var locale="zh-Hant"
var translation_keys: Dictionary={}
var translation_cache: Dictionary={}
var name_locales: Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://data/name-locales.json"))
var page: Control
var modal: Control
var modal_body: VBoxContainer
var modal_pauses=false
var modal_locked=false
var screen_mode="title"
var room
var profile: Dictionary={"unlocked":{},"history":[]}
var tray: Dictionary={}
var checked: Array=[]
var cabinet_open=false
var shelf_scroll: ScrollContainer
var tray_box: VBoxContainer
var stat_labels: Dictionary={}
var stat_bars: Dictionary={}
var timer_label: Label
var timer_bar: ProgressBar
var cabinet_button: Button
var auto_timer=0.0
var visual_timer=0.0
var gap_remaining=3200.0
var toast_queue: Array=[]
var toast_panel: Control
var toast_age=0.0
var notice_panel: Control
var notice_age=0.0
var slot_page=0
var editor_parts={"species":"human","gender":0,"hair":0,"eyes":0,"brows":0,"nose":0,"mouth":0,"face":0,"accessory":0,"outfit":0,"breed":0}
var editor_name=""
var editor_slot=0
var edit_preview: TextureRect
var name_input: LineEdit
var nickname_error: Label
var issuing=false
var settings: Dictionary
var diagnostic=false
var modal_panel: Panel
var modal_scroll: ScrollContainer
var modal_header: Control
var modal_timer: Label
var modal_width=1160.0
var modal_max_height=940.0
var editor_outputs={}
var nickname_count: Label
var preview_music=""
var self_confirmation=false
var ambient_preview_index=0
var referral_reason=""
var reference_ui: Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://data/ui-reference.json"))
var pending_shelf_scroll=0
var last_save_error=""
var breed_memory={"cat":0,"dog":0,"human":0}
var quitting=false
var window_wait=randf_range(60,130)
var cabinet_caption: Label
var top_audio_button: Button
var audit_button: Button
var breathe_button: Button


func _ready():
	settings=store.bank.settings;locale=settings.get("locale","zh-Hant")
	locales=JSON.parse_string(FileAccess.get_file_as_string("res://data/locales.json"))
	make_theme();audio=Sound.new();audio.settings=settings;add_child(audio)
	get_tree().auto_accept_quit=false
	if DisplayServer.get_name()!="headless":
		DisplayServer.window_set_min_size(Vector2i(960,540))
		if settings.get("fullscreen",false):DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
	apply_display();load_active(false);show_title()
	if "--qa-flow" in OS.get_cmdline_user_args():diagnostic=true;call_deferred("qa_flow")
func _notification(what):
	if what==NOTIFICATION_WM_CLOSE_REQUEST:exit_game()
	if quitting:return
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and screen_mode=="game" and not modal and not diagnostic:pause_menu()
func box_style(white: bool=false,border: int=2) -> StyleBoxFlat:
	var style=StyleBoxFlat.new();style.bg_color=Color.WHITE if white else Color.BLACK;style.border_color=Color.BLACK if white else Color.WHITE;style.set_border_width_all(border);style.set_content_margin_all(0);return style
func make_theme():
	var font=load("res://assets/Pixel.otf");var fallback=load("res://assets/ArkPixel.ttf");font.antialiasing=0;fallback.antialiasing=0;font.fallbacks=[fallback];font.opentype_feature_overrides={"liga":0,"clig":0,"calt":0};fallback.opentype_feature_overrides={"liga":0,"clig":0,"calt":0}
	var theme_value=Theme.new();theme_value.default_font=font;theme_value.default_font_size=26
	for k in ["Label","Button","CheckBox","OptionButton","LineEdit"]:theme_value.set_color("font_color",k,Color.WHITE)
	theme_value.set_stylebox("normal","Button",box_style());theme_value.set_stylebox("hover","Button",box_style(true));theme_value.set_stylebox("pressed","Button",box_style(true,3));theme_value.set_stylebox("focus","Button",box_style(false,3));theme_value.set_stylebox("disabled","Button",box_style(false,1));theme_value.set_color("font_hover_color","Button",Color.BLACK);theme_value.set_color("font_pressed_color","Button",Color.BLACK)
	theme_value.set_stylebox("panel","Panel",box_style());theme_value.set_stylebox("normal","LineEdit",box_style());theme_value.set_stylebox("focus","LineEdit",box_style(false,3));theme_value.set_stylebox("background","ProgressBar",box_style(false,1));var fill=StyleBoxFlat.new();fill.bg_color=Color.WHITE;theme_value.set_stylebox("fill","ProgressBar",fill);
	for style_name in ["normal","hover","pressed","disabled","focus"]:theme_value.set_stylebox(style_name,"CheckBox",StyleBoxEmpty.new())
	for icon_name in ["checked","unchecked","checked_disabled","unchecked_disabled"]:theme_value.set_icon(icon_name,"CheckBox",check_icon(icon_name.begins_with("checked"),true))
	for cls in ["HScrollBar","VScrollBar"]:
		for name in ["scroll","scroll_focus"]:theme_value.set_stylebox(name,cls,box_style(false,1))
		for name in ["grabber","grabber_highlight","grabber_pressed"]:theme_value.set_stylebox(name,cls,box_style(true,1))
	for name in ["slider","grabber_area","grabber_area_highlight"]:theme_value.set_stylebox(name,"HSlider",box_style(false,1))
	theme_value.set_color("font_disabled_color","Button",Color.WHITE)
	for color_name in ["font_color","font_hover_color","font_pressed_color","font_hover_pressed_color","font_focus_color"]:theme_value.set_color(color_name,"CheckBox",Color.WHITE)
	var grabber_image=Image.create(8,20,false,Image.FORMAT_RGBA8);grabber_image.fill(Color.WHITE)
	for icon_name in ["grabber","grabber_highlight","grabber_disabled"]:theme_value.set_icon(icon_name,"HSlider",ImageTexture.create_from_image(grabber_image))
	theme_value.set_stylebox("panel","TooltipPanel",box_style());theme_value.set_color("font_color","TooltipLabel",Color.WHITE)
	var arrow_image=Image.create(9,5,false,Image.FORMAT_RGBA8);arrow_image.fill(Color(0,0,0,0))
	for y in 5:
		for x in range(y,9-y):arrow_image.set_pixel(x,y,Color.WHITE)
	theme_value.set_icon("arrow","OptionButton",ImageTexture.create_from_image(arrow_image))
	theme_value.set_stylebox("panel","PopupMenu",box_style());theme_value.set_stylebox("hover","PopupMenu",box_style(true,0));theme_value.set_color("font_color","PopupMenu",Color.WHITE);theme_value.set_color("font_hover_color","PopupMenu",Color.BLACK)
	theme=theme_value
func tx(raw) -> String:
	var text=str(raw)
	if locale=="zh-Hant":return text
	if text in locales.get("keep",[]):return names_in_text(text)
	var cache_key=locale+"/"+str(game.state.get("seed",0))+"\n"+text
	if translation_cache.has(cache_key):return translation_cache[cache_key]
	var dictionary=locales.get(locale,{})
	if dictionary.has(text):return names_in_text(dictionary[text])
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
	var rules=[["第\\s*(\\d+)\\s*日","Day $1"],["第\\s*(\\d+)\\s*夜","Night $1"],["(\\d+)歲","Age $1"],["(\\d+)\\s*秒","$1 s"],["(\\d+)\\s*人","$1 patients"],["(\\d+)\\s*盒","$1 box"],["(\\d+)\\s*瓶","$1 bottle"]] if locale=="en" else [["(\\d+)歲","$1歳"]]
	var form_rules=[["([\\d.]+)\\s*(mg|g|mL)\\s*/\\s*片","$1 $2 / tablet" if locale=="en" else "$1 $2 / 錠"],["([\\d.]+)\\s*(mg|g)\\s*/\\s*粒","$1 $2 / capsule" if locale=="en" else "$1 $2 / カプセル"],["([\\d.]+)\\s*mL\\s*/\\s*支","$1 mL / vial" if locale=="en" else "$1 mL / 本"]]
	rules.append_array(form_rules)
	for rule_value in rules:result=RegEx.create_from_string(rule_value[0]).sub(result,rule_value[1],true)
	if locale=="en":result=result.replace("，",", ").replace("。",". ").replace("；","; ").replace("：",": ").replace("「","“").replace("」","”")
	if translation_cache.size()>6000:translation_cache.clear()
	result=names_in_text(result);translation_cache[cache_key]=result;return result
func place(node: Control,parent: Node,pos: Vector2,dimensions: Vector2) -> Control:
	node.position=pos;node.size=dimensions;parent.add_child(node);return node
func label(raw,parent: Node,pos=Vector2.ZERO,dimensions=Vector2(500,40),font_size=26,white=false,keep=false) -> Label:
	var node=Label.new();node.text=str(raw) if keep else tx(raw);node.add_theme_font_size_override("font_size",font_size);node.add_theme_color_override("font_color",Color.BLACK if white or is_paper(parent) else Color.WHITE);node.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;node.mouse_filter=Control.MOUSE_FILTER_IGNORE;place(node,parent,pos,dimensions);return node
func button(raw,parent: Node,pos: Vector2,dimensions: Vector2,callback: Callable,white=false) -> Button:
	var node=Button.new();node.text=tx(raw);node.clip_text=true;node.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS;node.add_theme_font_size_override("font_size",18);place(node,parent,pos,dimensions);style_button(node,white or is_paper(parent));node.pressed.connect(callback);return node
func image(tex: Texture2D,parent: Node,pos: Vector2,dimensions: Vector2) -> TextureRect:
	var node=TextureRect.new();node.texture=tex;node.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST;node.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;node.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;node.mouse_filter=Control.MOUSE_FILTER_IGNORE;place(node,parent,pos,dimensions);return node
func region(tex: Texture2D,rect: Rect2) -> AtlasTexture:
	var result=AtlasTexture.new();result.atlas=tex;result.region=rect;return result
func patient_texture(avatar) -> Texture2D:
	var i=int(avatar)%512;return region(load("res://assets/characters/front.png"),Rect2((i%32)*128,(i/32)*160,128,160))
func employee_texture(parts: Dictionary) -> Texture2D:
	if parts.get("species","human")!="human":return region(load("res://assets/characters/animals.png"),Rect2(int(parts.get("breed",0))*128,160 if parts.species=="dog" else 0,128,160))
	return ImageTexture.create_from_image(painter.render(parts))
func med_texture(p: Dictionary) -> Texture2D:
	var suffix="/"+locale if locale!="zh-Hant" else "";var file="res://assets/medicines"+suffix+"/"+p.id+".png";return load(file)
func wipe():
	if is_instance_valid(room) and not room.clinic:window_wait=room.next_event
	close_modal()
	if is_instance_valid(page):remove_child(page);page.queue_free()
	page=Control.new();page.name="Screen";place(page,self,Vector2.ZERO,Vector2(1920,1080));room=null;timer_label=null;stat_labels.clear();stat_bars.clear();tray_box=null;shelf_scroll=null
func close_modal():
	if preview_music!="" and is_instance_valid(audio):audio.set_scene(preview_music);preview_music=""
	if is_instance_valid(modal):remove_child(modal);modal.queue_free()
	modal=null;modal_pauses=false;modal_locked=false
	if is_instance_valid(audio):audio.set_paused(false)
func dialog(title_text: String,pauses: bool=true,eyebrow="MENTAL BALANCE",keep_heading=false):
	close_modal();modal_pauses=pauses
	modal=Control.new();modal.name="Dialog";place(modal,self,Vector2.ZERO,Vector2(1920,1080));modal.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var scrim=ColorRect.new();scrim.color=Color(0,0,0,.58);place(scrim,modal,Vector2.ZERO,Vector2(1920,1080))
	var docked=screen_mode=="game"
	if docked:scrim.color=Color(0,0,0,0);scrim.mouse_filter=Control.MOUSE_FILTER_IGNORE
	modal_width=1300.0 if docked else 1160.0;modal_max_height=840.0 if docked else 940.0
	modal_panel=Panel.new();modal_panel.name="OriginalPaperDialog";modal_panel.set_meta("paper",true);modal_panel.add_theme_stylebox_override("panel",box_style(true,3));place(modal_panel,modal,Vector2(60 if docked else 380,70),Vector2(modal_width,modal_max_height))
	modal_header=Control.new();place(modal_header,modal_panel,Vector2(3,3),Vector2(modal_width-6,52));var band=ColorRect.new();band.color=Color.BLACK;place(band,modal_header,Vector2.ZERO,modal_header.size)
	label(eyebrow,modal_header,Vector2(27,12),Vector2(modal_width-240,28),13).add_theme_color_override("font_color",Color.WHITE)
	modal_timer=label("",modal_header,Vector2(modal_width-330,12),Vector2(180,28),14);modal_timer.add_theme_color_override("font_color",Color.WHITE);modal_timer.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	var close=button("×  Esc",modal_header,Vector2(modal_width-125,8),Vector2(96,36),dismiss_dialog);style_button(close,false);close.add_theme_font_size_override("font_size",19)
	modal_scroll=ScrollContainer.new();modal_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;place(modal_scroll,modal_panel,Vector2(32 if docked else 38,80 if docked else 85),Vector2(modal_width-(64 if docked else 76),modal_max_height-120))
	modal_body=VBoxContainer.new();modal_body.name="PaperContent";modal_body.add_theme_constant_override("separation",18);modal_body.size_flags_horizontal=Control.SIZE_EXPAND_FILL;modal_scroll.add_child(modal_body)
	paragraph(title_text,null,31 if docked else 34,keep_heading)
	call_deferred("fit_dialog",modal)
	if pauses:audio.set_paused(true)
func paragraph(raw,parent: Node=null,font_size: int=19,keep=false) -> Label:
	if parent==null:parent=modal_body
	var node=Label.new();node.text=str(raw) if keep else tx(raw);node.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;node.add_theme_font_size_override("font_size",font_size);node.add_theme_constant_override("line_spacing",int(font_size*(.65 if font_size<=17 else .85 if font_size<=23 else .7)));node.add_theme_color_override("font_color",Color.BLACK if is_paper(parent) else Color.WHITE);node.size_flags_horizontal=Control.SIZE_EXPAND_FILL;parent.add_child(node);return node
func row_button(raw,callback: Callable,parent: Node=null) -> Button:
	if parent==null:parent=modal_body
	var node=Button.new();node.text=tx(raw);node.custom_minimum_size=Vector2(0,48);node.clip_text=true;node.alignment=HORIZONTAL_ALIGNMENT_LEFT;node.add_theme_font_size_override("font_size",18);node.size_flags_horizontal=Control.SIZE_EXPAND_FILL;parent.add_child(node);style_button(node,is_paper(parent));node.pressed.connect(callback);return node
func notify(raw):
	if is_instance_valid(notice_panel):notice_panel.queue_free()
	notice_panel=Panel.new();place(notice_panel,self,Vector2(550,16),Vector2(820,68));notice_panel.z_index=110;label(raw,notice_panel,Vector2(18,8),Vector2(780,48),25);notice_age=3
func save_current():
	if game.state.is_empty() or not profile.get("employee"):return
	if game.state.phase=="playing":game.state.workbench={"patientId":game.patient().get("id"),"tray":tray.duplicate(),"checks":checked.duplicate(),"cabinetOpen":cabinet_open,"shelfScroll":shelf_scroll.scroll_vertical if is_instance_valid(shelf_scroll) else 0}
	if game.state.phase=="transition":game.state.transition={"remaining":gap_remaining}
	if is_instance_valid(room) and room.clinic:game.state.finalNight.faceElapsed=room.face_elapsed*1000
	if not store.put(int(store.bank.activeSlot),game.state,profile,true):
		if last_save_error!=store.last_error:notify(store.last_error)
		last_save_error=store.last_error
	else:last_save_error=""
func load_active(render=true):
	self_confirmation=false
	var entry=store.bank.slots[int(store.bank.activeSlot)]
	if not entry:game.state={};profile={"unlocked":{},"history":[]};return
	shelf_scroll=null;game.state=entry.campaign.duplicate(true);game.init_balance();profile=entry.profile.duplicate(true);tray={};checked=[];cabinet_open=false
	if not profile.has("unlocked"):profile.unlocked={}
	if not profile.has("history"):profile.history=[]
	var bench=game.state.get("workbench",{})
	pending_shelf_scroll=0
	if bench.get("patientId")==game.patient().get("id"):tray=bench.get("tray",{}).duplicate();checked=bench.get("checks",[]).duplicate();cabinet_open=bench.get("cabinetOpen",false);pending_shelf_scroll=int(bench.get("shelfScroll",0))
	gap_remaining=game.state.get("transition",{}).get("remaining",3200)
	if render:resume_screen()
func update_unlocks():
	for id in game.achievements():
		if not profile.unlocked.has(id):profile.unlocked[id]=game.state.unlocked[id];toast_queue.append(id)
	if not is_instance_valid(toast_panel) and not toast_queue.is_empty():next_toast()
func next_toast():
	if toast_queue.is_empty():return
	var id=toast_queue.pop_front();var number=-1
	for i in game.data.story.achievements.size():
		if game.data.story.achievements[i].id==id:number=i;break
	if number<0:return
	var a=game.data.story.achievements[number];toast_panel=Panel.new();toast_panel.name="AchievementToast";toast_panel.mouse_filter=Control.MOUSE_FILTER_IGNORE;place(toast_panel,self,Vector2(1335,910),Vector2(560,150));toast_panel.z_index=100;image(region(load("res://assets/achievements.png"),Rect2((number%16)*48,(number/16)*48,48,48)),toast_panel,Vector2(16,20),Vector2(88,88));label("成就已解鎖",toast_panel,Vector2(122,8),Vector2(420,26),20);label(a.title,toast_panel,Vector2(122,39),Vector2(420,55),22,false,true);label(a.description,toast_panel,Vector2(122,102),Vector2(420,38),18);toast_age=4.8;audio.effect("achievement")
func _process(delta):
	if is_instance_valid(modal_timer):modal_timer.text=tx("%d 秒"%int(ceil(game.state.timer.remaining/1000))) if screen_mode=="game" and game.state.get("phase")=="playing" and not modal_pauses else ""
	if is_instance_valid(modal_header):
		var close=modal_header.get_child(modal_header.get_child_count()-1)
		if close is Button:close.disabled=modal_locked
	if notice_age>0:
		notice_age-=delta
		if notice_age<=0 and is_instance_valid(notice_panel):notice_panel.queue_free()
	if is_instance_valid(toast_panel):
		toast_age-=delta
		if toast_age<=0:toast_panel.queue_free();toast_panel=null;next_toast()
	if is_instance_valid(room):room.frozen=modal_pauses;room.motion=settings.get("motion",true);room.clinic_faces=settings.get("clinicFace",true)
	if screen_mode!="game" or game.state.is_empty():return
	if not modal_pauses:
		if game.state.phase=="playing":
			game.state.timer.remaining=max(0,game.state.timer.remaining-delta*1000);game.sync_order(game.limit()-game.state.timer.remaining)
			if game.state.get("ending"):save_current();show_ending();return
			if game.state.phase=="chapterEnd":save_current();chapter_end();return
			if game.state.timer.remaining<=0:submit("timeout");return
		elif game.state.phase=="transition":
			gap_remaining=max(0,gap_remaining-delta*1000);game.sync_gap(3200-gap_remaining)
			if gap_remaining<=0:game.enter();audio.effect("arrival");show_game()
	visual_timer+=delta
	if visual_timer>=.1:
		visual_timer=0;refresh_stats()
		if is_instance_valid(room):room.minutes=game.clock_minutes()
	auto_timer+=delta
	if auto_timer>=1:auto_timer=0;update_unlocks();save_current()
func _unhandled_key_input(event):
	if not event is InputEventKey or not event.pressed or event.echo:return
	if event.keycode==KEY_F11:settings.fullscreen=not settings.get("fullscreen",false);DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if settings.fullscreen else DisplayServer.WINDOW_MODE_WINDOWED);store.write();get_viewport().set_input_as_handled();return
	if event.keycode==KEY_ESCAPE:
		if modal:dismiss_dialog()
		elif screen_mode=="game" or screen_mode=="final":pause_menu()
		get_viewport().set_input_as_handled();return
	if modal or screen_mode!="game" or game.state.phase!="playing":return
	match event.keycode:
		KEY_1:document_detail(false)
		KEY_2:document_detail(true)
		KEY_R:refer_menu()
		KEY_ENTER:submit("dispense")
		KEY_H:manual()

func dismiss_dialog():
	if not modal_locked:return_to_game()

func show_title():
	save_current();self_confirmation=false;wipe();screen_mode="title";audio.hospital=false;audio.set_scene("menu")
	var wall=Control.new();wall.set_script(load("res://scripts/title_wall.gd"));wall.name="OriginalTitleWall";wall.grain=settings.get("grain",true);place(wall,page,Vector2.ZERO,Vector2(1920,1080))
	var has_employee=profile.get("employee")!=null;var height=730+(42 if has_employee else 0);var paper=Panel.new();paper.name="OriginalTitleChart";paper.set_meta("paper",true);paper.add_theme_stylebox_override("panel",box_style(true,3));place(paper,page,Vector2(680,(1080-height)/2.0),Vector2(560,height))
	var clip=Panel.new();place(clip,paper,Vector2(235,-14),Vector2(90,22));clip.add_theme_stylebox_override("panel",box_style(false,5))
	var hospital=label("臨 港 精 神 衛 生 中 心",paper,Vector2(46,32),Vector2(468,36),15);hospital.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;rule(paper,Vector2(46,76),468,Color.BLACK,2)
	label("精神科 / 值班病歷",paper,Vector2(46,89),Vector2(300,26),12);var number=label("NO. 0007",paper,Vector2(360,89),Vector2(154,26),12);number.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	var title_label=label("精神配平師",paper,Vector2(46,137),Vector2(468,72),46);title_label.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	var english=label("MENTAL BALANCE",paper,Vector2(46,215),Vector2(468,28),12,false,true);english.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	var y=263
	if has_employee:label("值班員",paper,Vector2(46,y),Vector2(90,34),15);label(profile.employee.name,paper,Vector2(150,y),Vector2(364,34),15,false,true);rule(paper,Vector2(46,y+37),468,Color.BLACK);y+=42
	label("接診時間",paper,Vector2(46,y),Vector2(100,34),15);label("26.11.03—26.11.30",paper,Vector2(150,y),Vector2(364,34),15,false,true);rule(paper,Vector2(46,y+38),468,Color.BLACK);y+=55
	var ended=not game.state.is_empty() and game.state.get("ending")!=null;var can_continue=not game.state.is_empty() and not ended and has_employee
	var entries=[["繼續" if can_continue else "重新開始" if ended else "開始",func():resume_screen() if can_continue else restart_campaign() if ended else start_new()],["存檔／讀檔",func():save_slots(0)],["成就",show_achievements],["選項",options],["致謝",credits],["退出",exit_game]]
	for i in entries.size():
		var b=button(entries[i][0],paper,Vector2(46,y+i*51),Vector2(468,48),entries[i][1],true);b.add_theme_font_size_override("font_size",22);b.add_theme_stylebox_override("normal",box_style(true,0));label("%02d"%(i+1),b,Vector2(17,15),Vector2(40,18),11,true,true)
	y+=321;rule(paper,Vector2(46,y),468,Color.BLACK);label("科普模擬",paper,Vector2(46,y+12),Vector2(230,24),11);var version=label("版本 0.1.0",paper,Vector2(294,y+12),Vector2(220,24),11,false,true);version.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
func start_new():
	var target=-1
	for i in 20:
		if store.bank.slots[i]==null:target=i;break
	if target<0:notify("請先刪除一個存檔欄位。");save_slots(0);return
	editor_slot=target;editor_name="";editor_parts={"species":"human","gender":0,"hair":0,"eyes":0,"brows":0,"nose":0,"mouth":0,"face":0,"accessory":0,"outfit":0,"breed":0};character_editor()
func character_editor():
	dialog("員工證登記",true,"人事登記 · 存檔 "+str(editor_slot+1));editor_outputs.clear()
	var body=Control.new();body.name="OriginalEmployeeEditor";body.custom_minimum_size=Vector2(0,648);modal_body.add_child(body);var field_width=modal_width-76-350
	var preview=Panel.new();preview.add_theme_stylebox_override("panel",box_style(true,3));place(preview,body,Vector2(0,4),Vector2(320,455));edit_preview=image(employee_texture(editor_parts),preview,Vector2(32,25),Vector2(256,320))
	var caption=label("臨港精神衛生中心\n藥劑科 · 07號窗口",preview,Vector2(12,364),Vector2(296,70),15);caption.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	label("姓名",body,Vector2(350,0),Vector2(field_width,28),18)
	name_input=LineEdit.new();name_input.name="NicknameInput";name_input.max_length=40;name_input.text=editor_name;name_input.add_theme_font_size_override("font_size",24);name_input.add_theme_stylebox_override("normal",box_style(true,2));name_input.add_theme_stylebox_override("focus",box_style(true,2));name_input.add_theme_color_override("font_color",Color.BLACK);name_input.add_theme_color_override("caret_color",Color.BLACK);place(name_input,body,Vector2(350,34),Vector2(field_width,48));name_input.text_changed.connect(func(value):editor_name=value;validate_nickname())
	label("中文或混合最多8字；英文最多20字。",body,Vector2(350,94),Vector2(field_width-90,24),13);nickname_count=label("",body,Vector2(350+field_width-80,94),Vector2(80,24),13);nickname_count.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	nickname_error=label("",body,Vector2(350,122),Vector2(field_width,24),15)
	rule(body,Vector2(350,154),field_width,Color.BLACK);label("種族",body,Vector2(350,169),Vector2(150,30),18)
	var species=paper_select(body,Vector2(350+field_width-180,162),Vector2(180,40),["人類","貓","狗"],["human","cat","dog"].find(editor_parts.species));species.name="SpeciesSelect";species.item_selected.connect(select_species)
	if editor_parts.species=="human":
		rule(body,Vector2(350,214),field_width,Color.BLACK);rule(body,Vector2(350,264),field_width,Color.BLACK);label("性別",body,Vector2(350,226),Vector2(80,30),18)
		var group=ButtonGroup.new()
		for i in 2:
			var radio=CheckBox.new();radio.name="GenderRadio"+str(i);radio.text=tx("男" if i==0 else "女");radio.button_group=group;radio.button_pressed=int(editor_parts.gender)==i;paper_check(radio);radio.add_theme_font_size_override("font_size",18);place(radio,body,Vector2(455+i*105,220),Vector2(90,38));radio.pressed.connect(func():editor_parts.gender=i;refresh_editor())
		var fields=["hair","eyes","brows","nose","mouth","face","accessory","outfit"];var names=["髮型","眼睛","眉形","鼻型","嘴型","臉型","配件","衣著"]
		for i in fields.size():
			var key=fields[i];var y=278+i*34;label(names[i],body,Vector2(350,y+4),Vector2(64,30),17)
			step_button(false,body,Vector2(419,y),Vector2(34,28),func():step_component(key,-1)).add_theme_font_size_override("font_size",14)
			var out=label("",body,Vector2(458,y+3),Vector2(field_width-148,30),16);out.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;editor_outputs[key]=out
			step_button(true,body,Vector2(350+field_width-34,y),Vector2(34,28),func():step_component(key,1)).add_theme_font_size_override("font_size",14)
	else:
		rule(body,Vector2(350,214),field_width,Color.BLACK);label("品種",body,Vector2(350,226),Vector2(100,30),18);var breeds=game.data.appearance.breeds[editor_parts.species];label(breeds[int(editor_parts.breed)],body,Vector2(480,226),Vector2(field_width-130,30),18)
		for i in breeds.size():
			var b=button(breeds[i],body,Vector2(350+(i%3)*(field_width+10)/3,280+int(i/3)*62),Vector2((field_width-20)/3,52),func():editor_parts.breed=i;character_editor());b.add_theme_font_size_override("font_size",17);style_button(b,i!=int(editor_parts.breed))
	button("返回",body,Vector2(480,586),Vector2(180,50),show_title);var next=button("核對員工證 →",body,Vector2(680,586),Vector2(field_width+350-680,50),confirm_employee);style_button(next,false)
	refresh_editor();validate_nickname()
func refresh_editor():
	edit_preview.texture=employee_texture(editor_parts)
	for key in editor_outputs:
		var names=game.data.appearance.names[key];editor_outputs[key].text=tx(names[int(editor_parts[key])])+" %d/%d"%[int(editor_parts[key])+1,names.size()]
func nickname_valid() -> bool:
	var clean=editor_name.strip_edges();var ascii=true
	for i in clean.length():
		if clean.unicode_at(i)>126:ascii=false
	return clean!="" and clean.length()<=(20 if ascii else 8) and RegEx.create_from_string("[\\x00-\\x1f\\x7f]").search(clean)==null
func validate_nickname():
	if is_instance_valid(nickname_error):nickname_error.text="" if editor_name.strip_edges()=="" or nickname_valid() else tx("中文或混合暱稱最多8字。")+" / "+tx("英文暱稱最多20字。")
	if is_instance_valid(nickname_count):nickname_count.text=str(editor_name.strip_edges().length())+" / "+str(20 if nickname_ascii() else 8)
func issue_certificate():
	if issuing or not nickname_valid():validate_nickname();return
	var old_state=game.state.duplicate(true);var old_profile=profile.duplicate(true);var old_tray=tray.duplicate();var old_checks=checked.duplicate();var old_cabinet=cabinet_open
	issuing=true;game.new_game(int(Time.get_unix_time_from_system()*1000)&0xffffffff);profile={"nickname":editor_name.strip_edges(),"unlocked":{},"history":[],"employee":{"name":editor_name.strip_edges(),"parts":editor_parts.duplicate(),"number":"LG-07-%06d"%randi_range(1,999999),"employer":"臨港精神衛生中心","issued":Time.get_date_string_from_system()}}
	tray={};checked=[];cabinet_open=false
	if not store.put(editor_slot,game.state,profile,true):game.state=old_state;profile=old_profile;tray=old_tray;checked=old_checks;cabinet_open=old_cabinet;notify(store.last_error);issuing=false;return
	issuing=false;game.start_chapter();resume_screen()
func credits():
	dialog("致謝",true,"CREDITS")
	var article=VBoxContainer.new();article.size_flags_horizontal=Control.SIZE_EXPAND_FILL;article.add_theme_constant_override("separation",0);modal_body.add_child(article)
	for entry in [["核心製作","Codex"],["數值設計","xoowjo"],["視覺設計","MinsaiWaka"],["流程決策","梦醉琉璃夜"],["特別顧問","Wdvghyu"],["文案設計","JaneQ"]]:
		var row=Control.new();row.custom_minimum_size=Vector2(0,76);article.add_child(row);label(entry[0],row,Vector2(70,19),Vector2(330,40),19);label(entry[1],row,Vector2(430,15),Vector2(530,44),25,false,true);rule(row,Vector2(70,73),900,Color.BLACK)
	modal_actions([["返回標題",show_title]])
func exit_game():
	if quitting:return
	quitting=true;save_current();audio.stop_all();set_process(false);await get_tree().create_timer(.15).timeout;get_tree().quit()
func pause_menu():
	dialog("暫停值班",true,"PAUSED / 計時暫停");paragraph(tx("餘下")+" "+str(int(ceil(game.state.timer.remaining/1000)))+" "+tx("秒") if game.state.get("phase")=="playing" else tx("下一位尚未到窗"),null,19,true);paragraph("單據與藥櫃暫停。資料室仍開放。",null,18);modal_actions([["返回標題",show_title],["存檔／讀檔",func():save_slots(0)],["選項",options],["繼續值班 →",return_to_game]])
func options():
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
	row=option_row("音樂試聽");var score_ids=["menu","day","night","lateDay","lateNight","deepDay","deepNight","lastDay","lastNight","selfNight","spring","endingNight","wine","worm","bone","fog"];var select=paper_select(row,Vector2(modal_width-76-260,6),Vector2(240,38),["標題","日班","夜班","後段日班","後段夜班","深段日班","深段夜班","末段日班","末段夜班","終夜 · 空診室","歸檔Ⅰ","歸檔Ⅱ","歸檔Ⅲ","歸檔Ⅳ","歸檔Ⅴ","歸檔Ⅵ"],0);select.item_selected.connect(func(i):preview_score(score_ids[i]))
	row=option_row("全螢幕");button("退出全螢幕" if settings.get("fullscreen",false) else "進入全螢幕",row,Vector2(modal_width-76-240,6),Vector2(240,38),func():toggle_fullscreen();options())
	option_toggle("整數像素縮放","integerScale",false);option_toggle("背景網點","grain",true);modal_actions([["返回",return_to_game]])
func save_slots(index_page: int):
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
			button("新建值班員",cell,Vector2(16,147),Vector2(160,31),func():new_in_slot(i)).add_theme_font_size_override("font_size",14)
			var b=button("存入",cell,Vector2(190,147),Vector2(90,31),func():save_to_slot(i));b.add_theme_font_size_override("font_size",14);b.disabled=not profile.get("employee")
	modal_actions([["匯入舊版存檔",import_save],["返回",return_to_game]])
func save_to_slot(index: int):
	if not profile.get("employee"):return
	if store.put(index,game.state,profile,false):notify(tx("已儲存至檔案")+" "+str(index+1));save_slots(slot_page)
	else:notify(store.last_error)
func confirm(title_text: String,text: String,accept: Callable):
	dialog(title_text);paragraph(text);row_button("確認",accept);row_button("取消",func():save_slots(slot_page))
func import_save():
	var picker=FileDialog.new();picker.file_mode=FileDialog.FILE_MODE_OPEN_FILE;picker.access=FileDialog.ACCESS_FILESYSTEM;picker.filters=PackedStringArray(["*.json ; Save JSON"]);picker.use_native_dialog=true;picker.title=tx("匯入舊版存檔");add_child(picker)
	picker.file_selected.connect(func(file_path):confirm("匯入舊版存檔","匯入將取代目前的20個存檔欄位；原資料會先建立備份。",func():
		if store.import_file(file_path):settings=store.bank.settings;audio.settings=settings;audio.apply();load_active(false);show_title();save_slots(0)
		else:notify(store.last_error)));picker.popup_centered_ratio(.7)
func show_achievements():
	dialog("成就");paragraph(str(profile.unlocked.size())+" / 48",null,15,true)
	var grid=GridContainer.new();grid.name="OriginalAchievementGrid";grid.columns=2;grid.add_theme_constant_override("h_separation",18);grid.add_theme_constant_override("v_separation",14);grid.size_flags_horizontal=Control.SIZE_EXPAND_FILL;modal_body.add_child(grid);var w=(modal_width-(64 if screen_mode=="game" else 76)-18)/2
	for i in game.data.story.achievements.size():
		var a=game.data.story.achievements[i];var unlocked=profile.unlocked.has(a.id);var card=Panel.new();card.custom_minimum_size=Vector2(w,120);card.add_theme_stylebox_override("panel",box_style(true,1));grid.add_child(card);var index=i if unlocked else 48;image(region(load("res://assets/achievements.png"),Rect2((index%16)*48,(index/16)*48,48,48)),card,Vector2(14,20),Vector2(64,64));label(a.title if unlocked else "？",card,Vector2(94,14),Vector2(w-110,48),18 if unlocked else 30,false,unlocked)
		if unlocked:label(a.description,card,Vector2(94,64),Vector2(w-110,50),14)
	modal_actions([["返回",return_to_game]])
func manual(index: int=0):
	var item=reference_ui.manual[index];dialog(item.title,modal_pauses,"07號窗口 · 值班手冊");paragraph("臨港精神衛生中心 · 藥劑科   %02d / 06"%(index+1),null,15)
	for line in item.text:paragraph(line,null,21)
	var actions=modal_actions([["上一頁",func():manual(index-1)],["下一頁",func():manual(index+1)],["資料來源",knowledge],["合上手冊",return_to_game]]);actions.get_child(0).disabled=index==0;actions.get_child(1).disabled=index==5
func audio_scene() -> String:
	if game.state.get("ending"):return "endingNight" if game.state.ending=="night" else game.state.ending
	if game.state.chapter==27:return "selfNight"
	var prefix="last" if game.state.chapter>=21 else "deep" if game.state.chapter>=14 else "late" if game.state.chapter>=7 else ""
	return prefix+("Night" if int(game.state.chapter)%2 else "Day") if prefix!="" else "night" if int(game.state.chapter)%2 else "day"
func resume_screen():
	close_modal()
	if game.state.is_empty():show_title();return
	if game.state.get("ending"):show_ending();return
	if game.state.get("pendingBatch"):show_game() if game.state.chapter<27 else show_final();report_panel();return
	if game.state.chapter==27:show_final();return
	if game.state.chapter>=28:show_final_summary();return
	show_game()
	match str(game.state.phase):
		"intro":intro_panel()
		"receipt":receipt_panel(game.state.records.back())
		"chapterEnd":chapter_end()
func show_game():
	if is_instance_valid(shelf_scroll) and cabinet_open:pending_shelf_scroll=shelf_scroll.scroll_vertical
	wipe();screen_mode="game";audio.hospital=true;audio.set_scene(audio_scene())
	var s=game.state;var c=game.patient();var frame=Panel.new();frame.add_theme_stylebox_override("panel",box_style(false,2));place(frame,page,Vector2.ZERO,Vector2(1920,1080))
	var cross=rule(page,Vector2(28,22),44,Color.WHITE,44);label("十",cross,Vector2(1,-2),Vector2(44,48),38,true)
	label("精神配平師",page,Vector2(88,15),Vector2(440,38),29);label("MENTAL BALANCE / 07",page,Vector2(88,55),Vector2(450,22),12,false,true);label(tx(Game.chapter_label(s.chapter))+" · "+game_date(s.chapter),page,Vector2(740,28),Vector2(460,34),16)
	button("手冊  H",page,Vector2(1430,23),Vector2(110,40),manual).add_theme_font_size_override("font_size",14);top_audio_button=button(tx("音訊")+" "+tx("開" if settings.get("enabled",true) else "關"),page,Vector2(1549,23),Vector2(98,40),toggle_audio);top_audio_button.add_theme_font_size_override("font_size",14);button("選項",page,Vector2(1656,23),Vector2(87,40),options).add_theme_font_size_override("font_size",14);button("暫停 Esc",page,Vector2(1752,21),Vector2(140,44),pause_menu).add_theme_font_size_override("font_size",14)
	rule(page,Vector2(0,87),1920,Color.WHITE,2);var station=rule(page,Vector2(2,90),1916,Color.WHITE,34);station.set_meta("paper",true);label("臨港精神衛生中心 ／ 精神科藥房",station,Vector2(26,7),Vector2(950,24),13);var status=label("07號窗口 · 夜間開放" if int(s.chapter)%2 else "07號窗口 · 日間開放",station,Vector2(1360,7),Vector2(530,24),13);status.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	room=Room.new();room.next_event=window_wait;room.avatar=c.get("avatar",0);room.night=int(s.chapter)%2==1;room.minutes=game.clock_minutes();room.present=s.phase not in ["intro","transition","chapterEnd"];place(room,page,Vector2(2,126),Vector2(1416,276))
	var scene_id=rule(page,Vector2(32,154),116,Color.BLACK,69);label("PHARMACY",scene_id,Vector2(7,6),Vector2(102,23),12);label("07",scene_id,Vector2(7,26),Vector2(102,40),29)
	var light=Panel.new();light.set_meta("paper",true);light.add_theme_stylebox_override("panel",box_style(true,3));place(light,page,Vector2(398,141),Vector2(208,62));label("夜間取藥處" if int(s.chapter)%2 else "日間取藥處",light,Vector2(13,6),Vector2(182,29),19);label("請出示會診單",light,Vector2(13,36),Vector2(182,20),12)
	var sticker=rule(page,Vector2(34,273),205,Color.BLACK,52);label("請在標線外等候",sticker,Vector2(9,6),Vector2(188,24),14);label("一人一窗 · 保護隱私",sticker,Vector2(9,31),Vector2(188,19),11)
	label("候診 %02d 人"%max(0,6-int(s.cursor)-1) if s.phase=="playing" else "",page,Vector2(1220,376),Vector2(175,22),12)
	var vitals=Panel.new();vitals.add_theme_stylebox_override("panel",box_style(false,1));place(vitals,page,Vector2(24,414),Vector2(1372,62))
	var keys=["h","p","m"];var names=["幸福感","壓力值","道德值"]
	for i in 3:
		var x=16+i*393;stat_labels[keys[i]]=label(names[i],vitals,Vector2(x,9),Vector2(369,26),14);var bar=ProgressBar.new();bar.max_value=100;bar.show_percentage=false;place(bar,vitals,Vector2(x,40),Vector2(369,7));stat_bars[keys[i]]=bar
	timer_label=label("",vitals,Vector2(1204,4),Vector2(150,31),23);timer_bar=ProgressBar.new();timer_bar.show_percentage=false;timer_bar.max_value=game.limit();place(timer_bar,vitals,Vector2(1204,36),Vector2(150,4));label("每張單據",vitals,Vector2(1204,43),Vector2(150,17),10)
	label(tx("值班臺")+" / "+tx("病歷")+" "+c.get("id","") if s.phase=="playing" else tx("單據待收"),page,Vector2(24,486),Vector2(800,20),12,false,true);var verify=label("● 核對中" if s.phase=="playing" else "● 等待叫號" if s.phase=="transition" else "● 值班交接",page,Vector2(1160,486),Vector2(236,20),12);verify.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	paper_dossier(c if s.phase not in ["intro","transition","chapterEnd"] else {},page,Vector2(24,516),Vector2(651,452));paper_rx(c if s.phase not in ["intro","transition","chapterEnd"] else {},page,Vector2(693,516),Vector2(703,452))
	var early=button("提前收班",page,Vector2(24,978),Vector2(170,46),func():if not modal:chapter_end());early.name="EarlyHandover";early.add_theme_font_size_override("font_size",16);early.disabled=s.phase!="playing"
	var refer=button("↩  退回會診  R",page,Vector2(210,978),Vector2(230,46),refer_menu);refer.name="ReturnOrder";refer.add_theme_font_size_override("font_size",16);refer.disabled=s.phase!="playing"
	var dispatch=button("復核並發藥  →  Enter",page,Vector2(1016,978),Vector2(380,46),func():submit("dispense"),true);dispatch.name="DispatchOrder";dispatch.add_theme_font_size_override("font_size",16);dispatch.disabled=s.phase!="playing"

	var cabinet=Panel.new();cabinet.name="OriginalCabinet";cabinet.set_meta("paper",true);cabinet.add_theme_stylebox_override("panel",box_style(true,1));place(cabinet,page,Vector2(1418,126),Vector2(500,910));label("藥 品 櫃",cabinet,Vector2(21,16),Vector2(350,44),26);label("B–07",cabinet,Vector2(400,24),Vector2(76,30),14)
	cabinet_button=button("關上藥櫃 ▴" if cabinet_open else "打開藥櫃 ▾",cabinet,Vector2(15,68),Vector2(470,38),toggle_cabinet);style_button(cabinet_button,false);cabinet_button.add_theme_font_size_override("font_size",16);cabinet_caption=label("50種 · 67款",cabinet,Vector2(15,114),Vector2(470,18),11)
	var shelves=Panel.new();shelves.add_theme_stylebox_override("panel",box_style(true,2));place(shelves,cabinet,Vector2(15,140),Vector2(470,480));shelf_scroll=ScrollContainer.new();shelf_scroll.name="CabinetScroll";place(shelf_scroll,shelves,Vector2(7,7),Vector2(456,466));shelf_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	var tray_panel=Panel.new();tray_panel.set_meta("paper",false);place(tray_panel,cabinet,Vector2(15,628),Vector2(470,154));label("調配托盤",tray_panel,Vector2(8,8),Vector2(380,22),13);button("清空",tray_panel,Vector2(418,5),Vector2(44,24),func():if can_work():tray.clear();refresh_tray();audio.effect("return")).add_theme_font_size_override("font_size",11)
	var tray_scroll=ScrollContainer.new();place(tray_scroll,tray_panel,Vector2(8,35),Vector2(454,111));tray_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;tray_box=VBoxContainer.new();tray_box.size_flags_horizontal=Control.SIZE_EXPAND_FILL;tray_scroll.add_child(tray_box)
	audit_button=button("主動復核",cabinet,Vector2(15,790),Vector2(231,50),audit_order);audit_button.add_theme_font_size_override("font_size",15);breathe_button=button("換氣  H−4 / P−8",cabinet,Vector2(254,790),Vector2(231,50),func():if game.breathe():refresh_stats();update_unlocks();save_current());breathe_button.add_theme_font_size_override("font_size",15);button("打開藥物資料室  ↗",cabinet,Vector2(15,848),Vector2(470,50),archive).add_theme_font_size_override("font_size",15)
	rule(page,Vector2(2,1036),1916,Color.WHITE,2);label(game_date(s.chapter),page,Vector2(28,1048),Vector2(230,24),13);var progress=ProgressBar.new();progress.max_value=28;progress.value=s.chapters.size();progress.show_percentage=false;place(progress,page,Vector2(260,1057),Vector2(110,6));label("好轉回訪 "+str(int(s.metrics.helped)),page,Vector2(392,1048),Vector2(350,24),13);button("值班記錄  %02d  ↗"%s.records.size(),page,Vector2(1650,1042),Vector2(240,32),records_panel).add_theme_font_size_override("font_size",13)
	refresh_stats();refresh_tray();refresh_shelves()
	call_deferred("restore_shelf_position",shelf_scroll,pending_shelf_scroll)
func white_paragraph(raw,parent: Node,font_size=23):
	var node=paragraph(raw,parent,font_size);node.add_theme_color_override("font_color",Color.BLACK);return node
func paper_dossier(c: Dictionary,parent: Node,pos: Vector2,dimensions: Vector2):
	var rows=paper_content(parent,pos,dimensions,"PatientDossier",false)
	if c.is_empty():return
	paper_top(rows,"就診資料","患者檔案",c.get("id",""),false)
	if c.is_empty():return
	var person=Control.new();person.custom_minimum_size=Vector2(0,80);rows.add_child(person);image(patient_texture(c.get("avatar",0)),person,Vector2.ZERO,Vector2(64,80));var w=dimensions.x-30
	var name=label(patient_name(c.get("name","")),person,Vector2(90,0),Vector2(w-90,30),22,false,true);name.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT;label_right(tx(c.get("gender",""))+" / "+str(int(c.get("age",0)))+tx("歲")+" / "+tx(c.get("region","")),person,Vector2(90,35),Vector2(w-90,21),13);label_right("精神科 · 普通門診",person,Vector2(90,59),Vector2(w-90,21),13)
	for pair in [["主訴","chiefComplaint"],["現病史","presentIllness"],["會診記錄","diagnosis"],["過敏記錄","allergy"],["附帶資料","extra"]]:paper_field(rows,pair[0],c.get(pair[1],""),92 if locale=="en" else 70,12,13 if locale=="en" else 14)
	var memo=c.get("story",c.get("memo",""))+"　"+tx("患者自述")+"：「"+c.get("quote","")+"」";if memo!="":paragraph(memo,rows,13)
func paper_rx(c: Dictionary,parent: Node,pos: Vector2,dimensions: Vector2):
	var rows=paper_content(parent,pos,dimensions,"Prescription",true)
	if c.is_empty():return
	paper_top(rows,"醫院會診單","藥品調配單","℞",true)
	var meta=Control.new();meta.custom_minimum_size.y=27;rows.add_child(meta);label(patient_name(c.get("rxName",c.get("name",""))),meta,Vector2.ZERO,Vector2(dimensions.x-210,24),12,false,true);label_right("已過有效期" if c.get("issue")=="expired" else "本日有效",meta,Vector2(dimensions.x-205,0),Vector2(170,24),12)
	var dense=c.get("rx",[]).size()>=4
	if dense:rows.add_theme_constant_override("separation",4)
	for i in c.get("rx",[]).size():
		var rx=c.rx[i];var p=game.by_key.get(rx.get("key",rx.inn),{});var row=Control.new();row.custom_minimum_size.y=44 if dense else 78;rows.add_child(row);label("%02d"%(i+1),row,Vector2(0,4),Vector2(20,24),12)
		label(p.get("name",rx.inn),row,Vector2(29,2),Vector2(dimensions.x-150 if locale=="en" or not dense else dimensions.x-300,25),14 if dense and locale=="en" else 16 if dense else 18)
		label(tx(p.get("strengthLabel",""))+" · "+tx(package_form(p)),row,Vector2(29,24 if dense else 31),Vector2(dimensions.x-150,18 if dense else 21),11 if dense else 12,false,true)
		if not dense or locale!="en":label(p.get("enLabel",p.get("inn",rx.inn)),row,Vector2(dimensions.x-260,3) if dense else Vector2(29,53),Vector2(140 if dense else dimensions.x-150,21),10 if dense else 12,false,true)
		label_right(("___" if rx.get("unclear",false) else str(int(rx.qty)))+" "+tx(p.get("unit","盒")),row,Vector2(dimensions.x-120,7),Vector2(80,28),15 if dense else 17,true)
	paragraph(c.get("note",""),rows,11 if dense else 12)
	var signature=HBoxContainer.new();rows.add_child(signature);paragraph(tx("醫師")+" "+c.get("doctor","—"),signature,12,true);var status=paragraph("簽名：________" if c.get("issue")=="signature" else "已簽名",signature,12);status.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
	var checks_box=HFlowContainer.new();checks_box.add_theme_constant_override("h_separation",14);checks_box.add_theme_constant_override("v_separation",8);rows.add_child(checks_box)
	for item in [["身份一致","identity"],["過敏 / 附件","history"],["單據完整","order"]]:
		var check=CheckBox.new();check.text=tx(item[0]);paper_check(check);check.add_theme_font_size_override("font_size",11 if dense else 12);check.button_pressed=item[1] in checked;checks_box.add_child(check);check.toggled.connect(func(value):mark_check(value,item[1]))
func refresh_stats():
	if game.state.is_empty():return
	for node_name in ["EarlyHandover","ReturnOrder","DispatchOrder"]:
		var node=page.get_node_or_null(NodePath(node_name))
		if node!=null:node.disabled=game.state.phase!="playing" or modal_pauses
	if is_instance_valid(top_audio_button):top_audio_button.text=tx("音訊")+" "+tx("開" if settings.get("enabled",true) else "關")
	if is_instance_valid(audit_button):audit_button.disabled=game.state.phase!="playing" or game.state.get("currentAudit",false) or modal_pauses;audit_button.text=tx("已復核" if game.state.get("currentAudit",false) else "主動復核")
	if is_instance_valid(breathe_button):breathe_button.disabled=game.state.phase not in ["intro","transition"] or game.state.daily.get("breathed",false) or game.state.stats.h<8 or modal_pauses
	for k in stat_labels:
		var name={"h":"幸福感","p":"壓力值","m":"道德值"}[k];stat_labels[k].text=tx(name)+"  %.1f%%"%game.state.stats[k];stat_bars[k].value=game.state.stats[k]
	if is_instance_valid(timer_label):timer_label.text="%02d"%int(ceil(game.state.timer.remaining/1000))+" "+tx("秒") if game.state.phase=="playing" else "—";timer_bar.value=game.state.timer.remaining if game.state.phase=="playing" else 0
func can_work() -> bool:return screen_mode=="game" and game.state.get("phase")=="playing" and not modal and game.state.stats.p<Game.FORCE
func toggle_cabinet():
	if not can_work():return
	cabinet_open=not cabinet_open
	if cabinet_open:game.state.cabinetOpens+=1
	audio.effect("cabinetOpen" if cabinet_open else "cabinetClose");cabinet_button.text=tx("關閉藥櫃 ▴" if cabinet_open else "打開藥櫃 ▾");refresh_shelves();save_current()
func refresh_shelves():
	if not is_instance_valid(shelf_scroll):return
	for child in shelf_scroll.get_children():shelf_scroll.remove_child(child);child.queue_free()
	if not cabinet_open:
		if is_instance_valid(cabinet_caption):cabinet_caption.text=tx("50種 · 67款")
		var door=Control.new();door.set_script(load("res://scripts/cabinet_door.gd"));door.name="OriginalCabinetDoor";door.custom_minimum_size=Vector2(454,464);shelf_scroll.add_child(door);var badge=Panel.new();badge.set_meta("paper",true);badge.add_theme_stylebox_override("panel",box_style(true,0));place(badge,door,Vector2(144,88),Vector2(166,114));var cross=label("╋",badge,Vector2(0,0),Vector2(166,110),72,true);cross.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;var number=label("B – 07",door,Vector2(122,224),Vector2(210,48),30,true,true);number.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;var open_button=button("打開藥櫃",door,Vector2(122,322),Vector2(210,60),toggle_cabinet);style_button(open_button,false);return
	var ordered=game.cabinet(int(game.state.cabinetOpens));if is_instance_valid(cabinet_caption):cabinet_caption.text=tx(str(ordered.size())+"款封裝")
	var grid=GridContainer.new();grid.name="OriginalThreeColumnShelves";grid.columns=3;grid.add_theme_constant_override("h_separation",8);grid.add_theme_constant_override("v_separation",8);shelf_scroll.add_child(grid)
	for p in ordered:
		var cell=Button.new();cell.name="Medicine_"+p.id;cell.custom_minimum_size=Vector2(140,100);cell.clip_contents=true;style_button(cell,true);grid.add_child(cell);image(med_texture(p),cell,Vector2(4,6),Vector2(132,88));cell.pressed.connect(func():take_medicine(p.sku));cell.gui_input.connect(func(event):if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_RIGHT:package_detail(p))
func take_medicine(key: String):
	if not can_work() or tray.get(key,0)>=9:return
	tray[key]=tray.get(key,0)+1;audio.effect("take");refresh_tray();save_current()
func refresh_tray():
	if not is_instance_valid(tray_box):return
	for child in tray_box.get_children():tray_box.remove_child(child);child.queue_free()
	var current=game.state.get("finalNight",{}).get("tray",{}) if screen_mode=="final" else tray
	if current.is_empty():paragraph("托盤裡還沒有藥品",tray_box,13);return
	for key in current:
		var p=game.by_key.get(key,{});var chip=HBoxContainer.new();chip.custom_minimum_size.y=43;chip.add_theme_constant_override("separation",8);tray_box.add_child(chip);var words=VBoxContainer.new();words.size_flags_horizontal=Control.SIZE_EXPAND_FILL;words.add_theme_constant_override("separation",0);chip.add_child(words);paragraph(p.get("name",key),words,18 if screen_mode=="final" else 12);paragraph(short_strength(p),words,14 if screen_mode=="final" else 10);var qty=paragraph("× "+str(int(current[key])),chip,18 if screen_mode=="final" else 14,true);qty.size_flags_horizontal=Control.SIZE_SHRINK_END;qty.custom_minimum_size.x=34
		var remove=row_button("−",func():
			if screen_mode=="final":game.final_remove(key);refresh_tray();save_current();audio.effect("return")
			else:remove_medicine(key),chip);remove.custom_minimum_size=Vector2(34,34);remove.size_flags_horizontal=Control.SIZE_SHRINK_END;remove.alignment=HORIZONTAL_ALIGNMENT_CENTER
func package_detail(p: Dictionary):
	if screen_mode!="game" or game.state.phase!="playing" or modal:return
	audio.effect("paper");dialog("完整藥品標籤",false,"PACKAGE / "+p.id);var row=HBoxContainer.new();row.add_theme_constant_override("separation",28);modal_body.add_child(row);var picture=TextureRect.new();picture.texture=med_texture(p);picture.custom_minimum_size=Vector2(512,350);picture.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;picture.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;row.add_child(picture);var text=VBoxContainer.new();text.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(text);paragraph(p.name,text,28);paragraph(p.get("enLabel",p.inn),text,22,true);paragraph(p.strengthLabel,text,22)
	modal_actions([["返回工作臺 →",close_modal]])
func document_detail(rx: bool):
	if screen_mode!="game" or game.state.phase!="playing" or game.patient().is_empty():return
	audio.effect("paper");var c=game.patient();dialog("藥品調配單" if rx else "患者檔案",false,"檔案閱覽")
	if rx:
		paragraph(c.get("id","")+" / "+patient_name(c.get("rxName",c.name)),null,22,true)
		for line in c.rx:
			var p=game.by_key.get(line.get("key",line.inn),{});paragraph(p.get("name",line.inn),null,30);paragraph(p.get("enLabel",p.get("inn",line.inn)),null,20,true);paragraph(tx(p.get("strengthLabel",""))+"  × "+str(int(line.qty)),null,25,true)
		paragraph(c.get("note",""),null,24);paragraph(tx("醫師")+"  "+c.get("doctor",""),null,22,true);paragraph("簽名：________" if c.get("issue")=="signature" else "已簽名",null,20)
	else:
		var person=Control.new();person.custom_minimum_size=Vector2(0,160);modal_body.add_child(person);image(patient_texture(c.avatar),person,Vector2.ZERO,Vector2(128,160));label_right(patient_name(c.name),person,Vector2(170,12),Vector2(modal_width-250,60),32,true);label_right(tx(c.get("gender",""))+" / "+str(int(c.age))+tx("歲"),person,Vector2(170,90),Vector2(modal_width-250,45),22)
		for pair in [["主訴","chiefComplaint"],["現病史","presentIllness"],["會診記錄","diagnosis"],["過敏記錄","allergy"],["附帶資料","extra"]]:paper_field(modal_body,pair[0],c.get(pair[1],""),130,22,24)
		for key in ["story","quote","reply"]:
			if c.get(key,"")!="":paragraph(c[key],null,24)
	modal_actions([["查看患者檔案" if rx else "查看藥品調配單",func():document_detail(not rx)],["返回工作臺 →",close_modal]])
func refer_menu():
	if not can_work():return
	audio.effect("paper");dialog("退回會診",false,"退回聯");referral_reason="";var c=game.patient();paragraph(c.name+"    "+c.id,null,24,true);paragraph("退回原因",null,20);var group=ButtonGroup.new();var confirm_button: Button
	var radios=[]
	for item in [["allergy","過敏記錄衝突"],["monitor","監測附件缺少"],["signature","醫師未簽名"],["expired","單據已過有效期"],["identity","身份資料不一致"],["unclear","藥名或件數不清"]]:
		var radio=CheckBox.new();radio.text=tx(item[1]);radio.button_group=group;radio.add_theme_font_size_override("font_size",19);radio.custom_minimum_size.y=40;paper_check(radio);modal_body.add_child(radio);radio.set_meta("reason",item[0]);radios.append(radio)
	var row=modal_actions([["繼續核對",close_modal],["確認退回",func():if referral_reason!="":submit("refer",referral_reason)]]);confirm_button=row.get_child(1);confirm_button.disabled=true
	for radio in radios:radio.pressed.connect(func():referral_reason=radio.get_meta("reason");confirm_button.disabled=false)
func submit(action: String,reason=null):
	if screen_mode!="game" or game.state.phase!="playing":return
	if modal and action!="refer" and action!="timeout":return
	var result=game.settle(action,tray,game.limit()-game.state.timer.remaining,checked,reason)
	if result.get("blocked",false):
		if result.get("capacity",false):chapter_end()
		else:notify(result.get("message","請核對目前單據。"))
		return
	tray={};checked=[];cabinet_open=false;update_unlocks();save_current()
	if game.state.get("ending"):show_ending()
	else:receipt_panel(result.record)
func receipt_panel(r: Dictionary):
	var a=r.assessment;dialog("已轉交其他窗口" if r.action=="timeout" else "已退回會診" if r.action=="refer" else "已發藥" if a.safe else "調配差異已記錄",true,"調配記錄");modal_locked=true;paragraph(r.patientId+" / "+patient_name(r.name),null,17,true)
	if r.action=="timeout":
		for story in game.data.story.timeout:
			if story.id==r.timeoutStory:paragraph(story.text,null,23)
	elif r.action=="refer":
		var dispositions={"allergy":"原處方已暫緩，由醫師重新評估過敏記錄。","monitor":"已通知會診室補齊監測結果，複核前暫不發藥。","signature":"已送回會診室補核醫師簽名。","expired":"已請患者回診確認，原單不再調配。","identity":"已轉交掛號處核實身份，核對前暫不發藥。","unclear":"已請開單醫師確認藥名及件數，藥房不代填。"};paragraph(dispositions.get(r.reason,"") if a.safe else "會診室複核：退回理由與原始資料不符，已要求重新核對。",null,23);paragraph("本窗口未發出藥品。",null,19)
	elif a.safe:
		var c=game.state.patients.filter(func(p):return p.id==r.patientId)[0];paragraph(c.get("thanks","單據已收存。"),null,23)
	else:
		for pair in a.get("strengthDetails",[]):paragraph(tx("醫囑")+" "+tx(pair.expected)+" / "+tx("實際")+" "+tx(pair.actual),null,23,true)
		paragraph("本次調配與醫囑不符。",null,23)
	paragraph(tx("幸福感")+" %+.2f / "%r.delta.h+tx("壓力值")+" %+.2f / "%r.delta.p+tx("道德值")+" %+.2f"%r.delta.m,null,18,true);paragraph(tx("回訪")+" / "+tx(Game.chapter_label(int(r.dueDay)-1) if r.dueDay<=28 else "交班後彙整"),null,17,true)
	modal_actions([["交班" if game.state.cursor>=6 or game.state.stats.p>=Game.FORCE else "收存單據，下一位",func():
		close_modal()
		if game.after_receipt()=="chapterEnd":chapter_end()
		else:game.state.phase="transition";gap_remaining=3200;show_game();save_current()]])
func intro_panel():
	if game.state.get("pendingBatch"):report_panel();return
	dialog("夜班簽到" if int(game.state.chapter)%2 else "日班簽到",true,"交班登記");modal_locked=true;paragraph(Game.chapter_label(game.state.chapter),null,17);paragraph(game.data.story.shiftNotes[int(game.state.chapter)],null,21);paragraph(profile.employee.name+"    "+tx("候診序號")+" 06",null,18,true);modal_actions([["返回標題",show_title],["開始接診 →",begin_shift]])
func begin_shift():
	close_modal();game.enter();tray={};checked=[];cabinet_open=false;show_game();save_current()
func chapter_end():
	if game.state.get("ending"):show_ending();return
	dialog("交班記錄");modal_locked=true
	var records=game.state.records.filter(func(r):return r.chapter==game.state.chapter)
	paragraph(tx("核對無誤")+"   "+str(records.filter(func(r):return r.assessment.safe).size())+" / "+str(records.size()),null,34,true)
	paragraph("壓力已達82%，請交班。" if game.state.stats.p>=Game.FORCE else "餘下患者由其他窗口接手。" if game.state.cursor<6 else "本班單據已收齊。")
	if game.state.stats.p<Game.FORCE and game.state.cursor<6 and game.state.phase=="playing":row_button("繼續接診",close_modal)
	row_button("確認交班",func():game.finish_chapter();game.start_chapter();update_unlocks();save_current();resume_screen())
func report_panel():
	dialog("七日追蹤 · 院方回覆",true,"回訪歸檔");modal_locked=true;var batch={}
	for b in game.state.batches:
		if b.id==game.state.pendingBatch:batch=b;break
	for id in batch.get("records",[]):
		for r in game.state.records:
			if r.id==id:report_letter(r,modal_body)
	modal_actions([["僅收存摘要",func():game.acknowledge(false);update_unlocks();save_current();resume_screen()],["逐份閱讀並收存",func():game.acknowledge(true);update_unlocks();save_current();resume_screen()]])
func audit_order():
	if not can_work() or game.state.get("currentAudit",false):return
	var wait=.7 if game.state.stats.m>=60 else 1.2
	var id=game.patient().id;notify("復核中…");await get_tree().create_timer(wait).timeout
	if not can_work() or game.patient().id!=id:return
	if game.audit():audio.effect("paper");update_unlocks();save_current();notify("已留下復核記號。")
func archive(filter_index: int=0):
	if screen_mode!="game":return
	dialog("藥物資料室",modal_pauses,"DRUG ARCHIVE");paragraph("50種藥物",null,17);var row=Control.new();row.custom_minimum_size.y=44;modal_body.add_child(row);var filter=paper_select(row,Vector2.ZERO,Vector2(330,40),["全部資料","教學藥櫃","N05 精神安定類","N06 精神興奮類","中成藥製劑"],filter_index);filter.item_selected.connect(archive)
	var items=game.data.catalog.filter(func(c):return c.get("scope")=="core" and (filter_index<2 or str(c.get("atc","")).begins_with(["","","N05","N06","TCM"][filter_index]) or filter_index==4 and c.get("category")=="中成藥"));paragraph(str(items.size())+" / 50",null,15,true)
	var grid=GridContainer.new();grid.columns=3;grid.add_theme_constant_override("h_separation",12);grid.add_theme_constant_override("v_separation",12);modal_body.add_child(grid);var width=(modal_width-100)/3
	for c in items:
		var b=Button.new();b.custom_minimum_size=Vector2(width,130);style_button(b,true);grid.add_child(b);label(c.get("atc","中成藥"),b,Vector2(12,10),Vector2(width-24,23),13);label(c.name,b,Vector2(12,40),Vector2(width-24,49),18);label(c.inn,b,Vector2(12,95),Vector2(width-24,25),12,false,true);b.pressed.connect(func():drug_file(c))
func final_action(action: Callable):
	action.call();update_unlocks();save_current();show_final()
func show_final():
	wipe();screen_mode="final";audio.hospital=true;audio.set_scene("selfNight")
	var f=game.final_init();f.doctor=f.get("doctor",game.data.doctors[game.h([game.state.seed,"self-doctor"])%9])
	if f.stage=="black":
		var date=label("26.11.30 / 終夜",page,Vector2(260,295),Vector2(1400,40),16);date.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;var line=label(game.black_lines()[int(f.line)],page,Vector2(260,398),Vector2(1400,200),39);line.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;button("繼續",page,Vector2(880,691),Vector2(160,66),func():final_action(game.final_advance));return
	final_header("最後核對" if self_confirmation else "終夜 · 會診" if f.stage in ["topics","branch","reply"] else "終夜 · 調配聯" if f.stage=="prescription" else "終夜 · 窗口內側" if f.stage=="dispensing" else "終夜 · 歸檔")
	if f.stage in ["topics","branch","reply"]:
		room=Room.new();room.clinic=true;room.doctor_seed=int(game.state.seed);room.face_elapsed=f.get("faceElapsed",0)/1000;room.clinic_faces=settings.get("clinicFace",true);place(room,page,Vector2(72,189),Vector2(560,480));label("會診室",room,Vector2(394,30),Vector2(120,32),20).add_theme_color_override("font_color",Color.WHITE);label("值班醫師",room,Vector2(250,351),Vector2(64,25),14).add_theme_color_override("font_color",Color.WHITE)
		label(tx("就診人：")+profile.employee.name,page,Vector2(72,697),Vector2(560,45),24,false,true);label("本次會診不計入接診效率。",page,Vector2(72,756),Vector2(560,40),16)
		var content=final_dialogue(Vector2(722,169),Vector2(1142,867));paragraph(tx("會診記錄")+" / "+tx("初次描述" if f.answers.is_empty() else "補充描述"),content,16,true)
		if f.stage=="topics":
			paragraph("最近，什麼最讓你困擾？" if f.answers.is_empty() else "還有什麼想說？",content,32)
			for t in game.data.topics:
				if not f.answers.any(func(a):return a.topic==t.id):final_choice(t.label,func():final_action(func():game.final_topic(t.id)),content)
			if not f.answers.is_empty():final_choice("先說到這裡",func():final_action(game.final_prescription),content,true)
		elif f.stage=="branch":
			for t in game.data.topics:
				if t.id==f.topic:
					paragraph(t.prompt,content,32)
					for a in t.choices:final_choice(a.text,func():final_action(func():game.final_answer(a.id)),content)
		else:
			paragraph(f.doctor+" / "+tx("值班醫師"),content,16,true);paragraph(f.reply,content,26);paragraph("這張紙的姓名欄寫的是你。",content,18)
			if f.answers.size()<3:final_choice("還有一件事。",func():final_action(game.final_more),content)
			final_choice("先說到這裡。",func():final_action(game.final_prescription),content,true)
		update_unlocks();return
	if f.stage=="prescription" or self_confirmation:
		final_paper(Vector2(56,169),Vector2(700,680));var content=final_dialogue(Vector2(821,169),Vector2(1043,867))
		if self_confirmation:
			paragraph("這份藥袋交給你。",content,32)
			for key in f.tray:
				var item=game.by_key.get(key,{});paragraph(item.get("name",key),content,23);paragraph(short_strength(item)+" × "+str(int(f.tray[key])),content,19,true)
			if f.tray.is_empty():paragraph("托盤為空。",content,22)
			final_choice("放回，再核對一次",func():self_confirmation=false;show_final(),content);final_choice("封存這份調配",func():self_confirmation=false;final_action(game.final_finish),content,true)
		else:
			paragraph("姓名是你的。",content,32);paragraph("最後一張紙沒有遞過玻璃。它一直在你手裡。",content,26);final_choice("回到窗口內側",func():final_action(game.final_dispense),content,true)
		update_unlocks();return
	if f.stage=="dispensing":
		final_paper(Vector2(56,169),Vector2(640,650));label("窗口外沒有下一位。",page,Vector2(56,847),Vector2(640,60),18)
		label("封裝架",page,Vector2(748,169),Vector2(1116,52),32);var border=Panel.new();place(border,page,Vector2(748,237),Vector2(1116,535));var rack_scroll=ScrollContainer.new();place(rack_scroll,border,Vector2(12,12),Vector2(1092,511));rack_scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
		var grid=GridContainer.new();grid.name="OriginalFourColumnSelfRack";grid.columns=4;grid.add_theme_constant_override("h_separation",12);grid.add_theme_constant_override("v_separation",12);rack_scroll.add_child(grid)
		for p in Game.shuffled(game.stock,game.h([game.state.seed,"self-rack"])):
			var cell=Button.new();cell.custom_minimum_size=Vector2(258,126);cell.clip_contents=true;grid.add_child(cell);image(med_texture(p),cell,Vector2(52,10),Vector2(154,104));cell.pressed.connect(func():if not modal:game.final_take(p.sku);refresh_tray();audio.effect("take");save_current())
		var tray_panel=Panel.new();place(tray_panel,page,Vector2(748,788),Vector2(1116,166));label("調配托盤",tray_panel,Vector2(18,10),Vector2(1000,30),18);var scroll=ScrollContainer.new();place(scroll,tray_panel,Vector2(18,46),Vector2(1080,108));tray_box=VBoxContainer.new();tray_box.size_flags_horizontal=Control.SIZE_EXPAND_FILL;scroll.add_child(tray_box);refresh_tray();button("封袋 →",page,Vector2(748,970),Vector2(1116,66),func():self_confirmation=true;show_final(),true);return
	if f.stage=="complete":
		var line=label("交接單已收存。",page,Vector2(260,390),Vector2(1400,100),39);line.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;var note=label("你也在這份記錄裡。",page,Vector2(260,548),Vector2(1400,50),16);note.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;button("收取回訪",page,Vector2(800,700),Vector2(320,66),func():game.final_finalize();game.begin_final_report();update_unlocks();save_current();report_panel())
func show_final_summary():
	wipe();screen_mode="final";audio.hospital=false;audio.set_scene("selfNight")
	label("本輪回訪已收齊。",page,Vector2(450,350),Vector2(1020,115),50)
	button("完成交班",page,Vector2(560,600),Vector2(800,78),func():game.state.resigned=false;complete_campaign())
	var r=game.state.get("finalNight",{}).get("result",{})
	if r.get("assessment",{}).get("safe",false) and r.get("score",0)>=80:button("交還員工證",page,Vector2(560,720),Vector2(800,78),func():game.state.resigned=true;complete_campaign())
	button("存檔／讀檔",page,Vector2(560,870),Vector2(800,58),func():save_slots(0))
func complete_campaign():game.finish_campaign();update_unlocks();save_current();show_ending()
func show_ending():
	wipe();screen_mode="ending";audio.hospital=false;audio.set_scene(audio_scene());ending_frame("終頁")
	var key=game.state.ending;var ending=game.data.story.endings.get(key,{});var picture=Panel.new();picture.add_theme_stylebox_override("panel",box_style(false,3));place(picture,page,Vector2(44,303),Vector2(1060,447));image(load("res://assets/"+key+".png"),picture,Vector2(15,15),Vector2(1030,417));label("ENDING / "+key.to_upper(),page,Vector2(48,768),Vector2(600,30),14,false,true);label_right("精神配平師",page,Vector2(754,768),Vector2(346,30),14)
	var scroll=ScrollContainer.new();scroll.name="OriginalEndingStoryRight";place(scroll,page,Vector2(1168,132),Vector2(708,800));scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;var story=VBoxContainer.new();story.size_flags_horizontal=Control.SIZE_EXPAND_FILL;story.add_theme_constant_override("separation",22);scroll.add_child(story);paragraph("交 班 歸 檔",story,17);paragraph(ending.get("title",key),story,67);paragraph(ending.get("subtitle",""),story,20)
	var lines=ending.get("paragraphs",ending.get("text",[]));if lines is String:lines=[lines]
	for line in lines:paragraph(line,story,23).add_theme_constant_override("line_spacing",22)
	ending_buttons([["值班記錄",records_panel],["交班統計 →",ending_statistics],["返回標題",show_title]])
	if profile.get("resultSavedSeed")!=game.state.seed:
		profile.history.append({"seed":game.state.seed,"ending":key,"date":Time.get_datetime_string_from_system(),"handled":game.state.records.size(),"helped":game.state.metrics.helped});profile.resultSavedSeed=game.state.seed;update_unlocks();save_current()
func ending_statistics():
	wipe();screen_mode="ending";audio.hospital=false;ending_frame("交班統計");var ending=game.data.story.endings.get(game.state.ending,{});label("值 班 檔 案",page,Vector2(68,130),Vector2(1700,35),16);label(tx(ending.get("title",""))+" · "+tx("交班統計"),page,Vector2(68,175),Vector2(1700,76),43,false,true)
	var badge=Panel.new();badge.set_meta("paper",true);badge.add_theme_stylebox_override("panel",box_style(true,3));place(badge,page,Vector2(68,355),Vector2(620,350));var band=rule(badge,Vector2(3,3),614,Color.BLACK,64);var hospital=label("臨港精神衛生中心",band,Vector2(22,17),Vector2(570,38),23);hospital.add_theme_color_override("font_color",Color.WHITE);hospital.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	image(employee_texture(profile.employee.parts),badge,Vector2(32,96),Vector2(160,200));label("藥劑科 · 07號窗口",badge,Vector2(222,90),Vector2(360,33),18);label(profile.employee.name,badge,Vector2(222,136),Vector2(360,65),36,false,true);label(profile.employee.number,badge,Vector2(222,211),Vector2(360,38),22,false,true);rule(badge,Vector2(222,266),360,Color.BLACK);label("員 工 證",badge,Vector2(222,282),Vector2(360,40),22);label_right(profile.employee.get("issued",game_date(0))+"  "+tx("領證"),page,Vector2(68,727),Vector2(620,35),15,true)
	var metrics=game.state.metrics;var accuracy=(metrics.exact+metrics.validRefers)/maxf(1,metrics.handled)*100;var average=0.0
	for c in game.state.dayHistory:average+=float(c.get("peak",50))
	average/=maxi(1,game.state.dayHistory.size());var cards=[[str(game.state.chapters.size())+"/28","完成班次"],[str(int(metrics.helped)),"好轉回訪"],["%.2f%%"%accuracy,"正確處置"],["%.2f%%"%game.state.stats.h,"幸福感"],["%.2f%%"%game.state.stats.m,"道德值"],["%.2f%%"%average,"平均班內壓力峰值"]]
	var self_scores=game.evaluation() if game.state.get("finalNight",{}).get("result") else {};if not self_scores.is_empty():cards.append_array([["%.2f"%self_scores.get("work",0),"患者工作評估"],["%.2f"%self_scores.get("self",0),"自身處置評估"],["%.2f"%self_scores.get("total",0),"綜合歸檔評估"]])
	for i in cards.size():
		var cell=Panel.new();place(cell,page,Vector2(758+(i%3)*365,335+int(i/3)*170),Vector2(347,152));cell.add_theme_stylebox_override("panel",box_style(false,1));label(cards[i][0],cell,Vector2(20,18),Vector2(307,63),40);label(cards[i][1],cell,Vector2(20,98),Vector2(307,44),18)
	label(tx("已處理")+" %d "%int(metrics.handled)+tx("份單據")+"   /   "+tx("強制交班")+" %d   /   "%int(metrics.forcedDays)+tx("主動復核")+" %d"%int(metrics.audits),page,Vector2(758,885),Vector2(1100,55),17,false,true);ending_buttons([["← 返回結局",show_ending],["返回標題",show_title]])
func qa_flow():
	store.path="user://qa-save.json";game.new_game(1);profile={"unlocked":{},"history":[],"employee":{"name":"遷移測試","parts":editor_parts.duplicate(),"number":"QA-07"}};game.enter();show_game();cabinet_open=true;refresh_shelves()
	await get_tree().process_frame;await get_tree().process_frame
	var errors=[]
	if stat_labels.size()!=3:errors.append("Three meters missing")
	if shelf_scroll.get_child_count()!=1:errors.append("Cabinet missing")
	document_detail(false);await get_tree().process_frame
	if not modal or modal_pauses:errors.append("Document detail must keep time running")
	close_modal();options();await get_tree().process_frame
	if not modal_pauses:errors.append("Options must pause time")
	close_modal();save_slots(3);await get_tree().process_frame
	if slot_page!=3:errors.append("Twenty-slot pagination missing")
	close_modal();credits();await get_tree().process_frame;close_modal()
	show_achievements();await get_tree().process_frame;close_modal()
	show_game();await get_tree().process_frame
	var output_dir="user://qa"
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--qa-output="):output_dir=arg.trim_prefix("--qa-output=")
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(output_dir))
	if DisplayServer.get_name()!="headless":
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(output_dir+"/native-gameplay.png")
	var result={"engine":Engine.get_version_info().string,"display":DisplayServer.get_name(),"errors":errors,"menus":"title, documents, options, 20-slot pagination, credits, achievements","browserRuntime":false}
	FileAccess.open(output_dir+"/ui-flow.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("Native UI flow result: ",JSON.stringify(result));audio.stop_all();await get_tree().create_timer(.15).timeout;get_tree().quit(0 if errors.is_empty() else 1)
func set_language(index: int):
	locale=["zh-Hant","en","ja"][index];settings.locale=locale;store.write();var mode=screen_mode;close_modal()
	if mode=="game":show_game()
	elif mode=="final":show_final()
	elif mode=="ending":show_ending()
	else:show_title()
	options()
func mark_check(value: bool,key: String):
	if value and key not in checked:checked.append(key)
	elif not value:checked.erase(key)
func remove_medicine(key: String):
	if not can_work():return
	tray[key]-=1
	if tray[key]<=0:tray.erase(key)
	refresh_tray();save_current();audio.effect("return")

func check_icon(on: bool,white_ink: bool) -> ImageTexture:
	var im=Image.create(20,20,false,Image.FORMAT_RGBA8);im.fill(Color(0,0,0,0));var ink=Color.WHITE if white_ink else Color.BLACK
	for rect in [Rect2i(1,1,18,2),Rect2i(1,17,18,2),Rect2i(1,1,2,18),Rect2i(17,1,2,18)]:im.fill_rect(rect,ink)
	if on:
		for i in 5:im.fill_rect(Rect2i(4+i,9+i,2,2),ink)
		for i in 8:im.fill_rect(Rect2i(8+i,13-i,2,2),ink)
	return ImageTexture.create_from_image(im)

func delete_slot(index: int):
	if not store.remove(index):notify(store.last_error);return
	if int(store.bank.activeSlot)==index:game.state={};profile={"unlocked":{},"history":[]};tray={};checked=[];show_title()
	save_slots(slot_page)
func records_panel():
	if game.state.is_empty():dialog("值班記錄");paragraph("尚無記錄。");return
	if game.state.chapter==27 and not game.state.get("finalNight",{}).get("result"):notify("本輪尚未歸檔。");return
	dialog(profile.employee.name+" · "+tx("值班記錄"),true,"本份存檔",true);paragraph(tx("處理")+" %d "%game.state.records.size()+tx("份單據")+" / "+tx("好轉回訪")+" %d"%int(game.state.metrics.helped),null,17,true);modal_actions([["匯出本輪",export_run],["開始新一輪",func():dialog("重新值班？");paragraph("本輪進度會重置，這份存檔的員工證、成就和通關歷史保留。");modal_actions([["取消",records_panel],["開始新一輪",restart_campaign]])]])
	var records=game.state.records.duplicate();records.reverse()
	for r in records:
		var block=VBoxContainer.new();modal_body.add_child(block);var title=row_button(tx(Game.chapter_label(int(r.chapter)))+" / "+r.name+" / "+tx("核對無誤" if r.assessment.safe else "調配差異"),func():pass,block);title.add_theme_font_size_override("font_size",17);var content=VBoxContainer.new();content.visible=false;block.add_child(content);title.pressed.connect(func():content.visible=not content.visible)
		if r.get("outcome"):report_letter(r,content)
		else:paragraph("七日回訪尚未送達。",content,17)
func short_strength(p: Dictionary) -> String:
	return RegEx.create_from_string("[（(][^）)]*[）)]").sub(tx(p.get("strengthLabel","")),"",true).strip_edges()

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
	for key in ["checked","unchecked","checked_disabled","unchecked_disabled","radio_checked","radio_unchecked","radio_checked_disabled","radio_unchecked_disabled"]:node.add_theme_icon_override(key,radio_icon("unchecked" not in key) if key.begins_with("radio") else check_icon("unchecked" not in key,false))
func paper_slider(node: HSlider):
	var track=StyleBoxFlat.new();track.bg_color=Color.BLACK;track.content_margin_top=4;track.content_margin_bottom=4
	for key in ["slider","grabber_area","grabber_area_highlight"]:node.add_theme_stylebox_override(key,track)
	var thumb=Image.create(18,26,false,Image.FORMAT_RGBA8);thumb.fill(Color.BLACK)
	for key in ["grabber","grabber_highlight","grabber_disabled"]:node.add_theme_icon_override(key,ImageTexture.create_from_image(thumb))
func modal_actions(actions: Array):
	var row=HBoxContainer.new();row.alignment=BoxContainer.ALIGNMENT_END;row.add_theme_constant_override("separation",14);row.custom_minimum_size.y=54;modal_body.add_child(row)
	for entry in actions:
		var b=row_button(entry[0],entry[1],row);b.size_flags_horizontal=Control.SIZE_SHRINK_END;b.custom_minimum_size.x=maxf(100,b.get_theme_font("font").get_string_size(b.text,HORIZONTAL_ALIGNMENT_LEFT,-1,18).x+44);b.alignment=HORIZONTAL_ALIGNMENT_CENTER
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
	image(employee_texture(employee.parts),badge,Vector2(28,72),Vector2(128,160));label("藥劑科 · 07號窗口",badge,Vector2(188,68),Vector2(430,30),15);label(employee.name,badge,Vector2(188,110),Vector2(430,50),32,false,true);label(employee.get("number",""),badge,Vector2(188,169),Vector2(430,32),18,false,true);rule(badge,Vector2(188,213),430,Color.BLACK);label("員 工 證",badge,Vector2(188,224),Vector2(430,32),19);return badge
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
	if is_instance_valid(page):
		var wall=page.get_node_or_null("OriginalTitleWall")
		if wall!=null:wall.grain=settings.get("grain",true);wall.queue_redraw()
func preview_effect(key: String):
	if key=="effectVolume":audio.effect("achievement")
	else:
		var id=["telephone","footsteps","bed"][ambient_preview_index%3];ambient_preview_index+=1;audio.ambience.stream=load("res://assets/audio/fx_"+id+".wav");audio.ambience.play()

func paper_content(parent: Node,pos: Vector2,dimensions: Vector2,node_name: String,rx: bool) -> VBoxContainer:
	var paper=Panel.new();paper.name=node_name;paper.set_meta("paper",true);paper.add_theme_stylebox_override("panel",box_style(true,1));place(paper,parent,pos,dimensions)
	var scroll=ScrollContainer.new();scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;place(scroll,paper,Vector2(15,12),dimensions-Vector2(30,24));var rows=VBoxContainer.new();rows.size_flags_horizontal=Control.SIZE_EXPAND_FILL;rows.add_theme_constant_override("separation",8);scroll.add_child(rows)
	var enlarge=func(event):
		if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:document_detail(rx)
	paper.gui_input.connect(enlarge);scroll.gui_input.connect(enlarge)
	return rows
func paper_top(rows: VBoxContainer,tab: String,title_text: String,code: String,rx: bool):
	var top=HBoxContainer.new();rows.add_child(top);paragraph(tab,top,11);var detail=row_button("詳細 ↗  "+("2" if rx else "1"),func():document_detail(rx),top);detail.custom_minimum_size=Vector2(100,26);detail.size_flags_horizontal=Control.SIZE_SHRINK_END;detail.add_theme_font_size_override("font_size",12)
	var row=HBoxContainer.new();rows.add_child(row);paragraph(title_text,row,22);var right=paragraph(code,row,12,true);right.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT
func paper_field(rows: Node,key: String,value: String,key_width: int,key_size: int,value_size: int):
	var row=HBoxContainer.new();row.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_theme_constant_override("separation",10);rows.add_child(row);var title=paragraph(key,row,key_size);title.custom_minimum_size.x=key_width;title.size_flags_horizontal=Control.SIZE_SHRINK_BEGIN;paragraph(value,row,value_size)
func label_right(raw,parent: Node,pos: Vector2,dimensions: Vector2,font_size: int,keep=false):
	var node=label(raw,parent,pos,dimensions,font_size,false,keep);node.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT;return node

func final_header(title_text: String):
	label("臨港精神衛生中心 / 第28章",page,Vector2(56,44),Vector2(700,30),16);label(title_text,page,Vector2(56,76),Vector2(850,62),37);rule(page,Vector2(56,140),1808,Color.WHITE,3);label(profile.employee.name,page,Vector2(1030,75),Vector2(240,38),17,false,true);button("存檔／讀檔",page,Vector2(1284,73),Vector2(210,43),func():save_slots(0)).add_theme_font_size_override("font_size",17);button("選項",page,Vector2(1508,73),Vector2(150,43),options).add_theme_font_size_override("font_size",17);button("返回標題",page,Vector2(1672,73),Vector2(192,43),show_title).add_theme_font_size_override("font_size",17)
func final_dialogue(pos: Vector2,dimensions: Vector2) -> VBoxContainer:
	var panel=Panel.new();panel.add_theme_stylebox_override("panel",box_style(false,1));place(panel,page,pos,dimensions);var scroll=ScrollContainer.new();place(scroll,panel,Vector2(36,30),dimensions-Vector2(72,60));scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;var rows=VBoxContainer.new();rows.size_flags_horizontal=Control.SIZE_EXPAND_FILL;rows.add_theme_constant_override("separation",25);scroll.add_child(rows);return rows
func final_choice(text: String,callback: Callable,parent: Node,primary=false):
	var b=row_button(text,callback,parent);b.custom_minimum_size.y=64;b.add_theme_font_size_override("font_size",21);b.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;b.alignment=HORIZONTAL_ALIGNMENT_LEFT;style_button(b,primary);return b
func final_paper(pos: Vector2,dimensions: Vector2):
	var f=game.final_init();var paper=Panel.new();paper.name="OriginalSelfOrder";paper.set_meta("paper",true);paper.add_theme_stylebox_override("panel",box_style(true,4));place(paper,page,pos,dimensions);label("臨港精神衛生中心 / 會診後調配聯",paper,Vector2(34,30),Vector2(dimensions.x-68,30),16);rule(paper,Vector2(34,73),dimensions.x-68,Color.BLACK);label("藥品調配單",paper,Vector2(34,97),Vector2(dimensions.x-68,55),32);label(profile.employee.name,paper,Vector2(34,180),Vector2(dimensions.x-68,43),21,false,true);label_right("26.11.30",paper,Vector2(dimensions.x-220,180),Vector2(186,43),21,true);rule(paper,Vector2(34,235),dimensions.x-68,Color.BLACK,2)
	for i in f.rx.size():
		var y=261+i*140;label("%02d"%(i+1),paper,Vector2(34,y),Vector2(32,34),18);label("？？？",paper,Vector2(80,y-7),Vector2(dimensions.x-210,53),36);label("???",paper,Vector2(80,y+46),Vector2(dimensions.x-210,28),16,false,true);label(f.rx[i].dose,paper,Vector2(80,y+80),Vector2(dimensions.x-210,38),21,false,true);label_right("× "+str(int(f.rx[i].qty)),paper,Vector2(dimensions.x-130,y),Vector2(96,43),20,true);rule(paper,Vector2(34,y+126),dimensions.x-68,Color.BLACK)
	label(f.get("doctor","")+" · "+tx("已簽名"),paper,Vector2(34,dimensions.y-54),Vector2(dimensions.x-68,32),15,false,true);return paper
func ending_frame(text: String):
	var frame=Panel.new();frame.add_theme_stylebox_override("panel",box_style(false,3));place(frame,page,Vector2.ZERO,Vector2(1920,1080));label("臨港精神衛生中心 ／ 07號窗口",page,Vector2(44,31),Vector2(1100,40),18);label_right(tx(text)+"  26.11.03—26.11.30",page,Vector2(1200,35),Vector2(676,33),15,true);rule(page,Vector2(44,90),1832,Color.WHITE);rule(page,Vector2(44,976),1832,Color.WHITE)
func ending_buttons(entries: Array):
	for i in entries.size():
		var b=button(entries[i][0],page,Vector2(1876-(entries.size()-i)*242,997),Vector2(220,62),entries[i][1],i==1);b.add_theme_font_size_override("font_size",21)
func step_button(right: bool,parent: Node,pos: Vector2,dimensions: Vector2,callback: Callable) -> Button:
	var b=button("",parent,pos,dimensions,callback,true);var icon=Image.create(8,10,false,Image.FORMAT_RGBA8);icon.fill(Color(0,0,0,0))
	for y in 10:
		var half=mini(y,9-y)
		for x in range(half+1):icon.set_pixel(6-x if not right else 2+x,y,Color.BLACK)
	b.icon=ImageTexture.create_from_image(icon);b.icon_alignment=HORIZONTAL_ALIGNMENT_CENTER;return b

func report_letter(r: Dictionary,parent: Node):
	var letter=VBoxContainer.new();letter.add_theme_constant_override("separation",12);parent.add_child(letter);var patients=game.state.patients.filter(func(p):return p.id==r.patientId);var person=Control.new();person.custom_minimum_size.y=80;letter.add_child(person);image(patient_texture(patients[0].get("avatar",0) if not patients.is_empty() else 0),person,Vector2.ZERO,Vector2(64,80));label(patient_name(r.name),person,Vector2(84,5),Vector2(700,37),23,false,true);label(r.patientId+" / "+tx(Game.chapter_label(r.chapter)),person,Vector2(84,46),Vector2(700,30),15,false,true)
	var o=r.outcome
	if o.kind=="stable":paragraph("繼續觀察",letter,23);paragraph("本次回訪未見明顯變化，醫療團隊安排繼續隨訪。",letter,18)
	else:
		for story in game.data.story.negative if o.kind=="bad" else game.data.story.positive:
			if story.id==o.storyId:paragraph(story.title,letter,23);paragraph(story.text,letter,18)
func drug_file(c: Dictionary):
	dialog(c.name,modal_pauses,"DRUG FILE");var packages=game.stock.filter(func(item):return item.get("ingredientId",item.id)==c.id)
	for item in packages:
		var row=HBoxContainer.new();row.add_theme_constant_override("separation",28);modal_body.add_child(row);var picture=TextureRect.new();picture.texture=med_texture(item);picture.custom_minimum_size=Vector2(370,250);picture.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;picture.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;row.add_child(picture);var words=VBoxContainer.new();words.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(words);paragraph(item.name,words,28);paragraph(item.get("enLabel",item.inn),words,20,true);paragraph(item.strengthLabel,words,22);if item.get("source"):row_button("包裝資料來源 ↗",func():OS.shell_open(item.source),words)
	for key in ["usage","caution"]:
		if c.get(key):paragraph(c[key],null,21)
	modal_actions([["返回資料室",archive]])
func knowledge():
	dialog("科普依據與遊戲設定",false,"EDUCATION / 藥房小冊");paragraph("本作收錄50種藥物，介紹基本分類、常見用途與注意事項。每款包裝都有中英文名稱、規格和來源；病例與患者故事為虛構。")
	var data=JSON.parse_string(FileAccess.get_file_as_string("res://data/knowledge-base.json"))
	for item in data.get("sources",[]):row_button(item.title+" ↗",func():OS.shell_open(item.url))
	modal_actions([["返回",return_to_game]])
func export_run():
	var picker=FileDialog.new();picker.file_mode=FileDialog.FILE_MODE_SAVE_FILE;picker.access=FileDialog.ACCESS_FILESYSTEM;picker.filters=PackedStringArray(["*.json ; JSON"]);picker.current_file="精神配平師-本輪記錄.json";picker.use_native_dialog=true;add_child(picker);picker.file_selected.connect(func(file_path):var file=FileAccess.open(file_path,FileAccess.WRITE);if file:file.store_string(JSON.stringify({"employee":profile.employee,"seed":game.state.seed,"stats":game.state.stats,"metrics":game.state.metrics,"records":game.state.records,"chapters":game.state.chapters,"finalNight":game.state.get("finalNight"),"ending":game.state.get("ending")},"\t")));picker.popup_centered_ratio(.7)
func preview_score(id: String):
	if preview_music=="":preview_music=audio.current
	audio.set_scene(id)
func radio_icon(selected: bool) -> ImageTexture:
	var im=Image.create(20,20,false,Image.FORMAT_RGBA8);im.fill(Color(0,0,0,0))
	for y in 20:
		for x in 20:
			var radius=Vector2(x-9.5,y-9.5).length()
			if radius>=7 and radius<9 or selected and radius<4:im.set_pixel(x,y,Color.BLACK)
	return ImageTexture.create_from_image(im)
func restore_shelf_position(expected: ScrollContainer,value: int):
	await get_tree().process_frame
	if is_instance_valid(expected) and shelf_scroll==expected:expected.scroll_vertical=value;pending_shelf_scroll=0
func new_in_slot(index: int):
	show_title();editor_slot=index;editor_name="";editor_parts={"species":"human","gender":0,"hair":0,"eyes":0,"brows":0,"nose":0,"mouth":0,"face":0,"accessory":0,"outfit":0,"breed":0};character_editor()


func patient_name(canonical: String) -> String:
	if locale=="zh-Hant":return canonical
	var entry=name_locales.entries.get(canonical,{})
	if entry.is_empty():return canonical
	if locale=="en":return entry.latin
	if entry.region=="JP":return entry.native
	if entry.region=="CN":return entry.latin
	return entry.kana if game.h([game.state.get("seed",0),canonical,"name-form-ja"])%2==0 else entry.latin
func names_in_text(text: String) -> String:
	if locale=="zh-Hant":return text
	for canonical in name_locales.entries:
		if canonical in text:text=text.replace(canonical,patient_name(canonical))
	return text
func select_species(index: int):
	breed_memory[editor_parts.species]=editor_parts.breed;editor_parts.species=["human","cat","dog"][index];editor_parts.breed=breed_memory.get(editor_parts.species,0);character_editor()
func nickname_ascii() -> bool:
	var clean=editor_name.strip_edges()
	if clean.is_empty():return false
	for i in clean.length():
		if clean.unicode_at(i)>126:return false
	return true



func game_date(chapter: int) -> String:return "26.11.%02d"%(3+mini(chapter,27))
func package_form(p: Dictionary) -> String:
	var text=p.get("name","")+" "+p.get("enLabel","")+" "+p.get("releaseType","");var form=p.get("form","");var dosage=p.get("dosageForm","");var er=RegEx.create_from_string("緩釋|\\b(?:ER|SR|XR)\\b|extended").search(text)!=null;var ec="腸溶" in text or "delayed" in text
	if "濃縮" in text:return "口服濃縮液"
	if "顆粒" in text:return "顆粒劑"
	if "液" in text or form in ["bottle","oral-vial","liquid","oral-liquid"] or dosage=="solution":return "口服液"
	if "膠囊" in text or "capsule" in dosage:return "腸溶膠囊" if ec else "緩釋膠囊" if er else "膠囊"
	return "緩釋片" if er else "腸溶片" if ec else "普通片"

func toggle_audio():
	settings.enabled=not settings.get("enabled",true);audio.apply();store.write(false)
	if is_instance_valid(top_audio_button):top_audio_button.text=tx("音訊")+" "+tx("開" if settings.enabled else "關")
func return_to_game():
	close_modal()
	if game.state.is_empty():return
	if screen_mode=="game" and (game.state.phase in ["intro","receipt","chapterEnd"] or game.state.get("pendingBatch")):resume_screen()
	elif screen_mode=="final" and game.state.get("pendingBatch"):resume_screen()


