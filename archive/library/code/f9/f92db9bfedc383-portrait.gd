extends SceneTree
const Portrait=preload("res://scripts/portrait.gd")
func _initialize():
	var painter=Portrait.new();var refs=JSON.parse_string(FileAccess.get_file_as_string("res://tests/portrait-reference.json"));var wrong=[]
	for i in refs.size():
		var im=painter.render(refs[i].parts);var sha=HashingContext.new();sha.start(HashingContext.HASH_SHA256);sha.update(im.get_data())
		if sha.finish().hex_encode()!=refs[i].sha256:wrong.append(i)
	print("Native modular portrait parity: ",refs.size()," combinations; mismatches: ",wrong)
	quit(0 if wrong.is_empty() else 1)
