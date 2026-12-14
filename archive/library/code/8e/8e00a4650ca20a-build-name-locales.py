from pathlib import Path
import json, re
root=Path('outputs/精神配平師-Godot-0.1.0')
data=json.loads((root/'data/game.json').read_text(encoding='utf-8'))
rows={}
def add(region,latin,kana=None):
 names=data['pools'][region]['names']
 latin=latin.split('|') if isinstance(latin,str) else latin
 kana=kana.split('|') if isinstance(kana,str) else kana
 assert len(names)==len(latin),(region,len(names),len(latin))
 if kana is not None:assert len(names)==len(kana),(region,len(kana))
 for i,name in enumerate(names):
  rows[name]={'region':region,'latin':latin[i]}
  if kana is not None:rows[name]['kana']=kana[i]
add('CN','Wang Wei|Li Na|Zhang Qiang|Liu Min|Chen Jun|Yang Jing|Zhao Lei|Huang Ting|Zhou Yong|Wu Li|Xu Ming|Sun Fang|Ma Chao|Hu Xia|Guo Bin|He Juan|Lin Jian|Gao Ling|Liang Ping|Zheng Ping|Luo Qiang|Song Mei|Xie Hua|Tang Yan|Li Jianguo|Chen Xiuying|Chen Zhiming|Wang Shufen|Liu Haitao|Zhang Lihua|Wu Jianhua|Li Huimin|Huang Zhiqiang|Zhou Xiaoyan|Zheng Guoping|Xu Meiling|Xu Wenbin|Lin Shuzhen|Feng Zhiyuan|Yang Chunmei|Song Lixin|Zhao Xiaohong|Cai Zhendong|Feng Yulan|Gao Jianjun|He Lijun|He Junjie|Cai Yawen|Shen Zhiwei|Shen Huifang|Pan Haifeng|Pan Yuqin|Cheng Guodong|Cheng Shuhua|Ding Jianping|Ding Xiaoling|Lu Guohua|Lu Xiuqin|Du Zhicheng|Du Wenjing')
add('JP','Sato Kenichi|Suzuki Misaki|Takahashi Naoki|Tanaka Yuko|Watanabe Hiroshi|Ito Mayumi|Yamamoto Daisuke|Nakamura Keiko|Kobayashi Masato|Kato Yumi|Yoshida Makoto|Yamada Tomoko|Tanaka Tatsuya|Sato Kumiko|Ito Kazuya|Takahashi Akemi|Nakamura Kenta|Watanabe Yoko|Kato Koji|Yamamoto Miki|Yamada Shuichi|Kobayashi Noriko|Saito Kazuo|Yoshida Sachiko|Matsumoto Takashi|Saito Naomi|Inoue Naoto|Matsumoto Yoshiko|Kimura Seiichi|Inoue Ayako|Hayashi Shunsuke|Kimura Kaori|Shimizu Jun|Hayashi Maki|Yamaguchi Tetsuya|Shimizu Noriko|Mori Daisuke|Yamaguchi Rie|Ikeda Hiroshi|Mori Michiko|Hashimoto Akira|Ikeda Emi|Ishikawa Masato|Hashimoto Tomoko|Abe Takashi|Ishikawa Yuko|Ogawa Yusuke|Abe Yuki|Ishii Masaki|Ogawa Kyoko|Hasegawa Akira|Ishii Chie|Okada Takeshi|Hasegawa Kaoru|Kondo Ryo|Okada Asako|Fujita Hideaki|Kondo Mari|Maeda Kazuhiro|Fujita Miho')
for name in data['pools']['JP']['names']:
 rows[name]['native']=name.replace('渡邊','渡辺').replace('齋藤','斎藤').replace('惠','恵').replace('薰','薫').replace('穗','穂')
add('KR','Kim Min-jun|Lee Ji-eun|Park Jeong-ho|Choi Su-jin|Jeong Jun-ho|Kang Min-ji|Cho Yeong-su|Yoon Hye-jin|Jang Seong-min|Lim So-yeong|Han Ji-hun|Oh Mi-gyeong|Lee Seung-hun|Kim Eun-ju|Choi Min-su|Park Ji-yeong|Kang Dong-hyeon|Jeong Hye-yeong|Yoon Jae-ho|Cho Mi-suk|Lim Jeong-min|Jang Eun-hui|Oh Seong-ho|Han Su-yeong|Kim Tae-hun|Lee Eun-hye|Lee Jun-yeong|Kim Ji-su|Park Seong-cheol|Park Seon-yeong|Jeong Min-ho|Choi Yeong-hui|Choi Dong-uk|Kang Mi-ran|Kang Ji-hun|Yoon Ji-hyeon|Cho Hyeon-u|Lim Hye-suk|Yoon Seong-jun|Oh Eun-jeong|Jang Dong-min|Cho Hyeon-suk|Lim Hyeon-seong|Jang Mi-yeong|Han Jeong-u|Han Ji-yeon|Oh Jin-ho|Jeong Su-gyeong',
'キム・ミンジュン|イ・ジウン|パク・ジョンホ|チェ・スジン|チョン・ジュノ|カン・ミンジ|チョ・ヨンス|ユン・ヘジン|チャン・ソンミン|イム・ソヨン|ハン・ジフン|オ・ミギョン|イ・スンフン|キム・ウンジュ|チェ・ミンス|パク・ジヨン|カン・ドンヒョン|チョン・ヘヨン|ユン・ジェホ|チョ・ミスク|イム・ジョンミン|チャン・ウニ|オ・ソンホ|ハン・スヨン|キム・テフン|イ・ウネ|イ・ジュニョン|キム・ジス|パク・ソンチョル|パク・ソニョン|チョン・ミノ|チェ・ヨンヒ|チェ・ドンウク|カン・ミラン|カン・ジフン|ユン・ジヒョン|チョ・ヒョヌ|イム・ヘスク|ユン・ソンジュン|オ・ウンジョン|チャン・ドンミン|チョ・ヒョンスク|イム・ヒョンソン|チャン・ミヨン|ハン・ジョンウ|ハン・ジヨン|オ・ジノ|チョン・スギョン')
add('EN',data['pools']['EN']['names'],
'ジェームズ・ミラー|サラ・ウィルソン|マイケル・ブラウン|エミリー・デイヴィス|ダニエル・テイラー|ローラ・トンプソン|デイヴィッド・クラーク|アンナ・ハリス|ロバート・マーティン|エマ・ホワイト|ジョン・ウォーカー|オリヴィア・ルイス|ウィリアム・ウィルソン|メアリー・ジョンソン|トーマス・ムーア|エリザベス・ムーア|チャールズ・アンダーソン|パトリシア・アンダーソン|ジョセフ・ハリス|ジェニファー・ロビンソン|リチャード・トンプソン|リンダ・ホール|ジョージ・ルイス|スーザン・アレン|エドワード・ロビンソン|マーガレット・ヤング|サミュエル・ホール|ヘレン・ライト|ヘンリー・アレン|レイチェル・スコット|ベンジャミン・ヤング|レベッカ・グリーン|ジャック・ライト|キャロル・ベイカー|ダニエル・スコット|ナンシー・ネルソン|アダム・グリーン|ジュリア・カーター|ポール・ベイカー|アリス・ミッチェル|マーク・ネルソン|ダイアナ・ターナー|ピーター・カーター|クリスティーン・コリンズ|アンドリュー・ミッチェル|カレン・フィリップス|スティーヴン・ターナー|デボラ・エヴァンズ|ケヴィン・コリンズ|ミシェル・パーカー|ブライアン・フィリップス|アンジェラ・リード|パトリック・エヴァンズ|リサ・ウォード|マシュー・パーカー|エイミー・モーガン|アンソニー・リード|ジェーン・ワトソン|クリストファー・ウォード|クレア・ヒューズ')
add('EU',data['pools']['EU']['names'],
'トーマス・ミュラー|アンナ・シュミット|ルーカス・ヴェーバー|ユリア・フィッシャー|マルク・デュボワ|クレール・マルタン|ピエール・ベルナール|ソフィー・ローラン|パウル・シュナイダー|マリー・ケラー|ニコラ・プティ|リザ・ヴァーグナー|ジャン・モロー|カミーユ・モロー|ルイ・ローラン|ジュリー・ルフェーヴル|アントワーヌ・ルフェーヴル|イザベル・ミシェル|ジュリアン・ミシェル|カトリーヌ・ルロワ|フィリップ・ルロワ|ナタリー・ルー|フランソワ・ルー|エミリー・ベルナール|マルティン・フィッシャー|レーナ・ベッカー|シュテファン・ヴァーグナー|ハンナ・ホフマン|アンドレアス・ベッカー|ザビーネ・シュルツ|マルクス・ホフマン|カトリン・コッホ|ヨハネス・シュルツ|ペトラ・バウアー|マティアス・コッホ|クラウディア・リヒター|クリスティアン・バウアー|モニカ・クライン|フェリックス・リヒター|エーファ・ヴォルフ|ダニエル・クライン|ミリアム・シュレーダー|トビアス・ヴォルフ|ニーナ・ノイマン|フロリアン・シュレーダー|ラウラ・ツィンマーマン|ゼバスティアン・ノイマン|サラ・ブラウン')
add('RU','Aleksei Ivanov|Anna Smirnova|Dmitrii Petrov|Elena Sokolova|Sergei Kuznetsov|Olga Popova|Ivan Volkov|Mariia Pavlova|Mikhail Orlov|Irina Morozova|Nikolai Vasilev|Tatiana Lebedeva|Andrei Smirnov|Natalia Ivanova|Aleksandr Sokolov|Ekaterina Petrova|Pavel Popov|Svetlana Kuznetsova|Vladimir Pavlov|Liudmila Volkova|Viktor Morozov|Vera Orlova|Evgenii Lebedev|Nina Vasileva|Iurii Kozlov|Iuliia Kozlova|Oleg Novikov|Galina Novikova|Boris Egorov|Valentina Egorova|Roman Fedorov|Anastasiia Fedorova|Maksim Makarov|Daria Makarova|Anton Andreev|Polina Andreeva|Igor Nikolaev|Kseniia Nikolaeva|Vadim Zakharov|Marina Zakharova|Denis Zaitsev|Alena Zaitseva|Kirill Solovev|Oksana Soloveva|Artem Borisov|Larisa Borisova|Stepan Iakovlev|Evgeniia Iakovleva',
'アレクセイ・イワノフ|アンナ・スミルノワ|ドミトリー・ペトロフ|エレーナ・ソコロワ|セルゲイ・クズネツォフ|オリガ・ポポワ|イワン・ヴォルコフ|マリア・パヴロワ|ミハイル・オルロフ|イリーナ・モロゾワ|ニコライ・ヴァシリエフ|タチアナ・レベデワ|アンドレイ・スミルノフ|ナタリア・イワノワ|アレクサンドル・ソコロフ|エカテリーナ・ペトロワ|パーヴェル・ポポフ|スヴェトラーナ・クズネツォワ|ウラジーミル・パヴロフ|リュドミラ・ヴォルコワ|ヴィクトル・モロゾフ|ヴェーラ・オルロワ|エフゲニー・レベデフ|ニーナ・ヴァシリエワ|ユーリー・コズロフ|ユリア・コズロワ|オレグ・ノヴィコフ|ガリーナ・ノヴィコワ|ボリス・エゴロフ|ヴァレンティナ・エゴロワ|ロマン・フョードロフ|アナスタシア・フョードロワ|マクシム・マカロフ|ダリア・マカロワ|アントン・アンドレーエフ|ポリーナ・アンドレーエワ|イーゴリ・ニコラエフ|クセニア・ニコラエワ|ヴァディム・ザハロフ|マリーナ・ザハロワ|デニス・ザイツェフ|アリョーナ・ザイツェワ|キリル・ソロヴィヨフ|オクサナ・ソロヴィヨワ|アルチョム・ボリソフ|ラリサ・ボリソワ|ステパン・ヤコヴレフ|エフゲニア・ヤコヴレワ')
rows['王文傑']={'region':'CN','latin':'Wang Wenjie'}
assert len(rows)==325
out={'version':1,'selection':'Stable hash of campaign seed and canonical name; display only','entries':rows,'references':[
{'title':'中國人名漢語拼音字母拼寫規則 GB/T 28039—2011','url':'https://www.moe.gov.cn/ewebeditor/uploadfile/2015/01/13/20150113091249368.pdf'},
{'title':'外務省 ヘボン式ローマ字綴方表','url':'https://www.ezairyu.mofa.go.jp/passport/hebon.html'},
{'title':'National Institute of Korean Language: Romanization','url':'https://www.korean.go.kr/front_eng/roman/roman_01.do'},
{'title':'ICAO Doc 9303 Part 3: transliteration','url':'https://www.icao.int/publications/documents/9303_p3_cons_en.pdf'}]}
(root/'data/name-locales.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
# Patient names are rendered by a display adapter. Canonical save identity never changes.
p=root/'scripts/main.gd';s=p.read_text(encoding='utf-8')
s=s.replace('var translation_cache: Dictionary={}','var translation_cache: Dictionary={}\nvar name_locales: Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://data/name-locales.json"))')
s=s.replace('if locale=="zh-Hant" or text in locales.get("keep",[]):return text','if locale=="zh-Hant":return text\n\tif text in locales.get("keep",[]):return names_in_text(text)')
s=s.replace('var cache_key=locale+"\\n"+text','var cache_key=locale+"/"+str(game.state.get("seed",0))+"\\n"+text')
s=s.replace('if dictionary.has(text):return dictionary[text]','if dictionary.has(text):return names_in_text(dictionary[text])')
s=s.replace('translation_cache[cache_key]=result;return result','result=names_in_text(result);translation_cache[cache_key]=result;return result')
s=s.replace('label(c.get("name",""),person,','label(patient_name(c.get("name","")),person,')
s=s.replace('label(c.get("id","")+" / "+c.get("rxName",c.get("name","")),meta,','label(c.get("id","")+" / "+patient_name(c.get("rxName",c.get("name",""))),meta,')
s=s.replace('paragraph(c.get("id","")+" / "+c.get("rxName",c.name),null,22,true)','paragraph(c.get("id","")+" / "+patient_name(c.get("rxName",c.name)),null,22,true)')
s=s.replace('label_right(c.name,person,','label_right(patient_name(c.name),person,')
s=s.replace('paragraph(r.patientId+" / "+r.name,null,17,true)','paragraph(r.patientId+" / "+patient_name(r.name),null,17,true)')
s=s.replace('label(r.name,person,','label(patient_name(r.name),person,')
s+='''
func patient_name(canonical: String) -> String:
	if locale=="zh-Hant":return canonical
	var entry=name_locales.entries.get(canonical,{})
	if entry.is_empty():return canonical
	if locale=="en":return entry.latin
	if entry.region=="JP":return entry.native
	if entry.region=="CN":return entry.latin
	return entry.kana if game.h([game.state.get("seed",0),canonical,"name-form-ja"])%2==0 else entry.latin
func names_in_text(text: String) -> String:
	if locale=="zh-Hant":return text
	for canonical in name_locales.entries:
		if canonical in text:text=text.replace(canonical,patient_name(canonical))
	return text
'''
p.write_text(s,encoding='utf-8')
print('Patient display-name records:',len(rows))
