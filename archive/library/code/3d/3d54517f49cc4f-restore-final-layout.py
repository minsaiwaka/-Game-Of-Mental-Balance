from pathlib import Path
import re
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd')
s=p.read_text(encoding='utf-8')
def replace(name,v):
 global s
 s,n=re.subn(rf'^func {name}\([^\n]*\n.*?(?=^func |\Z)',lambda _:v.strip()+'\n',s,flags=re.M|re.S)
 assert n==1,name
replace('show_final','''func show_final():
	wipe();screen_mode="final";audio.hospital=true;audio.set_scene("selfNight")
	var f=game.final_init();f.doctor=f.get("doctor",game.data.doctors[game.h([game.state.seed,"self-doctor"])%9])
	if f.stage=="black":
		var date=label("26.11.30 / 終夜",page,Vector2(260,295),Vector2(1400,40),16);date.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;var line=label(game.black_lines()[int(f.line)],page,Vector2(260,398),Vector2(1400,200),39);line.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;button("繼續",page,Vector2(880,691),Vector2(160,66),func():final_action(game.final_advance));return
	final_header("最後核對" if self_confirmation else "終夜 · 會診" if f.stage in ["topics","branch","reply"] else "終夜 · 調配聯" if f.stage=="prescription" else "終夜 · 窗口內側" if f.stage=="dispensing" else "終夜 · 歸檔")
	if f.stage in ["topics","branch","reply"]:
		room=Room.new();room.clinic=true;room.face_elapsed=f.get("faceElapsed",0)/1000;room.clinic_faces=settings.get("clinicFace",true);place(room,page,Vector2(72,189),Vector2(560,480));label("會診室",room,Vector2(394,30),Vector2(120,32),20).add_theme_color_override("font_color",Color.WHITE);label("值班醫師",room,Vector2(250,351),Vector2(64,25),14).add_theme_color_override("font_color",Color.WHITE)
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
''')
replace('show_ending','''func show_ending():
	wipe();screen_mode="ending";audio.hospital=false;audio.set_scene(audio_scene());ending_frame("終頁")
	var key=game.state.ending;var ending=game.data.story.endings.get(key,{});var picture=Panel.new();picture.add_theme_stylebox_override("panel",box_style(false,3));place(picture,page,Vector2(44,303),Vector2(1060,447));image(load("res://assets/"+key+".png"),picture,Vector2(15,15),Vector2(1030,417));label("ENDING / "+key.to_upper(),page,Vector2(48,768),Vector2(600,30),14,false,true);label_right("精神配平師",page,Vector2(754,768),Vector2(346,30),14)
	var scroll=ScrollContainer.new();scroll.name="OriginalEndingStoryRight";place(scroll,page,Vector2(1168,132),Vector2(708,800));scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;var story=VBoxContainer.new();story.size_flags_horizontal=Control.SIZE_EXPAND_FILL;story.add_theme_constant_override("separation",22);scroll.add_child(story);paragraph("交 班 歸 檔",story,17);paragraph(ending.get("title",key),story,67);paragraph(ending.get("subtitle",""),story,20)
	var lines=ending.get("paragraphs",ending.get("text",[]));if lines is String:lines=[lines]
	for line in lines:paragraph(line,story,23)
	ending_buttons([["值班記錄",records_panel],["交班統計 →",ending_statistics],["返回標題",show_title]])
	if profile.get("resultSavedSeed")!=game.state.seed:
		profile.history.append({"seed":game.state.seed,"ending":key,"date":Time.get_datetime_string_from_system(),"handled":game.state.records.size(),"helped":game.state.metrics.helped});profile.resultSavedSeed=game.state.seed;update_unlocks();save_current()
''')
replace('ending_statistics','''func ending_statistics():
	wipe();screen_mode="ending";audio.hospital=false;ending_frame("交班統計");var ending=game.data.story.endings.get(game.state.ending,{});label("值 班 檔 案",page,Vector2(68,130),Vector2(1700,35),16);label(tx(ending.get("title",""))+" · "+tx("交班統計"),page,Vector2(68,175),Vector2(1700,76),43,false,true)
	var employee=Control.new();place(employee,page,Vector2(68,365),Vector2(620,400));var badge=employee_badge(profile.employee,employee);badge.position=Vector2.ZERO;badge.scale=Vector2(.94,1.25)
	var metrics=game.state.metrics;var accuracy=(metrics.exact+metrics.validRefers)/maxf(1,metrics.handled)*100;var average=0.0
	for c in game.state.chapters:average+=float(c.get("peakPressure",50))
	average/=maxi(1,game.state.chapters.size());var cards=[[str(game.state.chapters.size())+"/28","完成班次"],[str(int(metrics.helped)),"好轉回訪"],["%.2f%%"%accuracy,"正確處置"],["%.2f%%"%game.state.stats.h,"幸福感"],["%.2f%%"%game.state.stats.m,"道德值"],["%.2f%%"%average,"平均班內壓力峰值"]]
	var self_scores=game.state.get("selfScores",{});if not self_scores.is_empty():cards.append_array([["%.2f"%self_scores.get("work",0),"患者工作評估"],["%.2f"%self_scores.get("self",0),"自身處置評估"],["%.2f"%self_scores.get("total",0),"綜合歸檔評估"]])
	for i in cards.size():
		var cell=Panel.new();place(cell,page,Vector2(758+(i%3)*365,335+int(i/3)*170),Vector2(347,152));cell.add_theme_stylebox_override("panel",box_style(false,1));label(cards[i][0],cell,Vector2(20,18),Vector2(307,63),40);label(cards[i][1],cell,Vector2(20,98),Vector2(307,44),18)
	label(tx("已處理")+" %d "%int(metrics.handled)+tx("份單據")+"   /   "+tx("強制交班")+" %d   /   "%int(metrics.forcedDays)+tx("主動復核")+" %d"%int(metrics.audits),page,Vector2(758,885),Vector2(1100,55),17,false,true);ending_buttons([["← 返回結局",show_ending],["返回標題",show_title]])
''')
# Padding must not enlarge tiny bars, steppers, or scrollbar thumbs.
s=s.replace('style.set_content_margin_all(12)','style.set_content_margin_all(0)')
s=s.replace('editor_name.is_valid_ascii_identifier()','editor_name.is_valid_ascii_identifier()')
s=s.replace('return row\nfunc option_toggle','return row\nfunc option_toggle')
s=s.replace('button("◀",body,','step_button(false,body,').replace('button("▶",body,','step_button(true,body,')
s=s.replace('return rows\nfunc paper_top','\tvar enlarge=func(event):\n\t\tif event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:document_detail(rx)\n\tpaper.gui_input.connect(enlarge);scroll.gui_input.connect(enlarge)\n\treturn rows\nfunc paper_top')
# Above replacement replaces the existing tab before return; normalize it explicitly.
s=s.replace('\t\tvar enlarge=func(event):','\tvar enlarge=func(event):')
s+='''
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
		for x in range(half+1):icon.set_pixel(2+x if not right else 6-x,y,Color.BLACK)
	b.icon=ImageTexture.create_from_image(icon);b.icon_alignment=HORIZONTAL_ALIGNMENT_CENTER;return b
'''
s=s.replace('label("員 工 證",badge,Vector2(188,224),Vector2(430,32),19)\n','label("員 工 證",badge,Vector2(188,224),Vector2(430,32),19);return badge\n')
p.write_text(s,encoding='utf-8')

room=Path('outputs/精神配平師-Godot-0.1.0/scripts/room.gd')
t=room.read_text(encoding='utf-8')
t=t.replace('doctor.position=Vector2(size.x*.35,size.y*.16);doctor.size=Vector2(size.y*.48,size.y*.6)','doctor.position=Vector2(214,128);doctor.size=Vector2(160,200)')
a=t.index('\tif clinic:\n',t.index('func _draw():'))
b=t.index('\tvar jolt=',a)
t=t[:a]+'''	if clinic:
		draw_set_transform(Vector2.ZERO,0,size/Vector2(560,480));r(0,0,560,480,Color.WHITE);r(0,0,560,6);r(0,0,6,480);r(554,0,6,480);r(0,474,560,6)
		for y in range(70,360,70):r(0,y,560,2)
		r(44,55,148,182);r(50,61,136,170,Color.WHITE);r(116,61,4,170);r(50,142,136,4)
		for y in range(65,231,8):
			for x in range(54,184,8):
				if (x+y)%3:r(x,y,2,2)
		r(418,102,90,152);r(424,108,78,140,Color.WHITE);r(460,126,6,36);r(445,141,36,6);r(380,28,142,34);clock(251,60,36);r(240,236,120,150);r(246,242,108,138,Color.WHITE)
		r(40,330,480,14);r(40,344,480,108);r(50,350,460,92,Color.WHITE);r(54,356,452,3);r(70,452,16,22);r(472,452,16,22);r(110,304,86,24);r(115,309,76,14,Color.WHITE);r(390,294,42,36);r(394,299,34,25,Color.WHITE)
		for i in 4:r(120,313+i*3,54,1)
		r(432,288,4,42);r(240,350,80,26)
		return
''' +t[b:]
room.write_text(t,encoding='utf-8')
