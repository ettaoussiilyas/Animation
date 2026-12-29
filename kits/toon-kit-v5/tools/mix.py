import sys,wave,numpy as np
def rd(fn):
    w=wave.open(fn);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    if w.getnchannels()>1:x=x.reshape(-1,w.getnchannels()).mean(1)
    return x,sr
def grms(x,sr,gate=-45):
    b=int(.4*sr);bl=[x[i:i+b] for i in range(0,len(x)-b,b//2)];r=np.array([np.sqrt(np.mean(c**2)+1e-12) for c in bl])
    db=20*np.log10(r);m=db>gate;return float(np.sqrt(np.mean(r[m]**2)))
v,sr=rd(sys.argv[1]);m,_=rd(sys.argv[2]);s,_=rd(sys.argv[3]);n=len(v)
m=np.pad(m,(0,max(0,n-len(m))))[:n];s=np.pad(s,(0,max(0,n-len(s))))[:n]
rv=grms(v,sr)
NOVOICE=not (rv>=1e-4)
if NOVOICE:rv=.12   # no-voice video: use a nominal voice level so music/sfx still land at -16/-6 dB
m*=rv*10**(-16/20)/grms(m,sr);s*=rv*10**(-6/20)/grms(s,sr)
vpk=.6 if NOVOICE else np.abs(v).max();cap=.7*vpk;pk=np.abs(s).max()
if pk>cap:s*=cap/pk
mix=v+m+s;pkm=np.abs(mix).max()
if pkm>.95:mix*=.95/pkm
w=wave.open('work/mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes());w.close()
r=lambda x:20*np.log10(grms(x,sr)/rv)
print('music vs voice %.1f dB | sfx vs voice %.1f dB | sfx peak/voice peak %.2f'%(r(m),r(s),np.abs(s).max()/vpk))
