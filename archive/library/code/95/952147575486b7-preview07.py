from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,base64
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo');data=json.loads((base/'work/preview07.json').read_text(encoding='utf-8'))
fontpath=base/'outputs/精神配平師-0.7/dist/assets/BestTen-DOT.otf'
fonts={n:ImageFont.truetype(str(fontpath),n) for n in [12,16,24]};backup={n:ImageFont.truetype('C:/Windows/Fonts/msjh.ttc',n) for n in [12,16,24]}
missing={n:(fonts[n].getmask('\uffff').size,bytes(fonts[n].getmask('\uffff'))) for n in fonts}
def font(c,n):
 m=fonts[n].getmask(c)
 return backup[n] if (m.size,bytes(m))==missing[n] else fonts[n]
def text(draw,x,y,value,n=12,color='white'):
 for c in value:
  f=font(c,n);draw.text((x,y),c,font=f,fill=color);x+=round(f.getlength(c))
def raster(item):return Image.frombytes('RGBA',(item['width'],item['height']),base64.b64decode(item['pixels']))
W,H=960,1580;page=Image.new('RGB',(W,H),'black');d=ImageDraw.Draw(page)
text(d,24,20,'精神配平師 / 角色畫風統一',24)
text(d,24,58,'繪圖程式輸出：共用128×160肖像、96項人類選項、24種動物',12)
scene=raster(data['scene']);scene=scene.resize((800,157),Image.Resampling.NEAREST);page.paste(scene,(24,94),scene)
face=raster(data['dossier']).resize((108,128),Image.Resampling.NEAREST);page.paste(face,(838,100),face);text(d,839,231,'同一患者',12)
def section(title,items,y,columns,height):
 text(d,24,y,title,16);y+=30
 cellw=(W-48)//columns
 for i,item in enumerate(items):
  x=24+(i%columns)*cellw;yy=y+(i//columns)*height
  im=raster(item).resize((96,120),Image.Resampling.NEAREST);page.paste(im,(x+(cellw-96)//2,yy),im)
  text(d,x+5,yy+127,item['name'],12)
 return y+((len(items)+columns-1)//columns)*height
y=section('人類 / 八類組件',data['humans'],280,8,160)
y=section('貓 / 十二個品種',data['cats'],y+12,6,160)
y=section('狗 / 十二個品種',data['dogs'],y+12,6,160)
d.line((24,y+2,936,y+2),fill='white');text(d,24,y+18,'角色素材預覽；不是原生視窗截圖。舊員工證可繼續使用。',12)
page=page.crop((0,0,W,y+65)).convert('L').point(lambda v:255 if v>=128 else 0).convert('RGB').resize((1920,(y+65)*2),Image.Resampling.NEAREST)
path=base/'outputs/精神配平師-0.7-角色畫風預覽.png';page.save(path);print(path.name,page.size)
# A larger, labelled review sheet for every human component, kept outside the release package.
sheet=Image.new('RGB',(16*144,8*218),'white');sd=ImageDraw.Draw(sheet)
labels={'hair':'髮型','eyes':'眼睛','brows':'眉形','nose':'鼻型','mouth':'嘴型','face':'臉型','accessory':'配件','outfit':'衣著'}
for row,(field,items) in enumerate(data['choices'].items()):
 for col,item in enumerate(items):
  x=col*144;y=row*218;im=raster(item);sheet.paste(im,(x+8,y+8),im);text(sd,x+6,y+174,labels[field]+' '+str(col+1),12,'black');text(sd,x+6,y+193,item['name'],12,'black')
sheet=sheet.convert('L').point(lambda v:255 if v>=128 else 0).convert('RGB');sheet.save(base/'work/portrait-components07.png')
