#!/usr/bin/env python3
"""audio.py v3 — synthesise music + SFX + ambience stems from a cue file.   usage: python3 tools/audio.py in/voice.wav work/cues.json
cues.json (everything optional, old v2 files still work):
{ "music": {"style":"lofi","bpm":84,"stop":850,"key":0,"energy":0.8,"seed":3,"fade":1.2},
  "wipes": [144,276],                         # whoosh just before each transition centre
  "sfx":  { "pop":[2,34,"404-494/10"],        # frames, or "a-b/step" ranges
            "ting:1568":[494], "riser:1.2":[100], "sweep:300:900:0.4":[34], "pop@0.6":[95] },   # name:arg  @gain
  "amb":  { "wind":["0-200"], "birds":["0-400"], "sea":["100-300"] } }                          # ambience beds (frame ranges)
MUSIC (v4 default family, NOT childish): doc cine drama wonder history   | KIDS-ONLY styles: playful pentatonic upbeat (use only for children's topics) | others: pentatonic hijaz calm tense   (v2)  +  lofi epic playful mystery upbeat tech chaabi ambient news hiphop  | none
SFX names    : pop whoosh ting[:hz] thunk snap splat boom ping squelch drip sting click coin page stamp win sad sweep:f0:f1:dur   (v2)
               swoosh_up swoosh_down slide_up slide_down laser zap magic error buzzer shutter bell chime notify tick tock typing cash
               heartbeat riser[:sec] impact glitch applause bubble boing bounce whistle step door knock clink splash crackle gulp
               levelup fail tada alarm dingdong gong swish[:hz] counter[:n] rewind
AMB names    : wind rain sea birds crowd night fire city
Level rules are enforced later by mix.py (music -16 dB, sfx -6 dB vs voice, ambience lives inside the music stem) — never balance by hand."""
import sys,json,wave,os,numpy as np
from scipy.signal import lfilter,butter,sosfilt
SR=24000;fps=30
v=wave.open(sys.argv[1]);DUR=v.getnframes()/v.getframerate();cues=json.load(open(sys.argv[2]));N=int(SR*DUR)+SR//2;fr=lambda f:f/fps
rng=np.random.default_rng(7)
T=lambda n:np.arange(n)/SR
# ---------------- dsp helpers
def put(buf,t,x,g=1.0):
    i=int(t*SR)
    if i>=len(buf) or i<0:return
    x=x[:len(buf)-i];buf[i:i+len(x)]+=x*g
def env(n,a=.005,d=.1,p=2.0):
    t=T(n);return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d*p/2)
def adsr(n,a=.01,d=.1,s=.7,r=.1):
    na,nd,nr=int(a*SR),int(d*SR),int(r*SR);ns=max(0,n-na-nd-nr);e=np.concatenate([np.linspace(0,1,max(1,na)),np.linspace(1,s,max(1,nd)),np.full(ns,s),np.linspace(s,0,max(1,nr))]);return e[:n] if len(e)>=n else np.pad(e,(0,n-len(e)))
def sine(f,dur,a=.004,d=.1):
    n=int(dur*SR);f=np.broadcast_to(f,(n,)) if np.isscalar(f) else f;return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,a,d)
def sweep(f0,f1,dur,d=.1):
    n=int(dur*SR);return sine(np.linspace(f0,f1,n),dur,.003,d)
def lp(x,k):k=max(1,int(k));return np.convolve(x,np.ones(k)/k,'same')
def noise(dur):return rng.standard_normal(int(dur*SR))
def add(*xs):
    n=max(len(x) for x in xs);o=np.zeros(n)
    for x in xs:o[:len(x)]+=x
    return o
def LP(x,fc,o=2):return sosfilt(butter(o,min(fc,SR/2-100),'low',fs=SR,output='sos'),x)
def HP(x,fc,o=2):return sosfilt(butter(o,fc,'high',fs=SR,output='sos'),x)
def BP(x,f1,f2,o=2):return sosfilt(butter(o,[f1,min(f2,SR/2-100)],'band',fs=SR,output='sos'),x)
def pitch(x,r):n=int(len(x)/r);return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def sat(x,k=1.5):return np.tanh(x*k)/np.tanh(k)
def mtof(m):return 440.0*2**((np.asarray(m,float)-69)/12)
def reverb(x,wet=.25,size=1.0):
    """Schroeder reverb (4 combs + 2 allpass). Cheap, smooth."""
    if wet<=0:return x
    y=np.zeros(len(x))
    for d,g in ((1557,.80),(1617,.79),(1491,.78),(1422,.77)):
        d=int(d*size*SR/44100);a=np.zeros(d+1);a[0]=1;a[d]=-g;y+=lfilter([1.0],a,x)
    y/=4
    for d,g in ((225,.7),(556,.7)):
        d=int(d*SR/44100);b=np.zeros(d+1);b[0]=-g;b[d]=1;a=np.zeros(d+1);a[0]=1;a[d]=-g;y=lfilter(b,a,y)
    return x*(1-wet*.5)+y*wet*1.6
def echo(x,dly,fb=.35,mix=.3):
    d=int(dly*SR);a=np.zeros(d+1);a[0]=1;a[d]=-fb;return x+mix*lfilter([0,1.0],[1.0],lfilter([1.0],a,np.concatenate([np.zeros(1),x[:-1]])))*0+mix*lfilter([1.0],a,x)-mix*x
# ---------------- instruments
def pluck(f,dur=.8,bright=.5):
    n=int(dur*SR);p=int(SR/f);ex=rng.uniform(-1,1,p)*np.hanning(p) if p>4 else rng.uniform(-1,1,max(p,2))
    x=np.zeros(n);x[:len(ex)]=ex;a=np.zeros(p+2);a[0]=1;a[p]=-.5*.996;a[p+1]=-.5*.996
    y=lfilter([1.0],a,x);y=LP(y,1200+bright*5000);return y/(np.abs(y).max()+1e-9)*(1-.2*bright)
def marimba(f,dur=.5):n=int(dur*SR);t=T(n);return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*22)+.15*np.sin(2*np.pi*f*10*t)*np.exp(-t*40))
def bellf(f,dur=1.2):n=int(dur*SR);t=T(n);mod=np.sin(2*np.pi*f*3.5*t)*np.exp(-t*5)*2.2;return np.sin(2*np.pi*f*t+mod)*np.exp(-t*3.2)
def epiano(f,dur=.8):n=int(dur*SR);t=T(n);mod=np.sin(2*np.pi*f*t)*np.exp(-t*6)*1.2;return (np.sin(2*np.pi*f*t+mod)+.25*np.sin(2*np.pi*f*2*t))*np.exp(-t*2.6)
def saw(f,n,det=0.0):t=T(n);return 2*((f*(1+det)*t)%1)-1
def padn(f,dur,a=.5,r=.6):
    n=int(dur*SR);x=sum(saw(f,n,d)*.33 for d in (-.006,0,.006));x=LP(x,min(2200,f*5));return x*adsr(n,a,.2,.8,r)
def lead_synth(f,dur,kind='sq'):
    n=int(dur*SR);t=T(n);vib=1+.004*np.sin(2*np.pi*5.3*t)*np.minimum(1,t*3)
    if kind=='sq':w=np.sign(np.sin(2*np.pi*f*vib*t))*.5
    elif kind=='tri':w=2*np.abs(2*((f*vib*t)%1)-1)-1
    else:w=np.sin(2*np.pi*f*vib*t)+.3*np.sin(4*np.pi*f*vib*t)
    return LP(w,6000)*adsr(n,.01,.08,.7,.08)
def bassn(f,dur,kind='sub'):
    n=int(dur*SR);t=T(n)
    w=np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t) if kind=='sub' else LP(saw(f,n),600)
    return w*adsr(n,.004,.06,.8,.05)
def kick(p=1):n=int(.28*SR);t=T(n);f=48+110*np.exp(-t*28);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)*p+.15*HP(noise(.28),2000)*np.exp(-t*80)
def snare():n=int(.22*SR);t=T(n);return .7*BP(noise(.22),1500,7000)*np.exp(-t*20)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*22)
def hat(open_=0):n=int((.35 if open_ else .07)*SR);t=T(n);return HP(noise(n/SR),7000)*np.exp(-t*(14 if open_ else 70))*.5
def rim():n=int(.05*SR);t=T(n);return np.sin(2*np.pi*820*t)*np.exp(-t*90)*.6+HP(noise(.05),3000)*np.exp(-t*80)*.4
def dum():n=int(.3*SR);t=T(n);f=70+90*np.exp(-t*25);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)
def tek():n=int(.09*SR);t=T(n);return (BP(noise(.09),1800,6000)*.7+np.sin(2*np.pi*620*t)*.5)*np.exp(-t*45)
def ka():n=int(.07*SR);t=T(n);return (BP(noise(.07),1200,4500)*.5+np.sin(2*np.pi*480*t)*.3)*np.exp(-t*55)
def shaker():n=int(.1*SR);t=T(n);return BP(noise(.1),4500,10000)*np.sin(np.pi*np.linspace(0,1,n))*.35
def clapf():
    n=int(.25*SR);t=T(n);x=np.zeros(n)
    for o in (0,.012,.024):
        k=int(o*SR);m=BP(noise((n-k)/SR),900,3500)*np.exp(-T(n-k)*30);x[k:k+len(m)]+=m[:n-k]
    return x*.6
# ---------------- SFX
def whoosh(dur=.35):n=int(dur*SR);x=noise(dur);x=lp(x,6)-lp(x,60);return x*np.sin(np.pi*np.linspace(0,1,n))**1.5*1.2
def pop():return add(sweep(380,900,.09,.05)*.9,sweep(1200,1800,.03,.02)*.2)
def ting(f=1320):return add(sine(f,.6,.002,.25),.4*sine(f*2.01,.5,.002,.15))*.6
def thunk():return sweep(160,55,.18,.12)*1.1
def snap():x=noise(.05);x=x-lp(x,8);return x*np.exp(-T(len(x))/.012)*1.2
def splat():x=lp(noise(.22),10);return add(x*np.exp(-T(len(x))/.07)*1.6,sweep(200,70,.2,.1)*.6)
def boom():return add(sweep(110,40,.5,.3)*1.2,lp(noise(.35),30)*np.exp(-T(int(.35*SR))/.1)*.8)
def ping():return sine(1500,.08,.001,.05)*.5
def squelch():return sweep(520,140,.35,.2)*.7
def drip():return sweep(900,500,.08,.05)*.6
def sting():return add(*[sine(f,.9,.004,.4) for f in (523,659,784,1047)])*.35
def click():x=noise(.02);return (x-lp(x,4))*np.exp(-T(len(x))/.004)
def coinfx():return add(sine(1760,.25,.001,.12),np.pad(.8*sine(2349,.4,.001,.2),(int(.07*SR),0)))*.6
def page():x=lp(noise(.18),3)-lp(noise(.18),30);return x*np.sin(np.pi*np.linspace(0,1,len(x)))*1.4
def stamp():return add(sweep(220,70,.12,.08)*1.2,click()*.8)
def win():return add(*[np.pad(sine(f,.35,.004,.2),(int(i*.09*SR),0)) for i,f in enumerate((523,659,784,1047))])*.5
def sad():return add(sweep(392,311,.35,.3),np.pad(sweep(330,262,.5,.4),(int(.3*SR),0)))*.5
def swoosh_up():n=int(.45*SR);x=BP(noise(.45),300,4000)*np.linspace(.1,1,n)**2*np.sin(np.pi*np.linspace(.1,1,n));return x*1.4
def swoosh_down():return swoosh_up()[::-1]
def slide_up(d=.5):return sweep(300,1400,d,.4)*.5
def slide_down(d=.5):return sweep(1400,260,d,.4)*.5
def laser():return add(sweep(2400,300,.22,.15)*.7,sweep(1200,150,.22,.15)*.3)
def zap():x=sat(sweep(900,120,.18,.1)+.4*HP(noise(.18),3000)*np.exp(-T(int(.18*SR))*18),2);return x*.7
def magic(): 
    fs=[1047,1319,1568,1760,2093,2637];return add(*[np.pad(bellf(f,.6)*.35,(int(i*.055*SR),0)) for i,f in enumerate(fs)])
def error():return add(sine(220,.14,.002,.2),np.pad(sine(165,.22,.002,.3),(int(.15*SR),0)))*.9
def buzzer():n=int(.45*SR);return LP(saw(110,n),1800)*adsr(n,.005,.05,.9,.05)*.7
def shutter():return add(click()*1.0,np.pad(click()*.8,(int(.07*SR),0)))
def bell():return bellf(880,1.6)*.8
def chime():return add(bellf(1047,.9),np.pad(bellf(1568,1.0),(int(.12*SR),0)))*.6
def notify():return add(np.pad(sine(1175,.12,.002,.1),(0,0)),np.pad(sine(1568,.25,.002,.18),(int(.1*SR),0)))*.7
def tick():return click()*1.2
def tock():return add(sine(700,.05,.001,.03)*.8,click()*.5)
def typing():
    out=np.zeros(int(.6*SR))
    for i in range(7):put(out,i*.075+rng.uniform(0,.02),click()*rng.uniform(.5,1),1)
    return out
def cash():return add(click()*.8,np.pad(bellf(2093,.8)*.5,(int(.09*SR),0)),np.pad(bellf(2637,.8)*.4,(int(.16*SR),0)))
def heartbeat():
    o=np.zeros(int(.7*SR));put(o,0,sweep(70,40,.14,.1),1);put(o,.17,sweep(60,38,.14,.1),.7);return o
def riser(d=1.2):
    n=int(d*SR);t=np.linspace(0,1,n);x=BP(noise(d),400,9000)*t**2*.8;s=np.sin(2*np.pi*np.cumsum(180+1500*t**2)/SR)*t**2*.5;return (x+s)*(1-np.exp(-np.linspace(0,8,n)*0))
def impact():n=int(.9*SR);t=T(n);return add(sweep(90,30,.8,.4)*1.3,.7*LP(noise(.9),700)*np.exp(-t*7),click()*1.2)
def glitch():
    o=np.zeros(int(.35*SR))
    for i in range(9):
        f=rng.choice([300,500,800,1200,2000,3200]);put(o,i*.035,sat(sine(f,.03,.001,.03),3)*.6,1)
    return o
def applause():n=int(1.6*SR);x=HP(noise(1.6),1200)*(0.4+0.6*(rng.random(n)>.55));x=LP(x,9000)*np.sin(np.pi*np.linspace(0,1,n))**.6;return x*.5
def bubble():n=int(.18*SR);t=T(n);f=500+1500*t/.18;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*18)*.7
def boing():n=int(.5*SR);t=T(n);f=260+180*np.sin(2*np.pi*14*t)*np.exp(-t*7)-120*t;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*5)*.9
def bounce():
    o=np.zeros(int(1.0*SR));d=.28;g=1.0;tt=0
    while d>.04:put(o,tt,sweep(220,90,.07,.05)*g,1);tt+=d;d*=.68;g*=.7
    return o
def whistle():n=int(.5*SR);t=T(n);f=1700+500*np.sin(2*np.pi*3*t);return LP(np.sin(2*np.pi*np.cumsum(f)/SR)*adsr(n,.02,.05,.8,.1)*.5+.1*BP(noise(.5),1500,3500),4000)
def step():x=LP(noise(.08),500)*np.exp(-T(int(.08*SR))/.02);return x*1.5
def door():return add(sweep(180,60,.2,.15)*.9,LP(noise(.3),300)*np.exp(-T(int(.3*SR))/.09)*.8)
def knock():
    o=np.zeros(int(.5*SR))
    for i in range(3):put(o,i*.14,add(sine(180,.08,.001,.05),LP(noise(.05),900)*np.exp(-T(int(.05*SR))/.01)),1)
    return o
def clink():return add(bellf(3200,.5)*.5,bellf(4100,.4)*.3)
def splash():x=LP(noise(.5),2500)*np.exp(-T(int(.5*SR))/.12);return add(x*1.3,HP(noise(.3),4000)*np.exp(-T(int(.3*SR))/.05)*.4)
def crackle():
    n=int(.8*SR);o=np.zeros(n)
    for _ in range(40):put(o,rng.uniform(0,.75),click()*rng.uniform(.2,1),1)
    return LP(o,5000)
def gulp():n=int(.25*SR);t=T(n);f=300-120*np.sin(np.pi*t/.25);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)
def levelup():return add(*[np.pad(marimba(f,.4)*.9,(int(i*.07*SR),0)) for i,f in enumerate((523,659,784,1047,1319))])
def fail():
    o=np.zeros(int(1.4*SR))
    for i,(f,d) in enumerate(((311,.35),(293,.35),(277,.35),(233,.6))):put(o,i*.38,LP(saw(f,int(d*SR)),1500)*adsr(int(d*SR),.02,.05,.8,.1)*.6*(1+0.1*np.sin(T(int(d*SR))*40)),1)
    return o
def tada():return add(*[np.pad(sat(padn(f,.9,.01,.4),1.3)*.6,(int(i*.01*SR),0)) for i,f in enumerate((523,659,784,1047))],np.pad(applause()*.25,(int(.1*SR),0)))
def alarm():
    o=np.zeros(int(1.2*SR))
    for i in range(6):put(o,i*.2,sat(sine(1000 if i%2 else 1300,.17,.002,.2),2)*.6,1)
    return o
def dingdong():return add(bellf(988,1.0),np.pad(bellf(784,1.4),(int(.45*SR),0)))*.8
def gong():n=int(2.2*SR);t=T(n);return (np.sin(2*np.pi*110*t)+.6*np.sin(2*np.pi*176*t)+.5*np.sin(2*np.pi*249*t)+.3*np.sin(2*np.pi*331*t))*np.exp(-t*1.8)*.5
def swish(f=1):return sweep(800*f,2200*f,.12,.06)*.4+BP(noise(.12),1500,8000)*np.sin(np.pi*np.linspace(0,1,int(.12*SR)))*.6
def counterfx(n=8):
    o=np.zeros(int((n*.06+.1)*SR))
    for i in range(int(n)):put(o,i*.06,sine(900+i*60,.04,.001,.03),.8)
    return o
def rewind():n=int(.6*SR);f=np.linspace(2200,300,n);return sat(sine(f,.6,.01,1.5),2)*.4*np.sin(np.pi*np.linspace(0,1,n))+BP(noise(.6),800,6000)*.2
SFX={'pop':pop,'whoosh':whoosh,'thunk':thunk,'snap':snap,'splat':splat,'boom':boom,'ping':ping,'squelch':squelch,'drip':drip,'sting':sting,'click':click,'coin':coinfx,'page':page,'stamp':stamp,'win':win,'sad':sad,
 'swoosh_up':swoosh_up,'swoosh_down':swoosh_down,'laser':laser,'zap':zap,'magic':magic,'error':error,'buzzer':buzzer,'shutter':shutter,'bell':bell,'chime':chime,'notify':notify,'tick':tick,'tock':tock,'typing':typing,'cash':cash,'heartbeat':heartbeat,'impact':impact,'glitch':glitch,'applause':applause,'bubble':bubble,'boing':boing,'bounce':bounce,'whistle':whistle,'step':step,'door':door,'knock':knock,'clink':clink,'splash':splash,'crackle':crackle,'gulp':gulp,'levelup':levelup,'fail':fail,'tada':tada,'alarm':alarm,'dingdong':dingdong,'gong':gong}
def build(spec):
    g=1.0
    if '@' in spec:spec,gs=spec.split('@');g=float(gs)
    p=spec.split(':');n=p[0]
    if n=='ting':x=ting(float(p[1]) if len(p)>1 else 1320)
    elif n=='sweep':x=sweep(float(p[1]),float(p[2]),float(p[3]) if len(p)>3 else .3,.2)
    elif n=='riser':x=riser(float(p[1]) if len(p)>1 else 1.2)
    elif n=='slide_up':x=slide_up(float(p[1]) if len(p)>1 else .5)
    elif n=='slide_down':x=slide_down(float(p[1]) if len(p)>1 else .5)
    elif n=='swish':x=swish(float(p[1]) if len(p)>1 else 1)
    elif n=='counter':x=counterfx(float(p[1]) if len(p)>1 else 8)
    elif n=='rewind':x=rewind()
    else:x=SFX[n]()
    return x,g
def frames(v):
    out=[]
    for x in v:
        if isinstance(x,str):
            rg,st=(x.split('/')+['1'])[:2];a,b=[int(q) for q in rg.split('-')];out+=list(range(a,b,int(st)))
        else:out.append(int(x))
    return out
sfx=np.zeros(N)
for c in cues.get('wipes',[]):put(sfx,fr(c-7),whoosh(),.9)
for spec,vv in cues.get('sfx',{}).items():
    x,g=build(spec)
    for i,f in enumerate(frames(vv)):
        y=pitch(x,1+rng.uniform(-.035,.035)) if len(x)<int(.9*SR) and spec.split(':')[0] not in('ting','sweep','riser') else x   # tiny humanise so repeats don't machine-gun
        put(sfx,fr(f),HP(y,60,1) if len(y)>400 else y,g)
sfx=reverb(sfx,.10,.6)
# ---------------- music
M=cues.get('music',{});style=M.get('style','pentatonic');stop=fr(M['stop']) if M.get('stop') else 1e9;energy=M.get('energy',1.0);key=M.get('key',0);fade=M.get('fade',1.0)
mrng=np.random.default_rng(M.get('seed',3))
STY={ # bpm, progression (bars of midi chords), scale for lead, drums per 16 steps, bass, arp, lead, pad, reverb
 'lofi':dict(bpm=78,prog=[[57,60,64,67],[53,57,60,64],[55,59,62,65],[52,55,59,62]],scale=[69,72,74,76,79,81],kick='x.......x.x.....',snare='....x.......x...',hat='x.x.x.x.x.x.x.xx',swing=.18,bass='sub',inst='epiano',lead='epiano',pad=.5,rev=.28,lp=3800,enter=dict(drums=1,lead=2)),
 'epic':dict(bpm=96,prog=[[45,57,60,64],[41,53,57,60],[48,60,64,67],[43,55,59,62]],scale=[69,71,72,76,79,81],kick='x...x...x...x.x.',snare='........x.......',hat='................',swing=0,bass='saw',inst='padn',lead='tri',pad=1.0,rev=.4,lp=9000,enter=dict(drums=2,lead=3),perc='gong'),
 'playful':dict(bpm=124,prog=[[60,64,67],[65,69,72],[67,71,74],[60,64,67]],scale=[72,74,76,79,81,84],kick='x...x...x...x...',snare='....x.......x...',hat='..x...x...x...x.',swing=.1,bass='sub',inst='marimba',lead='marimba',pad=0,rev=.12,lp=9000,enter=dict(drums=0,lead=1)),
 'mystery':dict(bpm=70,prog=[[50,57,60,65],[49,56,60,64],[46,53,58,62],[48,55,59,63]],scale=[62,63,65,69,70,74],kick='x...............',snare='................',hat='....x.......x...',swing=0,bass='sub',inst='bell',lead='bell',pad=1.0,rev=.5,lp=4500,enter=dict(drums=2,lead=1)),
 'upbeat':dict(bpm=118,prog=[[60,64,67,71],[57,60,64,67],[65,69,72,76],[67,71,74,77]],scale=[72,74,76,79,81,84,88],kick='x...x...x...x...',snare='....x.......x...',hat='x.xxx.xxx.xxx.xx',swing=0,bass='saw',inst='pluck',lead='sq',pad=.3,rev=.15,lp=9000,enter=dict(drums=0,lead=2),clap=1),
 'tech':dict(bpm=110,prog=[[57,64,69],[53,60,65],[48,55,60],[55,62,67]],scale=[69,72,74,76,79,81],kick='x...x...x...x...',snare='........x.......',hat='x.x.x.x.x.x.x.xx',swing=0,bass='saw',inst='arp',lead='sq',pad=.4,rev=.2,lp=8000,enter=dict(drums=1,lead=2)),
 'chaabi':dict(bpm=100,prog=[[50,57,62],[50,57,62],[55,62,67],[50,57,62]],scale=[62,63,66,67,69,70,72,74],kick='',snare='',hat='',swing=0,bass='pluckbass',inst='pluck',lead='pluck',pad=0,rev=.2,lp=9000,enter=dict(drums=0,lead=1),darbuka='D.T.D.T.TD..T.D.'.replace('D','d').replace('T','t')),
 'ambient':dict(bpm=60,prog=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],scale=[72,76,79,81,84],kick='',snare='',hat='',swing=0,bass='sub',inst='padn',lead='bell',pad=1.0,rev=.6,lp=5000,enter=dict(drums=99,lead=2)),
 'news':dict(bpm=122,prog=[[57,60,64],[55,59,62],[53,57,60],[55,59,62]],scale=[69,72,76,81],kick='x...x...x...x...',snare='........x.......',hat='x.x.x.x.x.x.x.x.',swing=0,bass='saw',inst='arp',lead='sq',pad=.2,rev=.1,lp=8000,enter=dict(drums=0,lead=1)),
 'hiphop':dict(bpm=90,prog=[[57,60,64],[57,60,64],[53,57,60],[55,59,62]],scale=[69,72,74,76],kick='x.....x...x.....',snare='....x.......x...',hat='x.x.x.x.x.x.x.xx',swing=.12,bass='sub',inst='epiano',lead='bell',pad=.3,rev=.18,lp=7000,enter=dict(drums=0,lead=2)),
}

# ---------------- v4 cinematic instruments (non-childish music family: doc cine drama wonder history)
def piano(f,dur=1.8,soft=1.0):
    n=int(dur*SR);t=T(n);x=np.zeros(n)
    for h,a in enumerate((1,.5,.26,.12,.06,.03),1):x+=a*np.sin(2*np.pi*f*h*t*(1+.0003*h*h))*np.exp(-t*(1.6+h*1.3)/max(.5,dur/1.6*0+1))
    x*=np.minimum(1,t/.004);x=LP(x,min(5000,f*7)*soft+800);return x*.55
def strings(f,dur,a=.9,r=1.4):
    n=int(dur*SR);t=T(n);vib=1+.0035*np.sin(2*np.pi*5.1*t)*np.minimum(1,t*.8)
    x=sum(2*((f*vib*(1+d)*t)%1)-1 for d in (-.011,-.004,.004,.011))*.22
    x=LP(x,min(2600,f*5));return x*adsr(n,a,.3,.85,r)
def cello(f,dur):
    n=int(dur*SR);t=T(n);vib=1+.004*np.sin(2*np.pi*4.8*t)*np.minimum(1,t*2)
    x=LP(2*((f*vib*t)%1)-1,900)+.3*np.sin(2*np.pi*f*t);return x*adsr(n,.18,.2,.8,.5)*.7
def taiko(p=1.0):
    n=int(.9*SR);t=T(n);f=70+60*np.exp(-t*18);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.2)+.25*LP(noise(.9),400)*np.exp(-t*14);return x*p
def thump(p=1.0):
    n=int(.35*SR);t=T(n);f=60+40*np.exp(-t*30);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*11)*p
def harp(f,dur=1.4):
    n=int(dur*SR);t=T(n);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2*t)*np.exp(-t*5)+.2*np.sin(2*np.pi*f*3*t)*np.exp(-t*8))*np.exp(-t*3.2)*np.minimum(1,t/.003)*.6
def oud(f,dur=.9):
    n=int(dur*SR);t=T(n);x=np.zeros(n)
    for h,a in enumerate((1,.7,.45,.3,.18,.1),1):x+=a*np.sin(2*np.pi*f*h*t)*np.exp(-t*(3+h*2.2))
    x+=.25*LP(noise(dur),3000)*np.exp(-t*60);return x*.6
music=np.zeros(N);amb=np.zeros(N)
def inst_note(kind,m,dur,g=1.0):
    f=float(mtof(m+key))
    if kind=='epiano':x=epiano(f,min(dur*1.3,1.5))
    elif kind=='marimba':x=marimba(f,min(dur*1.2,.7))
    elif kind=='bell':x=bellf(f,min(dur*1.5,1.6))*.6
    elif kind=='pluck':x=pluck(f,min(dur*1.4,1.0))
    elif kind=='padn':x=padn(f,dur*1.1,.25,.5)
    elif kind=='sq':x=lead_synth(f,dur*.9,'sq')
    elif kind=='tri':x=lead_synth(f,dur,'tri')
    else:x=lead_synth(f,dur,'sine')
    return x*g
if style in STY:
    S=STY[style];bpm=M.get('bpm',S['bpm']);beat=60/bpm;st=beat/4;prog=S['prog'];sw=S.get('swing',0);en=S['enter'];bars=int(min(stop,DUR)/(st*16))+2
    for bar in range(bars):
        ch=prog[bar%len(prog)];t0=bar*16*st
        if t0>=min(stop,DUR):break
        # pad / chords
        if S['pad']>0:
            for m in ch:put(music,t0,padn(float(mtof(m+key-(12 if m>60 else 0))),16*st*1.05,.5,.8),.16*S['pad']*energy)
        # bass
        root=ch[0]-12
        for s,deg in ((0,0),(6,0),(8,0),(11,7)) if S['bass']!='pluckbass' else ((0,0),(4,0),(8,7),(12,0)):
            tt=t0+(s+(sw if s%2 else 0))*st
            if bar<1 and style!='ambient' and bar<en.get('drums',1)-1:continue
            nm=root+deg
            if S['bass']=='pluckbass':put(music,tt,pluck(float(mtof(nm+key+12)),.5,.4),.55)
            else:put(music,tt,bassn(float(mtof(nm+key)),st*3.2,'sub' if S['bass']=='sub' else 'saw'),.5*energy)
        # arp for 'arp' style or stylised pluck/epiano chords
        if S['inst'] in('arp','pluck') and bar>=en.get('lead',1)-1 and style not in('chaabi',):
            for s in range(16):
                if s%2==0 or style in('tech','news'):
                    m=ch[(s//(1 if style in('tech','news') else 2))%len(ch)]+12
                    put(music,t0+s*st,inst_note('pluck' if S['inst']=='pluck' else 'sq',m,st*1.6,.22 if S['inst']=='pluck' else .1)*(.8+.2*(s%4==0)),energy)
        elif S['inst'] in('epiano','marimba'):
            if bar>=0:
                for s in (0,6,10) if style!='playful' else (0,4,8,12):
                    for m in ch:put(music,t0+(s+(sw if s%2 else 0))*st,inst_note(S['inst'],m+12 if style!='lofi' else m,st*4,.17),energy)
        # drums
        if bar>=en.get('drums',1):
            for s,c in enumerate(S['kick']):
                if c=='x':put(music,t0+s*st,kick(),.8*energy)
            for s,c in enumerate(S['snare']):
                if c=='x':put(music,t0+s*st,snare()*(1.0),.55*energy)
            for s,c in enumerate(S['hat']):
                if c=='x':put(music,t0+(s+(sw if s%2 else 0))*st,hat(s%8==6 and style=='upbeat'),.5*energy*(.7 if s%2 else 1))
            if S.get('clap') and bar>=en['drums']+1:
                for s in (4,12):put(music,t0+s*st,clapf(),.5*energy)
            if S.get('darbuka') is not None and style=='chaabi':
                for s,c in enumerate(S['darbuka']):
                    put(music,t0+s*st,{'d':dum,'t':tek,'.':None}.get(c,lambda:ka())() if c!='.' else np.zeros(1),.7*energy)
                for s in range(0,16,2):put(music,t0+s*st,shaker(),.35*energy)
        if S.get('perc')=='gong' and bar%4==0:put(music,t0,gong(),.4)
        # lead melody: motif with rests, scale-wise random walk
        if bar>=en.get('lead',2):
            idx=int(mrng.integers(0,len(S['scale'])))
            for s in range(0,16,2 if style not in('ambient','mystery','epic') else 4):
                if mrng.random()<.62:
                    idx=int(np.clip(idx+mrng.integers(-2,3),0,len(S['scale'])-1))
                    m=S['scale'][idx]+(0 if style!='chaabi' else 0)
                    d=st*(2 if mrng.random()<.7 else 4)
                    put(music,t0+(s+(sw if s%2 else 0))*st,inst_note(S['lead'],m,d,.3),energy)
elif style in('doc','cine','drama','wonder','history'):
    CIN={'doc':dict(bpm=76,ch=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],arp=True,vox='piano'),
         'cine':dict(bpm=84,ch=[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],arp=False,vox='piano'),
         'drama':dict(bpm=66,ch=[[50,57,62],[50,57,62],[46,53,58],[49,56,61]],arp=False,vox='piano'),
         'wonder':dict(bpm=72,ch=[[50,54,57,61],[55,59,62,66],[52,56,59,63],[57,61,64,68]],arp=True,vox='harp'),
         'history':dict(bpm=88,ch=[[50,57,62],[50,57,62],[55,62,67],[50,57,62]],arp=True,vox='oud')}[style]
    bpm=M.get('bpm',CIN['bpm']);beat=60/bpm;bar_s=beat*4;t=0.0;bar=0;total=min(stop,DUR)
    while t<total:
        ch=CIN['ch'][bar%4];ramp=min(1.0,.35+bar*.08)*energy
        root=float(mtof(ch[0]-24+key))
        if style=='doc':
            for m in ch:put(music,t,strings(float(mtof(m-12+key)),bar_s*1.05,1.0,1.4),.2*ramp)
            put(music,t,cello(root,bar_s*.98),.5*ramp)
            for i in range(8):
                m=ch[[0,1,2,1,0,2,1,2][i]]+12*(1 if i%4 else 0)
                put(music,t+i*beat/2,piano(float(mtof(m+key)),1.3),(.5 if i%2==0 else .33)*(.55+.45*min(1,bar/2)))
        elif style=='cine':
            for m in ch:put(music,t,strings(float(mtof(m+key)),bar_s*1.1,1.6,1.6),.25*ramp)
            put(music,t,cello(root,bar_s),.55*ramp)
            put(music,t,piano(float(mtof(ch[2]+12+key)),2.4),.55);put(music,t+beat*2,piano(float(mtof(ch[1]+12+key)),2.0),.4)
            if bar>=2:put(music,t,taiko(.7*ramp),.55)
            if bar>=4 and bar%2==1:put(music,t+beat*3,taiko(.5),.35)
        elif style=='drama':
            put(music,t,cello(root,bar_s*1.02),.6*ramp);put(music,t,strings(float(mtof(ch[1]-12+key)),bar_s*1.05,1.8,1.6),.18*ramp)
            for k in range(4):put(music,t+k*beat,thump(.9),.38*ramp);put(music,t+k*beat+beat*.28,thump(.55),.24*ramp)
            if bar%2==1:put(music,t+beat*2.5,piano(float(mtof(ch[2]+24+key)),2.2,.6),.34)
            if bar%8==7:put(music,t+beat*2,riser(beat*2),.22)
        elif style=='wonder':
            for m in ch:put(music,t,strings(float(mtof(m+key)),bar_s*1.1,1.3,1.6),.2*ramp)
            put(music,t,cello(root+0*root,bar_s),.4*ramp)
            for i in range(8):
                m=ch[i%len(ch)]+12*(1+(i>3))
                put(music,t+i*beat/2,harp(float(mtof(m+key)),1.5),.42*(.6+.4*min(1,bar/2)))
            if bar%2==0:put(music,t+beat,bellf(float(mtof(ch[-1]+24+key)),1.8),.12)
        else: # history: oud ostinato + soft frame drum + string drone
            put(music,t,strings(float(mtof(ch[0]-12+key)),bar_s*1.05,1.2,1.4),.2*ramp);put(music,t,cello(root,bar_s),.45*ramp)
            sc=[62,63,66,67,69,70,72,74]
            for i in range(8):
                idx=[0,1,2,1,0,3,2,1][i]+(bar%2)*2
                put(music,t+i*beat/2,oud(float(mtof(sc[idx%len(sc)]+key)),.8),.4*(.8+.2*(i%4==0)))
            for k,(a,b) in enumerate(((0,'d'),(1.5,'t'),(2,'d'),(3,'t'))):put(music,t+a*beat,dum() if b=='d' else tek(),.32*ramp)
        t+=bar_s;bar+=1
elif style=='pentatonic':
    beat=60/M.get('bpm',112);bass=[65.4,65.4,87.3,98.0];lead=[523,587,659,784,659,587,523,392];t=0.0;k=0
    while t<stop and t<DUR:
        bar=int(t/(beat*4))%4;put(music,t,bassn(bass[bar],beat*.9),.9);put(music,t,kick() if k%2==0 else hat(),.8)
        if k>=4:put(music,t,lead_synth(lead[k%8],beat*.8,'sq'),.3)
        t+=beat;k+=1
elif style=='hijaz':
    beat=60/M.get('bpm',100);sc=[293.7,311.1,370.0,392.0,440.0,466.2,523.3,587.3];bass=[73.4,73.4,98.0,73.4];t=0.0;k=0;pat=[0,2,1,2,0,1,2,1];mel=[0,1,2,3,4,3,2,1,0,2,1,0,3,4,5,4];e=beat/2
    while t<stop and t<DUR:
        bar=int(t/(beat*4))%4
        if k%2==0:put(music,t,pluck(bass[bar]*2,beat*1.6,.3),.8)
        p=pat[k%8];put(music,t,dum() if p==0 else (tek() if p==1 else ka()),.8);put(music,t+e,tek(),.4)
        put(music,t,pluck(sc[mel[k%16]]*(2 if k%16>7 else 1),beat*.9,.6),.5)
        t+=beat;k+=1
elif style=='calm':
    beat=60/M.get('bpm',80);ch=[[261.6,329.6,392.0],[220.0,261.6,329.6],[174.6,220.0,261.6],[196.0,246.9,293.7]];t=0.0
    while t<stop and t<DUR:
        c=ch[int(t/(beat*4))%4]
        for f in c:put(music,t,padn(f,beat*4.2,.6,.8),.5)
        put(music,t+beat*2,bellf(c[2]*2,1.5),.12)
        t+=beat*4
elif style=='tense':
    beat=60/M.get('bpm',100);t=0.0;k=0
    while t<stop and t<DUR:
        put(music,t,bassn(55.0,beat*.9,'saw'),.8)
        if k%2:put(music,t,hat(),.8)
        if k%4==0:put(music,t,padn(233.1,beat*3.8,.3,.5),.25)
        if k%8==7:put(music,t,riser(beat),.2)
        t+=beat;k+=1
if style=='none':music[:]=0
# soft low-pass "air" + gentle glue per style, then reverb
if style in STY:music=LP(music,STY[style]['lp'],2);music=reverb(music,STY[style]['rev'],1.0)
elif style in('doc','cine','drama','wonder','history'):music=reverb(LP(music,7000,2),{'doc':.34,'cine':.42,'drama':.4,'wonder':.45,'history':.3}[style],1.2)
elif style!='none':music=reverb(music,.18,.8)
music=sat(music/(np.abs(music).max()+1e-9),1.2)*.6
# ---------------- ambience beds (live inside the music stem so mix.py keeps the ratio)
def bed(kind,n):
    d=n/SR;t=T(n)
    if kind=='wind':x=LP(noise(d),700)*(.6+.4*np.sin(2*np.pi*.17*t+1));x=LP(x,500+400*0)
    elif kind=='rain':x=HP(LP(noise(d),9000),1500)*.5
    elif kind=='sea':x=LP(noise(d),900)*(.5+.5*np.sin(2*np.pi*.12*t))**1.5*1.6
    elif kind=='birds':
        x=np.zeros(n)
        for _ in range(int(d*1.4)):put(x,rng.uniform(0,max(.1,d-.3)),sweep(rng.uniform(2200,3800),rng.uniform(3000,5200),.12,.05)*rng.uniform(.4,1),1)
    elif kind=='crowd':x=BP(noise(d),250,2500)*(.7+.3*np.sin(2*np.pi*.4*t))*.8
    elif kind=='night':
        x=np.zeros(n);k=0
        while k<d:put(x,k,sine(4600,.04,.001,.03)*.3,1);k+=.12+.02*rng.random()
        x=LP(x,6000)
    elif kind=='fire':x=LP(noise(d),400)*.4;x=x+np.concatenate([crackle() for _ in range(int(d/.8)+1)])[:n]*.5 if True else x
    elif kind=='city':x=LP(noise(d),400)*.8+BP(noise(d),600,1800)*.2
    else:x=np.zeros(n)
    x=x[:n] if len(x)>=n else np.pad(x,(0,n-len(x)));return x/(np.abs(x).max()+1e-9)
for kind,rgs in cues.get('amb',{}).items():
    for r in rgs:
        a,b=[int(q) for q in str(r).split('-')];i0=int(fr(a)*SR);i1=min(N,int(fr(b)*SR))
        if i1<=i0:continue
        x=bed(kind,i1-i0);fd=int(min(.6*SR,(i1-i0)/3));x[:fd]*=np.linspace(0,1,fd);x[-fd:]*=np.linspace(1,0,fd);amb[i0:i1]+=x
music=music+amb*.35
# fade out / stop
i=int(stop*SR) if stop<1e8 else N
if i<N:
    fd=int(min(fade,stop)*SR);i0=max(0,i-fd);music[i0:i]*=np.linspace(1,0,i-i0);music[i:]=0
def wr(fn,x):
    x=np.clip(x/(np.abs(x).max()+1e-9)*.9,-1,1);w=wave.open(fn,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
os.makedirs('work',exist_ok=True);wr('work/music.wav',music);wr('work/sfx.wav',sfx);print('stems ok  duration %.2fs  style=%s'%(DUR,style))
