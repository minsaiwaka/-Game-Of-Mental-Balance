from pathlib import Path
import numpy as np,json,wave,zipfile
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo');rate=22050;files=[]
def curve(events,t,initial):
 out=np.full(t.shape,initial,dtype=float)
 for i,e in enumerate(events):
  if e['type']=='set':out[t>=e['at']]=e['value']
  elif i:
   old=events[i-1];mask=(t>=old['at'])&(t<=e['at']);u=np.clip((t[mask]-old['at'])/max(1e-8,e['at']-old['at']),0,1);out[mask]=old['value']*(e['value']/old['value'])**u if e['type']=='exponential' else old['value']+(e['value']-old['value'])*u;out[t>e['at']]=e['value']
 return out
def filt(x,cutoff):
 f=np.fft.rfftfreq(len(x),1/rate);response=1/np.sqrt(1+(f/cutoff)**4);return np.fft.irfft(np.fft.rfft(x,axis=0)*response[:,None],n=len(x),axis=0)
for track in json.loads((base/'work/ending-score091.json').read_text(encoding='utf-8')):
 length=round(track['duration']*rate);dry=np.zeros((length,2));send=np.zeros_like(dry)
 for v in track['voices']:
  a=max(0,int(v['start']*rate));b=min(length,int(v['end']*rate));t=np.arange(a,b)/rate
  if b<=a:continue
  freq=curve(v['frequencyEvents'],t,v['frequency']);phase=np.cumsum(freq)/rate*2*np.pi;osc=np.sin(phase)
  if v['type']=='triangle':osc=2/np.pi*np.arcsin(osc)
  elif v['type']=='square':osc=np.sign(osc)
  signal=osc*curve(v['envelope'],t,.0001);angle=(v['pan']+1)*np.pi/4;stereo=signal[:,None]*np.array([np.cos(angle),np.sin(angle)]);dry[a:b]+=stereo
  if v['echo']:send[a:b]+=stereo
 wet=filt(send,1250)
 for n in range(1,9):
  d=round(track['delay']*n*rate)
  if d>=length:break
  dry[d:]+=wet[:-d]*(.55*track['echo']*track['feedback']**(n-1))
 audio=filt(dry,track['cutoff']);audio[:rate]*=np.linspace(0,1,rate)[:,None];audio[-rate*3:]*=np.linspace(1,0,rate*3)[:,None];audio*=.72/max(1e-9,np.abs(audio).max());assert np.isfinite(audio).all()
 file=base/'outputs'/('精神配平師-0.9.1-'+track['name']+'試聽.wav')
 with wave.open(str(file),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(rate);w.writeframes((audio*32767).astype(np.int16).tobytes())
 files.append(file)
with zipfile.ZipFile(base/'outputs/精神配平師-0.9.1-結局音樂試聽.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for file in files:z.write(file,file.name)
print('Rendered3 offline36-second score previews; peak-normalised, not native recordings.')
