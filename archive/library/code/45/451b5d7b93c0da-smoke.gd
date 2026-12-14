extends SceneTree
const Game = preload("res://scripts/game.gd")
func _initialize():
	var game=Game.new()
	game.new_game(1)
	game.enter();game.sync_order(30000)
	print(JSON.stringify({"stats":game.state.stats,"patient":game.patient().name,"balance":game.state.balance}))
	quit()
