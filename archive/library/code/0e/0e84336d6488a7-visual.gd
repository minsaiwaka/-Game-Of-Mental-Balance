extends SceneTree
const UI=preload("res://scripts/main.gd")
var app
var folder="res://tests/rendered"
var failures=[]
var shots=[]
func _initialize():call_deferred("run")
func capture(id: String):
	if id!="09-achievement":
		app.toast_queue.clear()
		if is_instance_valid(app.toast_panel):app.toast_panel.queue_free();app.toast_panel=null
	await process_frame;await process_frame
	if DisplayServer.get_name()!="headless":
		await RenderingServer.frame_post_draw
		var im=root.get_texture().get_image();im.save_png(folder+"/"+id+".png");shots.append(id)
func run():
	app=Control.new();app.set_script(UI);root.add_child(app);app.diagnostic=true;app.store.path="user://qa-visual-bank.json"
	app.game.new_game(1);app.profile={"unlocked":{},"history":[],"employee":{"name":"測試值班員","parts":app.editor_parts.duplicate(),"number":"QA-07"}}
	app.show_title();await capture("01-title")
	app.editor_name="測試值班員";app.character_editor();await capture("02-employee");app.close_modal()
	app.editor_parts.gender=1;app.character_editor();await capture("02-employee-woman");app.confirm_employee();await capture("02-employee-confirmation");app.close_modal()
	for species in ["cat","dog"]:
		app.editor_parts.species=species;app.editor_parts.breed=5;app.character_editor();await capture("02-employee-"+species);app.close_modal()
	app.editor_parts.species="human";app.editor_parts.gender=0
	app.game.enter();app.checked=["identity","history","order"];app.cabinet_open=true;app.show_game();await capture("03-gameplay")
	app.document_detail(false);await capture("04-dossier");app.close_modal()
	app.document_detail(true);await capture("05-prescription");app.close_modal()
	app.refer_menu();await capture("05-referral");app.close_modal();app.manual();await capture("05-handbook");app.close_modal();app.archive();await capture("05-archive");app.close_modal()
	app.options();await capture("06-options");app.close_modal()
	app.save_slots(3);await capture("07-slots");app.close_modal()
	app.credits();await capture("08-credits");app.close_modal()
	app.profile.unlocked[app.game.data.story.achievements[0].id]={};app.toast_queue=[app.game.data.story.achievements[0].id];app.next_toast();await capture("09-achievement");app.toast_panel.queue_free();app.toast_panel=null
	for language in ["en","ja"]:
		app.locale=language;app.show_game();await capture("10-game-"+language);app.options();await capture("11-options-"+language);app.close_modal()
	app.locale="zh-Hant";app.game.state.chapter=27;app.game.state.phase="intro";app.game.final_init();app.show_final();await capture("12-terminal-black")
	for i in 3:app.game.final_advance()
	app.show_final();await capture("13-clinic")
	if app.room.doctor.size.x<100:failures.append("Physician has zero-size layout")
	app.room.face_elapsed=3.5;await capture("14-clinic-morph")
	app.game.final_topic("sleep");app.show_final();await capture("15-branch")
	app.game.final_answer("falling");app.show_final();await capture("16-reply")
	app.game.final_prescription();app.show_final();await capture("17-masked-order")
	app.game.final_dispense();app.show_final();await capture("18-self-dispensing")
	app.self_confirmation=true;app.show_final();await capture("18-self-confirmation");app.self_confirmation=false
	for ending in ["spring","night","wine","worm","bone","fog"]:
		app.game.state.ending=ending;app.game.state.phase="ending";app.show_ending();await capture("19-ending-"+ending)
	app.ending_statistics();await capture("20-ending-statistics")
	for language in ["zh-Hant","en","ja"]:
		app.locale=language;app.game.new_game(1);app.game.enter();var dense=app.game.state.patients[37].duplicate(true);app.game.state.patients[0]=dense;app.game.prepare(dense);app.cabinet_open=true;app.tray={};var longest=app.game.stock.duplicate();longest.sort_custom(func(a,b):return a.name.length()>b.name.length());app.tray[longest[0].sku]=9;app.show_game();await capture("20-dense-"+language)
	for language in ["zh-Hant","en","ja"]:
		app.locale=language;app.game.new_game(1);app.game.enter();app.cabinet_open=false;app.show_game();await capture("21-name-"+language)
		for region in ["中國","日本","韓國","英國 / 美國","法國 / 德國","俄羅斯"]:
			var candidates=app.game.state.patients.filter(func(p):return p.region==region)
			if candidates.is_empty():continue
			var c=candidates[0];app.game.state.patients[0]=c;app.show_game();await capture("22-name-"+language+"-"+str(["中國","日本","韓國","英國 / 美國","法國 / 德國","俄羅斯"].find(region)))
	var result={"engine":Engine.get_version_info().string,"display":DisplayServer.get_name(),"screenshots":shots,"failures":failures}
	FileAccess.open(folder+"/visual-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("VISUAL FLOW ",JSON.stringify(result))
	app.queue_free();await process_frame;await create_timer(.15).timeout;quit(0 if failures.is_empty() else 1)

