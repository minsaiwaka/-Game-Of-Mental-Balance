extends SceneTree
const Game=preload("res://scripts/game.gd")
func _initialize():
	var refs=JSON.parse_string(FileAccess.get_file_as_string("res://tests/reference.json"))
	for ref in refs.advance:
		var g=Game.new();g.new_game(int(ref.seed));g.enter()
		print("ACTUAL ",JSON.stringify(g.patient().rx)," EXPECTED ",JSON.stringify(ref.patient.rx));print(g.patient().adaptive)
	quit()
