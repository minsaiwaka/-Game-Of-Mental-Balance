extends SceneTree
const UI=preload("res://scripts/main.gd")
var app
var checks=0
var failures=[]
func check(ok: bool,what: String):
	checks+=1
	if not ok:failures.append(what);printerr("FAIL ",what)
func find_button(node: Node,prefix: String):
	if node is Button and node.text.begins_with(prefix):return node
	for child in node.get_children():
		var found=find_button(child,prefix)
		if found!=null:return found
	return null
func press(prefix: String):
	var b=find_button(app.modal if app.modal else app.page,prefix);check(b!=null,"Button exists: "+prefix)
	if b!=null:b.pressed.emit()
func _initialize():call_deferred("run")
func run():
	app=Control.new();app.set_script(UI);root.add_child(app);app.diagnostic=true;app.store.path="user://flow-test.json";app.store.bank.slots.fill(null);app.game.state={};app.profile={"unlocked":{},"history":[]};app.new_in_slot(0);app.editor_name="流程測試";app.confirm_employee();press("確認領證")
	await process_frame;check(app.profile.employee.name=="流程測試","Issued employee identity");check(app.game.state.phase=="intro","First shift intro");press("開始接診");check(app.game.state.phase=="playing","Actual start button enters first patient");check(app.game.limit()==45000,"Day deadline 45s")
	app.game.state.timer.remaining=1;app._process(.01);check(app.game.state.records.size()==1 and app.game.state.records[0].action=="timeout","Live UI timeout settles exactly once");check(app.modal_locked,"Timeout receipt cannot be dismissed accidentally");app.toggle_audio();check(app.modal_locked and app.game.state.phase=="receipt","Audio toggle preserves mandatory receipt");app.options();press("返回");check(app.modal_locked and app.game.state.phase=="receipt","Options returns to receipt without softlock");press("收存單據");check(app.game.state.phase=="transition","Between-patient handover");app._process(3.3);check(app.game.state.phase=="playing","Next patient arrives after gap")
	for i in range(1,6):
		var c=app.game.patient();var before=app.game.state.records.size()
		if c.get("issue"):
			app.refer_menu();var radios=app.modal_body.get_children().filter(func(n):return n is CheckBox and n.get_meta("reason","")==c.issue);check(radios.size()==1,"Matching referral radio exists");radios[0].button_pressed=true;radios[0].pressed.emit();press("確認退回")
		else:
			for key in ["identity","history","order"]:app.mark_check(true,key)
			press("打開藥櫃")
			for key in app.game.exact(c):
				var p=app.game.by_key[key];var cell=app.shelf_scroll.find_child("Medicine_"+p.id,true,false);check(cell!=null,"Prescribed SKU present in cabinet")
				for count in int(app.game.exact(c)[key]):cell.pressed.emit()
			press("復核並發藥")
		check(app.game.state.records.size()==before+1,"One record per actual UI dispatch");check(app.game.state.records.back().assessment.safe,"Correct UI selection is safe");app.submit("dispense");check(app.game.state.records.size()==before+1,"Double submit cannot duplicate a record");press("交班" if i==5 else "收存單據")
		if i<5:app._process(3.3)
	press("確認交班");check(app.game.state.chapter==1 and app.game.state.phase=="intro","Day/night each advances one chapter");check(app.game.state.stats.p==50,"Next shift resets pressure to 50");press("開始接診");check(app.game.state.timer.remaining==30000,"Night timer actually starts at 30s")
	app.cabinet_open=true;app.show_game();await process_frame;app.shelf_scroll.scroll_vertical=145;app.save_current();app.save_to_slot(1);app.close_modal();app.store.bank.activeSlot=1;app.load_active();await process_frame;await process_frame;check(app.cabinet_open,"Cabinet opens after loading snapshot");check(app.shelf_scroll.scroll_vertical==145,"Cabinet scroll restored after layout")
	var old_seed=app.game.state.seed;var old_records=app.game.state.records.size();var old_name=app.profile.employee.name;var real_path=app.store.path;app.store.path="user://missing-parent/blocked.json";app.editor_slot=2;app.editor_name="不得覆蓋";app.issue_certificate();check(app.game.state.seed==old_seed and app.game.state.records.size()==old_records and app.profile.employee.name==old_name,"Failed employee issue rolls back live campaign and identity");check(app.store.bank.slots[2]==null,"Failed issue cannot create a partial save");app.store.path=real_path
	app.close_modal();app.delete_slot(1);check(app.screen_mode=="title" and app.game.state.is_empty(),"Deleting current save returns safely to title")
	var fixtures=JSON.parse_string(FileAccess.get_file_as_string("res://tests/fixtures/five-endings.json"));var endings=[]
	for slot in fixtures.slots:
		app.game.state=slot.campaign.duplicate(true);app.game.init_balance();app.profile=slot.profile.duplicate(true);app.store.bank.activeSlot=0;app.resume_screen();press("完成交班");check(app.screen_mode=="ending" and app.game.state.get("ending")!=null,"Legacy final summary reaches a standalone ending");endings.append(app.game.state.ending);press("返回標題");check(app.screen_mode=="title","Ending returns to title");press("重新開始");check(app.game.state.chapter==0 and app.game.state.records.is_empty(),"Ending replay starts a fresh campaign")
	check(endings.size()==5,"All five supplied ending saves playable")
	var result={"checks":checks,"failures":failures,"legacyEndingRoutes":endings};FileAccess.open("res://tests/flow-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("FLOW ",JSON.stringify(result));app.audio.stop_all();app.queue_free();await process_frame;await create_timer(.2).timeout;quit(0 if failures.is_empty() else 1)
