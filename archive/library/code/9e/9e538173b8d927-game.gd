class_name MBGame
extends RefCounted
## Rules migrated to native GDScript. Package counts are fictional sealed units.
const CAP = 85.0
const FORCE = 82.0
const STEP = 0.25
var data: Dictionary
var stock: Array
var by_key: Dictionary = {}
var state: Dictionary = {}

func _init():
	data = JSON.parse_string(FileAccess.get_file_as_string("res://data/game.json"))
	stock = data.stock.filter(func(p): return p.scope == "core")
	for p in stock: by_key[p.sku] = p

static func js_string(v) -> String:
	if v == null: return ""
	if v is float and v == floor(v): return str(int(v))
	if v is bool: return "true" if v else "false"
	return str(v)

static func hash_values(values: Array) -> int:
	var chunks: PackedStringArray = []
	for v in values: chunks.append(js_string(v))
	var text = "|".join(chunks)
	var h: int = 2166136261
	for i in text.length(): h = ((h ^ text.unicode_at(i)) * 16777619) & 0xffffffff
	return h

static func shuffled(items: Array, seed_value: int) -> Array:
	var a = items.duplicate()
	var t = seed_value & 0xffffffff
	for i in range(a.size() - 1, 0, -1):
		t = (t * 1664525 + 1013904223) & 0xffffffff
		var j = int(floor(float(t) / 4294967296.0 * (i + 1)))
		var v = a[i]; a[i] = a[j]; a[j] = v
	return a

static func shuffled_mod(items: Array, seed_value: int) -> Array:
	var a=items.duplicate();var t=seed_value & 0xffffffff
	for i in range(a.size()-1,0,-1):
		t=(t*1664525+1013904223) & 0xffffffff
		var j=t%(i+1);var v=a[i];a[i]=a[j];a[j]=v
	return a

func h(values: Array) -> int: return hash_values(values)
func roll(values: Array) -> float: return h(values) / 4294967296.0
func limit() -> float: return 30000.0 if int(min(state.chapter,27)) % 2 else 45000.0
func patient() -> Dictionary:
	var i = int(state.chapter * 6 + state.cursor)
	return state.patients[i] if i < state.patients.size() else {}
static func chapter_label(i: int) -> String: return "第%d%s" % [i / 2 + 1, "夜" if i % 2 else "日"]
func exact(c: Dictionary) -> Dictionary:
	var result = {}
	for r in c.rx: result[r.get("key",r.inn)] = r.qty
	return result

func new_game(seed_value: int):
	var patients: Array = []
	var pools = data.pools.values()
	for i in 168:
		var b = data.cases[i % data.cases.size()].duplicate(true)
		if i % 6 == 5:
			var same = true
			for prev in patients.slice(i - 5):
				if prev.gender != b.gender: same = false
			if same:
				for candidate in data.cases:
					if candidate.gender != b.gender: b = candidate.duplicate(true); break
		var pool = pools[h([seed_value,i,"region"]) % pools.size()]
		var names = []
		for n in pool.names.size():
			if n % 2 == (1 if b.gender == "女" else 0): names.append(pool.names[n])
		b.template = b.id; b.id = "P%04d" % (i+1); b.name = names[h([seed_value,i,"name"]) % names.size()]
		b.region = pool.region; b.avatar = h([seed_value,i,"avatar"])
		b.seriousRisk = i % 41 == 23; b.specialistReview = b.seriousRisk
		if b.seriousRisk: b.extra += "；個案危機團隊隨訪已安排（虛構情節）"
		assign_strengths(b,seed_value); patients.append(b)
	var bag = shuffled(range(256),h([seed_value,"appearance-bag"]))
	for i in patients.size():
		var recent = []
		for j in range(max(0,i-6),i): recent.append(int(patients[j].avatar) & 31)
		var hair = (int(patients[i-1].avatar) & 7) if i else -1
		var chosen = -1
		for j in bag.size():
			if (int(bag[j]) & 31) not in recent and (int(bag[j]) & 7) != hair: chosen = j; break
		if chosen < 0:
			for j in bag.size():
				if (int(bag[j]) & 31) != (int(patients[max(0,i-1)].avatar) & 31): chosen = j; break
		if chosen < 0: chosen = 0
		patients[i].avatar = int(bag.pop_at(chosen)) | (256 if patients[i].gender == "女" else 0)
	if data.has("fox_template"):
		var fox = data.fox_template.duplicate(true); fox.id = patients[37].id; fox.avatar = int(patients[37].avatar) & 255
		fox.erase("doctor"); fox.erase("npcId"); patients[37] = fox
	state = {"version":2,"balanceVersion":9,"timerRulesVersion":2,"appearanceVersion":2,"seed":seed_value & 0xffffffff,"chapter":0,"cursor":0,"day":1,"phase":"intro","stats":{"h":50.0,"p":50.0,"m":10.0},"patients":patients,"records":[],"chapters":[],"batches":[],"pendingBatch":null,"ending":null,"unlocked":{},"timer":{"patientId":null,"remaining":45000.0},"cabinetOpens":0,"metrics":{"handled":0,"exact":0,"validRefers":0,"unsafe":0,"over":0,"under":0,"timeout":0,"streak":0,"longestExact":0,"fastest":null,"helped":0,"goodTotal":0,"badTotal":0,"badAttributed":0,"seriousAttributed":0,"reportsRead":0,"reportsSkipped":0,"earlyChapters":0,"forcedDays":0,"forms":[],"peakPressure":50.0,"breathUses":0,"audits":0,"highPressureCorrect":0,"foxFast":false},"daily":{"day":1,"handled":0,"over":0,"under":0,"timeout":0,"forced":false},"dayHistory":[],"caseLibrary":data.cases.duplicate(true),"stockCatalog":stock.duplicate(true),"foxChallenge":{"attempts":0,"retryIndex":null}}
	init_balance(); assign_names()

func assign_strengths(c: Dictionary, seed_value: int):
	for r in c.rx:
		if r.get("key") or r.get("unclear"): continue
		var p = by_key.get(r.inn,{})
		if not p.get("strengthFamily"): continue
		var variants = stock.filter(func(x): return x.get("strengthFamily") == p.strengthFamily)
		if variants.size()>1: r.key = variants[h([seed_value,c.id,r.inn,"strength"]) % variants.size()].sku

func assign_names():
	var bags = {}
	for gender in ["男","女"]:
		var entries = []
		for pool in data.pools.values():
			for i in pool.names.size():
				if i % 2 == (1 if gender == "女" else 0): entries.append({"name":pool.names[i],"region":pool.region})
		bags[gender] = shuffled_mod(entries,h([state.seed,"unique-roster",gender]))
	var doctors = []
	for i in 19: doctors.append_array(shuffled_mod(data.doctors,h([state.seed,"doctor-deck",i])))
	for i in state.patients.size():
		var p = state.patients[i]
		if not p.get("fox",false):
			var next = bags[p.gender].pop_back(); p.name = next.name; p.region = next.region; p.npcId = "NPC-%04d" % (i+1)
		p.doctor = p.get("doctor",doctors[i]); p.npcId = p.get("npcId","NPC-FOX" if p.get("fox",false) else "NPC-"+p.id)
		decorate(p)
	state.rosterVersion = 1

func decorate(c: Dictionary):
	c.doctor = c.get("doctor",data.doctors[h([state.seed,c.id,"doctor"]) % 9])
	for k in ["extra","note","presentIllness"]:
		if c.get(k) is String: c[k] = c[k].replace("陳醫師",c.doctor).replace("陈医师",c.doctor)
	if c.get("issue") == "identity":
		var all = []
		for p in data.pools.values(): all.append_array(p.names)
		var wrong = all[h([state.seed,c.id,"identity-mismatch"]) % all.size()]
		c.rxName = wrong if wrong != c.name else all[(all.find(wrong)+1) % all.size()]
		c.extra = "檔案姓名："+c.name+"；單據姓名："+c.rxName; c.note = "調配單姓名："+c.rxName+"。請核對身份。"
	else: c.erase("rxName")
	if c.get("fox",false):
		if c.get("foxRetry",false): c.quote = "這次我帶了上次那六個袋子。折痕已經分開了。"; c.story = "他把上次的回執壓在桌角，仍然逐一攤開六個紙袋。"
		return
	if h([state.seed,c.id,"voice-style"]) % 100 >= 70: return
	var diagnosis = c.get("diagnosis","")
	var voice = "ordinary"
	for rule in [["精神分裂|精神病|妄想|幻覺","psychosis"],["強迫","checking"],["雙相|躁","mood"],["抑鬱|憂鬱","depression"],["失眠|睡眠","sleep"],["焦慮|恐慌","anxiety"],["失智|認知|記憶","memory"]]:
		if RegEx.create_from_string(rule[0]).search(diagnosis): voice = rule[1]; break
	var pool = data.voices[voice]; c.quote = pool[h([state.seed,c.id,"voice"]) % pool.size()]; c.chiefComplaint = "自述：「"+c.quote+"」"

func init_balance():
	if not state.get("balance"):
		state.balance = {"version":9,"seconds":0.0,"workSeconds":0.0,"restSeconds":0.0,"highPressureSeconds":0.0,"mHighSeconds":0.0,"mHighBest":0.0,"orderId":null,"orderMs":0.0,"gapId":null,"gapMs":0.0,"integral":{"h":0.0,"p":0.0,"m":0.0},"pending":{"work":0.0,"rest":0.0}}
	state.balance.version = 9; state.balanceVersion = 9
	for k in ["h","p","m"]: state.stats[k] = clampf(state.stats[k],0,CAP)

func reward(delta: Dictionary):
	for k in ["h","p","m"]:
		var d = float(delta.get(k,0)); var v = float(state.stats[k]); var factor = 1.0
		if d > 0: factor = .35+.65*(1-v/CAP) if k=="p" else 1-pow(v/CAP,2)
		state.stats[k] = clampf(v+d*factor,0,CAP)

func wave(t: float) -> Dictionary:
	var ph = {}
	for k in ["h","p","m","slow"]: ph[k] = roll([state.seed,"balance-rhythm",k])*TAU
	var p = 2.4*sin(TAU*t/64+ph.p)+.45*sin(TAU*t/113+ph.slow)
	return {"p":p,"h":1.7*sin(TAU*t/76+ph.h)-.25*p,"m":1.4*sin(TAU*t/88+ph.m)-.12*p+.2*sin(TAU*t/137+ph.slow)}

func advance(seconds: float, mode: String = "work"):
	if state.get("ending") or seconds <= 0: return
	init_balance()
	if mode=="work" and state.phase=="playing" and state.stats.p>=FORCE: capacity_stop(); return
	var b = state.balance; b.pending[mode] += min(seconds,3600)
	var n = int(floor((b.pending[mode]+1e-8)/STEP)); b.pending[mode] -= n*STEP
	var last = state.records.slice(max(0,state.records.size()-10)); var accuracy = .5
	if not last.is_empty(): accuracy = float(last.filter(func(r):return r.assessment.safe).size())/last.size()
	var level = state.get("adaptive",{}).get("level",0)
	for i in n:
		var a = state.stats; var before = a.duplicate(); var dh; var dp; var dm
		if mode == "work":
			dp = .024+(.009 if int(state.chapter)%2 else 0.0)+level*.006+.00045*(55-a.h)+.00025*(45-a.m)-.001*(a.p-50)
			dh = .0006*(52-a.h)-.00035*(a.p-42)-.003*(level/3.0)+.002
			dm = .00025*(12+50*accuracy-.12*max(0,a.p-50)-a.m)-.00015*max(0,a.h-72); b.workSeconds += STEP
		else:
			dp = -.31-.0012*max(0,a.p-45); dh = .025+.001*(55-a.h); dm = .0008*(30+35*accuracy-a.m); b.restSeconds += STEP
		var w0 = wave(b.seconds); var w1 = wave(b.seconds+STEP)
		for k in ["h","p","m"]: a[k] = clampf(a[k]+{"h":dh,"p":dp,"m":dm}[k]*STEP+w1[k]-w0[k],0,CAP)
		b.seconds += STEP
		for k in ["h","p","m"]: b.integral[k] += (before[k]+a[k])*.5*STEP
		if a.p>=70: b.highPressureSeconds += STEP
		b.mHighSeconds = b.mHighSeconds+STEP if a.m>=78 else 0.0; b.mHighBest = max(b.mHighBest,b.mHighSeconds)
		state.daily.peak = max(state.daily.get("peak",50),a.p); state.metrics.peakPressure = max(state.metrics.peakPressure,a.p)
		if mode=="work" and state.phase=="playing" and a.p>=FORCE: capacity_stop(); break

func begin_order(c: Dictionary):
	if state.balance.orderId != c.id: state.balance.orderId = c.id; state.balance.orderMs = 0.0
func sync_order(ms: float):
	if state.phase!="playing" or patient().is_empty(): return
	begin_order(patient()); var target = clampf(ms,0,limit()); var extra = max(0,target-state.balance.orderMs)
	state.balance.orderMs = max(target,state.balance.orderMs); advance(extra/1000.0)
func sync_gap(ms: float):
	var id = state.records.back().id if not state.records.is_empty() else "empty"
	if state.balance.gapId != id: state.balance.gapId = id; state.balance.gapMs = 0.0
	var target = clampf(ms,0,3200); var extra = max(0,target-state.balance.gapMs); state.balance.gapMs = max(target,state.balance.gapMs); advance(extra/1000,"rest")

func difficulty() -> int:
	var a=state.stats; var wellness=(clampf(a.h/70,0,1)+clampf(a.m/65,0,1)+clampf((CAP-a.p)/45,0,1))/3
	var recent=state.records.slice(max(0,state.records.size()-4));var errors=recent.filter(func(r):return not r.assessment.safe).size()
	var level = min(3,int(floor((.4*min(state.chapter,26)/26.0+.45*wellness+.15*min(state.metrics.streak/10.0,1))*4)))
	if a.h>=60 and a.m>=55 and a.p<=60: level=min(3,level+1)
	if a.p>=72 or a.h<25 or a.m<15: level=min(level,1)
	if errors>=2: level=max(0,level-2)
	return level

func prepare(c: Dictionary):
	if c.get("adaptive"): return
	var target=difficulty();var previous=state.get("adaptive",{}).get("level",target);var level=min(target,previous+1) if target>previous else target
	state.adaptive={"level":level,"order":c.id}
	if not c.get("fox",false):
		var span=[[1,1],[1,2],[2,3],[3,4]][level]
		var choices=state.caseLibrary.filter(func(x):return x.gender==c.gender and x.rx.size()>=span[0] and x.rx.size()<=span[1])
		if choices.is_empty():choices=state.caseLibrary.filter(func(x):return x.gender==c.gender)
		if not choices.is_empty():
			var base=choices[h([state.seed,c.id,level,"adaptive-template"])%choices.size()]
			for k in ["age","diagnosis","chiefComplaint","presentIllness","allergy","extra","story","quote","reply","thanks","note","rx","issue"]:
				if base.has(k):c[k]=base[k].duplicate(true) if base[k] is Array or base[k] is Dictionary else base[k]
			c.issue=base.get("issue");c.template=base.get("template",base.id)
	assign_strengths(c,state.seed)
	if not c.get("fox",false) and level>=2:
		var wanted=(3+h([state.seed,c.id,"line-count"])%2) if level==3 else (2+h([state.seed,c.id,"line-count"])%2)
		var used=exact(c);var group=RegEx.create_from_string("[；;、]").sub(c.get("diagnosis",""),"|",true).split("|")[0];var related=[];var all=[]
		for x in state.caseLibrary:
			if group in x.get("diagnosis",""):related.append_array(x.rx)
			all.append_array(x.rx)
		var candidates=shuffled(related+all,h([state.seed,c.id,"course-bags"]))
		for r in candidates:
			if c.rx.size()>=wanted:break
			var key=r.get("key",r.inn)
			if not by_key.has(key) or used.has(key):continue
			used[key]=true;c.rx.append({"key":key,"inn":by_key[key].inn,"qty":1})
		c.stagedBags=true;c.note=c.get("note","")+" 附聯分袋交接；各袋分屬獨立療程。";c.presentIllness=c.get("presentIllness","")+" 本次另辦理既往療程封裝交接，不代表同時服用。"
	if not c.get("fox",false):
		for i in c.rx.size():c.rx[i].qty=1 if level<2 else 1+h([state.seed,c.id,i,"sealed-quantity"])%(3 if level==3 else 2)
	if c.get("seriousRisk",false) and "危機團隊" not in c.get("extra",""):c.extra=c.get("extra","")+"；個案危機團隊隨訪已安排（虛構情節）"
	c.adaptive={"level":level,"size":[24,36,52,67][level],"prepared":true};decorate(c)

func cabinet(opens: int) -> Array:
	var c=patient();var a=c.get("adaptive",{"level":0,"size":24});var required=exact(c)
	for key in required.keys():
		var p=by_key.get(key,{})
		if p.get("strengthFamily"):
			var similar=stock.filter(func(x):return x.get("strengthFamily")==p.strengthFamily and x.sku!=key)
			for x in similar.slice(0,int(a.level)+1):required[x.sku]=true
	var rest=shuffled(stock.filter(func(p):return not required.has(p.sku)),h([state.seed,c.id,"cabinet-pool"]))
	var selected=stock.filter(func(p):return required.has(p.sku))+rest.slice(0,max(0,a.size-required.size()))
	return shuffled(selected,h([state.seed,c.id,opens,"cabinet-order"]))

static func round2(x: float) -> float: return floor(x*100+.5)/100.0
func profile(c: Dictionary) -> String:
	var inns=c.rx.map(func(r):return r.inn)
	if "lithium" in inns:return "lithium"
	if "clozapine" in inns:return "clozapine"
	for x in inns:
		if x in ["lorazepam","zolpidem","eszopiclone","diazepam","clonazepam","alprazolam","oxazepam","temazepam"]:return "sedative"
	for x in inns:
		if str(x).begins_with("tcm-"):return "tcm"
	return "general"
func inspect(c: Dictionary,tray: Dictionary,action: String,reason = null) -> Dictionary:
	if action=="timeout":return {"kind":"timeout","safe":false,"severity":.8,"over":0,"under":0,"wrong":0,"form":0,"issue":0}
	if action=="refer":
		var safe=(c.get("issue")!=null and c.get("issue")!="") and reason==c.issue
		return {"kind":"refer" if safe else "unnecessaryRefer","safe":safe,"severity":0.0 if safe else .6,"over":0,"under":0,"wrong":0,"form":0,"issue":0}
	var expected=exact(c);var total=0.0;var over=0.0;var under=0.0;var wrong=0;var form=0;var strength=0;var distance=0.0;var details=[]
	for k in expected:
		total+=expected[k];over+=max(0,tray.get(k,0)-expected[k]);under+=max(0,expected[k]-tray.get(k,0))
	for k in tray:
		if expected.has(k) or tray[k]<=0:continue
		var base=k.split("@")[0];var same=c.rx.filter(func(r):return r.inn==base);var given=by_key.get(k,{})
		if same.is_empty():wrong+=1;continue
		var matched={}
		for r in same:
			var wanted=by_key.get(r.get("key",r.inn),{})
			if wanted.get("strengthFamily") and wanted.strengthFamily==given.get("strengthFamily"):matched=wanted;break
		if not matched.is_empty() and given.strengthValue!=matched.strengthValue:
			var ratio=float(given.strengthValue)/matched.strengthValue;strength+=1;distance+=abs(log(ratio)/log(2.0));details.append({"expectedSKU":matched.sku,"actualSKU":k,"expected":matched.strengthLabel,"actual":given.strengthLabel,"ratio":ratio})
		else:form+=1
	over/=max(total,1);under/=max(total,1)
	var continuity=0 if wrong or form or strength else under
	var issue={"allergy":2.8,"monitor":2.2,"signature":1.2,"expired":.9,"identity":3.0,"unclear":1.6}.get(c.get("issue",""),0)
	var weight=.55 if profile(c)=="lithium" else .5 if profile(c)=="sedative" else .35
	var severity=clampf(2.4*wrong+1.6*form+.9*min(distance,3)+.6*continuity+weight*over+issue,0,5)
	var safe=not(wrong or form or strength or over or under or issue)
	var kind="exact" if safe else "wrong" if wrong else "form" if form else "unresolved" if issue else "strength" if strength else "mixed" if over and under else "over" if over else "under"
	return {"kind":kind,"safe":safe,"severity":round2(severity),"over":round2(over),"under":round2(under),"wrong":wrong,"form":form,"strength":strength,"doseDistance":round2(distance),"strengthDetails":details,"issue":issue}

func capacity_stop():
	if state.get("ending") or state.stats.p<FORCE:return
	state.phase="chapterEnd"
	if state.stats.h<10 or state.stats.m<10:
		if not state.daily.forced:state.daily.forced=true;state.metrics.forcedDays+=1
		state.ending="bone";state.phase="ending"
func handoff(a: Dictionary) -> float:return round2(clampf(.5+.25*a.m/85+.15*a.h/85-.25*max(a.p-40,0)/45,0,1))
func enter():
	if state.get("ending") or state.get("pendingBatch") or state.chapter>=28:return false
	var c=patient()
	if c.is_empty():return false
	prepare(c);begin_order(c);state.phase="playing";state.timer.patientId=c.id;return true

func settle(action: String,tray: Dictionary,elapsed: float,checks: Array,reason = null) -> Dictionary:
	var c=patient()
	if state.phase!="playing" or c.is_empty():return {"blocked":true}
	if not state.records.filter(func(r):return r.patientId==c.id).is_empty():return {"blocked":true}
	sync_order(min(elapsed,limit()))
	if state.stats.p>=FORCE:capacity_stop();return {"blocked":true,"capacity":true}
	var actual="timeout" if elapsed>=limit() else action
	if actual=="dispense":
		for key in tray:
			if not by_key.has(key) or tray[key]<1 or tray[key]>9 or float(tray[key])!=floor(tray[key]):return {"blocked":true}
		if checks.size()!=3 or not ["identity","history","order"].all(func(k):return k in checks):return {"blocked":true,"message":"發藥前請完成三項核對標記。"}
	if actual=="refer" and reason not in ["allergy","monitor","signature","expired","identity","unclear"]:return {"blocked":true}
	var a=inspect(c,tray,actual,reason);var met=state.metrics;var daily=state.daily;var level=c.adaptive.level;var active=min(elapsed,limit());var snapshot=state.stats.duplicate();var communication=handoff(snapshot)
	var timeout_story={};var dh=0.0;var dm=0.0;var dp=1.6+level*.25+(.2 if int(state.chapter)%2 else 0.0)
	if actual=="timeout":
		timeout_story=data.story.timeout[h([state.seed,c.id,"timeout"])%data.story.timeout.size()];dh=max(-8,timeout_story.happiness);dm=-1.5;dp+=2.2+timeout_story.stress*.35;met.timeout+=1;daily.timeout+=1;met.streak=0
	elif a.safe:
		dh=1.8+.6*(1-active/limit());dm=3.2 if actual=="refer" else 2.8
		if actual=="refer":met.validRefers+=1
		else:
			met.exact+=1;met.streak+=1;met.longestExact=max(met.longestExact,met.streak);met.fastest=active if met.fastest==null else min(met.fastest,active)
			for key in tray:
				var p=by_key[key];var form="tcm" if p.category=="中成藥" else "liquid" if p.form in ["bottle","oral-vial","liquid","oral-liquid"] else "capsule" if "粒" in p.strengthLabel else "tablet"
				if form not in met.forms:met.forms.append(form)
	else:
		dh=-1.5-.5*a.severity;dm=-(8.5 if a.wrong else 7.0 if a.form else 6.0 if a.issue else 5.0 if a.get("strength",0) else 2.5 if actual=="refer" else 3.5);dp+=2.4+.6*min(a.severity,3);met.unsafe+=1;met.streak=0
	if actual=="dispense" and a.over>0:met.over+=1;daily.over+=1
	if actual=="dispense" and a.under>0 and not a.wrong and not a.form and not a.get("strength",0):met.under+=1;daily.under+=1
	if actual!="timeout" and active>limit()*.75:dp+=.7
	if a.safe:
		if snapshot.h>=65:dp-=.2
		if snapshot.m>=65:dp-=.3
		if snapshot.p>=70:met.highPressureCorrect+=1
		if c.get("fox",false) and actual=="dispense" and active<=10000:met.foxFast=true
	met.handled+=1;daily.handled+=1;reward({"h":dh,"p":dp,"m":dm});met.peakPressure=max(met.peakPressure,state.stats.p);daily.peak=max(daily.get("peak",50),state.stats.p)
	var record={"id":"R%04d"%(state.records.size()+1),"patientId":c.id,"npcId":c.npcId,"name":c.name,"doctor":c.doctor,"difficulty":level,"chapter":state.chapter,"day":state.day,"dueDay":state.day+7,"action":actual,"tray":tray.duplicate(true) if actual=="dispense" else {},"reason":reason if actual=="refer" else null,"checks":checks.duplicate(),"elapsed":active,"snapshot":snapshot,"communication":communication,"assessment":a,"orderIssue":c.get("issue"),"audited":state.get("currentAudit",false),"profile":profile(c),"seriousRisk":c.get("seriousRisk",false),"specialistReview":c.get("specialistReview",false),"outcome":null,"delta":{"h":round2(state.stats.h-snapshot.h),"p":round2(state.stats.p-snapshot.p),"m":round2(state.stats.m-snapshot.m)},"timeoutStory":timeout_story.get("id")}
	state.records.append(record);state.currentAudit=false;state.cursor+=1;state.timer={"patientId":null,"remaining":limit()};state.cabinetOpens=0;fox_settle(c,record)
	state.phase="receipt";if state.stats.p>=FORCE and (state.stats.h<10 or state.stats.m<10):capacity_stop()
	return {"record":record,"unlocks":achievements(),"timeoutStory":timeout_story}

func fox_settle(c: Dictionary,r: Dictionary):
	if not c.get("fox",false):return
	var f=state.foxChallenge;f.attempts=min(2,max(f.attempts,2 if c.get("foxRetry",false) else 1))
	if c.get("foxRetry",false) or r.assessment.safe or f.retryIndex!=null or f.attempts>=2:return
	var earliest=max(7,state.chapter+(1 if state.cursor>0 or state.phase=="playing" else 0));var days=range(earliest,27)
	if days.is_empty():return
	var chapter=days[h([state.seed,"fox-second-chance",r.id])%days.size()];var index=chapter*6;var old=state.patients[index];var second=state.patients[37].duplicate(true)
	second.id=old.id;second.doctor=old.doctor;second.foxRetry=true;second.foxAttempt=2;second.erase("adaptive");state.patients[index]=second;decorate(second);f.retryIndex=index;f.retryDay=chapter+1

func resolve(r: Dictionary) -> Dictionary:
	if r.get("outcome"):return r.outcome
	var a=r.assessment;var correction=a.severity>0 and r.action!="timeout" and roll([state.seed,r.patientId,"correction"])<.45+.15*r.communication
	var effective=a.severity*(.25 if correction else 1.0);var bad=clampf(.02+.15*(1-exp(-effective))+(.08 if a.severity>=2 and not correction else 0.0),.01,.65)
	var good=clampf(min(.94-bad,.86-.15*effective),.08,.92);var u=roll([state.seed,r.patientId,"outcome"]);var kind="bad" if u<bad else "good" if u<bad+good else "stable"
	var attributed=kind=="bad" and a.severity>=.5 and not correction and r.action!="timeout"
	var fatal=kind=="bad" and a.severity>=3 and not correction and r.seriousRisk and r.specialistReview and not state.records.any(func(x):return bool(x.get("outcome",{}).get("fatal",false)) if x.get("outcome") else false) and roll([state.seed,r.patientId,"rare-review"])<.01
	var choices=data.story.negative.filter(func(n):return not n.get("requiresFlags",[]).is_empty() if fatal else n.get("requiresFlags",[]).is_empty()) if kind=="bad" else data.story.positive.duplicate()
	if kind=="good":choices=choices.filter(func(n):return ("referral" not in n.get("tags",[]) or a.kind=="refer") and (a.safe or correction or not n.get("tags",[]).any(func(t):return t in ["adherence","supply","trust","verification"])))
	if kind=="bad" and not fatal:
		choices=choices.filter(func(n):return "seriousRisk" not in n.get("tags",[]) or r.seriousRisk)
		var tags=["naturalCourse"] if a.safe else ["handoverDelay"] if a.kind in ["timeout","unnecessaryRefer"] else ["over"] if a.kind=="over" else ["under"] if a.kind=="under" else ["verification","confusion"] if a.kind in ["form","strength"] else []
		var compatible=choices.filter(func(n):
			var ts=n.get("tags",[])
			if tags.is_empty():return "naturalCourse" not in ts and "handoverDelay" not in ts
			return tags.any(func(t):return t in ts) and not (a.kind=="under" and "over" in ts))
		if not compatible.is_empty():choices=compatible
	if choices.is_empty():choices=data.story.negative.filter(func(n):return n.get("requiresFlags",[]).is_empty()) if kind=="bad" else data.story.positive
	var story=choices[h([state.seed,r.patientId,"story"])%choices.size()]
	return {"kind":kind,"attributed":attributed,"serious":attributed and a.severity>=2,"correction":correction,"fatal":fatal,"storyId":story.id,"day":r.dueDay,"weights":{"good":good,"bad":bad,"stable":1-good-bad},"effective":round2(effective),"earlyReview":true,"probabilityModel":"fictional_balance_v0.5"}

func collect(day: int):
	var matured=state.records.filter(func(r):return not r.get("outcome") and r.dueDay<=day)
	if matured.is_empty():return null
	for r in matured:
		r.outcome=resolve(r);var o=r.outcome
		if o.kind=="good":state.metrics.goodTotal+=1;state.metrics.helped+=1 if r.assessment.safe else 0;reward({"h":1.5})
		elif o.kind=="bad":state.metrics.badTotal+=1;state.metrics.badAttributed+=1 if o.attributed else 0;state.metrics.seriousAttributed+=1 if o.serious else 0;reward({"h":-3 if o.attributed else -1})
		else:reward({"h":.2})
	var batch={"id":"B%d"%day,"day":day,"records":matured.map(func(r):return r.id),"ack":null};state.batches.append(batch);state.pendingBatch=batch.id;return batch
func acknowledge(detailed: bool):
	for b in state.batches:
		if b.id==state.pendingBatch and b.ack==null:
			b.ack="read" if detailed else "summary";state.metrics.reportsRead+=1 if detailed else 0;state.metrics.reportsSkipped+=0 if detailed else 1;state.pendingBatch=null;break
	return achievements()
func start_chapter():
	if state.get("ending"):return []
	if state.chapter>=28:return begin_final_report()
	var day=state.chapter+1
	if day!=state.day:
		state.day=day;reward({"h":.08*(55-state.stats.h),"m":.03*(48-state.stats.m)});state.stats.p=50.0;state.daily={"day":day,"handled":0,"over":0,"under":0,"timeout":0,"forced":false,"breathed":false}
	collect(day);state.phase="intro";return achievements()
func after_receipt() -> String:
	if state.get("ending"):return "ending"
	if state.stats.p>=FORCE or state.cursor>=6:state.phase="chapterEnd";return state.phase
	state.phase="playing";state.timer={"patientId":patient().get("id"),"remaining":limit()};return state.phase
func finish_chapter():
	if state.get("ending") or state.chapters.any(func(c):return c.index==state.chapter):return []
	var forced=state.stats.p>=FORCE;var early=state.cursor<6 and not forced
	state.chapters.append({"index":state.chapter,"day":state.day,"shift":"夜" if int(state.chapter)%2 else "日","handled":state.cursor,"forced":forced,"early":early,"skipped":false,"stats":state.stats.duplicate()})
	if early and state.cursor>0:state.metrics.earlyChapters+=1
	if not forced and state.cursor>0:reward({"h":2.3 if early else 1.2})
	if forced:state.daily.forced=true;state.metrics.forcedDays+=1
	var history=state.daily.duplicate(true);history.peak=max(history.get("peak",50),state.stats.p);state.dayHistory.append(history);state.chapter+=1;state.cursor=0;state.phase="intro" if state.chapter<28 else "finalReport";state.timer={"patientId":null,"remaining":limit()};return achievements()
func breathe() -> bool:
	if state.phase not in ["intro","transition"] or state.daily.get("breathed",false) or state.stats.h<8 or state.get("ending"):return false
	reward({"h":-4,"p":-8,"m":.2});state.daily.breathed=true;state.metrics.breathUses+=1;return true
func audit() -> bool:
	if state.phase!="playing" or state.get("currentAudit",false):return false
	state.currentAudit=true;state.metrics.audits+=1;return true
func averages() -> Dictionary:
	var b=state.balance
	if b.seconds<=0:return state.stats.duplicate()
	return {"h":b.integral.h/b.seconds,"p":b.integral.p/b.seconds,"m":b.integral.m/b.seconds}
func evaluation() -> Dictionary:
	var a=averages();var b=state.balance;var rate=b.highPressureSeconds/b.seconds if b.seconds>0 else 0.0
	var strain=clampf(100*(.45*a.m/CAP+.30*a.h/CAP+.25*(1-a.p/CAP))-min(18,state.metrics.forcedDays*2)-12*rate,0,100)
	var handled=state.records.size();var accuracy=float(state.records.filter(func(r):return r.assessment.safe).size())/handled if handled else 0.0;var coverage=min(1,handled/162.0)
	var batches=state.batches.filter(func(x):return x.ack!=null);var review=float(batches.filter(func(x):return x.ack=="read").size())/batches.size() if not batches.is_empty() else 0.0
	var work=clampf(100*(.6*accuracy+.25*coverage+.15*review)-min(20,state.metrics.seriousAttributed*5),0,100);var self_score=state.get("finalNight",{}).get("result",{}).get("score",70) if state.get("finalNight",{}).get("result") else 70
	return {"work":work,"self":self_score,"strain":strain,"regulation":strain,"total":.5*work+.3*self_score+.2*strain,"coverage":coverage,"accuracy":accuracy,"unsafeRate":1-accuracy if handled else 0.0,"averages":a}
func hidden_eligible() -> bool:
	var avg=averages();var m=state.metrics
	return state.chapter==28 and state.records.size()>=138 and state.records.all(func(r):return r.assessment.safe) and m.unsafe==0 and m.timeout==0 and m.helped>=90 and m.reportsRead>=14 and m.breathUses>=7 and state.stats.m>=70 and avg.m>=40 and avg.h>=45 and avg.p<=67
func route(self_safe: bool = true) -> String:
	var q=evaluation();var a=state.stats;var m=state.metrics;var result=state.get("finalNight",{}).get("result",{})
	if state.chapter!=28 or state.get("pendingBatch") or state.chapters.size()!=28:return "bone"
	if hidden_eligible() and state.get("resigned",false) and self_safe and q.self>=80:return "fog"
	if m.seriousAttributed>=2 or (not self_safe and result.get("assessment",{}).get("severity",0)>=2 and q.unsafeRate>=.1):return "bone"
	if q.total>=85 and q.work>=94 and q.coverage>=.85 and q.accuracy>=.97 and self_safe and q.self>=90 and m.helped>=100 and m.seriousAttributed==0 and a.m>=64 and a.h>=42 and a.p<=80 and q.averages.m>=40:return "spring"
	if q.total>=72 and q.work>=80 and q.coverage>=.55 and q.accuracy>=.88 and self_safe and a.m>=45 and a.h>=25 and m.seriousAttributed<=1:return "night"
	if a.h>=62 and (a.m<42 or q.unsafeRate>=.18):return "wine"
	if q.work>=50 or a.m>=40 or q.coverage<.65:return "worm"
	return "bone"
func begin_final_report():
	if state.chapter!=28:return []
	if state.batches.any(func(b):return b.get("final",false)):return achievements()
	state.phase="finalReport";var horizon=28
	for r in state.records:horizon=max(horizon,r.dueDay)
	var batch=collect(horizon)
	if batch==null:batch={"id":"FINAL","day":28,"records":[],"ack":null};state.batches.append(batch);state.pendingBatch=batch.id
	batch.final=true;batch.label="主線結束後的全部回訪彙整";return achievements()
func finish_campaign():
	if state.get("pendingBatch") or state.chapter!=28:return []
	state.ending=route(state.get("finalNight",{}).get("result",{}).get("assessment",{}).get("safe",true));state.phase="ending";return achievements()
func clock_minutes() -> float:
	var chapter=min(state.chapter,27);var slot=clampf(state.cursor if state.phase=="playing" else max(0,state.cursor-1),0,5)
	var elapsed=limit()-state.timer.remaining if state.phase=="playing" else state.records.back().elapsed if not state.records.is_empty() else 0.0
	var offset=slot*90+(h([state.seed,chapter,slot,"wall-clock"])%15-7 if slot else 0)
	return min(29*60 if int(chapter)%2 else 17*60-1,(21 if int(chapter)%2 else 9)*60+offset+elapsed*6/60000)

func achievements() -> Array:
	var m=state.metrics;var daily=state.daily;var all_done=state.chapters.size()==28 and state.chapters.all(func(c):return not c.skipped)
	var completed=func(i):return state.chapters.any(func(c):return c.index==i and not c.skipped)
	var pair=false
	for d in state.dayHistory:
		if int(d.day)%2==1 and d.handled>0 and d.timeout==0 and not d.forced:
			if state.dayHistory.any(func(n):return n.day==d.day+1 and n.handled>0 and n.timeout==0 and not n.forced):pair=true
	var predicates={"help100":m.helped>=100,"rest":state.dayHistory.any(func(d):return not d.forced and d.get("peak",50)<FORCE and d.handled>0),"timeout":m.timeout>0,"morality100":state.balance.mHighBest>=30,"over5":daily.over>=5 or state.dayHistory.any(func(d):return d.over>=5),"firstGood":m.helped>=1,"firstBad":m.badAttributed>=1,"sonic":m.fastest!=null and m.fastest<=20000,"under5":daily.under>=5 or state.dayHistory.any(func(d):return d.under>=5),"firstDay":completed.call(0),"firstNight":completed.call(1),"week1":state.chapters.filter(func(c):return c.index<14 and not c.skipped).size()==14,"week2":all_done,"exact10":m.longestExact>=10,"exact50":m.exact>=50,"refer10":m.validRefers>=10,"zeroTimeoutDay":pair,"good10":m.helped>=10,"good50":m.helped>=50,"return7":m.reportsRead>=7,"allForms":["tablet","capsule","liquid","tcm"].all(func(f):return f in m.forms),"endSpring":state.get("ending")=="spring","endBone":state.get("ending")=="bone","endFog":state.get("ending")=="fog","endNight":state.get("ending")=="night","endWine":state.get("ending")=="wine","endWorm":state.get("ending")=="worm","fox":m.foxFast,"fullRest":all_done and m.forcedDays==0,"composure":m.highPressureCorrect>=5,"breath7":m.breathUses>=7,"audit30":m.audits>=30}
	var families={};var liquids=0;var traditional=0;var reasons={};var seen_error=false;var streak=0;var recovered=false;var audited_refers=0
	for r in state.records:
		if not r.assessment.safe:seen_error=true;streak=0
		elif seen_error and r.action=="dispense":streak+=1;recovered=recovered or streak>=5
		if r.assessment.safe and r.action=="refer":
			reasons[r.reason]=true
			if r.audited:audited_refers+=1
		if not r.assessment.safe or r.action!="dispense":continue
		var liquid=false;var tcm=false
		for key in r.tray:
			var p=by_key.get(key,{})
			if p.is_empty():continue
			if p.get("strengthFamily"):
				if not families.has(p.strengthFamily):families[p.strengthFamily]={}
				families[p.strengthFamily][p.strengthValue]=true
			if p.category=="中成藥":tcm=true
			if p.form in ["bottle","oral-vial","liquid","oral-liquid"] and p.category!="中成藥":liquid=true
		if liquid:liquids+=1
		if tcm:traditional+=1
	var full=0
	for c in state.chapters:
		if c.index>=27 or c.skipped or c.handled!=6:continue
		var records=state.records.filter(func(r):return r.chapter==c.index)
		if records.size()==6 and records.all(func(r):return r.assessment.safe and r.action!="timeout"):full+=1
	var f=state.get("finalNight",{});var result=f.get("result")
	predicates.merge({"strengthRange":families.values().filter(func(v):return v.size()>=2).size()>=3,"liquid5":liquids>=5,"tcm5":traditional>=5,"referVariety":reasons.size()>=3,"recover5":recovered,"safeFullShift":full>=1,"safeSevenShifts":full>=7,"selfHandover":(result!=null and not result.is_empty()) and (result.before.h<35 or result.before.m<35 or result.before.p>=70),"clinicSeat":not f.is_empty() and f.stage!="black","selfThreeTopics":f.get("answers",[]).size()>=3,"selfBoundary":f.get("answers",[]).any(func(a):return a.topic=="private" and a.choice=="boundary"),"selfReadBoth":f.get("rx",[]).size()==2 if f.get("rx") else false,"selfClarify":audited_refers>=15,"selfCorrectStrength":f.get("correctedStrength",false) and (result!=null and not result.is_empty()) and result.assessment.safe,"selfVerified":(result!=null and not result.is_empty()) and result.assessment.safe and result.verified,"readAllReports":state.phase=="ending" and state.chapter==28 and state.batches.any(func(b):return b.get("final",false)) and state.batches.all(func(b):return b.ack=="read")})
	var fresh=[]
	for id in predicates:
		if predicates[id] and not state.unlocked.has(id):state.unlocked[id]={"day":state.day,"chapter":state.chapter,"order":state.records.size()};fresh.append(id)
	return fresh

func final_init() -> Dictionary:
	if not state.get("finalNight"):state.finalNight={"version":2,"stage":"black","line":0,"answers":[],"topic":null,"reply":null,"rx":null,"tray":{},"read":[],"clarified":false,"result":null,"faceElapsed":0.0}
	var f=state.finalNight
	if f.get("version",1)!=2 and not f.get("result"):
		f.version=2;f.read=[];f.clarified=false
		if f.get("rx"):
			var rows=[]
			for line in f.rx:
				var parsed=dose({"strength":line.get("strength",line.get("dose",""))});rows.append({"key":line.key,"inn":line.inn,"qty":line.qty,"dose":parsed.get("label",""),"doseKey":parsed.get("key","")})
			f.rx=rows
	return state.finalNight
func black_lines() -> Array:return ["人站在窗口裡，也會把自己看成窗口的一部分。","這一輪留下了%d份單據。空白處沒有因此變少。"%state.records.size(),"最後一個號碼，沒有從玻璃外面叫進來。"]
func final_advance():
	var f=final_init()
	if f.stage!="black":return
	f.line+=1
	if f.line>=3:f.stage="topics"
func final_topic(id: String):
	var f=final_init()
	if f.stage!="topics" or f.answers.size()>=3 or f.answers.any(func(a):return a.topic==id):return
	f.topic=id;f.stage="branch"
func final_answer(id: String):
	var f=final_init()
	for t in data.topics:
		if t.id!=f.topic:continue
		for a in t.choices:
			if a.id==id and f.stage=="branch":f.answers.append({"topic":t.id,"choice":a.id,"text":a.text});f.reply=a.reply;f.stage="reply";return
func final_more():
	var f=final_init()
	if f.stage=="reply" and f.answers.size()<3:f.topic=null;f.stage="topics"
func dose(p: Dictionary) -> Dictionary:
	var clean=RegEx.create_from_string("[（(][^）)]*[）)]").sub(str(p.get("strengthLabel",p.get("strength",""))),"",true)
	var r=RegEx.create_from_string("(?i)([0-9.]+)\\s*(mg|mcg|μg|µg|g|mL|ml|IU|%)(?:\\s*/\\s*([0-9.]+)?\\s*(mL|ml|L))?").search(clean)
	if not r:return {}
	var value=float(r.get_string(1));var unit=r.get_string(2).to_lower();var denominator=float(r.get_string(3)) if r.get_string(3)!="" else 1.0
	if r.get_string(4).to_lower()=="l":denominator*=1000
	var factor=1000.0 if unit=="g" else .001 if unit in ["mcg","μg","µg"] else 1.0
	var kind="volume" if unit=="ml" else "unit" if unit=="iu" else "percent" if unit=="%" else "mass"
	var norm=value*factor/(denominator if r.get_string(4)!="" else 1.0)
	var key=kind+":"+js_string(norm)+("/mL" if r.get_string(4)!="" else "")
	return {"label":js_string(value)+" "+r.get_string(2)+(" / "+(r.get_string(3)+" " if r.get_string(3)!="" else "")+r.get_string(4) if r.get_string(4)!="" else ""),"key":key}
func final_prescription():
	var f=final_init()
	if f.get("rx"):return
	if f.stage not in ["reply","topics"] or f.answers.is_empty():return
	var signature=[]
	for a in f.answers:signature.append(a.topic+":"+a.choice)
	var sig="|".join(signature);var safe=state.records.filter(func(r):return r.assessment.safe and r.action=="dispense");var candidates=[]
	for r in shuffled(safe,h([state.seed,sig,"memory"])):
		for key in r.tray:
			if by_key.has(key):candidates.append(by_key[key])
	candidates.append_array(shuffled(stock,h([state.seed,sig,"self-fallback"])));var seen={};var doses={};var choices=[]
	for p in candidates:
		var ingredient=p.get("ingredientId",p.id);var d=dose(p)
		if d.is_empty() or seen.has(ingredient) or doses.has(d.key):continue
		seen[ingredient]=true;doses[d.key]=true;choices.append({"key":p.sku,"inn":p.inn,"qty":1,"dose":d.label,"doseKey":d.key})
		if choices.size()==2:break
	f.rx=choices;f.stage="prescription"
func final_dispense():
	var f=final_init()
	if f.stage=="prescription":f.stage="dispensing"
func final_take(key: String):
	var f=final_init()
	if f.stage!="dispensing" or not by_key.has(key) or f.tray.get(key,0)>=9:return
	var p=by_key[key]
	if p.get("strengthFamily") and f.rx.any(func(r):return r.key!=key and by_key.get(r.key,{}).get("strengthFamily")==p.strengthFamily):
		if not f.has("wrongStrengthTaken"):f.wrongStrengthTaken=[]
		if key not in f.wrongStrengthTaken:f.wrongStrengthTaken.append(key)
	f.tray[key]=f.tray.get(key,0)+1
func final_remove(key: String):
	var f=final_init()
	if f.stage!="dispensing" or not f.tray.has(key):return
	f.tray[key]-=1
	if f.tray[key]<=0:
		f.tray.erase(key)
		if key in f.get("wrongStrengthTaken",[]):f.correctedStrength=true
func inspect_self() -> Dictionary:
	var f=final_init();var expected=[];var familiar={}
	for r in f.rx:
		for i in int(r.qty):expected.append(r.doseKey)
	var remaining=expected.duplicate();var ingredients=[];var selected=[];var wrong=0;var known=0
	for r in state.records:
		if r.assessment.safe and r.action=="dispense":
			for k in r.tray:
				if by_key.has(k):var p=by_key[k];familiar[p.get("ingredientId",p.id)]=true
	for key in f.tray:
		var p=by_key.get(key,{})
		if p.is_empty() or f.tray[key]<1 or f.tray[key]>9:wrong+=1;continue
		for i in int(f.tray[key]):
			var d=dose(p);var index=remaining.find(d.get("key"))
			if index>=0:remaining.remove_at(index)
			else:wrong+=1
			var ingredient=p.get("ingredientId",p.id);ingredients.append(ingredient);selected.append(key)
			if familiar.has(ingredient):known+=1
	var unique={}
	for ingredient in ingredients:unique[ingredient]=true
	var under=remaining.size();var over=max(0,selected.size()-expected.size());var duplicates=ingredients.size()-unique.size();var safe=not(wrong or under or over or duplicates)
	return {"kind":"memoryMatch" if safe else "selfDifference","safe":safe,"severity":clampf(wrong+under*.6+over*.4+duplicates,0,5),"wrong":wrong,"under":under,"over":over,"duplicates":duplicates,"form":0,"strength":wrong,"doseDistance":wrong,"familiarity":float(known)/selected.size() if not selected.is_empty() else 0.0,"matched":expected.size()-under,"expected":expected.size()}
func final_finish():
	var f=final_init()
	if state.chapter!=27 or f.result or f.stage!="dispensing":return
	var a=inspect_self();var score=70+30*a.familiarity if a.safe else clampf(60-20*a.wrong-18*a.under-12*a.over-20*a.duplicates,0,69)
	var before=state.stats.duplicate();reward({"h":2,"m":1} if a.safe else {"h":-4-min(6,a.severity*2),"m":-2-min(3,a.severity)})
	f.result={"action":"dispense","tray":f.tray.duplicate(true),"assessment":a,"verified":a.safe and a.familiarity==1,"familiarity":a.familiarity,"score":score,"answers":f.answers.duplicate(true),"before":before,"after":state.stats.duplicate(),"rules":"unaided-dose-and-memory-v2"};f.stage="complete"
func final_finalize():
	if state.chapter!=27 or not state.get("finalNight",{}).get("result"):return
	if state.chapters.any(func(c):return c.index==27):return
	state.chapters.append({"index":27,"day":28,"shift":"夜","handled":state.cursor,"forced":false,"early":false,"skipped":false,"type":"selfNight","stats":state.stats.duplicate()})
	var history=state.daily.duplicate(true);history.day=28;history.selfNight=true;history.peak=max(history.get("peak",50),state.stats.p);state.dayHistory.append(history);state.chapter=28;state.day=28;state.cursor=0;state.phase="finalReport";state.timer={"patientId":null,"remaining":30000}
