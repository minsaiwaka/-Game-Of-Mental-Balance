const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.join(__dirname,'release-assets/精神配平師-離線版.html'),html=fs.readFileSync(file,'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);assert.equal(scripts.length,21);scripts.forEach((s,i)=>new vm.Script(s,{filename:'offline-script-'+i}));
assert.ok(!/<script\s+src=/.test(html));assert.ok(!/<link[^>]+rel="stylesheet"/.test(html));assert.ok(!/url\(['"]?\.\/assets\//.test(html));
assert.equal((html.match(/"image":"data:image\/png;base64,/g)||[]).length,67);assert.ok((html.match(/url\(data:font\//g)||[]).length>=3);
for(const id of ['title-start','title-history','title-achievements','title-options','title-exit','order-timer','achievement-toast'])assert.ok(html.includes('id="'+id+'"'));
assert.ok(html.includes('本輪回訪彙整'));assert.ok(html.includes('beginFinalReport'));assert.ok(!html.includes('beginEpilogue'));
assert.ok(html.includes('精神配平師'));assert.ok(html.includes('MusicDirector'));assert.ok(html.includes('effect-volume'));assert.ok(html.includes('chiefComplaint'));assert.ok(html.includes('dossier-detail'));assert.ok(html.includes('prescription-detail'));assert.ok(html.includes('wall-clock'));assert.ok(!html.includes('id="wall-time"'));assert.ok(!html.includes('id="time-label"'));assert.ok(html.includes('strengthDetails'));
console.log('PASS offline bundle: 21 parsed scripts; 67 embedded packages; embedded fonts and music; strength checks; no script or stylesheet requests; final summary present.');
