from pathlib import Path
import json
r=Path('outputs/精神配平師-0.11.0')
rows={
'存檔／讀檔':['Save / Load','セーブ／ロード'], '使用中 · 自動保存':['Active · Autosave','使用中 · 自動保存'], '存入':['Save here','ここに保存'], '記錄':['Log','記録'], '讀取':['Load','読込'], '終夜':['Final night','最終夜'], '覆寫檔案':['Overwrite file','ファイルを上書き'], '此欄進度將由目前進度取代。':['Replace this file with your current progress.','このファイルを現在の進行状況で置き換えます。'], '確認覆寫':['Confirm overwrite','上書きを確定'], '已儲存至檔案':['Saved to file ','保存したファイル '], '刪除檔案':['Delete file','ファイルを削除'], '存檔未能寫入，請重試。':['Save could not be written. Please try again.','保存できませんでした。もう一度お試しください。'], '致謝':['Credits','クレジット'], '核心製作':['Core production','制作統括'], '數值設計':['Numerical design','数値設計'], '視覺設計':['Visual design','ビジュアル設計'], '流程決策':['Workflow direction','進行設計'], '特別顧問':['Special advisor','特別顧問'], '文案設計':['Writing','テキスト設計']}
old='領到員工證後，姓名即列入該份檔案。各份檔案獨立保存進度、成就與值班記錄；要開始另一位值班員的故事，請在標題頁選擇空白存檔。'
new='共有20個存檔欄位，標題頁或暫停選單可開啟「存檔／讀檔」。將目前進度存入其他欄位，即可保留不同時間點；讀取後，該欄成為目前自動保存的位置。員工證、成就、托盤、勾選與倒數一併保存。'
rows[new]=['There are 20 save slots. Open Save / Load from the title or pause menu. Save into another slot to keep a separate checkpoint. Loading makes that slot the active autosave. Badge, achievements, tray, checks and remaining time are saved together.','保存先は20枠。タイトルか一時停止から「セーブ／ロード」を開けます。別の枠に保存すると異なる時点を残せます。読込後はその枠が自動保存先になります。職員証、実績、トレー、確認欄、残り時間も保存されます。']
p=r/'dist/ui-library.js';s=p.read_text(encoding='utf-8');assert old in s;s=s.replace(old,new);p.write_text(s,encoding='utf-8')
for lang,i in [('en',0),('ja',1)]:
 p=r/f'data/locales/{lang}.json';data=json.loads(p.read_text(encoding='utf-8'));data['版本 0.11.0']='Version 0.11.0' if lang=='en' else 'バージョン 0.11.0'
 for k,v in rows.items():data[k]=v[i]
 p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
# Metadata follows the actual capacity; medical data is unchanged.
for f in ['dist/knowledge-base.json','dist/knowledge.js']:
 p=r/f;s=p.read_text(encoding='utf-8').replace('"saveSlots":5','"saveSlots":20');p.write_text(s,encoding='utf-8')
print('Updated all new controls and six credit roles in English/Japanese')
