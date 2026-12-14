extends SceneTree
const UI=preload("res://scripts/main.gd")
var failures=[]
var checks=0
func check(ok: bool,message: String):
	checks+=1
	if not ok:failures.append(message);printerr("FAIL ",message)
func _initialize():call_deferred("run")
func run():
	var app=Control.new();app.set_script(UI);root.add_child(app);app.diagnostic=true;app.store.path="user://atmosphere-qa.json";app.game.new_game(1);app.game.enter();app.show_game();app.room.next_event=.5;app.show_game();check(app.room.next_event==.5,"Window event clock survives patient/interface redraw")
	app.room._process(.6);check(app.room.event_kind in ["shake","light"] and app.room.event_age>0,"An event can occur across consecutive short patient visits");check(app.room.next_event>=75 and app.room.next_event<=170,"Sparse source delay retained")
	app.room.present=false;var remaining=app.room.next_event;app.room._process(100);check(app.room.next_event==remaining and app.room.event_age==0,"Empty counter cannot advance or display disturbances")
	app.room.present=true;app.room.motion=false;app.room._process(100);check(app.room.next_event==remaining,"Motion option stops disturbance clock");app.room.motion=true;app.room.frozen=true;app.room._process(100);check(app.room.next_event==remaining,"Pause freezes disturbance clock")
	var result={"checks":checks,"failures":failures};FileAccess.open("res://tests/atmosphere-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("ATMOSPHERE ",JSON.stringify(result));app.audio.stop_all();await create_timer(.2).timeout;app.queue_free();await process_frame;quit(0 if failures.is_empty() else 1)
