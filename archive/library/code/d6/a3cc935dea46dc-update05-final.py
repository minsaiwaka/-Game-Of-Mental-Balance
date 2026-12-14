from pathlib import Path
import shutil

root = Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo/outputs/night-window')
def edit(rel, pairs):
    p = root / rel
    s = p.read_text(encoding='utf-8')
    for old, new in pairs:
        assert old in s, (rel, old)
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')

edit('dist/campaign.js', [
    ('LIMIT=30000', 'LIMIT=45000'),
    ('balanceVersion:5,appearanceVersion:2', 'balanceVersion:5,timerRulesVersion:2,appearanceVersion:2'),
    ('timer:{patientId:null,remaining:30000}', 'timer:{patientId:null,remaining:45000}'),
    ('%2?25000:30000', '%2?30000:45000'),
    ('  s.balanceVersion=5;for', '  const previousLimit=s.balanceVersion>=5?(s.chapter%2?25000:30000):45000;\n  if(s.timerRulesVersion!==2&&s.phase===\'playing\'&&s.timer?.remaining>0)s.timer.remaining=Math.max(0,limit(s)-(previousLimit-s.timer.remaining));\n  s.timerRulesVersion=2;s.balanceVersion=5;for'),
])
edit('dist/menu.js', [('dayLimit:30000,nightLimit:25000', 'dayLimit:45000,nightLimit:30000')])
edit('dist/index.html', [('id="order-timer">30 秒', 'id="order-timer">45 秒')])
edit('dist/ui-library.js', [('日班30秒，夜班25秒', '日班45秒，夜班30秒')])
edit('campaign-metadata.cjs', [('secondsPerOrder:{day:30,night:25}', 'secondsPerOrder:{day:45,night:30}')])
edit('verify-campaign.cjs', [
    ('chapter?25000:30000', 'chapter?30000:45000'),
    ('assert.equal(upgraded.timer.remaining,25000)', 'assert.equal(upgraded.timer.remaining,30000)'),
])

