extends SceneTree
func _initialize():
	FileAccess.open("res://licenses/Godot-LICENSE.txt",FileAccess.WRITE).store_string(Engine.get_license_text())
	FileAccess.open("res://licenses/Godot-THIRD-PARTY.json",FileAccess.WRITE).store_string(JSON.stringify(Engine.get_license_info(),"\t"))
	quit()
