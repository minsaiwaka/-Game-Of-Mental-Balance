from pathlib import Path
import re
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd')
s=p.read_text(encoding='utf-8-sig')
def replace(name,v):
 global s
 s,n=re.subn(rf'^func {name}\([^\n]*\n.*?(?=^func |\Z)',lambda _:v.strip()+'\n',s,flags=re.M|re.S);assert n==1
s=s.replace('game.state=entry.campaign.duplicate(true);game.init_balance();','shelf_scroll=null;game.state=entry.campaign.duplicate(true);game.init_balance();')
replace('refresh_tray','''func refresh_tray():
	if not is_instance_valid(tray_box):return
	for child in tray_box.get_children():tray_box.remove_child(child);child.queue_free()
	var current=game.state.get("finalNight",{}).get("tray",{}) if screen_mode=="final" else tray
	if current.is_empty():paragraph("托盤裡還沒有藥品",tray_box,13);return
	for key in current:
		var p=game.by_key.get(key,{});var chip=HBoxContainer.new();chip.custom_minimum_size.y=43;chip.add_theme_constant_override("separation",8);tray_box.add_child(chip);var words=VBoxContainer.new();words.size_flags_horizontal=Control.SIZE_EXPAND_FILL;words.add_theme_constant_override("separation",0);chip.add_child(words);paragraph(p.get("name",key),words,18 if screen_mode=="final" else 12);paragraph(short_strength(p),words,14 if screen_mode=="final" else 10);var qty=paragraph("× "+str(int(current[key])),chip,18 if screen_mode=="final" else 14,true);qty.size_flags_horizontal=Control.SIZE_SHRINK_END;qty.custom_minimum_size.x=34
		var remove=row_button("−",func():
			if screen_mode=="final":game.final_remove(key);refresh_tray();save_current();audio.effect("return")
			else:remove_medicine(key),chip);remove.custom_minimum_size=Vector2(34,34);remove.size_flags_horizontal=Control.SIZE_SHRINK_END;remove.alignment=HORIZONTAL_ALIGNMENT_CENTER
''')
replace('package_detail','''func package_detail(p: Dictionary):
	if screen_mode!="game" or game.state.phase!="playing" or modal:return
	audio.effect("paper");dialog("完整藥品標籤",false,"PACKAGE / "+p.id);var row=HBoxContainer.new();row.add_theme_constant_override("separation",28);modal_body.add_child(row);var picture=TextureRect.new();picture.texture=med_texture(p);picture.custom_minimum_size=Vector2(512,350);picture.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;picture.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;row.add_child(picture);var text=VBoxContainer.new();text.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(text);paragraph(p.name,text,28);paragraph(p.get("enLabel",p.inn),text,22,true);paragraph(p.strengthLabel,text,22)
	modal_actions([["返回工作臺 →",close_modal]])
''')
replace('receipt_panel','''func receipt_panel(r: Dictionary):
	var a=r.assessment;dialog("已轉交其他窗口" if r.action=="timeout" else "已退回會診" if r.action=="refer" else "已發藥" if a.safe else "調配差異已記錄",true,"調配記錄");modal_locked=true;paragraph(r.patientId+" / "+r.name,null,17,true)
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
''')
p.write_text(s,encoding='utf-8')
