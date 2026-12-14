from pathlib import Path
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd');s=p.read_text(encoding='utf-8')
a=s.index('\tbutton("提前收班",page,',s.index('func show_game():'));b=s.index('\n\tvar cabinet=Panel.new()',a)
s=s[:a]+'''	var early=button("提前收班",page,Vector2(24,978),Vector2(170,46),func():if not modal:chapter_end());early.name="EarlyHandover";early.add_theme_font_size_override("font_size",16);early.disabled=s.phase!="playing"
	var refer=button("↩  退回會診  R",page,Vector2(210,978),Vector2(230,46),refer_menu);refer.name="ReturnOrder";refer.add_theme_font_size_override("font_size",16);refer.disabled=s.phase!="playing"
	var dispatch=button("復核並發藥  →  Enter",page,Vector2(1016,978),Vector2(380,46),func():submit("dispense"),true);dispatch.name="DispatchOrder";dispatch.add_theme_font_size_override("font_size",16);dispatch.disabled=s.phase!="playing"
'''+s[b:]
s=s.replace('label("值班臺 / "+tx("檔案")+" %03d"%(int(s.chapter)*6+int(s.cursor)+1),page,','label(tx("值班臺")+" / "+tx("病歷")+" "+c.get("id","") if s.phase=="playing" else tx("單據待收"),page,')
s=s.replace('var verify=label("● 待核對",page,','var verify=label("● 核對中" if s.phase=="playing" else "● 等待叫號" if s.phase=="transition" else "● 值班交接",page,')
s=s.replace('label("等候 %02d 人"%max(0,6-int(s.cursor)-1),page,','label("候診 %02d 人"%max(0,6-int(s.cursor)-1) if s.phase=="playing" else "",page,')
s=s.replace('func refresh_stats():\n\tif game.state.is_empty():return','func refresh_stats():\n\tif game.state.is_empty():return\n\tfor node_name in ["EarlyHandover","ReturnOrder","DispatchOrder"]:\n\t\tvar node=page.get_node_or_null(NodePath(node_name))\n\t\tif node!=null:node.disabled=game.state.phase!="playing" or modal_pauses')
p.write_text(s,encoding='utf-8')
