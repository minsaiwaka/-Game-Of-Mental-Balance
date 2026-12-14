extends SceneTree
const Room=preload("res://scripts/room.gd")
func _initialize():
	var actual=Room.face_atlas(42).get_image();var expected=load("res://assets/characters/physician.png").get_image();actual.convert(Image.FORMAT_RGBA8);expected.convert(Image.FORMAT_RGBA8);var failures=[]
	if actual.get_data()!=expected.get_data():failures.append("Generated 48-frame physician atlas differs from source seed 42")
	var other=Room.face_atlas(731).get_image()
	if actual.get_data()==other.get_data():failures.append("Campaign seed does not affect physician identity")
	for seed_value in [3,4,5]:Room.face_atlas(seed_value)
	if Room.face_cache.size()>2:failures.append("Unbounded physician texture cache")
	var result={"checks":3,"framesCompared":48,"failures":failures};FileAccess.open("res://tests/physician-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("PHYSICIAN ",JSON.stringify(result));Room.face_cache.clear();quit(0 if failures.is_empty() else 1)
