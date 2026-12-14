from pathlib import Path
from PIL import Image, ImageFont, ImageDraw
import json,base64
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo')
entries=json.loads((base/'work/achievement-sheet06.json').read_text(encoding='utf-8'));assert len(entries)==48
fontpath=base/'outputs/精神配平師-0.6/dist/assets/BestTen-DOT.otf'
fonts={n:ImageFont.truetype(str(fontpath),n) for n in [12,16,24]}
backup={n:ImageFont.truetype('C:/Windows/Fonts/msjh.ttc',n) for n in [12,16,24]}
def signature(mask):return mask.size,bytes(mask)
missing={n:signature(fonts[n].getmask('\uffff')) for n in fonts}
def face(ch,n):return backup[n] if signature(fonts[n].getmask(ch))==missing[n] else fonts[n]
def width(text,n):return sum(round(face(c,n).getlength(c)) for c in text)
def wrap(text,n,limit):
 lines=['']
 for c in text:
  if width(lines[-1]+c,n)>limit:lines.append(c)
  else:lines[-1]+=c
 return lines
W,H=960,2080
image=Image.new('RGB',(W,H),'black');draw=ImageDraw.Draw(image)
def text(x,y,value,n=12,fill='white'):
 for c in value:
  font=face(c,n);draw.text((x,y),c,font=font,fill=fill,stroke_width=0);x+=round(font.getlength(c))
text(32,26,'精神配平師',24);text(32,64,'成就檔案 / 全解鎖展示',16);text(796,46,'48 / 48',24)
draw.line((32,100,928,100),fill='white',width=1)
text(32,112,'原32項保留。新增16項名稱均由你提供。',12)
CW,CH,GAP=292,104,10
for i,a in enumerate(entries):
 x=32+(i%3)*(CW+GAP);y=146+(i//3)*(CH+GAP)
 draw.rectangle((x,y,x+CW,y+CH),outline='white',width=1)
 icon=Image.frombytes('RGBA',(48,48),base64.b64decode(a['pixels']));image.paste(icon,(x+9,y+12),icon)
 text(x+12,y+69,str(a['number']).zfill(2)+' /',12)
 draw.line([(x+44,y+76),(x+47,y+79),(x+53,y+70)],fill='white',width=2)
 titles=wrap(a['title'],12,CW-80)
 cy=y+10
 for line in titles:text(x+70,cy,line,12);cy+=17
 cy+=7
 descriptions=wrap(a['description'],12,CW-80)
 assert len(titles)*17+7+len(descriptions)*16<=CH-12,(a['number'],titles,descriptions)
 for line in descriptions:text(x+70,cy,line,12);cy+=16
draw.line((32,2010,928,2010),fill='white',width=1)
text(32,2024,'獨立內容展示圖 / 使用正式遊戲圖示 / 未修改任何存檔',12)
# Match the game's two-color presentation; scale each pixel without smoothing.
image=image.convert('L').point(lambda v:255 if v>=128 else 0).convert('RGB').resize((W*2,H*2),Image.Resampling.NEAREST)
path=base/'outputs/精神配平師-全成就解鎖展示-48項.png';image.save(path)
print(str(path));print(image.size)
