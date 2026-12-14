class_name MBStore
extends RefCounted
const COUNT=20
const FORMAT="mental-balance-save-v2"
var bank: Dictionary={}
var path="user://save.json"
var last_error=""
func _init():
	bank={"format":FORMAT,"activeSlot":0,"slots":[],"settings":{"locale":"zh-Hant","musicVolume":.35,"effectVolume":.4,"rainVolume":.18,"ambientVolume":.28,"enabled":true,"eerieEnabled":true,"motion":true,"clinicFace":true,"fullscreen":false}}
	bank.slots.resize(COUNT)
	load_bank()
func valid(raw) -> bool:
	if not raw is Dictionary or raw.get("format")!=FORMAT or not raw.get("slots") is Array or raw.slots.size() not in [3,5,20]:return false
	if not whole(raw.get("activeSlot"),0,raw.slots.size()-1):return false
	if raw.has("settings") and not raw.settings is Dictionary:return false
	for slot in raw.slots:
		if slot==null:continue
		if not slot is Dictionary or not slot.get("campaign") is Dictionary or not slot.get("profile") is Dictionary:return false
		var c=slot.campaign
		if not c.get("patients") is Array or c.patients.size()!=168 or not c.get("records") is Array or c.records.size()>168:return false
		if not c.get("stats") is Dictionary or not whole(c.get("chapter"),0,28) or not whole(c.get("cursor"),0,6):return false
		if not whole(c.get("seed"),0,4294967295) or not whole(c.get("day"),1,28):return false
		if c.get("phase") not in ["intro","playing","receipt","transition","chapterEnd","selfNight","finalReport","ending"]:return false
		for key in ["metrics","daily","timer","unlocked","foxChallenge"]:
			if not c.get(key) is Dictionary:return false
		for key in ["chapters","dayHistory","batches","caseLibrary","stockCatalog"]:
			if not c.get(key) is Array:return false
		if not number_between(c.timer.get("remaining"),0,45000):return false
		if not c.metrics.get("forms") is Array:return false
		for key in ["handled","exact","validRefers","unsafe","over","under","timeout","streak","longestExact","helped","goodTotal","badTotal","badAttributed","seriousAttributed","reportsRead","reportsSkipped","earlyChapters","forcedDays","peakPressure","breathUses","audits","highPressureCorrect"]:
			if not number_between(c.metrics.get(key),0,100000):return false
		if not c.daily.has_all(["handled","over","under","timeout","forced"]):return false
		if c.get("balance"):
			if not c.balance is Dictionary or not c.balance.get("integral") is Dictionary or not c.balance.get("pending") is Dictionary:return false
			for key in ["seconds","workSeconds","restSeconds","highPressureSeconds","mHighSeconds","mHighBest","orderMs","gapMs"]:
				if not number_between(c.balance.get(key),0,100000000):return false
			if not c.balance.pending.has_all(["work","rest"]) or not c.balance.integral.has_all(["h","p","m"]):return false
		for k in ["h","p","m"]:
			if not number_between(c.stats.get(k),0,85):return false
		for patient in c.patients:
			if not patient is Dictionary or not patient.has_all(["id","name","gender","avatar","rx"]) or not patient.rx is Array:return false
			for line in patient.rx:
				if not line is Dictionary or not line.has_all(["inn","qty"]) or not whole(line.qty,0,99):return false
		for record in c.records:
			if not record is Dictionary or not record.has_all(["id","patientId","name","chapter","day","dueDay","action","tray","assessment","elapsed"]):return false
			if not record.assessment is Dictionary or not record.assessment.has_all(["safe","kind","severity"]):return false
		if not slot.profile.get("unlocked") is Dictionary or not slot.profile.get("history") is Array:return false
		if slot.profile.get("employee") and (not slot.profile.employee is Dictionary or not slot.profile.employee.get("name") is String or not slot.profile.employee.get("parts") is Dictionary):return false
		if slot.profile.get("employee"):
			if slot.profile.employee.name.length()>40:return false
			var parts=slot.profile.employee.parts;var species=parts.get("species","human")
			if species not in ["human","cat","dog"]:return false
			if species!="human":
				if not whole(parts.get("breed"),0,11):return false
			else:
				var counts={"gender":2,"hair":16,"eyes":12,"brows":8,"nose":12,"mouth":12,"face":12,"accessory":12,"outfit":12}
				for key in counts:
					if parts.has(key) and not whole(parts[key],0,counts[key]-1):return false
	return true
func number_between(value,minimum: float,maximum: float) -> bool:
	return (value is int or value is float) and is_finite(value) and value>=minimum and value<=maximum
func whole(value,minimum: int,maximum: int) -> bool:
	return number_between(value,minimum,maximum) and float(value)==floor(value)
func load_bank():
	for candidate in [path,path+".backup"]:
		if not FileAccess.file_exists(candidate):continue
		var file=FileAccess.open(candidate,FileAccess.READ)
		if file==null or file.get_length()>64*1024*1024:continue
		var raw=JSON.parse_string(file.get_as_text())
		if not valid(raw):continue
		bank=raw;bank.slots.resize(COUNT)
		if not bank.has("settings"):bank.settings={}
		return
func write(make_backup: bool=true) -> bool:
	var text=JSON.stringify(bank)
	if text.to_utf8_buffer().size()>64*1024*1024:last_error="存檔超過容量。";return false
	var file=FileAccess.open(path+".tmp",FileAccess.WRITE)
	if file==null:last_error="存檔未能寫入，請重試。";return false
	file.store_string(text);file.flush();var error=file.get_error();file.close()
	if error!=OK:last_error="存檔未能完整寫入，原檔已保留。";return false
	var absolute=ProjectSettings.globalize_path(path)
	if make_backup and FileAccess.file_exists(path):
		var backup=DirAccess.copy_absolute(absolute,absolute+".backup")
		if backup!=OK:last_error="備份未能寫入。";return false
	var result=DirAccess.rename_absolute(absolute+".tmp",absolute)
	if result!=OK:last_error="存檔未能寫入，請重試。";return false
	last_error="";return true
func put(index: int,campaign: Dictionary,profile: Dictionary,activate: bool=false) -> bool:
	if index<0 or index>=COUNT:return false
	var old=bank.slots[index];var previous_active=bank.activeSlot;var now=Time.get_datetime_string_from_system()
	bank.slots[index]={"id":index,"createdAt":old.get("createdAt",now) if old else now,"updatedAt":now,"campaign":campaign.duplicate(true),"profile":profile.duplicate(true),"nativeEngine":"Godot"}
	if activate:bank.activeSlot=index
	var backup=not activate or old==null or old.campaign.chapter!=campaign.chapter or old.campaign.get("ending")!=campaign.get("ending")
	if write(backup):return true
	bank.slots[index]=old;bank.activeSlot=previous_active;return false
func remove(index: int) -> bool:
	if index<0 or index>=COUNT:return false
	var old=bank.slots[index];bank.slots[index]=null
	if write():return true
	bank.slots[index]=old;return false
func import_file(file_path: String) -> bool:
	var file=FileAccess.open(file_path,FileAccess.READ)
	if file==null or file.get_length()>64*1024*1024:last_error="無法讀取存檔。";return false
	var raw=JSON.parse_string(file.get_as_text())
	if not valid(raw):last_error="存檔格式不符。";return false
	var previous=bank;bank=raw;bank.slots.resize(COUNT)
	if not bank.has("settings"):bank.settings=previous.settings
	if write():return true
	bank=previous;return false
