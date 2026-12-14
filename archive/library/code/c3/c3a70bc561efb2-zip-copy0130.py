from pathlib import Path
import zipfile,json
folder=Path(__file__).resolve().parent.parent/'outputs'/'精神配平师-中文文案审稿-0.13.0'
archive=folder.parent/(folder.name+'.zip')
files=sorted(p for p in folder.iterdir() if p.is_file())
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as package:
    for p in files:
        package.write(p,arcname=folder.name+'/'+p.name)
with zipfile.ZipFile(archive) as package:
    assert len(package.namelist())==len(files)==11
    assert package.testzip() is None
print(json.dumps({'zip':str(archive),'files':len(files),'bytes':archive.stat().st_size},ensure_ascii=True))
