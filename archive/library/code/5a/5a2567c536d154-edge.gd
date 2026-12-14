extends SceneTree
const Game=preload("res://scripts/game.gd")
var checks=0
var failures=[]
func check(ok: bool,what: String):
	checks+=1
	if not ok:failures.append(what);printerr("FAIL ",what)
func _initialize():
	for reason in ["allergy","monitor","signature","expired","identity","unclear"]:
		var g=Game.new();g.new_game(1);g.enter();g.patient().issue=reason;var result=g.settle("refer",{},5000,[],reason);check(result.record.assessment.safe,"Valid referral: "+reason);check(result.record.tray.is_empty(),"Referral never dispenses stock");check(g.settle("refer",{},5000,[],reason).get("blocked",false),"Referral idempotency")
	for value in [9.99,10.0]:
		var g=Game.new();g.new_game(1);g.enter();g.state.stats={"h":value,"m":value,"p":82.0};var result=g.settle("dispense",{},45000,["identity","history","order"]);check(result.get("capacity",false),"Capacity precedes deadline and dispatch");check(g.state.records.is_empty(),"Capacity does not fabricate a prescription");check((g.state.get("ending")=="bone")==bool(value<10),"Strict 10% ending boundary")
	var timeout=Game.new();timeout.new_game(1);timeout.enter();var result=timeout.settle("dispense",timeout.exact(timeout.patient()),45000,["identity","history","order"]);check(result.record.action=="timeout","Exact deadline is timeout");check(result.record.assessment.get("over",0)==0 and result.record.assessment.get("under",0)==0,"Timeout is not over/under supply")
	for safe in [true,false]:
		var g=Game.new();g.new_game(3);g.state.chapter=6;g.state.day=7;g.state.cursor=1;g.state.stats={"h":50.0,"m":50.0,"p":50.0};g.enter();var first=g.patient().duplicate(true);check(first.get("fox",false),"Wang appears at first challenge");g.settle("dispense",g.exact(g.patient()) if safe else {},5000,["identity","history","order"])
		if safe:check(g.state.foxChallenge.retryIndex==null,"Correct first challenge has no retry")
		else:
			var idx=int(g.state.foxChallenge.retryIndex);check(idx>37 and idx<162,"Retry occurs on a later ordinary shift");var retry=g.state.patients[idx];check(retry.name==first.name and retry.avatar==first.avatar,"Returning patient keeps identity and portrait");g.state.chapter=idx/6;g.state.cursor=idx%6;g.state.phase="intro";g.state.stats={"h":50.0,"m":50.0,"p":50.0};g.enter();g.settle("dispense",{},5000,["identity","history","order"]);check(g.state.foxChallenge.attempts==2,"Only two chances");check(g.state.patients.filter(func(p):return p.get("foxRetry",false)).size()==1,"No third challenge queued")
	for seed_value in range(1,21):
		var g=Game.new();g.new_game(seed_value);var seen={};var genders={}
		for patient in g.state.patients:seen[patient.name]=true;genders[patient.gender]=true
		check(seen.size()==168,"Unique roster seed "+str(seed_value));check(genders.size()==2,"Both genders seed "+str(seed_value));g.enter();var up={"h":false,"p":false,"m":false};var down=up.duplicate()
		for i in 240:
			var before=g.state.stats.duplicate();g.advance(.5)
			for k in ["h","p","m"]:up[k]=up[k] or g.state.stats[k]>before[k];down[k]=down[k] or g.state.stats[k]<before[k];check(g.state.stats[k]>=0 and g.state.stats[k]<=85,"Meter cap")
		for k in up:check(up[k] and down[k],"Bidirectional fluctuation seed "+str(seed_value)+" "+k)
	var result_data={"checks":checks,"failures":failures};FileAccess.open("res://tests/edge-result.json",FileAccess.WRITE).store_string(JSON.stringify(result_data,"\t"));print("EDGE ",JSON.stringify(result_data));quit(0 if failures.is_empty() else 1)
