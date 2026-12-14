extends Control
func _draw():
	draw_rect(Rect2(Vector2.ZERO,size),Color.WHITE)
	for x in range(17,int(size.x),18):draw_rect(Rect2(x,0,1,size.y),Color.BLACK)
