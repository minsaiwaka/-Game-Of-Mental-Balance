extends SceneTree
const Game=preload("res://scripts/game.gd")
var failures: Array=[]
var checks=0
func check(ok: bool,message: String):
	checks+=1
	if not ok:failures.append(message);printerr("FAIL "+message)
func close_stats(a: Dictionary,b: Dictionary,label: String):
	for k in ["h","p","m"]:check(abs(a[k]-b[k])<0.000001,label+" "+k+" "+str(a[k])+" vs "+str(b[k]))
func same(a,b) -> bool:
	if (a is int or a is float) and (b is int or b is float):return abs(float(a)-float(b))<0.000001
	if a is Dictionary and b is Dictionary:
		if a.size()!=b.size():return false
		for k in a:
			if not b.has(k) or not same(a[k],b[k]):return false
		return true
	if a is Array and b is Array:
		if a.size()!=b.size():return false
		for i in a.size():
			if not same(a[i],b[i]):return false
		return true
	return a==b

func _initialize():
	var refs=JSON.parse_string(FileAccess.get_file_as_string("res://tests/reference.json"))
	for ref in refs.initial:
		var g=Game.new();g.new_game(int(ref.seed));check(g.state.patients.size()==168,"roster count")
		for i in 168:
			var a=g.state.patients[i];var b=ref.patients[i]
			for key in ["id","name","avatar","doctor","gender","region","rx"]:check(same(a.get(key),b.get(key)),"roster %d / %d / %s"%[ref.seed,i,key])
	for ref in refs.advance:
		var g=Game.new();g.new_game(int(ref.seed));g.enter();g.sync_order(30000);close_stats(g.state.stats,ref.stats,"30-second stats");check(same(g.patient().rx,ref.patient.rx),"adaptive prescription")
	for ref in refs.routes:
		var g=Game.new();g.new_game(1);var opt=ref.options;var count=int(opt.get("count",6));var error_every=int(opt.get("errorEvery",0))
		for day in 27:
			if g.state.get("ending"):break
			g.start_chapter()
			if g.state.get("pendingBatch"):g.acknowledge(true)
			if opt.get("breath",false):g.breathe()
			g.enter()
			for person in count:
				for tick in range(100,10001,100):g.sync_order(tick)
				if g.state.phase!="playing":break
				var c=g.patient();var wrong=error_every>0 and (g.state.records.size()+1)%error_every==0
				g.settle("dispense" if wrong or not c.get("issue") else "refer",{} if wrong else g.exact(c),10000,["identity","history","order"],c.get("issue"))
				g.after_receipt()
				if g.state.phase=="chapterEnd":break
				g.sync_gap(3200);g.enter()
			g.finish_chapter()
		g.start_chapter()
		if g.state.get("pendingBatch"):g.acknowledge(true)
		g.final_init()
		for i in 3:g.final_advance()
		g.final_topic("sleep");g.final_answer("falling");g.final_prescription();g.final_dispense()
		for r in g.state.finalNight.rx:g.final_take(r.key)
		g.final_finish();g.final_finalize();g.begin_final_report();g.acknowledge(true);g.state.resigned=opt.get("breath",false);g.finish_campaign()
		check(g.state.ending==ref.ending,"route "+JSON.stringify(opt)+" "+str(g.state.ending)+" vs "+ref.ending)
		close_stats(g.state.stats,ref.stats,"final "+JSON.stringify(opt));close_stats(g.averages(),ref.averages,"average "+JSON.stringify(opt))
		for k in ["handled","exact","unsafe","helped","goodTotal","badTotal","badAttributed","seriousAttributed","forcedDays","reportsRead"]:check(g.state.metrics[k]==ref.metrics[k],"metric "+k+" "+JSON.stringify(opt))
	print("Native parity checks: ",checks,"; failures: ",failures.size())
	var output={"checks":checks,"failures":failures,"engine":Engine.get_version_info().string}
	FileAccess.open("res://tests/parity-result.json",FileAccess.WRITE).store_string(JSON.stringify(output,"\t"))
	quit(0 if failures.is_empty() else 1)
