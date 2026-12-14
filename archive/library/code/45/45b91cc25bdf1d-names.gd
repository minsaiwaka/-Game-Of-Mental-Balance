extends SceneTree
const UI=preload("res://scripts/main.gd")
var checks=0
var failures=[]
func check(ok: bool,what: String):
	checks+=1
	if not ok:failures.append(what);printerr("FAIL ",what)
func _initialize():call_deferred("run")
func run():
	var app=Control.new();app.set_script(UI);app.locales=JSON.parse_string(FileAccess.get_file_as_string("res://data/locales.json"));app.diagnostic=true;app.store.path="user://names-test.json";app.game.new_game(1);var original=JSON.stringify(app.game.state);var entries=app.name_locales.entries
	check(entries.size()==325,"All 324 roster names plus Wang Wenjie")
	var latin=RegEx.create_from_string("^[A-Za-zÀ-ž .'-]+$");var kana=RegEx.create_from_string("^[ァ-ヿー・ ]+$");var kana_count=0;var roman_count=0
	for canonical in entries:
		var item=entries[canonical];app.locale="zh-Hant";check(app.patient_name(canonical)==canonical,"Chinese unchanged: "+canonical);app.locale="en";check(latin.search(app.patient_name(canonical))!=null,"English uses Latin: "+canonical);app.locale="ja";var display=app.patient_name(canonical);check(display==app.patient_name(canonical),"Stable Japanese choice: "+canonical)
		if item.region=="JP":check(display==item.native,"Japanese kanji restored: "+canonical)
		elif item.region=="CN":check(display==item.latin,"Chinese uses Pinyin in Japanese: "+canonical)
		else:
			check(display==item.latin or display==item.kana,"Foreign Japanese form: "+canonical)
			if display==item.kana:kana_count+=1;check(kana.search(display)!=null,"Katakana-only foreign name: "+canonical)
			else:roman_count+=1
		check(app.tx("檔案姓名："+canonical).contains(display),"Inline identity field uses same form: "+canonical)
	check(kana_count>0 and roman_count>0,"Foreign Japanese roster contains both stable kana and roman choices")
	app.locale="ja";check(app.patient_name("中村惠子")=="中村恵子","Keiko native spelling");check(app.patient_name("渡邊浩")=="渡辺浩","Watanabe native spelling");app.locale="en";check(app.patient_name("王文傑")=="Wang Wenjie","Recurring patient same roman name");check(app.tx("第13日")=="Day 13","Chapter formatting translated");check(app.tx("第13夜")=="Night 13","Night formatting translated");check(app.tx("精神配平師")!="精神配平師","Game UI remains localized")
	check(JSON.stringify(app.game.state)==original,"Display localization cannot mutate campaign identity or progress")
	for item in JSON.parse_string(FileAccess.get_file_as_string("res://tests/package-forms.json")):check(app.package_form(app.game.by_key[item.sku])==item.expected,"Dosage form equals original: "+item.sku)
	app.locale="en";check(app.tx("10 mg / 片")=="10 mg / tablet","English tablet units localized");app.locale="ja";check(app.tx("10 mg / 粒")=="10 mg / カプセル","Japanese capsule units localized")
	var result={"checks":checks,"names":325,"foreignJapaneseKana":kana_count,"foreignJapaneseRoman":roman_count,"failures":failures};FileAccess.open("res://tests/names-result.json",FileAccess.WRITE).store_string(JSON.stringify(result,"\t"));print("NAMES ",JSON.stringify(result));app.free();quit(0 if failures.is_empty() else 1)

