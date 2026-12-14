from pathlib import Path
root=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/精神配平師-0.7')
p=root/'dist/app.js';s=p.read_text(encoding='utf-8').replace('.clearRect(0,0,#portrait.width,#portrait.height)',".clearRect(0,0,$('#portrait').width,$('#portrait').height)");p.write_text(s,encoding='utf-8')
