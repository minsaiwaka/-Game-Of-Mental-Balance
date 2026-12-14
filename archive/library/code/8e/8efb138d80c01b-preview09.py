from pathlib import Path
import json,base64,wave
import numpy as np
from PIL import Image
base=Path(r'C:/Users/USER/Documents/Codex/2026-10-19/zuo');work=base/'work';out=base/'outputs';root=out/'精神配平師-0.9'
data=json.loads((work/'physician09.json').read_text());frames=[]
for raw in data['frames']:
 im=Image.frombytes('RGBA',(128,160),base64.b64decode(raw)).convert('RGB').resize((384,480),Image.Resampling.NEAREST)
 im=im.convert('P',palette=Image.Palette.ADAPTIVE,colors=2);frames.append(im)
gif=out/'精神配平師-0.9-會診醫師變化預覽.gif';frames[0].save(gif,save_all=True,append_images=frames[1:],duration=data['step'],loop=0,optimize=True,disposal=1)
dest=root/'docs/screenshots/physician-morph.gif';dest.parent.mkdir(exist_ok=True,parents=True);dest.write_bytes(gif.read_bytes())
score=json.loads((work/'score09.json').read_text());rate=22050;length=int(score['duration']*rate);dry=np.zeros((length,2),np.float64);send=np.zeros_like(dry)
for v in score['voices']:
 a=max(0,int(v['start']*rate));b=min(length,int(v['end']*rate));t=np.arange(a,b)/rate;phase=t-v['start'];osc=np.sin(phase*2*np.pi*v['frequency'])
 if v['type']=='triangle':osc=2/np.pi*np.arcsin(osc)
 elif v['type']=='square':osc=np.sign(osc)
 env=np.full(t.shape,.0001);events=v['envelope']
 for i,e in enumerate(events):
  if e['type']=='set':env[t>=e['at']]=e['value']
  elif i:
   old=events[i-1];at=old['at'];end=e['at'];mask=(t>=at)&(t<=end);u=np.clip((t[mask]-at)/max(1e-8,end-at),0,1)
   env[mask]=old['value']*(e['value']/old['value'])**u if e['type']=='exponential' else old['value']+(e['value']-old['value'])*u
   env[t>end]=e['value']
 signal=osc*env;angle=(v['pan']+1)*np.pi/4;stereo=signal[:,None]*np.array([np.cos(angle),np.sin(angle)]);dry[a:b]+=stereo
 if v['echo']:send[a:b]+=stereo
def filt(x,cutoff,high=False):
 freqs=np.fft.rfftfreq(len(x),1/rate);response=1/np.sqrt(1+(freqs/cutoff)**4)
 if high:response=np.sqrt(np.maximum(0,1-response**2))
 return np.fft.irfft(np.fft.rfft(x,axis=0)*response[:,None],n=len(x),axis=0)
wet=filt(send,1250)
for n in range(1,11):
 d=int(1.43*n*rate)
 if d>=length:break
 dry[d:]+=wet[:-d]*(.55*.36*.43**(n-1))
far=filt(send,620,True);d=int(2.41*rate);dry[d:]+=far[:-d]*(.55*.17)
audio=filt(dry,1750);audio[:rate]*=np.linspace(0,1,rate)[:,None];audio[-int(3*rate):]*=np.linspace(1,0,int(3*rate))[:,None]
peak=float(np.max(np.abs(audio)));audio*=.72/max(peak,1e-9);assert np.all(np.isfinite(audio)) and np.max(np.abs(audio))<=.721
wav=out/'精神配平師-0.9-終夜BGM試聽60秒.wav'
with wave.open(str(wav),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(rate);w.writeframes(np.int16(audio*32767).tobytes())
report={'kind':'offline previews from production drawing and scheduled score events; not native recordings','faceFrames':80,'facePreviewSeconds':20.8,'scoreBpm':36,'scorePhraseSeconds':score['phraseSeconds'],'audioPreviewSeconds':60,'audioPeak':float(np.max(np.abs(audio))),'audioRMS':float(np.sqrt(np.mean(audio**2))),'gameMixNote':'preview peak-normalised; game music/rain/master levels remain user-controlled','art':gif.name,'audio':wav.name}
(out/'精神配平師-0.9-試聽與動畫預覽.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=True))
