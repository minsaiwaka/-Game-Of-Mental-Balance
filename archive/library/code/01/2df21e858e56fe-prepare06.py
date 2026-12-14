from pathlib import Path
import shutil,json
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo')
src=base/'outputs/精神配平師-Git上傳包';dst=base/'outputs/精神配平師-0.6'
dst.mkdir(exist_ok=False)
for p in src.iterdir():
 if p.name in {'release-assets','work','node_modules','.git'}:continue
 if p.is_dir():shutil.copytree(p,dst/p.name)
 else:shutil.copy2(p,dst/p.name)
(dst/'release-assets').mkdir()
for p in [dst/'package.json',dst/'build-desktop.cjs',dst/'verify-desktop.cjs',dst/'dist/menu.js',dst/'dist/index.html',dst/'campaign-metadata.cjs']:
 s=p.read_text(encoding='utf-8').replace('0.5.0','0.6.0').replace('精神配平師-0.5.exe','精神配平師-0.6.exe').replace('版本 0.5','版本 0.6').replace('hidden>0.5<','hidden>0.6<')
 p.write_text(s,encoding='utf-8')
print('Prepared 0.6 project without overwriting previous deliverables.')
