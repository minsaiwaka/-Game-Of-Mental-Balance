"""Original procedural pixel package illustrations; no brand trade dress is copied."""
from PIL import Image, ImageDraw, ImageFont
import json, pathlib, textwrap, hashlib
ROOT=pathlib.Path(__file__).resolve().parent
OUT=ROOT/'dist/assets/medicines'; OUT.mkdir(parents=True,exist_ok=True)
manifest=json.loads((ROOT/'data/package-manifest.json').read_text(encoding='utf-8'))
fontpath=str(ROOT/'dist/assets/BestTen-DOT.otf')
fonts={s:ImageFont.truetype(fontpath,s) for s in (8,10,12)}
fallback={s:ImageFont.truetype('C:/Windows/Fonts/msjh.ttc',s) for s in (8,10,12)}
def font_for(ch,s):
    f=fonts[s]
    return f if f.getmask(ch).getbbox() else fallback[s]
def text(draw,pos,content,s=10,ink='#434943',maxwidth=135):
    x,y=pos; start=x
    for ch in content:
        f=font_for(ch,s); width=round(draw.textlength(ch,font=f))
        if x+width>start+maxwidth: x=start;y+=s+1
        draw.text((x,y),ch,font=f,fill=ink,stroke_width=0);x+=max(width,3)
    return y+s
for p in manifest:
    seed=int(hashlib.sha256(p['id'].encode()).hexdigest()[:8],16)
    im=Image.new('RGB',(176,132),'#b9bfba');d=ImageDraw.Draw(im)
    d.rectangle((4,119,170,123),fill='#8e9790')
    gray=95+seed%43;band=(gray,gray+4,gray)
    form=p.get('form','archive')
    if form in ('liquid','oral-liquid','dropper','bottle','tcm-liquid','oral-vial'):
        # Pixel amber glass represented in the common grey hospital palette.
        d.rectangle((48,8,128,20),fill='#555e57');d.rectangle((44,12,132,18),fill='#424f45')
        d.rectangle((46,20,130,29),fill='#899187');d.rectangle((30,27,146,117),fill='#5b685d');d.rectangle((24,35,152,110),fill='#6a7568')
        d.rectangle((28,37,32,106),fill='#8c9585');d.rectangle((35,39,141,111),fill='#dce1d3')
        label_end=text(d,(39,42),p['name'],10,maxwidth=98)
        english_end=text(d,(39,label_end+2),p['enLabel'],8,maxwidth=98)
        text(d,(39,max(91,english_end+3)),p['strengthLabel'],8,maxwidth=98)
        if form=='dropper':d.rectangle((75,1,101,8),fill='#3d4d3f')
    elif form in ('sachet','granule','tcm-granules'):
        d.rectangle((29,10,149,115),fill='#d8ded0');d.rectangle((29,10,149,16),fill='#899482');d.rectangle((29,109,149,115),fill='#899482')
        for x in range(31,148,5):d.line((x,11,x,15),fill='#697963');d.line((x,110,x,114),fill='#697963')
        d.rectangle((34,39,144,48),fill=band);text(d,(39,23),p['name'],12,maxwidth=104);text(d,(39,57),p['enLabel'],8,maxwidth=103);text(d,(39,88),p['strengthLabel'],10,maxwidth=102)
    elif form=='blister':
        d.polygon([(25,12),(139,16),(145,82),(31,78)],fill='#a5afa3',outline='#657562');d.rectangle((33,21,135,72),fill='#cbd3c3')
        for y in (28,49):
            for x in (43,65,87,109):
                d.rectangle((x,y,x+13,y+14),fill='#8e9e87');d.rectangle((x+2,y+1,x+10,y+11),fill='#e2e8da');d.line((x+4,y+3,x+4,y+8),fill='#f5f6ec')
        d.rectangle((19,78,156,116),fill='#dce2d4',outline='#7c8d72');text(d,(24,79),p['name'],10,maxwidth=127);text(d,(24,93),p['enLabel'],8,maxwidth=127);text(d,(24,104),p['strengthLabel'],8,maxwidth=127)
    else:
        d.polygon([(24,16),(145,11),(160,23),(39,28)],fill='#d3dbcb',outline='#82947a');d.polygon([(145,11),(160,23),(160,112),(145,99)],fill='#83937d',outline='#697d62')
        d.rectangle((24,16,145,108),fill='#e0e5d6',outline='#788b6c');d.rectangle((25,43,144,53),fill=band)
        # Unique inventory label, rather than fictitious brand colouring.
        d.rectangle((31,23,38,31),fill='#788a6c');d.rectangle((29,25,40,29),fill='#788a6c');text(d,(45,23),p['id'].upper(),8,maxwidth=93)
        end=text(d,(31,57),p['name'],12,maxwidth=108);end=text(d,(31,end+1),p['enLabel'],8,maxwidth=108)
        text(d,(31,93),p['strengthLabel'],8,maxwidth=106)
        if form=='capsule':
            d.rectangle((111,105,153,117),fill='#73866a');d.rectangle((114,103,148,119),fill='#b4c2a6');d.rectangle((114,103,132,119),fill='#73866a');d.line((132,104,132,117),fill='#617857')
        if form=='archive':text(d,(31,34),'資料示意 / 劑型未核證',8,maxwidth=108)
    # Threshold antialiasing back to the pixel palette.
    im=im.convert('L').point(lambda x:int(round(x/12))*12).convert('RGB').resize((352,264),Image.Resampling.NEAREST)
    im.save(OUT/(p['id']+'.png'),optimize=True)
print(f'Rendered {len(manifest)} separate pixel package PNG files.')
