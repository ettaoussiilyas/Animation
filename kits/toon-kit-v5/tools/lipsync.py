#!/usr/bin/env python3
"""lipsync.py — per-frame mouth openness from the voiceover. usage: python3 tools/lipsync.py in/voice.wav [work/lip.js] [fps]
Writes `const LIP=[...]` (values 0..1, stepped for a cartoon feel). In story.js: kid({... talk:lipAt(f)}) or talk:LIP[f]."""
import sys,wave,numpy as np,json
fn=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else 'work/lip.js';fps=int(sys.argv[3]) if len(sys.argv)>3 else 30
w=wave.open(fn);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
if w.getnchannels()>1:x=x.reshape(-1,w.getnchannels()).mean(1)
n=int(round(len(x)/sr*fps));hop=sr/fps;e=np.zeros(n)
for i in range(n):
    a=int(i*hop);seg=x[a:a+int(hop*1.4)]
    e[i]=np.sqrt(np.mean(seg**2)+1e-12) if len(seg) else 0
db=20*np.log10(e+1e-9);hi=np.percentile(db[db>-55],92);lo=hi-26
v=np.clip((db-lo)/(hi-lo),0,1)
# smooth (fast attack, slower release) then quantise to 5 mouth shapes
o=np.zeros(n)
for i in range(n):o[i]=max(v[i],o[i-1]*.55) if i else v[i]
o=np.where(o<.12,0,o);q=np.round(o*4)/4
import os;os.makedirs(os.path.dirname(out) or '.',exist_ok=True)
open(out,'w').write('const LIP='+json.dumps([float(t) for t in q])+';\n');print('lip.js:',n,'frames')
