extends SceneTree
func _initialize():
 for thing in [FontFile.new(),FontVariation.new()]:
  for property in thing.get_property_list():
   if "opentype" in property.name:print(thing.get_class(), " ",property.name)
 quit()
