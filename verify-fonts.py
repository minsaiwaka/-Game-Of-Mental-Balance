"""Check actual bundled outlines for every authored non-ASCII character.
Optional developer check: pip install -r requirements.txt; python verify-fonts.py
"""
from pathlib import Path
import json,re,hashlib
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen

root=Path(__file__).resolve().parent
dist=root/'dist'
text=''.join(p.read_text(encoding='utf-8') for p in dist.iterdir() if p.suffix in ('.js','.css','.html'))
used={ord(c) for c in text if ord(c)>=128 and not c.isspace()}
css=(dist/'fonts.css').read_text(encoding='utf-8')
faces=[]
for face in re.findall(r'@font-face\{([^}]+)\}',css):
 name=re.search(r'font-family:([^;]+)',face).group(1)
 file=re.search(r"url\('([^']+)'\)",face).group(1)
 allowed=set()
 for a,b in re.findall(r'U\+([A-F0-9]+)(?:-([A-F0-9]+))?',face):allowed.update(range(int(a,16),int(b or a,16)+1))
 path=(dist/file).resolve();font=TTFont(path);faces.append((name,font,font.getBestCmap(),font.getGlyphSet(),allowed,path))
counts={name:0 for name,*_ in faces};missing=[]
for cp in sorted(used):
 for name,font,cmap,glyphs,allowed,file in faces:
  if cp not in allowed:continue
  glyph=cmap.get(cp)
  if not glyph:raise AssertionError(f'{name} claims missing U+{cp:04X}')
  pen=BoundsPen(glyphs);glyphs[glyph].draw(pen)
  if not pen.bounds:raise AssertionError(f'{name} selects empty outline U+{cp:04X}')
  counts[name]+=1;break
 else:missing.append(chr(cp))
assert not missing,'Characters without pixel outlines: '+''.join(missing)
report={'authoredNonAsciiCharacters':len(used),'selectedFaces':counts,'missing':missing,'fonts':{name:{'file':file.name,'sha256':hashlib.sha256(file.read_bytes()).hexdigest()}for name,*_,file in faces}}
(root/'work').mkdir(exist_ok=True)
(root/'work/font-coverage.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print('PASS actual outline coverage: '+str(len(used))+' authored characters; '+str(counts)+'; no system-font fallback required for authored text.')
