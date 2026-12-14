from pathlib import Path
import shutil, json, hashlib

base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo')
source=base/'outputs/night-window'
repo=base/'outputs/精神配平師-Git上傳包'
repo.mkdir(exist_ok=False)
for folder in ['dist','desktop','data']:
    shutil.copytree(source/folder,repo/folder)
for file in source.iterdir():
    if file.is_file() and file.suffix in {'.cjs','.py','.ps1'}:
        shutil.copy2(file,repo/file.name)
for folder in ['docs/screenshots','licenses','release-assets']:
    (repo/folder).mkdir(parents=True)

def edit(rel,pairs):
    p=repo/rel;s=p.read_text(encoding='utf-8')
    for old,new in pairs:
        assert old in s,(rel,old)
        s=s.replace(old,new)
    p.write_text(s,encoding='utf-8')

edit('build-desktop.cjs',[
    ("const root=__dirname,workspace=path.resolve(root,'../..'),output=path.dirname(root),cache='C:/Users/USER/Documents/Codex/2026-10-17/w-y';", "const root=__dirname,workspace=root,output=path.join(root,'release-assets');\nfs.mkdirSync(output,{recursive:true});\nconst moduleRoot=name=>path.dirname(require.resolve(name+'/package.json'));"),
    ("path.join(cache,'WeFlow/node_modules/electron/dist')", "path.join(moduleRoot('electron'),'dist')"),
    ("path.join(cache,'WeFlow/node_modules/@electron/asar/lib/asar.js')", "require.resolve('@electron/asar')"),
    ("path.join(cache,'WeFlow/node_modules/electron-winstaller/vendor/rcedit.exe')", "path.join(moduleRoot('electron-winstaller'),'vendor/rcedit.exe')"),
    ("path.join(cache,'work/electron-builder-cache/nsis-3.0.4.1/nsis-3.0.4.1-1mx3n/makensis.exe')", "path.join(root,'tools/nsis/makensis.exe')"),
])
edit('verify-desktop.cjs',[("../../work/last-desktop-build.json", "work/last-desktop-build.json"),("'C:/Users/USER/Documents/Codex/2026-10-17/w-y/WeFlow/node_modules/@electron/asar/lib/asar.js'", "require.resolve('@electron/asar')")])
for name in ['verify-animation.cjs','verify-native-save.cjs','verify-slots.cjs']:
    edit(name,[("../../work/", "work/")])
edit('build-offline.cjs',[("for(const name of ['精神配平師-離線版.html','夜班藥窗-離線版.html'])", "fs.mkdirSync(path.join(root,'release-assets'),{recursive:true});\nfor(const name of ['精神配平師-離線版.html'])"),("path.join(root,'..',name)", "path.join(root,'release-assets',name)")])
edit('verify-offline.cjs',[("../精神配平師-離線版.html", "release-assets/精神配平師-離線版.html")])
edit('render-packages.py',[("import json, pathlib, hashlib, functools", "import json, pathlib, hashlib, functools, os"),("ImageFont.truetype('C:/Windows/Fonts/msjh.ttc',size)", "ImageFont.truetype(os.environ.get('FALLBACK_FONT','C:/Windows/Fonts/msjh.ttc'),size)")])
edit('campaign-metadata.cjs',[("specification:'FORMULAS-0.5.md'", "specification:'docs/DEVELOPMENT.md'")])

pkg=json.loads((source/'package.json').read_text(encoding='utf-8'))
pkg['engines']={'node':'>=22'}
pkg['scripts'].update({'start':'electron .','verify:desktop':'node verify-desktop.cjs'})
pkg['devDependencies']={'electron':'43.5.0','@electron/asar':'3.4.1','electron-winstaller':'5.4.0'}
(repo/'package.json').write_text(json.dumps(pkg,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(repo/'.nvmrc').write_text('24.14.1\n',encoding='utf-8')
(repo/'requirements.txt').write_text('Pillow>=10,<13\n',encoding='utf-8')
(repo/'.gitignore').write_text('''node_modules/
work/
tools/
.openai/
.git/
__pycache__/
*.py[cod]
*.log
.env
.env.*
.DS_Store
Thumbs.db
release-assets/*.exe
release-assets/*.html
release-assets/*構建記錄.json
''',encoding='utf-8')
(repo/'.gitattributes').write_text('''* text=auto
*.md text eol=lf
*.js text eol=lf
*.cjs text eol=lf
*.json text eol=lf
*.css text eol=lf
*.html text eol=lf
*.py text eol=lf
*.ps1 text eol=crlf
*.png binary
*.ico binary
*.otf binary
*.woff2 binary
*.exe binary
''',encoding='utf-8')
shutil.copy2(source/'dist/assets/OFL.txt',repo/'licenses/ArkPixel-OFL.txt')
shutil.copy2(base/'outputs/精神配平師-0.5.exe',repo/'release-assets/精神配平師-0.5.exe')
shutil.copy2(base/'outputs/精神配平師-構建記錄.json',repo/'release-assets/精神配平師-構建記錄.json')
shutil.copy2(base/'outputs/精神配平師-員工證捏臉預覽.png',repo/'docs/screenshots/employee-editor.png')
shutil.copy2(base/'outputs/精神配平師-暫停與藥櫃.png',repo/'docs/screenshots/pause-and-cabinet.png')
print(repo)
print('Game sources copied unchanged; build scripts use portable paths; prebuilt EXE staged separately.')
