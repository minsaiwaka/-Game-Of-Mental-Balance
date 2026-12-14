extends SceneTree
const UI=preload("res://scripts/main.gd")
var app
var failures=[]
var checks=0
func check(ok: bool,what: String):
	checks+=1
	if not ok:failures.append(what);printerr("FAIL ",what)
func run():
	app=Control.new();app.set_script(UI);root.add_child(app);app.diagnostic=true;app.store.path="user://layout-test.json";app.game.new_game(1);app.profile={"unlocked":{},"history":[],"employee":{"name":"界面驗收","parts":app.editor_parts.duplicate(),"number":"QA-07"}}
	app.show_title();await process_frame;check(app.page.get_node("OriginalTitleChart").size.x==560,"Original title paper width 560")
	app.editor_name="界面驗收";app.character_editor();await process_frame;await process_frame
	check(app.modal_panel.size.x==1160,"Title dialog width 1160");check(app.modal_panel.size.y<=940,"Title dialog max height 940")
	var editor=app.modal_body.get_node("OriginalEmployeeEditor");check(editor.get_node("SpeciesSelect") is OptionButton,"Species is a select");check(editor.get_node("GenderRadio0") is CheckBox,"Gender is a radio");check(editor.get_node("GenderRadio0").button_group!=null,"Gender shares exclusive group");check(app.editor_outputs.size()==8,"Eight original component steppers")
	var before=app.editor_parts.hair;app.step_component("hair",-1);check(app.editor_parts.hair==15,"Hair step wraps back");app.step_component("hair",1);check(app.editor_parts.hair==before,"Hair step forward")
	app.confirm_employee();await process_frame;check(app.modal_body.get_child(0).text=="領取員工證","Separate original employee confirmation")
	for species in ["cat","dog"]:
		app.editor_parts.species=species;app.character_editor();await process_frame;check(app.editor_outputs.is_empty(),"Animal breeds replace human components: "+species)
	app.editor_parts.species="human";app.close_modal();app.game.enter();app.show_game();app.cabinet_open=true;app.refresh_shelves();await process_frame
	check(app.room.size==Vector2(1416,276),"Original hospital window proportions");check(app.page.get_node("OriginalCabinet").size==Vector2(500,910),"Original white 500px cabinet");var grid=app.shelf_scroll.get_child(0);check(grid.columns==3,"Three cabinet columns")
	for cell in grid.get_children():check(cell.get_child_count()==1 and cell.get_child(0) is TextureRect,"Medicine cell contains only package image")
	for bar in app.stat_bars.values():check(bar.size.y==7,"Original thin 7px meter")
	app.refer_menu();await process_frame;check(not app.modal_pauses,"Referral keeps timer running");check(app.referral_reason=="","Referral has no preselected reason");check(app.modal_body.get_child(app.modal_body.get_child_count()-1).get_child(1).disabled,"Referral requires explicit reason before confirmation")
	app.close_modal();app.options();await process_frame;check(app.modal_pauses,"Options pauses timer");check(app.modal_panel.size.x==1300,"Original docked dialog width 1300")
	for page_index in 4:
		app.close_modal();app.save_slots(page_index);await process_frame;var saves=app.modal_body.get_node("OriginalSaveGrid");check(saves.columns==2,"Save grid two columns");check(saves.get_child_count()==5,"Five slots per page")
	app.close_modal();app.game.state.chapter=27;app.game.final_init();app.game.state.finalNight.stage="topics";app.show_final();await process_frame;check(app.room.position==Vector2(72,189),"Original left clinic location");check(app.room.size==Vector2(560,480),"Original clinic 560x480");check(app.room.doctor.size==Vector2(160,200),"Original physician size")
	app.game.final_topic("sleep");app.game.final_answer("falling");app.game.final_prescription();app.game.final_dispense();app.show_final();await process_frame;var rack=app.page.find_child("OriginalFourColumnSelfRack",true,false);check(rack!=null and rack.columns==4,"Original self rack four columns")
	app.self_confirmation=true;app.show_final();await process_frame;check(app.page.get_node("OriginalSelfOrder")!=null,"Separate final bag confirmation")
	app.game.state.ending="spring";app.show_ending();await process_frame;check(app.page.get_node("OriginalEndingStoryRight").position.x==1168,"Ending story remains on right");app.ending_statistics();await process_frame;check(app.modal==null,"Ending statistics uses a separate full page")
	var result={"checks":checks,"failures":failures,"reference":"Electron 0.12.0 CSS and UI source","explicitException":"Medicine shelf cells use images only"};FileAccess.open("res://tests/layout-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("LAYOUT ",JSON.stringify(result));app.queue_free();await process_frame;await create_timer(.15).timeout;quit(0 if failures.is_empty() else 1)
func _initialize():call_deferred("run")

