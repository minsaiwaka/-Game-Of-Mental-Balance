from pathlib import Path
s=Path('work/integrate-l10n.py').read_text(encoding='utf-8')
start=s.index('corpus=json.loads');exec('from pathlib import Path\nimport json\nr=Path("outputs/精神配平師-0.10.0")\n'+s[start:])
