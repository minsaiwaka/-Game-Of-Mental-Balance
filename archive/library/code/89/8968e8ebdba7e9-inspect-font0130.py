from pathlib import Path
import sys,json
sys.path.insert(0,str(Path('work/godot-python').resolve()))
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
base=Path('outputs/精神配平師-0.13.0/dist/assets')
for file in [base/'BestTen-DOT.otf',base/'ark-pixel-12px.woff2',Path('outputs/精神配平師-Godot-0.1.0/assets/Pixel.otf'),Path('outputs/精神配平師-Godot-0.1.0/assets/ArkPixel.ttf')]:
 f=TTFont(file);c=f.getBestCmap();g=f.getGlyphSet()
 print(file.name,len(c),file.stat().st_size)
 for ch in '墊壺膠囊喹唑酞藥傑诼':
  name=c.get(ord(ch));p=BoundsPen(g)
  if name:g[name].draw(p)
  print(ch,name,p.bounds)
 print([(r.toUnicode() if hasattr(r,'toUnicode') else '') for r in f['name'].names if r.nameID in (1,2,13)][:6])
for d in [Path('outputs/精神配平師-Godot-0.1.0'),Path('C:/Users/USER/Documents/Codex/2026-10-06/ban')]:
 for p in d.rglob('*'):
  if p.suffix.lower() in ('.otf','.ttf','.woff','.woff2') and not any(x in p.parts for x in ['node_modules','.godot']):print('candidate',p,p.stat().st_size)
