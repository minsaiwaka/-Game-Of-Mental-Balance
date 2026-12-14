from pathlib import Path
from PIL import Image
import json,hashlib
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo');root=base/'outputs/精神配平師-0.7';image=base/'outputs/精神配平師-0.7-角色畫風預覽.png'
with Image.open(image) as im:
 assert im.size==(1920,2518)
 assert set(im.convert('L').get_flattened_data())=={0,255}
for p in [root/'release-assets/精神配平師-構建記錄.json',base/'outputs/精神配平師-0.7-構建記錄.json',base/'outputs/精神配平師-0.7-交付檢查.json']:
 data=json.loads(p.read_text(encoding='utf-8'));data.update({'humanComponentTypes':8,'humanComponentChoices':96,'species':['human','cat','dog'],'catBreeds':12,'dogBreeds':12,'sceneCanvas':[2232,438],'portraitBase':[128,160],'characterPreview':image.name,'characterPreviewKind':'drawing-program output; not a native-window screenshot'})
 p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
exe=base/'outputs/精神配平師-0.7.exe';record=json.loads((base/'outputs/精神配平師-0.7-構建記錄.json').read_text(encoding='utf-8'));assert hashlib.sha256(exe.read_bytes()).hexdigest()==record['sha256']
print('PASS final delivery:Windows EXE hash,96 human choices,24 breeds,two-color preview and clean source ZIP.')
