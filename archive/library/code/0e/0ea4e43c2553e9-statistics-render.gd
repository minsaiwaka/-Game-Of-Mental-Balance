extends SceneTree
const UI=preload("res://scripts/main.gd")
func _initialize():call_deferred("run")
func run():
	var app=Control.new();app.set_script(UI);root.add_child(app);app.diagnostic=true;app.store.path="user://statistics-qa.json";var slot=JSON.parse_string(FileAccess.get_file_as_string("res://tests/fixtures/five-endings.json")).slots[0];app.game.state=slot.campaign.duplicate(true);app.game.init_balance();app.profile=slot.profile.duplicate(true);app.game.state.ending="spring"
	for language in ["zh-Hant","en","ja"]:
		app.locale=language;app.ending_statistics();await process_frame;await process_frame;await RenderingServer.frame_post_draw;root.get_texture().get_image().save_png("res://tests/rendered/20-statistics-"+language+".png")
	app.audio.stop_all();await create_timer(.2).timeout;app.queue_free();await process_frame;quit()
