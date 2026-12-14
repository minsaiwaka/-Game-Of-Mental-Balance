extends SceneTree
const Sound=preload("res://scripts/audio.gd")
var checks=0
var failures=[]
func check(ok: bool,what: String):
	checks+=1
	if not ok:failures.append(what);printerr("FAIL ",what)
func _initialize():call_deferred("run")
func run():
	var sound=Sound.new();root.add_child(sound)
	for scene in ["menu","day","night","lateDay","lateNight","deepDay","deepNight","lastDay","lastNight","selfNight","spring","endingNight","wine","worm","bone","fog"]:
		sound.set_scene(scene);check(sound.bgm.stream!=null,"Native score loads: "+scene);var previous=sound.bgm.stream;sound.set_scene(scene);check(sound.bgm.stream==previous,"Same scene does not restart score")
	for i in 30:sound.effect("take")
	check(sound.effects.size()<=12,"Rapid clicks have bounded effect voices");sound.settings.enabled=false;sound.apply();check(sound.bgm.volume_db<=-80 and sound.rain.volume_db<=-80 and sound.ambience.volume_db<=-80,"Mute covers all background buses")
	for effect in sound.effects:check(effect.volume_db<=-80,"Mute covers already playing effects")
	sound.settings.enabled=true;sound.apply();sound.hospital=true
	var previous=""
	for i in 12:
		sound.ambience.stop();sound.next_general=0;sound._process(.1);check(sound.last_general!=previous,"Sparse general ambience never repeats consecutively");check(sound.next_general>=40 and sound.next_general<=92,"General ambience interval bounded");previous=sound.last_general
	sound.set_paused(true);var before=sound.next_general;sound._process(100);check(sound.next_general==before and not sound.ambience.playing,"Pause stops atmosphere scheduling")
	sound.set_paused(false);sound.settings.eerieEnabled=false;sound.next_general=50;sound.next_vocal=0;sound._process(.1);check(not sound.ambience.playing,"Voices disabled independently")
	sound.ambience.stream=load("res://assets/audio/fx_bed.wav");sound.ambience.play();sound.hospital=false;sound.set_scene("menu");check(not sound.ambience.playing,"Hospital atmosphere stops at title or ending")
	var result={"checks":checks,"failures":failures};FileAccess.open("res://tests/audio-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("AUDIO ",JSON.stringify(result));sound.stop_all();sound.queue_free();await process_frame;await create_timer(.2).timeout;quit(0 if failures.is_empty() else 1)
