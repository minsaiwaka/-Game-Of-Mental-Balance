const fs=require('fs');const rows=fs.readFileSync('work/desktop0140-qa/audio-status.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s));
for(let i=0;i<rows.length;i++)if(rows[i].sceneCount>1)console.log(JSON.stringify(rows.slice(Math.max(0,i-1),i+3)));
