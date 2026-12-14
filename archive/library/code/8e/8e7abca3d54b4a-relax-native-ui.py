from pathlib import Path
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd');s=p.read_text(encoding='utf-8')
s=s.replace('node.add_theme_font_size_override("font_size",27);place(node,parent,pos,dimensions)','node.add_theme_font_size_override("font_size",24);place(node,parent,pos,dimensions)')
s=s.replace('theme_value.set_color("font_disabled_color","Button",Color.WHITE)','''theme_value.set_color("font_disabled_color","Button",Color.WHITE)
	for color_name in ["font_color","font_hover_color","font_pressed_color","font_hover_pressed_color","font_focus_color"]:theme_value.set_color(color_name,"CheckBox",Color.WHITE)
	var grabber_image=Image.create(8,20,false,Image.FORMAT_RGBA8);grabber_image.fill(Color.WHITE)
	for icon_name in ["grabber","grabber_highlight","grabber_disabled"]:theme_value.set_icon(icon_name,"HSlider",ImageTexture.create_from_image(grabber_image))''')
s=s.replace('place(toast_panel,self,Vector2(1335,918),Vector2(560,140))','place(toast_panel,self,Vector2(1335,910),Vector2(560,150));toast_panel.z_index=100')
s=s.replace('place(notice_panel,self,Vector2(550,16),Vector2(820,68))','place(notice_panel,self,Vector2(550,16),Vector2(820,68));notice_panel.z_index=110')
s=s.replace('Vector2(122,39),Vector2(420,50),25','Vector2(122,39),Vector2(420,55),22').replace('Vector2(122,88),Vector2(420,40),18','Vector2(122,102),Vector2(420,38),18')
a=s.index('func show_game():');b=s.index('func white_paragraph',a);block=s[a:b]
replacements={
'Vector2(30,15),Vector2(500,62),43':'Vector2(40,14),Vector2(500,52),34',
'Vector2(600,25),Vector2(400,48),29':'Vector2(600,20),Vector2(400,42),26',
'Vector2(1370,20),Vector2(145,48)':'Vector2(1390,18),Vector2(140,44)',
'Vector2(1535,20),Vector2(145,48)':'Vector2(1550,18),Vector2(140,44)',
'Vector2(1700,20),Vector2(190,48)':'Vector2(1710,18),Vector2(170,44)',
'Vector2(32,90),Vector2(1100,35),25':'Vector2(40,77),Vector2(1100,30),21',
'Vector2(26,135),Vector2(1260,247)':'Vector2(40,118),Vector2(1290,218)',
'var x=30+i*320':'var x=40+i*325',
'Vector2(x,395),Vector2(300,38),25':'Vector2(x,357),Vector2(300,32),23',
'Vector2(x,438),Vector2(285,12)':'Vector2(x,397),Vector2(285,8)',
'Vector2(1040,391),Vector2(235,50),39':'Vector2(1090,351),Vector2(230,44),32',
'Vector2(1040,445),Vector2(235,8)':'Vector2(1090,400),Vector2(230,5)',
'Vector2(26,474),Vector2(617,501)':'Vector2(40,433),Vector2(632,511)',
'Vector2(665,474),Vector2(621,501)':'Vector2(698,433),Vector2(632,511)',
'Vector2(26,993),Vector2(215,62)':'Vector2(40,980),Vector2(180,60)',
'Vector2(263,993),Vector2(250,62)':'Vector2(246,980),Vector2(235,60)',
'Vector2(535,993),Vector2(234,62)':'Vector2(507,980),Vector2(230,60)',
'Vector2(791,993),Vector2(495,62)':'Vector2(835,980),Vector2(495,60)',
'Vector2(1330,106),Vector2(420,48),33':'Vector2(1390,116),Vector2(350,40),28',
'Vector2(1765,109),Vector2(135,45),26':'Vector2(1775,120),Vector2(110,36),23',
'Vector2(1324,163),Vector2(568,55)':'Vector2(1390,175),Vector2(490,50)',
'Vector2(1324,229),Vector2(568,530)':'Vector2(1390,249),Vector2(490,470)',
'Vector2(1324,775),Vector2(568,180)':'Vector2(1390,746),Vector2(490,180)',
'Vector2(14,8),Vector2(410,32),25':'Vector2(18,12),Vector2(330,30),23',
'Vector2(435,6),Vector2(118,38)':'Vector2(371,8),Vector2(100,36)',
'Vector2(12,47),Vector2(540,120)':'Vector2(16,55),Vector2(457,106)',
'Vector2(1324,971),Vector2(272,56)':'Vector2(1390,958),Vector2(235,52)',
'Vector2(1613,971),Vector2(279,56)':'Vector2(1645,958),Vector2(235,52)',
'Vector2(1324,1040),Vector2(568,34)':'Vector2(1390,1034),Vector2(490,34)',
}
for old,new in replacements.items():
 if old not in block:print('MISSING',old)
 block=block.replace(old,new)
s=s[:a]+block+s[b:]
a=s.index('func paper_dossier(');b=s.index('func paper_rx(',a)
s=s[:a]+'''func paper_dossier(c: Dictionary,parent: Node,pos: Vector2,dimensions: Vector2):
	var paper=Panel.new();paper.name="PatientDossier";paper.add_theme_stylebox_override("panel",box_style(true,2));place(paper,parent,pos,dimensions)
	paper.gui_input.connect(func(event):if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:document_detail(false))
	label("患者檔案",paper,Vector2(26,20),Vector2(385,40),28,true);button("詳細 1",paper,Vector2(dimensions.x-145,18),Vector2(115,40),func():document_detail(false),true)
	image(patient_texture(c.get("avatar",0)),paper,Vector2(26,83),Vector2(96,120))
	var patient_name=label(c.get("name",""),paper,Vector2(154,88),Vector2(dimensions.x-184,51),30,true,true);patient_name.max_lines_visible=1;patient_name.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS;patient_name.tooltip_text=c.get("name","")
	label(tx(c.get("gender",""))+" / "+str(int(c.get("age",0)))+" / "+tx(c.get("region","")),paper,Vector2(154,149),Vector2(dimensions.x-184,55),22,true,true)
	var scroll=ScrollContainer.new();place(scroll,paper,Vector2(26,234),Vector2(dimensions.x-52,dimensions.y-258));scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
	var rows=VBoxContainer.new();rows.size_flags_horizontal=Control.SIZE_EXPAND_FILL;rows.add_theme_constant_override("separation",18);scroll.add_child(rows)
	for pair in [["主訴","chiefComplaint"],["會診記錄","diagnosis"],["過敏記錄","allergy"],["附帶資料","extra"]]:
		var title=white_paragraph(pair[0],rows,20);title.custom_minimum_size.y=24
		var text=white_paragraph(c.get(pair[1],""),rows,23);text.custom_minimum_size.y=30
'''+s[b:]
a=s.index('func paper_rx(');b=s.index('func refresh_stats',a);block=s[a:b]
block=block.replace('box_style(true,3)','box_style(true,2)').replace('Vector2(22,15),Vector2(410,43),31','Vector2(26,20),Vector2(410,40),28').replace('Vector2(dimensions.x-145,13),Vector2(125,42)','Vector2(dimensions.x-145,18),Vector2(115,40)')
block=block.replace('Vector2(24,76),Vector2(dimensions.x-48,35),22','Vector2(26,83),Vector2(dimensions.x-52,31),21').replace('Vector2(22,125),Vector2(dimensions.x-44,205)','Vector2(26,140),Vector2(dimensions.x-52,200)')
block=block.replace('tx(p.get("strengthLabel",""))','short_strength(p)').replace('white_paragraph(c.get("note",""),rows,22);','if c.get("issue"):white_paragraph(c.get("note",""),rows,21)\n\t')
block=block.replace('Vector2(22,345),Vector2(dimensions.x-44,44),24','Vector2(26,361),Vector2(dimensions.x-52,38),22').replace('Vector2(22,392),Vector2(dimensions.x-44,35),23','Vector2(26,407),Vector2(dimensions.x-52,31),21').replace('Vector2(16,442),Vector2(dimensions.x-32,45)','Vector2(26,460),Vector2(dimensions.x-52,32)')
block=block.replace('checks_box=HBoxContainer.new();','checks_box=HBoxContainer.new();checks_box.add_theme_constant_override("separation",20);').replace('"font_size",21','"font_size",20')
s=s[:a]+block+s[b:]
a=s.index('func refresh_shelves');b=s.index('func take_medicine',a);block=s[a:b].replace('grid.columns=3','grid.columns=2').replace('"h_separation",10','"h_separation",18').replace('"v_separation",10','"v_separation",18').replace('Vector2(176,166)','Vector2(232,174)').replace('Vector2(162,92)','Vector2(216,100)').replace('Vector2(160,36),21','Vector2(216,33),22').replace('Vector2(8,102)','Vector2(8,116)').replace('label(p.strengthLabel,cell,Vector2(8,136),Vector2(160,25),18)','label(short_strength(p),cell,Vector2(8,148),Vector2(216,25),20)')
s=s[:a]+block+s[b:]
s=s.replace('row.custom_minimum_size=Vector2(0,118)','row.custom_minimum_size=Vector2(0,96)').replace('Vector2(650,102)','Vector2(650,86)')
s+='''
func short_strength(p: Dictionary) -> String:
	return RegEx.create_from_string("[（(][^）)]*[）)]").sub(tx(p.get("strengthLabel","")),"",true).strip_edges()
'''
p.write_text(s,encoding='utf-8')
