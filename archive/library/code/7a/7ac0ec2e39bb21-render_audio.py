from pathlib import Path
import numpy as np,json,wave,re,hashlib
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'assets/audio';OUT.mkdir(parents=True,exist_ok=True);RATE=22050;rng=np.random.default_rng(20261020)
def write(name,data):
 data=np.nan_to_num(data);data=np.clip(data,-.92,.92)
 with wave.open(str(OUT/(name+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes((data*32767).astype('<i2').tobytes())
def freq(note):
 m=re.fullmatch(r'([A-G])([#b]?)(-?\d+)',note);p={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0);return 440*2**(((int(m[3])+1)*12+p-69)/12)
def add(buf,start,duration,note,amplitude,kind='triangle',attack=.018,release=.14,cutoff=2000):
 if note=='-':return
 n=max(1,int((duration+release)*RATE));t=np.arange(n)/RATE;hz=freq(note);v=np.zeros(n)
 if kind=='sine':v=np.sin(2*np.pi*hz*t)
 else:
  for harm in range(1,12,2):
   if hz*harm>RATE*.45:break
   roll=1/(1+(hz*harm/cutoff)**4);coef=(1/harm if kind=='square' else (-1)**((harm-1)//2)/(harm*harm));v+=np.sin(2*np.pi*hz*harm*t)*coef*roll
  v*=.75
 env=np.minimum(1,t/max(attack,.001))*np.exp(-np.maximum(0,t-duration)/max(release/4,.01));env[t>duration+release]=0
 indices=(int(start*RATE)+np.arange(n))%len(buf);np.add.at(buf,indices,(v*env*amplitude).astype(np.float32))
scores=json.loads((ROOT/'data/scores.json').read_text(encoding='utf-8'));records=[]
for name,s in scores.items():
 step=30/s['bpm'];duration=step*len(s['events']);buf=np.zeros(round(duration*RATE),dtype=np.float32);hollow=name=='selfNight';opened=name=='fog'
 for i,event in enumerate(s['events']):
  if event:add(buf,i*step,event['length']*step*.82,event['note'],.13,s['lead'],.36 if hollow else .065 if opened else .012,1.8 if hollow else .55 if opened else .11,s['cutoff'])
 for bar,chord in enumerate(s['chords']):
  for j,note in enumerate(chord):
   if hollow or opened:add(buf,bar*8*step+j*.09,step*5,note,.025,'triangle',.7 if hollow else .32,1.8,s['cutoff']*.6)
   else:
    for beat in s.get('arp',[]):add(buf,(bar*8+beat)*step,step*1.6,note,.018,'triangle',.02,.2,s['cutoff']*.7)
  bass=s['bass'][bar%len(s['bass'])];positions=[0,4] if s.get('bassStyle') in ['walking','broken'] else [0] if not(opened or hollow) or bar%2==0 else []
  for beat in positions:add(buf,(bar*8+beat)*step,step*(2 if beat else 4),bass,.085,'sine',.12,.6,450)
  drum=s['drums'][bar%len(s['drums'])];drum=drum.split() if isinstance(drum,str) else drum
  for beat,v in enumerate(drum):
   if v=='-':continue
   start=int((bar*8+beat)*step*RATE);length=int(.1*RATE);t=np.arange(length)/RATE
   d=(np.sin(2*np.pi*(52*t+26*(1-np.exp(-t*40)))) if v=='k' else rng.uniform(-1,1,length))*np.exp(-t*(35 if v=='k' else 70))*(.045 if v=='k' else .012)
   idx=(start+np.arange(length))%len(buf);np.add.at(buf,idx,d)
 delay=int(s.get('delaySeconds',step*.75)*RATE);echo=s.get('echo',.1);original=buf.copy()
 for j in range(1,5):buf+=np.roll(original,delay*j)*echo*s.get('feedback',.25)**(j-1)
 write(name,buf);records.append({'id':name,'bpm':s['bpm'],'seconds':duration,'notes':sum(bool(e) for e in s['events'])});print('Rendered',name,round(duration,2),flush=True)
for name,seconds in {'paper':.19,'cabinetOpen':.25,'cabinetClose':.17,'take':.11,'return':.12,'arrival':1.2,'achievement':1.1,'rain':12,'telephone':3.6,'footsteps':4.9,'bed':6.5,'ghost':4.8,'crying':5.2,'laughter':3.8}.items():
 t=np.arange(int(seconds*RATE))/RATE;n=len(t);noise=rng.uniform(-1,1,n);buf=np.zeros(n)
 if name=='rain':buf=np.convolve(noise,np.ones(3)/3,'same')*.15
 elif name in ['telephone','arrival']:buf=(np.sin(2*np.pi*440*t)+np.sin(2*np.pi*480*t))*.09*((t%1.4)<.7)*np.minimum(1,t*40)*np.minimum(1,(seconds-t)*40)
 elif name=='footsteps':
  for at in [.1,.75,1.5,2.35,3.15,4.15]:buf+=noise*np.exp(-np.maximum(0,t-at)*33)*(t>=at)*.2
 elif name=='bed':buf=(noise*.045+np.sin(2*np.pi*(430*t+5*np.sin(t*8)))*.025)*(np.sin(t*2.2)**2)
 elif name in ['ghost','crying','laughter']:
  pitch=150 if name=='ghost' else 215 if name=='crying' else 175;envelope=np.sin(np.pi*t/seconds)**2;mod=.5+.5*np.sin(t*(3 if name=='crying' else 12 if name=='laughter' else .7))
  buf=(np.sin(2*np.pi*(pitch*t+3*np.sin(t*2.4)))+.4*np.sin(2*np.pi*((pitch*1.49)*t+np.sin(t*3))))*.055*envelope*mod
 elif name=='achievement':
  for i,note in enumerate(['D5','A5','D6']):add(buf,i*.14,.22,note,.18,'triangle',.003,.22)
 else:buf=noise*np.exp(-t*30)*.2+np.sin(2*np.pi*(150 if name.startswith('cabinet') else 680)*t)*np.exp(-t*50)*.08
 write('fx_'+name,buf)
(ROOT/'data/audio-manifest.json').write_text(json.dumps({'sampleRate':RATE,'scores':records,'effects':14,'note':'Original score transcribed to native PCM assets; synthesized timbre is not sample-identical to Web Audio.'},ensure_ascii=False,indent=2),encoding='utf-8')
