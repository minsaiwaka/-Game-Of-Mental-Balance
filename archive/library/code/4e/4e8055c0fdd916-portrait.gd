class_name MBPortrait
extends RefCounted
var recipes: Dictionary
func _init():recipes=JSON.parse_string(FileAccess.get_file_as_string("res://data/portrait-recipes.json"))
func render(parts: Dictionary, transparent: bool=true) -> Image:
	var im=Image.create(128,160,false,Image.FORMAT_RGBA8);im.fill(Color(0,0,0,0) if transparent else Color.WHITE)
	var ids={"back":parts.get("hair",0),"body":parts.get("gender",0),"outfit":parts.get("outfit",0),"face":parts.get("face",0),"eyes":parts.get("gender",0)*12+parts.get("eyes",0),"brows":parts.get("gender",0)*96+parts.get("eyes",0)*8+parts.get("brows",0),"nose":parts.get("nose",0),"mouth":parts.get("mouth",0),"cheeks":0,"hair":parts.get("hair",0),"accessory":parts.get("accessory",0)}
	for part in ["back","body","outfit","face","eyes","brows","nose","mouth","cheeks","hair","accessory"]:
		for r in recipes[part][int(ids[part])]:
			var x=int(round(r[0]));var y=int(round(r[1]));var w=int(round(r[2]));var h=int(round(r[3]))
			im.fill_rect(Rect2i(x,y,w,h).intersection(Rect2i(0,0,128,160)),Color.WHITE if r[4] else Color.BLACK)
	return im
