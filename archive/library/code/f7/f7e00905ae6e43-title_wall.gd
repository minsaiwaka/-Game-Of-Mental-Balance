extends Control
## Original title wall: right-hand tile grid and a single fluorescent strip.
var grain=true
func _ready():mouse_filter=Control.MOUSE_FILTER_IGNORE
func _draw():
	if grain:
		draw_line(Vector2(1440,0),Vector2(1440,1080),Color.WHITE,1,false)
		for y in range(79,1080,80):draw_line(Vector2(1440,y),Vector2(1920,y),Color.WHITE,1,false)
	draw_rect(Rect2(790,84,340,5),Color.WHITE)
