extends SceneTree
const Store=preload("res://scripts/store.gd")
const Game=preload("res://scripts/game.gd")
var failures=[]
var checks=0
func check(ok: bool,what: String):
	checks+=1
	if not ok:failures.append(what);printerr("FAIL ",what)
func _initialize():
	var bank=Store.new();bank.path="user://storage-test.json";bank.bank.slots.fill(null);var game=Game.new();game.new_game(731);game.enter();game.sync_order(12000);game.state.timer.remaining=33000
	var key=game.stock[0].sku;game.state.workbench={"patientId":game.patient().id,"tray":{key:2},"checks":["identity"],"cabinetOpen":true,"shelfScroll":186};var profile={"nickname":"測試","employee":{"name":"測試","parts":{"species":"human"}},"unlocked":{"sonic":{}},"history":[]}
	for i in 20:check(bank.put(i,game.state,profile,i==19),"Save independent slot "+str(i))
	game.sync_order(18000);game.state.timer.remaining=27000;bank.put(19,game.state,profile,true);var restored=Store.new();restored.path=bank.path;restored.load_bank();check(restored.bank.slots.size()==20,"Twenty loaded slots");check(restored.bank.activeSlot==19,"Active slot preserved");check(restored.bank.slots[0].campaign.timer.remaining!=restored.bank.slots[19].campaign.timer.remaining,"Snapshots preserve different progress");check(restored.bank.slots[19].campaign.workbench.tray[key]==2,"Tray restored");check(restored.bank.slots[19].campaign.workbench.checks==["identity"],"Checklist restored");check(restored.bank.slots[19].campaign.workbench.shelfScroll==186,"Shelf scroll restored");check(restored.bank.slots[19].profile.unlocked.has("sonic"),"Achievements restored");check(bank.remove(7) and bank.bank.slots[7]==null,"Delete one slot");check(bank.bank.slots[6]!=null and bank.bank.slots[8]!=null,"Adjacent slots preserved")
	var invalid=bank.bank.duplicate(true);invalid.slots[0].campaign.stats.h=100;check(not bank.valid(invalid),"Reject out-of-range imported meter");invalid=bank.bank.duplicate(true);invalid.slots[0].campaign.patients=[];check(not bank.valid(invalid),"Reject incomplete roster")
	invalid=bank.bank.duplicate(true);invalid.slots[0].profile.employee.parts.face=1000;check(not bank.valid(invalid),"Invalid portrait component cannot crash imported UI")
	for fixture in ["penultimate","five-endings"]:
		check(bank.import_file("res://tests/fixtures/"+fixture+".json"),"Import original Electron fixture: "+fixture);check(bank.bank.slots.size()==20,"Legacy five slots expand to twenty");var c=bank.bank.slots[0].campaign;var imported=Game.new();imported.state=c;imported.init_balance();check(imported.state.balance.version==9,"Legacy balance migration to version 9");check(imported.state.records.size()>0,"Legacy records preserved")
	var result={"checks":checks,"failures":failures};FileAccess.open("res://tests/storage-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("STORAGE ",JSON.stringify(result));quit(0 if failures.is_empty() else 1)
