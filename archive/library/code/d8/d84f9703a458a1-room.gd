class_name MBRoom
extends Control
var avatar=0
var night=false
var present=true
var frozen=false
var motion=true
var clinic=false
var minutes=540.0
var elapsed=0.0
var face_elapsed=0.0
var clinic_faces=true
var doctor_seed=42
static var face_cache={}
var front=preload("res://assets/characters/front.png")
var quarter=preload("res://assets/characters/quarter.png")
var side=preload("res://assets/characters/side.png")
var back=preload("res://assets/characters/back.png")
var blink=preload("res://assets/characters/blink.png")
var physician=preload("res://assets/characters/physician.png")
var doctor: TextureRect
var frame_time=0.0
var next_event=65.0
var event_age=0.0
var event_kind=""
func _ready():
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	if clinic:setup_doctor()
func setup_doctor():
	doctor=TextureRect.new();doctor.texture=face_atlas(doctor_seed);doctor.texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST;doctor.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;doctor.position=Vector2(214,128);doctor.size=Vector2(160,200);doctor.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var shader=Shader.new();shader.code='''shader_type canvas_item;
uniform float phase=0.0;
uniform float frame=0.0;
uniform bool fault=false;
float threshold(ivec2 p){int a[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(a[(p.y%4)*4+(p.x%4)])+.5)/16.0;}
void fragment(){vec2 local=UV;ivec2 pixel=ivec2(floor(local*vec2(128.0,160.0)));float idx=frame;bool mask=pixel.x>=22&&pixel.x<106&&pixel.y>=43&&pixel.y<129;if(!mask)idx=0.0;else if(fault)idx=mod(frame+11.0,48.0);else if(phase>threshold(pixel))idx=mod(frame+1.0,48.0);vec2 cell=vec2(mod(idx,24.0),floor(idx/24.0));vec2 uv=(cell+local)/vec2(24.0,2.0);COLOR=texture(TEXTURE,uv);}
'''
	var mat=ShaderMaterial.new();mat.shader=shader;doctor.material=mat;add_child(doctor)
func _process(delta):
	if frozen:return
	if motion:
		elapsed+=delta
		if not clinic and present:
			next_event-=delta
			if next_event<=0:next_event=randf_range(75,170);event_age=.8;event_kind="shake" if randf()<.5 else "light"
			event_age=max(0,event_age-delta)
	if not present or not motion:event_age=0;event_kind=""
	if clinic and clinic_faces:
		face_elapsed+=delta
		if doctor:
			var cycle=fmod(face_elapsed,5.2);var t=cycle/5.2;doctor.material.set_shader_parameter("frame",float(int(face_elapsed/5.2)%48));doctor.material.set_shader_parameter("phase",clampf((t-.18)/.7,0,1));doctor.material.set_shader_parameter("fault",cycle>=2.3 and cycle<2.48 or cycle>=4.3 and cycle<4.42)
	frame_time+=delta
	if frame_time>=.1:frame_time=0;queue_redraw()
func r(x,y,w,h,ink=Color.BLACK):draw_rect(Rect2(x,y,w,h),ink)
func character(x,y,scale_value,index):
	index=int(index)%512
	var phase=float(((index*2654435761)&0xffffffff)%997)/997*TAU
	var sway=round(sin(elapsed+phase)*1.5) if motion else 0.0
	var breathe=round(sin(elapsed*1.9+phase)*.75) if motion else 0.0
	var tex=front;var seed_value=(index*2654435761)&0xffffffff;var ms=elapsed*1000;var turn_cycle=10500+seed_value%5000;var turn_age=fmod(ms+seed_value%1800,turn_cycle)-(3500+seed_value%3000);var nod=0.0
	if motion:
		if turn_age>=0 and turn_age<2700:
			var progress=turn_age/2700.0;tex=quarter if progress<.2 or progress>=.82 else side if progress<.38 or progress>=.64 else back
		else:
			var nod_age=fmod(ms+seed_value%900,12500+seed_value%6500)-(1800+seed_value%1000)
			if nod_age>=0 and nod_age<850:nod=round(sin(nod_age/850.0*PI)*3)
			var blink_age=fmod(ms+seed_value%650,3900+seed_value%2600)-(1600+seed_value%1400)
			if blink_age>=0 and blink_age<150:tex=blink
	var s=scale_value*.6
	draw_texture_rect_region(tex,Rect2(x-64*s+sway,y+breathe+nod*s,128*s,160*s-nod*s),Rect2((index%32)*128,(index/32)*160,128,160))
func clock(cx,cy,radius):
	draw_circle(Vector2(cx,cy),radius,Color.WHITE,false,2,false)
	for i in 60:
		var angle=i*TAU/60-PI/2;var a=Vector2(cos(angle),sin(angle));draw_line(Vector2(cx,cy)+a*(radius-(5 if i%5==0 else 2)),Vector2(cx,cy)+a*(radius-1),Color.BLACK,2 if i%5==0 else 1,false)
	var min_angle=fmod(minutes,60)*TAU/60-PI/2;var hour_angle=fmod(minutes,720)*TAU/720-PI/2
	draw_line(Vector2(cx,cy),Vector2(cx,cy)+Vector2(cos(min_angle),sin(min_angle))*radius*.78,Color.BLACK,2,false)
	draw_line(Vector2(cx,cy),Vector2(cx,cy)+Vector2(cos(hour_angle),sin(hour_angle))*radius*.52,Color.BLACK,3,false)
func _draw():
	if clinic:
		draw_set_transform(Vector2.ZERO,0,size/Vector2(560,480));r(0,0,560,480,Color.WHITE);r(0,0,560,6);r(0,0,6,480);r(554,0,6,480);r(0,474,560,6)
		for y in range(70,360,70):r(0,y,560,2)
		r(44,55,148,182);r(50,61,136,170,Color.WHITE);r(116,61,4,170);r(50,142,136,4)
		for y in range(65,231,8):
			for x in range(54,184,8):
				if (x+y)%3:r(x,y,2,2)
		r(418,102,90,152);r(424,108,78,140,Color.WHITE);r(460,126,6,36);r(445,141,36,6);r(380,28,142,34);clock(251,60,36);r(240,236,120,150);r(246,242,108,138,Color.WHITE)
		r(40,330,480,14);r(40,344,480,108);r(50,350,460,92,Color.WHITE);r(54,356,452,3);r(70,452,16,22);r(472,452,16,22);r(110,304,86,24);r(115,309,76,14,Color.WHITE);r(390,294,42,36);r(394,299,34,25,Color.WHITE)
		for i in 4:r(120,313+i*3,54,1)
		r(432,288,4,42);r(240,350,80,26)
		return
	var jolt=round(sin(elapsed*70)*2) if motion and event_age>0 and event_kind=="shake" else 0.0
	draw_set_transform(Vector2(jolt,0),0,size/Vector2(744,146));r(0,0,744,146,Color.BLACK if night else Color.WHITE)
	if night:r(180,0,340,120,Color.WHITE)
	for y in range(15,120,30):r(0,y,744,1,Color.WHITE if night else Color.BLACK)
	for x in range(22,744,78):r(x,0,1,120,Color.WHITE if night else Color.BLACK)
	if night:
		r(0,0,175,120);r(523,0,221,120)
		for x in range(20,175,28):r(x,8,1,100,Color.WHITE)
	r(0,120,744,26);r(0,119,744,2,Color.WHITE)
	r(562,18,79,104,Color.WHITE);r(565,21,73,98);r(570,26,63,87,Color.WHITE);r(575,32,53,54);r(596,101,9,2);r(588,40,28,10,Color.WHITE)
	r(118,31,85,43);r(121,34,79,37,Color.WHITE)
	for y in [41,49,55,61]:r(128,y,47 if y==41 else 63,2)
	r(239,27,39,48);r(242,30,33,42,Color.WHITE);r(254,38,7,23);r(246,46,23,7)
	r(43,104,148,4);r(49,108,4,13);r(179,108,4,13)
	for x in [49,94,139]:r(x,86,35,15)
	if present:character(93,48,.78,avatar+73);character(682,46,.82,avatar+141)
	r(251,5,241,6);r(258,8,227,2,Color.WHITE)
	if present:character(372,19,1.15,avatar)
	r(0,130,744,16);r(0,130,744,1,Color.WHITE);r(299,124,147,17,Color.WHITE);r(303,127,139,11);r(310,131,123,4,Color.WHITE)
	r(0,0,5,146);r(739,0,5,146);r(506,0,4,146);r(508,0,1,146,Color.WHITE)
	clock(535,43,20)
	if motion and event_age>0 and event_kind=="light" and int(event_age*14)%2==0:
		for y in range(1,120,4):
			for x in range((y%8)/2,744,4):r(x,y,1,1)
static func face_hash(seed_value: int,index: int) -> int:
	var n=(((seed_value&0xffffffff)^(((index+1)*0x9e3779b9)&0xffffffff))*0x85ebca6b)&0xffffffff;return(n^(n>>16))&0xffffffff
static func face_atlas(seed_value: int) -> ImageTexture:
	if face_cache.has(seed_value):return face_cache[seed_value]
	var painter=preload("res://scripts/portrait.gd").new();var atlas=Image.create(3072,320,false,Image.FORMAT_RGBA8);atlas.fill(Color.WHITE);var fields=["eyes","brows","nose","mouth","face"];var counts=[12,8,12,12,12]
	for frame in 48:
		var parts={"gender":0,"hair":4,"accessory":1,"outfit":0}
		for i in fields.size():parts[fields[i]]=(face_hash(seed_value,i)+frame*(5 if i%2 else 7))%counts[i]
		var im=painter.render(parts,false);atlas.blit_rect(im,Rect2i(0,0,128,160),Vector2i((frame%24)*128,int(frame/24)*160))
	while face_cache.size()>=2:face_cache.erase(face_cache.keys()[0])
	var texture=ImageTexture.create_from_image(atlas);face_cache[seed_value]=texture;return texture
