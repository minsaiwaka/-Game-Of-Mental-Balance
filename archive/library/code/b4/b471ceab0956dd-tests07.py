from pathlib import Path
root=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.7')
p=root/'verify-animation.cjs';s=p.read_text(encoding='utf-8');start=s.index('function createCanvas(');end=s.index('function createApp(',start);s=s[:start]+"const {createCanvas}=require('./test-support/pixel-canvas.cjs');\n\n"+s[end:]
s=s.replace("vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/id-portrait.js'),'utf8'),sandbox);", "vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/id-portrait.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,'dist/animal-portrait.js'),'utf8'),sandbox);")
s=s.replace("test('all six ID components have eight distinct rendered variants; employee gender is visible'", "test('all eight human components have distinct rendered choices; employee gender is visible'")
s=s.replace('for(let n=0;n<8;n++){const cv=createCanvas(128,160);app.idPortrait.paint(cv,{...base,[field]:n});hashes.add(cv.hash())}assert.equal(hashes.size,8,field)', 'for(let n=0;n<app.identity.NAMES[field].length;n++){const cv=createCanvas(128,160);app.idPortrait.paint(cv,{...base,[field]:n});hashes.add(cv.hash())}assert.equal(hashes.size,app.identity.NAMES[field].length,field)')
s=s.replace('app.identity.valid({...base,eyes:8})','app.identity.valid({...base,eyes:12})')
p.write_text(s,encoding='utf-8')
p=root/'test-support/pixel-canvas.cjs';s=p.read_text(encoding='utf-8').replace('Buffer.from(data,v=>(v&255)===255?1:0)','Buffer.from(Array.from(data,v=>(v&255)===255?1:0))').replace('const pixels=new Uint32Array(source.raw().buffer,source.raw().byteOffset,source.width*source.height),q=', 'const raw=source.raw(),pixels=new Uint32Array(raw.buffer,raw.byteOffset,source.width*source.height),q=');p.write_text(s,encoding='utf-8')
print('Animation tests now exercise the shared transparent high-resolution painter and all96 choices.')
