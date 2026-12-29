#!/usr/bin/env python3
"""timing.py — find speech segments in a voiceover and (optionally) map script phrases onto them.
usage: python3 tools/timing.py in/voice.wav [script.txt] [--out work] [--gap 0.12] [--group 0.5] [--fps 30]
 - prints every speech segment (seconds + frames) and the 'groups' (separated by pauses >= --group)
 - with a script: splits it into phrases (punctuation / new lines, [tags] and tashkeel removed) and assigns each phrase
   to consecutive segments by word-count proportion, snapped to the longest nearby pauses. REVIEW the table: Claude cannot hear audio.
 - writes work/segments.json and work/phrases.json
"""
import sys,re,json,subprocess,os,argparse
ap=argparse.ArgumentParser();ap.add_argument('voice');ap.add_argument('script',nargs='?');ap.add_argument('--out',default='work')
ap.add_argument('--gap',type=float,default=0.12);ap.add_argument('--group',type=float,default=0.5);ap.add_argument('--fps',type=int,default=30);ap.add_argument('--db',default='-38dB')
a=ap.parse_args();os.makedirs(a.out,exist_ok=True)
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',a.voice]).decode())
r=subprocess.run(['ffmpeg','-hide_banner','-i',a.voice,'-af',f'silencedetect=noise={a.db}:d={a.gap}','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',r)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',r)]
sil=list(zip(st,en+[dur]*(len(st)-len(en))))
segs=[];t=0.0
for s,e in sil:
    if s-t>0.05:segs.append([t,s])
    t=e
if dur-t>0.05:segs.append([t,dur])
F=lambda x:int(round(x*a.fps))
total=round(dur*a.fps)
print(f'duration {dur:.2f}s  TOTAL={total} frames @ {a.fps}fps\n')
print('# speech segments (gap before -> seconds -> frames)')
prev=0.0
for i,(s,e) in enumerate(segs):
    print(f'{i:2d}  gap {s-prev:4.2f}  {s:6.2f}-{e:6.2f}  f{F(s):4d}-{F(e):4d}  ({e-s:.2f}s)');prev=e
groups=[[segs[0][:]]]
for s in segs[1:]:
    (groups[-1].append(s[:]) if s[0]-groups[-1][-1][1]<a.group else groups.append([s[:]]))
print('\n# groups (pause >= %.2fs between groups)'%a.group)
for i,g in enumerate(groups):print(f'G{i:<2d} {g[0][0]:6.2f}-{g[-1][1]:6.2f}  f{F(g[0][0]):4d}-{F(g[-1][1]):4d}  segs={len(g)}')
json.dump({'duration':dur,'total':total,'segments':segs,'groups':[[g[0][0],g[-1][1]] for g in groups]},open(f'{a.out}/segments.json','w'),ensure_ascii=False,indent=1)
if a.script:
    txt=open(a.script,encoding='utf-8').read()
    txt=re.sub(r'\[[^\]]*\]','',txt);txt=re.sub(r'[ً-ْٰـ]','',txt)
    ph=[p.strip() for p in re.split(r'[\n\.،,؟\?!…:؛;]+',txt) if len(p.strip())>0]
    wc=[len(p.split()) for p in ph];W=sum(wc)
    sp=[e-s for s,e in segs];S=sum(sp);cum=[0]
    for x in sp:cum.append(cum[-1]+x)
    cuts=[0];cw=0
    for k,w in enumerate(wc[:-1]):
        cw+=w;target=cw/W*S
        best=min(range(cuts[-1]+1,len(segs)+1),key=lambda i:abs(cum[i]-target)-(0.15*(segs[i][0]-segs[i-1][1]) if 0<i<len(segs) else 0)) if cuts[-1]+1<=len(segs) else len(segs)
        cuts.append(min(best,len(segs)))
    cuts.append(len(segs))
    out=[];print('\n# phrase -> frames (proportional guess; check against what you hear/read)')
    for k,p in enumerate(ph):
        i0,i1=cuts[k],max(cuts[k+1],cuts[k]+1)
        if i0>=len(segs):i0=len(segs)-1;i1=len(segs)
        t0,t1=segs[i0][0],segs[min(i1,len(segs))-1][1]
        out.append({'k':k,'t0':round(t0,2),'t1':round(t1,2),'f0':F(t0),'f1':F(t1),'txt':p})
        print(f'{k:2d}  f{F(t0):4d}-{F(t1):4d}  ({wc[k]}w)  {p}')
    json.dump(out,open(f'{a.out}/phrases.json','w'),ensure_ascii=False,indent=1)
    exp=W/S
    print(f'\nwords {W} over {S:.1f}s of speech = {exp:.2f} w/s. If a late phrase has far too few seconds for its words, the recording differs from the script: ask for the exact text.')
