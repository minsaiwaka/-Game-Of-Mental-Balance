from pathlib import Path
p=Path('outputs/精神配平師-Godot-0.1.0/scripts/main.gd');s=p.read_text(encoding='utf-8')
s=s.replace('var audit_button: Button','var top_audio_button: Button\nvar audit_button: Button')
s=s.replace('func dismiss_dialog():\n\tif not modal_locked:close_modal()','func dismiss_dialog():\n\tif not modal_locked:return_to_game()')
old='button(tx("音訊")+" "+tx("開" if settings.get("enabled",true) else "關"),page,Vector2(1549,23),Vector2(98,40),func():settings.enabled=not settings.get("enabled",true);audio.apply();store.write(false);show_game()).add_theme_font_size_override("font_size",14)'
new='top_audio_button=button(tx("音訊")+" "+tx("開" if settings.get("enabled",true) else "關"),page,Vector2(1549,23),Vector2(98,40),toggle_audio);top_audio_button.add_theme_font_size_override("font_size",14)'
assert old in s;s=s.replace(old,new)
s=s.replace('if screen_mode!="game" or game.patient().is_empty():return','if screen_mode!="game" or game.state.phase!="playing" or game.patient().is_empty():return')
s=s.replace('modal_actions([["返回",close_modal]])','modal_actions([["返回",return_to_game]])')
s=s.replace('["返回",close_modal]','["返回",return_to_game]').replace('["合上手冊",close_modal]','["合上手冊",return_to_game]').replace('["繼續值班 →",close_modal]','["繼續值班 →",return_to_game]')
s=s.replace('button("打開藥櫃",door,Vector2(122,322),Vector2(210,60),toggle_cabinet);return','var open_button=button("打開藥櫃",door,Vector2(122,322),Vector2(210,60),toggle_cabinet);style_button(open_button,false);return')
s=s.replace('if game.state.is_empty():return\n\tif is_instance_valid(audit_button):','if game.state.is_empty():return\n\tif is_instance_valid(top_audio_button):top_audio_button.text=tx("音訊")+" "+tx("開" if settings.get("enabled",true) else "關")\n\tif is_instance_valid(audit_button):')
s+='''
func toggle_audio():
	settings.enabled=not settings.get("enabled",true);audio.apply();store.write(false)
	if is_instance_valid(top_audio_button):top_audio_button.text=tx("音訊")+" "+tx("開" if settings.enabled else "關")
func return_to_game():
	close_modal()
	if game.state.is_empty():return
	if screen_mode=="game" and (game.state.phase in ["intro","receipt","chapterEnd"] or game.state.get("pendingBatch")):resume_screen()
	elif screen_mode=="final" and game.state.get("pendingBatch"):resume_screen()
'''
p.write_text(s,encoding='utf-8')
