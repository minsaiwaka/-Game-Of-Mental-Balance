class_name MBAudio
extends Node
var settings: Dictionary={}
var bgm: AudioStreamPlayer
var rain: AudioStreamPlayer
var ambience: AudioStreamPlayer
var current=""
var next_general=40.0
var next_vocal=90.0
var paused=false
var hospital=false
var last_general=""
var last_vocal=""
var effects: Array=[]
func _ready():
	bgm=AudioStreamPlayer.new();add_child(bgm);rain=AudioStreamPlayer.new();add_child(rain);ambience=AudioStreamPlayer.new();add_child(ambience)
	rain.stream=looped("fx_rain");rain.play();apply()
func looped(id: String) -> AudioStream:
	var stream=load("res://assets/audio/"+id+".wav").duplicate()
	if stream is AudioStreamWAV:stream.loop_mode=AudioStreamWAV.LOOP_FORWARD;stream.loop_begin=0;stream.loop_end=stream.data.size()/2
	return stream
func apply():
	if not is_instance_valid(bgm):return
	var enabled=settings.get("enabled",true)
	bgm.volume_db=linear_to_db(max(.00001,settings.get("musicVolume",.35))) if enabled else -80
	rain.volume_db=linear_to_db(max(.00001,settings.get("rainVolume",.18))) if enabled else -80
	ambience.volume_db=linear_to_db(max(.00001,settings.get("ambientVolume",.28))) if enabled else -80
	for player in effects:
		if is_instance_valid(player) and not player.is_queued_for_deletion():player.volume_db=linear_to_db(max(.00001,settings.get("effectVolume",.4))) if enabled else -80
func set_scene(id: String):
	if not hospital:ambience.stop()
	if id==current:return
	current=id;bgm.stream=looped(id);bgm.play();apply()
func effect(id: String):
	if not settings.get("enabled",true):return
	effects=effects.filter(func(p):return is_instance_valid(p) and not p.is_queued_for_deletion())
	if effects.size()>=12:effects.pop_front().queue_free()
	var player=AudioStreamPlayer.new();player.stream=load("res://assets/audio/fx_"+id+".wav");player.volume_db=linear_to_db(max(.00001,settings.get("effectVolume",.4)));add_child(player);effects.append(player);player.finished.connect(player.queue_free);player.play()
func set_paused(value: bool):
	paused=value
	if value:ambience.stop()
func _process(delta):
	if not hospital or paused or not settings.get("enabled",true):return
	next_general-=delta;next_vocal-=delta
	if ambience.playing:return
	if next_general<=0:
		var id=["telephone","footsteps","bed"].filter(func(value):return value!=last_general).pick_random();last_general=id;ambience.stream=load("res://assets/audio/fx_"+id+".wav");ambience.play();next_general=randf_range(40,92)
	elif next_vocal<=0:
		if settings.get("eerieEnabled",true):
			var id=["ghost","crying","laughter"].filter(func(value):return value!=last_vocal).pick_random();last_vocal=id;ambience.stream=load("res://assets/audio/fx_"+id+".wav");ambience.play()
		next_vocal=randf_range(95,180)
func stop_all():
	for player in [bgm,rain,ambience]+effects:
		if is_instance_valid(player):player.stop();player.stream=null
func _exit_tree():stop_all()
