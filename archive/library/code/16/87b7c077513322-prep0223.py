import json
import sys
from pathlib import Path
from PIL import Image, ImageOps

DIST=Path(sys.argv[1])/'dist' if len(sys.argv)>1 else Path('dist')
OUT=DIST/'assets/characters'
OUT.mkdir(parents=True,exist_ok=True)
SOURCE=Path(r'C:/Users/USER/.codex/generated_images/mental-balance')
atlas={}
def source(short):
    image=next(SOURCE.glob('exec-'+short+'-*.png'))
    return Image.open(image).convert('RGBA')
def trim(image,thresh=128):
    alpha=image.getchannel('A')
    bounds=alpha.point(lambda x: 255 if x>=thresh else 0).getbbox()
    if not bounds:
        raise ValueError('Cell has no opaque artwork')
    l,t,r,b=bounds
    return max(l-2,0),max(t-2,0),min(r+2,image.width),min(b+1,image.height)
def sheet(name,short,rows,keys,marks=(),preview=(),fraction=1,ages=None):
    image=source(short)
    w,h=image.size
    parts=[]
    for i,key in enumerate(keys):
        col,row=i%4,i//4
        x0,y0=round(w*col/4),round(h*row/rows)
        tile=image.crop((x0,y0,round(w*(col+1)/4),round(h*(row+1)/rows)))
        l,t,r,b=trim(tile)
        b=t+round((b-t)*fraction)
        sprite=tile.crop((l,t,r,b))
        sprite.thumbnail((320,355),Image.Resampling.LANCZOS)
        spec={'sheet':name}
        if marks:
            ml,mr,ey,lip=marks[i]
            sx=w/preview[0]; sy=h/preview[1]
            fx=((ml+mr)/2*sx-x0-l)/(r-l)
            fy=(ey*sy-y0-t)/(b-t)
            ed=(mr-ml)*sx/(r-l)
            my=(lip*sy-y0-t)/(b-t)
            spec['face']=[round(n,4) for n in (fx,fy,ed,my)]
            if not (.29<fx<.70 and .1<fy<.65 and .08<ed<.5 and fy<my<.8):
                raise ValueError((name,key,spec['face']))
        if ages:
            spec['age']=ages[i]
        parts.append((key,sprite,spec))
    cw=max(sprite.width for _,sprite,_ in parts)+4
    ch=max(sprite.height for _,sprite,_ in parts)+4
    dest=Image.new('RGBA',(cw*4,ch*rows))
    for i,(key,sprite,spec) in enumerate(parts):
        x,y=(i%4)*cw+2,(i//4)*ch+2
        dest.paste(sprite,(x,y))
        spec['box']=[x,y,sprite.width,sprite.height]
        atlas[key]=spec
    dest.save(OUT/(name+'.png'),optimize=True)
    print(name,len(parts),dest.size)
sheet('patients-east-a','c80540d8',2,
      ['cn-f-0','kr-m-0','jp-m-0','cn-f-1','jp-f-0','cn-m-0','kr-f-0','jp-m-1'],
      [(77,94,48,69),(248,269,45,65),(421,439,42,62),(592,608,50,71),(75,95,269,292),(246,270,269,289),(419,442,279,300),(591,609,268,290)],
      (690,460),.70,[25,49,29,40,55,40,32,64])
sheet('patients-east-b','3a71a267',2,
      ['cn-f-2','kr-m-1','jp-m-2','cn-f-3','jp-f-1','cn-m-1','kr-m-2','kr-f-1'],
      [(76,96,47,74),(247,273,47,67),(419,439,47,71),(591,611,47,68),(77,96,227,248),(247,272,220,245),(419,441,222,246),(589,614,222,247)],
      (690,345),1,[61,21,54,37,25,36,65,40])
sheet('patients-west','a002d9cc',2,
      ['anglo-f-0','anglo-f-1','anglo-m-0','anglo-m-1','europe-f-0','europe-f-1','europe-m-0','europe-m-1'],
      [(77,94,31,49),(241,256,33,50),(412,427,34,52),(579,594,33,52),(75,94,199,218),(243,259,199,218),(409,427,199,220),(578,597,200,222)],
      (670,335),.80,[41,32,35,43,34,39,55,50])
sheet('patients-russia','1f051f7a',2,
      ['ru-f-0','ru-f-1','ru-f-2','ru-f-3','ru-m-0','ru-m-1','ru-m-2','ru-m-3'],
      [(78,95,50,74),(243,260,53,75),(411,428,53,74),(578,597,50,74),(78,95,218,243),(242,261,222,251),(407,427,217,240),(579,596,218,242)],
      (670,335),1,[28,46,68,35,28,62,41,52])
sheet('featured','dd133bc0',2,
      ['sima-front','sima-blink','sima-left','sima-right','wang-front','wang-mouth','wang-eyes','wang-blink'])
sheet('cat-breeds','702db19e',3,[f'cat-{i}' for i in range(12)])
sheet('dog-breeds','cb2213e4',3,[f'dog-{i}' for i in range(12)])
sheet('hair','e790f588',4,[f'hair-{i}' for i in range(16)])
sheet('employee','4104b29f',2,[f'employee-{i}' for i in range(8)],
      [(73,106,79,113),(246,274,82,113),(417,447,80,112),(589,619,82,118),
       (73,104,314,350),(244,276,309,346),(416,448,321,356),(588,619,313,347)],(690,460))
sheet('staff-head','e5e8c2ce',2,[f'staff-head-{i}' for i in range(8)],
      [(74,104,78,113),(245,275,81,114),(418,447,80,112),(589,619,82,119),
       (73,104,313,350),(245,275,309,345),(416,449,320,355),(588,620,313,348)],(690,460))
sheet('outfits','8573dd8a',3,[f'outfit-{i}' for i in range(12)])
wing=source('2a9042aa')
for n,file in enumerate(['key-steel','key-brass','readout']):
    button=wing.crop((0,wing.height*n//4,wing.width,wing.height*(n+1)//4))
    button=button.crop(trim(button,176))
    button.thumbnail((400,64),Image.Resampling.LANCZOS)
    button.save(OUT/(file+'.png'),optimize=True)
console=source('9a72e6b9').convert('RGB')
console.thumbnail((1440,850),Image.Resampling.LANCZOS)
console.save(OUT/'registration-console.png',optimize=True)
atlas['wang-cheek']=atlas['wang-front'].copy()
atlas['fox']=atlas['cn-m-1'].copy()
with (DIST/'character-atlas.js').open('w',encoding='utf-8') as file:
    file.write('/* Sprite crops and expression anchors for the shipped character artwork. */\nwindow.CharacterAtlas='+json.dumps(atlas,ensure_ascii=False,indent=1)+';\n')
