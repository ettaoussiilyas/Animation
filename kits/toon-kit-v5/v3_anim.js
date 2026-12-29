// v3_anim.js — easing pack, kinetic text, 14 transitions, camera helpers, character acting, FX, new stdFrame.
// Loaded after v3_props.js. Overrides camAt / drawWipes / stdFrame from v2 (old stories keep working).

// ---------- easing pack
const eio=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const eoQ=t=>1-Math.pow(1-clamp(t),5);
const ib=t=>{t=clamp(t);const s=1.70158;return t*t*((s+1)*t-s);};
const eoS=t=>Math.sin(clamp(t)*PI/2);
const eioS=t=>-(Math.cos(PI*clamp(t))-1)/2;
const lin=t=>clamp(t);
const EZ={lin,sm,eo,ei,eio,eoQ,ib,bo,el,bn,eoS,eioS};
const ezf=e=>typeof e==='function'?e:(EZ[e]||sm);
function tween(f,a,b,from,to,e=eio){return lerp(from,to,ezf(e)((f-a)/(b-a)));}
function stag(f,i,a,step=4,d=12,e=bo){return ezf(e)((f-a-i*step)/d);}     // staggered 0..1 for the i-th item
function pulse(f,a,d=14,amp=.15){const t=(f-a)/d;return t<0||t>1?1:1+Math.sin(t*PI)*amp;}   // quick scale pulse
function shake2(f,a,d=14,amp=10){const t=f-a;return t<0||t>d?{x:0,y:0}:{x:Math.sin(t*2.9)*amp*(1-t/d),y:Math.cos(t*3.7)*amp*.7*(1-t/d)};}
function breathe(f,sp=.08,amp=.03,ph=0){return 1+Math.sin(f*sp+ph)*amp;}
function fadeA(f,a,b){return clamp((f-a)/(b-a));}                         // 0..1 alpha ramp
function fadeBlack(f,a,b,col='#000'){const t=1-clamp((f-a)/(b-a));if(t<=0)return;ctx.fillStyle=col;ctx.globalAlpha=t;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}

// ---------- camera: per-key easing (e:'eio'|'lin'|'eoQ'|'bo'|...) — camAt override
function camAt(f){let i=0;while(i<CAM.length-1&&CAM[i+1].f<=f)i++;const a=CAM[i],b=CAM[i+1];if(!b||b.cut)return {...a};
  const t=ezf(b.e||'sm')((f-a.f)/(b.f-a.f));return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),r:lerp(a.r,b.r,t)};}
// quick CAM builder: camK([[f,x,y,z,r,'ease'|'cut'],...])
function camK(rows){return rows.map(r=>({f:r[0],x:r[1]??540,y:r[2]??960,z:r[3]??1,r:r[4]??0,...(r[5]==='cut'?{cut:1}:r[5]?{e:r[5]}:{})}));}

// ---------- kinetic text -------------------------------------------------
// words pop in one after another (RTL order), each with spring + tiny rotation. hl = index of word to colour.
function wordsIn(f,words,f0,step,x,y,o={}){const {size=84,col=C.white,hlCol=C.yellow,hl=[],stroke=12,gap=26,rot=0}=o;
  const ws=words.map(w=>tw(w,size)),tot=ws.reduce((a,b)=>a+b,0)+gap*(words.length-1);let cx=x+tot/2;
  words.forEach((w,i)=>{const t=(f-f0-i*step)/10;const wd=ws[i];cx-=wd/2;if(t>0){const k=bo(t),r=(1-clamp(t))*.25*(i%2?1:-1)+rot;T(w,cx,y+(1-clamp(t))*40,size,(Array.isArray(hl)?hl.includes(i):hl===i)?hlCol:col,{stroke,sc:Math.max(.01,k),rot:r});}cx-=wd/2+gap;});}
// reveal text with a wipe (typewriter feel, Arabic-safe: clip reveal right→left)
function typeText(f,txt,f0,cps,x,y,o={}){const {size=72,col=C.white,stroke=10,cursor=true}=o;const w=tw(txt,size),n=txt.length,t=clamp((f-f0)*cps/30/n);if(f<f0)return;
  ctx.save();ctx.beginPath();ctx.rect(x+w/2-w*t-6,y-size,w*t+12,size*2);ctx.clip();T(txt,x,y,size,col,{stroke});ctx.restore();if(cursor&&t<1&&(f%12<7)){const cx=x+w/2-w*t;ctx.fillStyle=o.curCol||C.yellow;ctx.fillRect(cx-4,y-size*.5,8,size);}}
// wavy words (idle emphasis)
function waveText(txt,x,y,f,size=80,col=C.white,o={}){const ws=txt.split(' '),gap=o.gap||24,wd=ws.map(w=>tw(w,size)),tot=wd.reduce((a,b)=>a+b,0)+gap*(ws.length-1);let cx=x+tot/2;ws.forEach((w,i)=>{cx-=wd[i]/2;T(w,cx,y+Math.sin(f*.2+i*.9)*(o.amp||12),size,col,{stroke:o.stroke??10,rot:Math.sin(f*.2+i)*.03});cx-=wd[i]/2+gap;});}
function shakeText(txt,x,y,f,size=90,col=C.juice,amp=6){T(txt,x+Math.sin(f*2.7)*amp,y+Math.cos(f*3.3)*amp,size,col,{stroke:12,rot:Math.sin(f*1.9)*.03});}
// hand-drawn highlighter stroke that draws on from right to left
function marker(f,x,y,w,f0,f1,col='rgba(255,210,63,.85)',h=44){const t=eo(pr(f,f0,f1));if(t<=0)return;ctx.save();ctx.lineCap='round';ctx.strokeStyle=col;ctx.lineWidth=h;ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2-w*t,y+Math.sin(t*6)*3);ctx.stroke();ctx.restore();}
function underline(f,x,y,w,f0,f1,col=C.juice,lw=12){const t=eo(pr(f,f0,f1));if(t<=0)return;ctx.save();ctx.lineCap='round';for(const [c,ww] of [[C.ink,lw+8],[col,lw]]){ctx.strokeStyle=c;ctx.lineWidth=ww;ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.quadraticCurveTo(x,y+14,x+w/2-w*t,y);ctx.stroke();}ctx.restore();}
// big title card with colour band: titleCard(f,'عنوان','عنوان فرعي',f0,f1,{y})
function titleCard(f,txt,sub,f0,f1,o={}){if(f<f0||f>=f1)return;const y=o.y??760,inn=eoQ(pr(f,f0,f0+14)),out=1-eio(pr(f,f1-8,f1));const k=inn*out;ctx.save();ctx.globalAlpha=clamp(k*1.4);ctx.translate(0,(1-inn)*80);
  const w=Math.max(tw(txt,o.size||110)+120,520);ctx.fillStyle='rgba(29,33,64,.22)';ctx.fillRect(W/2-w/2+8,y-100+10,w,200);ctx.fillStyle=o.col||C.juice;ctx.fillRect(W/2-w/2,y-100,w,200);ctx.lineWidth=8;ctx.strokeStyle=C.ink;ctx.strokeRect(W/2-w/2,y-100,w,200);
  T(txt,W/2,y-8,o.size||110,C.white,{stroke:14});if(sub)T(sub,W/2,y+148,o.subSize||54,o.subCol||C.white,{stroke:8});ctx.restore();}
// lower third: label bar sliding from the right edge
function lowerThird(f,txt,f0,f1,o={}){if(f<f0||f>=f1)return;const y=o.y??1560,inn=eoQ(pr(f,f0,f0+12)),out=eio(pr(f,f1-8,f1));const x=lerp(W+400,0,inn)+out*W;const w=Math.max(tw(txt,56)+120,420);ctx.save();ctx.translate(x,0);ctx.fillStyle=C.ink;ctx.fillRect(W-w-60,y-44,w+60,100);ctx.fillStyle=o.col||C.yellow;ctx.fillRect(W-w-60,y-44,16,100);T(txt,W-w/2-44,y+6,56,C.white);ctx.restore();}
// comic burst ("بوم!" / "واو!")
function comicBurst(txt,x,y,sc=1,rot=-.08,col=C.yellow,tc=C.juice){if(sc<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);ctx.beginPath();const n=14;for(let i=0;i<n*2;i++){const a=i/(n*2)*PI*2,r=i%2?150:230;ctx.lineTo(Math.cos(a)*r*1.1,Math.sin(a)*r*.8);}ctx.closePath();shape(col,9);T(txt,0,8,110,tc,{stroke:14,rot:.05});ctx.restore();}
// karaoke captions: items=[{t:'كلمة',f:startFrame},...]; shows groups of n words, current word highlighted
function captionWords(f,items,o={}){const {n=3,y=1560,size=74,col=C.white,hlCol=C.yellow}=o;let idx=-1;for(let i=0;i<items.length;i++)if(items[i].f<=f)idx=i;if(idx<0)return;const g=Math.floor(idx/n),grp=items.slice(g*n,g*n+n);
  const gap=24,ws=grp.map(w=>tw(w.t,size)),tot=ws.reduce((a,b)=>a+b,0)+gap*(grp.length-1);const pad=40;ctx.fillStyle='rgba(29,33,64,.78)';ctx.beginPath();ctx.roundRect(W/2-tot/2-pad,y-size*.8,tot+pad*2,size*1.6,36);ctx.fill();
  let cx=W/2+tot/2;grp.forEach((w,i)=>{const act=g*n+i===idx;cx-=ws[i]/2;T(w.t,cx,y+(act?-4:0),size*(act?1.08:1),act?hlCol:col,{});cx-=ws[i]/2+gap;});}
function exMark(x,y,s=1,f=0,col=C.juice){T('!',x,y+Math.sin(f*.4)*6,230*s,col,{stroke:16});}
function dizzy(x,y,f,n=4,r=70){for(let i=0;i<n;i++){const a=f*.15+i/n*PI*2;starShape(x+Math.cos(a)*r,y+Math.sin(a)*r*.4,14,C.yellow,a);}}
function sweatDrop(x,y,f){const t=(f*.05)%1;ctx.globalAlpha=1-t;dropProp(x,y+t*40,.25);ctx.globalAlpha=1;}

// ---------- transitions: WIPES:[{c:centerFrame,col,type,d}] — 17 types ----------
const WIPE_TYPES=['slant','iris','slide','zig','blinds','flash','circle','curtain','door','diamond','stripes','radial','ink','glitch','spin','pixel','zoom'];
function drawWipes(f){for(const w of (typeof WIPES!=='undefined'?WIPES:[])){const d=w.d||4,a=w.c-d,b=w.c+d;if(f<a||f>b)continue;const t=(f-a)/(2*d),k=1-Math.abs(2*t-1),col=w.col||'#fff',ty=w.type||'slant';ctx.save();ctx.fillStyle=col;ctx.strokeStyle=C.ink;ctx.lineWidth=10;
  if(ty==='iris'){const r=1500*Math.abs(t-.5)*2;ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(W/2,H/2,r,0,7);ctx.fill('evenodd');if(r>10){ctx.beginPath();ctx.arc(W/2,H/2,r,0,7);ctx.stroke();}}
  else if(ty==='slide'){const x=lerp(W+40,-W-40,t);ctx.fillRect(x,0,W+40,H);ctx.fillStyle=C.ink;ctx.fillRect(x-10,0,10,H);}
  else if(ty==='zig'){const x=lerp(W+300,-300,t);ctx.beginPath();ctx.moveTo(x,0);for(let y=0;y<=H;y+=120)ctx.lineTo(x+((y/120)%2?80:0),y);ctx.lineTo(x+W+600,H);ctx.lineTo(x+W+600,0);ctx.closePath();ctx.fill();}
  else if(ty==='blinds'){const n=12,hh=H/n;for(let i=0;i<n;i++)ctx.fillRect(0,i*hh,W,hh*k+1);}
  else if(ty==='flash'){ctx.globalAlpha=k;ctx.fillRect(0,0,W,H);}
  else if(ty==='circle'){const r=1400*k;ctx.beginPath();ctx.arc(W/2,H/2,r,0,7);ctx.fill();ctx.stroke();}
  else if(ty==='curtain'){ctx.fillRect(0,0,W/2*k+2,H);ctx.fillRect(W-W/2*k-2,0,W/2*k+2,H);ctx.fillStyle=C.ink;ctx.fillRect(W/2*k,0,8,H);ctx.fillRect(W-W/2*k-8,0,8,H);}
  else if(ty==='door'){ctx.fillRect(0,0,W,H/2*k+2);ctx.fillRect(0,H-H/2*k-2,W,H/2*k+2);ctx.fillStyle=C.ink;ctx.fillRect(0,H/2*k,W,8);ctx.fillRect(0,H-H/2*k-8,W,8);}
  else if(ty==='diamond'){const r=1700*k;ctx.beginPath();ctx.moveTo(W/2,H/2-r);ctx.lineTo(W/2+r,H/2);ctx.lineTo(W/2,H/2+r);ctx.lineTo(W/2-r,H/2);ctx.closePath();ctx.fill();ctx.stroke();}
  else if(ty==='stripes'){const n=9,ww=W/n;for(let i=0;i<n;i++){const kk=clamp(k*1.8-i*.1);ctx.fillRect(i*ww,i%2?0:H-H*kk,ww+1,H*kk);}}
  else if(ty==='radial'){ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.arc(W/2,H/2,2200,-PI/2,-PI/2+PI*2*(t<.5?t*2:1),false);ctx.closePath();if(t<.5)ctx.fill();else{ctx.beginPath();ctx.rect(0,0,W,H);ctx.moveTo(W/2,H/2);ctx.arc(W/2,H/2,2200,-PI/2,-PI/2+PI*2*((t-.5)*2),false);ctx.closePath();ctx.fill('evenodd');}}
  else if(ty==='ink'){for(const [px,py,rr_] of [[.2,.2,1],[.8,.3,1.1],[.5,.55,1.3],[.25,.85,1],[.8,.85,1.1]]){ctx.beginPath();ctx.arc(W*px,H*py,900*k*rr_,0,7);ctx.fill();}}
  else if(ty==='glitch'){ctx.globalAlpha=Math.min(1,k*1.4);for(let i=0;i<14;i++){const y=rnd(i+f)*H,hh=30+rnd(i+9+f)*120,dx=(rnd(i+f*3)-.5)*260;ctx.fillStyle=['#ff2d75','#2df0ff',col][i%3];ctx.fillRect(dx,y,W,hh*k*1.3);}}
  else if(ty==='spin'){ctx.translate(W/2,H/2);ctx.rotate(k*PI);const r=1500*k;ctx.fillRect(-r,-r,2*r,2*r);ctx.strokeRect(-r,-r,2*r,2*r);}
  else if(ty==='pixel'){const n=10,bw=W/n,bh=H/(n*1.77|0);const rows=Math.ceil(H/bh);for(let j=0;j<rows;j++)for(let i=0;i<n;i++)if(rnd(i*13+j*7)<k*1.15)ctx.fillRect(i*bw,j*bh,bw+1,bh+1);}
  else if(ty==='zoom'){ctx.globalAlpha=k;ctx.fillRect(0,0,W,H);ctx.globalAlpha=k*.9;ctx.strokeStyle=C.white;ctx.lineWidth=14;for(let i=0;i<18;i++){const a=i/18*PI*2+.2,r0=120+(1-k)*400,r1=r0+500;ctx.beginPath();ctx.moveTo(W/2+Math.cos(a)*r0,H/2+Math.sin(a)*r0);ctx.lineTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1);ctx.stroke();}}
  else{const Lm=lerp(1280,-1880,t);ctx.beginPath();ctx.moveTo(Lm+200,0);ctx.lineTo(Lm+W+600,0);ctx.lineTo(Lm+W+400,H);ctx.lineTo(Lm,H);ctx.closePath();ctx.fill();ctx.strokeStyle=C.ink;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(Lm+200,0);ctx.lineTo(Lm,H);ctx.stroke();}
  ctx.restore();}}

// ---------- character acting: kidA wraps kid() with entrances, exits, acts, auto lip-sync ----------
// kidA({x,y,s,f,...kid options, enter:{from:-250,f0:10,f1:50}, exit:{to:1400,f0:200,f1:240}, appear:f0, act:'hop'|'nod'|'shake'|'bow'|'celebrate'|'shiver'|'fall'|'think'|'wave', a0:startFrame, rot, dy})
function kidA(o){const f=o.f||0;let {x,y=1100,s=1.8,act=null,a0=0,rot=o.rot||0,dy=o.dy||0,face=o.face||1}=o;const q={...o};let sq=o.sq||1,tilt=o.tilt||0;
  if(q.talk===undefined&&!o.silent)q.talk=(typeof LIP!=='undefined'&&LIP[f]!==undefined)?LIP[f]:0;
  if(o.enter){const e=o.enter,t=eio((f-e.f0)/(e.f1-e.f0));const nx=lerp(e.from,x,t);if(f<e.f1&&f>=e.f0-1){q.walk=f*.55;face=nx<x?1:-1;if(e.from>x)face=-1;}if(f<e.f0)x=e.from;else x=nx;}
  if(o.exit){const e=o.exit,t=eio((f-e.f0)/(e.f1-e.f0));if(f>=e.f0){x=lerp(x,e.to,t);if(f<e.f1){q.walk=f*.55;face=e.to>o.x?1:-1;}}}
  let sc=s;if(o.appear!==undefined){const t=(f-o.appear)/12;if(t<=0)return {L:[x,y],R:[x,y],head:[x,y]};sc=s*bo(t);}
  const t=f-a0;
  if(act==='hop'||act==='jump'){const h=hop(f,a0,18,130);dy+=h.dy;sq*=h.sq;}
  else if(act==='celebrate'){const h=hop(f,a0+((f-a0)%22<0?0:Math.floor((f-a0)/22)*22),20,70);dy+=h.dy;sq*=h.sq;q.L=q.L||'cheer';q.R=q.R||'cheer';q.expr=q.expr||'laugh';}
  else if(act==='nod'){tilt+=Math.sin(t*.55)*.12*(t>0&&t<30?1-t/30:0);}
  else if(act==='shake'){tilt+=Math.sin(t*.9)*.18*(t>0&&t<32?1-t/32:0);}
  else if(act==='bow'){tilt+=Math.sin(clamp(t/26)*PI)*.45;sq*=1-Math.sin(clamp(t/26)*PI)*.06;}
  else if(act==='shiver'){x+=Math.sin(f*2.8)*5;}
  else if(act==='fall'){rot+=eoQ(t/18)*1.45;dy+=eoQ(t/18)*40;}
  else if(act==='think'){q.R=q.R||'think';q.expr=q.expr||'think';q.look=q.look??Math.sin(f*.05);}
  else if(act==='wave'){q.L=q.L||'wave';}
  ctx.save();if(rot){ctx.translate(x,y);ctx.rotate(rot);ctx.translate(-x,-y);}
  const r=kid({...q,x,y:y+dy,s:sc,face,sq,tilt});ctx.restore();return r;}
// speech/thought bubble that pops in: say(f,'نص',f0,f1,x,y,tx,ty)
function say(f,txt,f0,f1,x,y,tx,ty,o={}){if(f<f0||f>=f1)return;const out=f>f1-4?clamp((f1-f)/4):1;const w=Math.max(260,tw(txt,o.size||56)+90);bubble(x,y,w,(o.size||56)*1.9,tx,ty,{...o,txt,sc:popIn(f,f0,10)*out});}

// ---------- extra FX ----------
function shockwave(x,y,t,col=C.white,r=420){if(t<=0||t>=1)return;ctx.save();ctx.globalAlpha=(1-t)*.9;ctx.strokeStyle=col;ctx.lineWidth=26*(1-t)+4;ctx.beginPath();ctx.arc(x,y,eo(t)*r,0,7);ctx.stroke();ctx.restore();}
function sparks(x,y,t,n=14,col=C.yellow,r=240){if(t<=0||t>=1)return;ctx.save();ctx.globalAlpha=1-t;ctx.fillStyle=col;for(let i=0;i<n;i++){const a=i/n*PI*2+rnd(i)*.6,d=eo(t)*r*(.5+rnd(i+4)*.6);ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d+t*t*60,(1-t)*(6+rnd(i+9)*8),0,7);ctx.fill();}ctx.restore();}
function starsBurst(x,y,t,n=8,r=260){if(t<=0||t>=1)return;for(let i=0;i<n;i++){const a=i/n*PI*2+.3,d=eo(t)*r;ctx.save();ctx.globalAlpha=1-t;starShape(x+Math.cos(a)*d,y+Math.sin(a)*d,(1-t*.6)*22,i%2?C.yellow:C.white,t*6);ctx.restore();}}
function fireflies(f,n=18,col='#fff3a0'){for(let i=0;i<n;i++){const x=rnd(i)*1100+Math.sin(f*.02+i)*60,y=300+rnd(i+3)*1300+Math.cos(f*.025+i*2)*50,a=.4+.6*Math.abs(Math.sin(f*.05+i));glowDisc(x,y,8,col,2);ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();ctx.globalAlpha=1;}}
function dustMotes(f,n=26,col='rgba(255,255,255,.55)'){ctx.fillStyle=col;for(let i=0;i<n;i++){const x=(rnd(i)*1300+f*(.2+rnd(i+1)*.5))%1300-100,y=(rnd(i+7)*2100-f*(.15+rnd(i+2)*.35)+4000)%2100-100,r=2+rnd(i+2)*4;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}}
function embers(f,n=24){for(let i=0;i<n;i++){const t=((f*(.012+rnd(i)*.01)+rnd(i+3))%1),x=rnd(i+9)*1100+Math.sin(f*.05+i)*40,y=1900-t*1500;ctx.globalAlpha=1-t;ctx.fillStyle=['#ffb347','#ff6a3d','#ffe27a'][i%3];ctx.beginPath();ctx.arc(x,y,3+rnd(i)*5,0,7);ctx.fill();}ctx.globalAlpha=1;}
function lightning(f,f0,col='#fff'){const t=f-f0;if(t<0||t>9)return;ctx.save();ctx.globalAlpha=t%4<2?.35:.12;ctx.fillStyle=col;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.strokeStyle=col;ctx.lineWidth=14;ctx.lineJoin='round';ctx.beginPath();let x=300+rnd(f0)*500,y=-20;ctx.moveTo(x,y);while(y<900){x+=(rnd(y+f0)-.5)*160;y+=90;ctx.lineTo(x,y);}ctx.stroke();ctx.restore();}
function vignette(a=.28,col='#1d2140'){const g=ctx.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,col);ctx.save();ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();}
function spotlight(x,y,r,a=.55){ctx.save();ctx.fillStyle=`rgba(10,8,30,${a})`;ctx.beginPath();ctx.rect(-1500,-500,4000,3000);ctx.arc(x,y,r,0,7);ctx.fill('evenodd');ctx.restore();}
function shine(x,y,w,h,f,f0,d=24){const t=(f-f0)/d;if(t<0||t>1)return;ctx.save();ctx.beginPath();ctx.rect(x-w/2,y-h/2,w,h);ctx.clip();ctx.fillStyle='rgba(255,255,255,.55)';ctx.translate(x-w/2+t*(w+160)-80,y);ctx.rotate(.4);ctx.fillRect(-26,-h,52,h*2);ctx.restore();}
function ripple(x,y,f,n=3,r=200,col='rgba(255,255,255,.8)'){for(let i=0;i<n;i++){const t=((f*.025+i/n)%1);ctx.save();ctx.globalAlpha=1-t;ctx.strokeStyle=col;ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(x,y,t*r,t*r*.3,0,0,7);ctx.stroke();ctx.restore();}}
function coinsFly(f,f0,x0,y0,x1,y1,n=8,d=34){for(let i=0;i<n;i++){const t=(f-f0-i*3)/d;if(t<=0||t>=1)continue;const e=eio(t);coin(lerp(x0,x1,e)+Math.sin(i*2)*60*Math.sin(t*PI),lerp(y0,y1,e)-Math.sin(t*PI)*160,24,f*.3+i);}}
function motionTrail(x,y,len,f,col='rgba(255,255,255,.7)',n=5){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=9;ctx.lineCap='round';for(let i=0;i<n;i++){const yy=y-60+i*30,l=len*(.5+rnd(i+Math.floor(f/2))*.6);ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x-l,yy);ctx.stroke();}ctx.restore();}
function glitchFx(f,a,d=8,amp=30){const t=f-a;if(t<0||t>d)return;const src=cv;for(let i=0;i<7;i++){const y=Math.floor(rnd(i+f*3)*H),hh=20+Math.floor(rnd(i+9+f)*140),dx=(rnd(i+f*5)-.5)*2*amp;ctx.drawImage(src,0,y,W,hh,dx,y,W,hh);}}
function scanlines(a=.06){ctx.save();ctx.fillStyle=`rgba(0,0,0,${a})`;for(let y=0;y<H;y+=6)ctx.fillRect(0,y,W,2);ctx.restore();}

// ---------- stdFrame v3: sky -> camera -> scene -> ambient -> vignette -> wipes
// options via 3rd arg: {drift:0 to disable, vig:.22, ambient:'dust'|'fireflies'|'embers'|'snow'|'none', scan:0, fade:[inFrames,outFrames,total]}
function stdFrame(f,sceneFn,o={}){
  const sk=skyAt(f);cam=camAt(f);
  for(const k of (typeof KICKS!=='undefined'?KICKS:[])){const d=f-k.f;if(d>=0&&d<14){const e=Math.exp(-d/4)*k.a;cam.x+=Math.sin(d*2.3)*e;cam.y+=Math.cos(d*2.9)*e*.8;cam.r+=Math.sin(d*2)*e*.05;}}
  if(o.drift!==0){cam.x+=Math.sin(f*.031)*3;cam.y+=Math.cos(f*.027)*2;}
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,sk.t);g.addColorStop(1,sk.b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(cam.r*PI/180);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
  sceneFn(f,sk);ctx.restore();
  const amb=o.ambient||(typeof AMBIENT!=='undefined'?AMBIENT:'none');
  if(amb==='dust')dustMotes(f);else if(amb==='fireflies')fireflies(f);else if(amb==='embers')embers(f);else if(amb==='snow')snowFx(f,50);
  if(typeof overlay==='function')overlay(f);
  vignette(o.vig??(typeof VIG!=='undefined'?VIG:.22));
  if(o.scan)scanlines(o.scan);
  drawWipes(f);
  if(o.fade){const [fi,fo,tot]=o.fade;if(fi)fadeBlack(f,0,fi,'#000');if(fo&&tot){const t=clamp((f-(tot-fo))/fo);if(t>0){ctx.fillStyle='#000';ctx.globalAlpha=t;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}}}
}
