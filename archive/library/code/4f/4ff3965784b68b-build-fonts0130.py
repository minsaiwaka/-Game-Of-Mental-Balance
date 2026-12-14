from pathlib import Path
import sys,json,re,shutil,hashlib
sys.path.insert(0,str(Path('work/godot-python').resolve()))
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
base=Path('outputs/精神配平師-0.13.0');assets=base/'dist/assets'
source=Path('work/fusion-pixel-12px')
shutil.copy2(source/'fusion-pixel-12px-monospaced-zh_hant.ttf.woff2',assets/'fusion-pixel-12px-zh-hant.woff2')
licenses=assets/'font-licenses/fusion-pixel';licenses.mkdir(parents=True,exist_ok=True)
shutil.copy2(source/'OFL.txt',licenses/'OFL.txt')
shutil.copytree(source/'LICENSES',licenses/'LICENSES',dirs_exist_ok=True)
def ranges(values):
 out=[];a=b=None
 for cp in sorted(values):
  if a is None:a=b=cp
  elif cp==b+1:b=cp
  else:out.append(f'U+{a:X}'+(f'-{b:X}' if b!=a else ''));a=b=cp
 if a is not None:out.append(f'U+{a:X}'+(f'-{b:X}' if b!=a else ''))
 return ','.join(out)
all_chars=set();css=['/* Positive outline coverage; no empty CJK glyphs or system-font substitution for authored text. */'];report={}
for family,file,kind in [('BestTenDOT','BestTen-DOT.otf','opentype'),('ArkPixel','ark-pixel-12px.woff2','woff2'),('FusionPixel','fusion-pixel-12px-zh-hant.woff2','woff2')]:
 f=TTFont(assets/file);c=f.getBestCmap();g=f.getGlyphSet();covered=set();empty=[]
 for cp,name in c.items():
  pen=BoundsPen(g);g[name].draw(pen)
  if pen.bounds or chr(cp).isspace():covered.add(cp)
  else:empty.append(cp)
 all_chars|=covered
 css.append(f"@font-face{{font-family:{family};src:url('./assets/{file}') format('{kind}');font-display:block;font-weight:100 900;unicode-range:{ranges(covered)}}}")
 report[family]={'outlineCoverage':len(covered),'emptyGlyphs':len(empty),'sha256':hashlib.sha256((assets/file).read_bytes()).hexdigest()}
(base/'dist/fonts.css').write_text('\n'.join(css)+'\n',encoding='utf-8')
for file in (base/'dist').iterdir():
 if file.suffix in ('.css','.js') and file.name!='fonts.css':
  text=file.read_text(encoding='utf-8');text=text.replace('BestTenDOT,ArkPixel,','BestTenDOT,ArkPixel,FusionPixel,')
  if file.name=='experience.css':text=text.replace('#brand-splash.ready #brand-splash .brand-signature','#brand-splash.ready .brand-signature')
  file.write_text(text,encoding='utf-8')
texts=''.join(p.read_text(encoding='utf-8') for p in (base/'dist').iterdir() if p.suffix in ('.js','.html','.css'))
# Include authored languages and symbols, excluding source-only control characters.
missing=sorted({ord(ch) for ch in texts if ord(ch)>=0x80 and not ch.isspace()}-all_chars)
report['missing']=[{'char':chr(cp),'code':f'U+{cp:04X}'} for cp in missing]
(base/'work/font-coverage.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
