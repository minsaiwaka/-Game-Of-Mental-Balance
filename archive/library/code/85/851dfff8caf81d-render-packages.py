"""Original 1-bit package art. All three label fields are measured before drawing."""
from PIL import Image, ImageDraw, ImageFont
import json, pathlib, hashlib, functools, os, re
ROOT=pathlib.Path(__file__).resolve().parent
LOCALE=os.environ.get('PACKAGE_LOCALE','zh-Hant')
if LOCALE not in ('zh-Hant','en','ja'): raise ValueError('Unknown package locale')
OUT=ROOT/'dist/assets/medicines'
if LOCALE!='zh-Hant': OUT=OUT/LOCALE
OUT.mkdir(parents=True,exist_ok=True)
manifest=json.loads((ROOT/'data/package-manifest.json').read_text(encoding='utf-8'))
translations={} if LOCALE=='zh-Hant' else json.loads((ROOT/f'data/locales/{LOCALE}.json').read_text(encoding='utf-8'))
def translated(s):
    if not translations:return s
    if s in translations:return translations[s]
    pattern=re.compile('|'.join(re.escape(k) for k in sorted(translations,key=len,reverse=True) if len(k)>1))
    s=pattern.sub(lambda m:translations[m[0]],s)
    units={'片':'tablet' if LOCALE=='en' else '錠','粒':'capsule' if LOCALE=='en' else 'カプセル','支':'vial' if LOCALE=='en' else '本'}
    return re.sub(r'(?<=/ )([片粒支])',lambda m:units[m[0]],s)
fontpath=str(ROOT/'dist/assets/BestTen-DOT.otf')
@functools.lru_cache(None)
def primary(size): return ImageFont.truetype(fontpath,size)
@functools.lru_cache(None)
def fallback(size): return ImageFont.truetype(os.environ.get('FALLBACK_FONT','C:/Windows/Fonts/msjh.ttc'),size)
@functools.lru_cache(None)
def font_for(ch,size):
    if ch.isspace(): return primary(size)
    a,b=primary(size).getmask(ch),primary(size).getmask('\u0378')
    return fallback(size) if not a.getbbox() or (a.size==b.size and bytes(a)==bytes(b)) else primary(size)
def text_width(draw,s,size): return sum(draw.textlength(ch,font=font_for(ch,size)) for ch in s)
def wrap(draw,s,size,width):
    lines=[];line=''
    for ch in s:
        if ch=='\n': lines.append(line);line='';continue
        if line and text_width(draw,line+ch,size)>width:
            cut=line.rfind(' ')
            if cut>len(line)//3 and ch.isascii() and ch.isalpha():
                lines.append(line[:cut]);line=line[cut+1:]+ch
            else: lines.append(line);line=ch.lstrip()
        else: line+=ch
    if line: lines.append(line)
    return lines or ['']
def label(draw,s,rect,sizes,role,fields):
    x,y,w,h=rect
    for size in sizes:
        lines=wrap(draw,s,size,w-4);lh=size+2;glyphs=[]
        for row,line in enumerate(lines):
            xx=x+2;yy=y+1+row*lh
            for ch in line:
                f=font_for(ch,size);box=draw.textbbox((round(xx),yy),ch,font=f,anchor='lt')
                glyphs.append((ch,round(xx),yy,f,box));xx+=draw.textlength(ch,font=f)
        boxes=[g[4] for g in glyphs if not g[0].isspace()]
        good=all(a>=x and b>=y and c<=x+w and d<=y+h for a,b,c,d in boxes)
        if good and len(lines)*lh<=h+2 and (role!='name' or len(lines)==1 or LOCALE!='zh-Hant'):
            for ch,xx,yy,f,_ in glyphs: draw.text((xx,yy),ch,font=f,fill=0,anchor='lt')
            fields.append({'role':role,'text':s,'fontSize':size,'lines':lines,'rect':rect,'inkBounds':[min(b[0] for b in boxes),min(b[1] for b in boxes),max(b[2] for b in boxes),max(b[3] for b in boxes)],'fits':True})
            return
    raise ValueError('Label cannot fit: '+role+' / '+s)
def one_bit(im):
    matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];src=im.load();out=Image.new('1',im.size);dst=out.load()
    for y in range(im.height):
        for x in range(im.width):
            l=(src[x,y]-128)*1.65+128;t=(matrix[(y//2%4)*4+x//2%4]+.5)*16
            dst[x,y]=255 if l>t else 0
    return out
report=[]
for p in manifest:
    seed=int(hashlib.sha256(p['id'].encode()).hexdigest()[:8],16)
    im=Image.new('L',(256,192),255);d=ImageDraw.Draw(im);form=p.get('form','carton')
    d.rectangle((15,182,241,186),fill=0)
    if form in ('liquid','oral-liquid','dropper','bottle','tcm-liquid','oral-vial'):
        d.rectangle((81,12,175,31),fill=0);d.rectangle((75,18,181,27),fill=120)
        d.rectangle((79,31,177,48),fill=190);d.rectangle((48,45,208,175),fill=80);d.rectangle((40,58,216,168),fill=115)
        d.rectangle((47,62,52,164),fill=220);d.rectangle((54,65,202,174),fill=255,outline=0,width=2)
        name_rect=(58,69,140,32);en_rect=(58,104,140,38);strength_rect=(58,145,140,26)
    elif form=='blister':
        d.polygon([(31,12),(216,20),(223,104),(38,96)],fill=155,outline=0)
        d.rectangle((42,28,207,94),fill=230,outline=0)
        for yy in (38,67):
            for xx in (54,91,128,165):
                d.rectangle((xx,yy,xx+21,yy+19),fill=110,outline=0);d.rectangle((xx+4,yy+3,xx+17,yy+15),fill=255)
        d.rectangle((20,108,236,182),fill=255,outline=0,width=2)
        name_rect=(27,113,202,20);en_rect=(27,135,202,18);strength_rect=(27,155,202,26)
    elif form in ('sachet','granule','tcm-granules'):
        d.rectangle((37,14,219,177),fill=255,outline=0,width=2);d.rectangle((37,14,219,25),fill=100);d.rectangle((37,165,219,177),fill=100)
        for xx in range(40,217,6): d.line((xx,15,xx,23),fill=0);d.line((xx,167,xx,175),fill=0)
        d.rectangle((45,66,211,77),fill=120)
        name_rect=(47,36,162,28);en_rect=(47,91,162,37);strength_rect=(47,135,162,26)
    else:
        d.polygon([(31,24),(216,15),(239,31),(54,41)],fill=210,outline=0)
        d.polygon([(216,15),(239,31),(239,173),(216,157)],fill=100,outline=0)
        d.rectangle((31,24,216,177),fill=255,outline=0,width=2)
        d.rectangle((33,62,214,74),fill=90+seed%60)
        d.rectangle((44,37,56,49),fill=0);d.rectangle((40,41,60,45),fill=0)
        for xx in range(42,210,8):
            if seed>>(xx%24)&1: d.rectangle((xx,166,xx+2,171),fill=0)
        if form=='capsule':
            d.rounded_rectangle((223,90,249,155),radius=10,fill=255,outline=0,width=2);d.rectangle((224,101,248,123),fill=95);d.line((225,124,247,124),fill=0,width=2)
        name_rect=(41,82,166,24);en_rect=(41,109,166,31);strength_rect=(41,143,166,23)
    im=one_bit(im);d=ImageDraw.Draw(im);fields=[]
    label(d,translated(p['name']),name_rect,(14,12,10,9,8,7),'name',fields)
    label(d,p['enLabel'],en_rect,(10,9,8),'english',fields)
    label(d,translated(p['strengthLabel']).replace('（','\n（',1).replace('(','\n(',1),strength_rect,(10,9,8,7),'strength',fields)
    # A source inventory code sits away from the three bounded medicine fields.
    if form not in ('blister','liquid','oral-liquid','dropper','bottle','tcm-liquid','oral-vial','sachet','granule','tcm-granules'):
        inventory=(p['atc']+' / '+str(p['strengthValue'])+'mg') if p.get('variantType')=='strength' else p['id'].upper()
        label(d,inventory,(67,38,140,17),(9,8),'inventory',fields)
    assert set(v for _,v in im.getcolors()) <= {0,255}
    im=im.resize((512,384),Image.Resampling.NEAREST);im.save(OUT/(p['id']+'.png'),optimize=True)
    report.append({'id':p['id'],'size':[256,192],'outputSize':[512,384],'fields':fields,'palette':[0,255]})
(ROOT/('data/package-layout-report.json' if LOCALE=='zh-Hant' else f'data/package-layout-report-{LOCALE}.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Rendered {len(report)} binary pixel packages; all {sum(len(p["fields"]) for p in report)} label fields fit their measured rectangles.')
