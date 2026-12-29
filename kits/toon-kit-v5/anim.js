// anim.js — easing, tracks, text UI, transitions, standard frame loop. Load after toon2d.js.
// ---- easing / animation helpers
const ei=t=>{t=clamp(t);return t*t*t;};                                   // ease-in
const el=t=>{t=clamp(t);if(t===0||t===1)return t;return Math.pow(2,-10*t)*Math.sin((t*10-.75)*(2*PI/3))+1;}; // elastic-out
const bn=t=>{t=clamp(t);const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d){t-=1.5/d;return n*t*t+.75;}if(t<2.5/d){t-=2.25/d;return n*t*t+.9375;}t-=2.625/d;return n*t*t+.984375;}; // bounce-out
const spring=(f,a,k=.16,w=.75)=>f<a?0:1-Math.exp(-k*(f-a))*Math.cos(w*(f-a));   // 0 -> 1 with overshoot wobble
const popIn=(f,a,d=10)=>bo(pr(f,a,a+d));                                   // 0 -> 1 with back-out (use as scale)
const sqz=(f,a,amp=.22)=>f<a?1:1+amp*Math.exp(-(f-a)/5)*Math.cos((f-a)*.9); // squash & stretch pulse (use as kid sq)
const wob=(f,sp,amp,ph=0)=>Math.sin(f*sp+ph)*amp;
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);                  // Arabic-Indic digits
// keyframe track: track([{f:0,v:0},{f:30,v:1,e:eo}], f)  -> value (e = ease of the segment ending at that key)
function track(keys,f){if(f<=keys[0].f)return keys[0].v;for(let i=1;i<keys.length;i++){if(f<=keys[i].f){const a=keys[i-1],b=keys[i];return lerp(a.v,b.v,(b.e||sm)((f-a.f)/(b.f-a.f)));}}return keys[keys.length-1].v;}
// arc jump: returns {y offset (negative = up), sq} for a hop starting at frame a lasting d frames
function hop(f,a,d=18,h=120){const t=pr(f,a,a+d);if(t<=0||t>=1)return {dy:0,sq:1};return {dy:-Math.sin(t*PI)*h,sq:1+Math.sin(t*PI)*.12-(t<.12||t>.88?.1:0)};}

// ---- text UI (all Arabic strings drawn whole with T(); keep 1-6 words)
function tw(str,size){ctx.save();ctx.font=`bold ${size}px ${ARFONT}`;const w=ctx.measureText(str).width;ctx.restore();return w;}
function card(txt,x,y,o={}){const {size=64,sc=1,rot=0,fill=C.cream,tc=C.ink,pad=46,minW=240}=o;const w=Math.max(minW,tw(txt,size)+pad*2),h=size*1.7;
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);const k=Math.max(.001,sc);ctx.scale(k,k);rr(-w/2+6,-h/2+9,w,h,28);ctx.fillStyle='rgba(29,33,64,.22)';ctx.fill();
  shp(()=>rr(-w/2,-h/2,w,h,28),fill,8,{dark:.08,dx:-6,dy:-8});T(txt,0,6,size,tc);ctx.restore();return w;}
// capt(f,'نص',f0,f1,{x,y,size}) — caption card popping in at f0 and out at f1 (one per spoken idea)
function capt(f,txt,f0,f1,o={}){if(f<f0||f>=f1)return;const out=f>f1-4?clamp((f1-f)/4):1;card(txt,o.x??540,o.y??500,{...o,sc:popIn(f,f0,10)*out});}
function badge(n,x,y,sc=1,col=C.juice){ctx.save();ctx.translate(x,y);const k=Math.max(.001,sc);ctx.scale(k,k);ctx.beginPath();ctx.arc(0,0,72,0,7);shp(()=>{ctx.beginPath();ctx.arc(0,0,72,0,7);},col,8);T(ar(n),0,6,100,C.white,{stroke:10});ctx.restore();}
// speech bubble with tail pointing at (tx,ty)
function bubble(x,y,w,h,tx,ty,o={}){const {fill=C.white,sc=1}=o;ctx.save();ctx.translate(x,y);const k=Math.max(.001,sc);ctx.scale(k,k);const lx=tx-x,ly=ty-y;
  const pf=()=>{rr(-w/2,-h/2,w,h,h*.4);};pf();ctx.fillStyle=fill;ctx.fill();
  ctx.beginPath();ctx.moveTo(-26,h/2-6);ctx.lineTo(lx,ly);ctx.lineTo(26,h/2-6);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  ctx.lineWidth=8;ctx.strokeStyle=C.ink;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-26,h/2);ctx.lineTo(lx,ly);ctx.lineTo(26,h/2);ctx.stroke();
  pf();ctx.stroke();ctx.fillStyle=fill;ctx.fillRect(-24,h/2-10,48,12);
  if(o.txt)T(o.txt,0,4,o.size||52,C.ink);ctx.restore();}
function arrow(x1,y1,x2,y2,col=C.juice,w=22){const a=Math.atan2(y2-y1,x2-x1),hl=w*2.2;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(const [c,ww] of [[C.ink,w+14],[col,w]]){ctx.strokeStyle=c;ctx.lineWidth=ww;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.moveTo(x2-Math.cos(a-.5)*hl,y2-Math.sin(a-.5)*hl);ctx.lineTo(x2,y2);ctx.lineTo(x2-Math.cos(a+.5)*hl,y2-Math.sin(a+.5)*hl);ctx.stroke();}ctx.restore();}
function checkMark(x,y,s=1,col=C.teal){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';for(const [c,w] of [[C.ink,34],[col,20]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-38,2);ctx.lineTo(-10,30);ctx.lineTo(40,-30);ctx.stroke();}ctx.restore();}
function xMark(x,y,s=1,col=C.juice){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap='round';for(const [c,w] of [[C.ink,34],[col,20]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-34,-34);ctx.lineTo(34,34);ctx.moveTo(34,-34);ctx.lineTo(-34,34);ctx.stroke();}ctx.restore();}
function qMark(x,y,s=1,f=0,col=C.yellow){T('؟',x,y,260*s,col,{stroke:18,rot:Math.sin(f*.2)*.08});}
function heartShape(x,y,s=1,col=C.juice){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,22);ctx.bezierCurveTo(-60,-14,-30,-56,0,-24);ctx.bezierCurveTo(30,-56,60,-14,0,22);shape(col,6);ctx.restore();}
function starShape(x,y,r,col=C.yellow,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();for(let i=0;i<10;i++){const rr_=i%2?r*.48:r,a=-PI/2+i*PI/5;ctx.lineTo(Math.cos(a)*rr_,Math.sin(a)*rr_);}ctx.closePath();shape(col,Math.max(4,r*.1));ctx.restore();}

// ---- transitions. WIPES items: {c:centerFrame, col:'#fff', type:'slant'|'iris'|'slide'|'zig'|'blinds'|'flash'}
function drawWipes(f){for(const w of (typeof WIPES!=='undefined'?WIPES:[])){const a=w.c-4,b=w.c+4;if(f<a||f>b)continue;const t=(f-a)/8,col=w.col||'#fff',ty=w.type||'slant';ctx.save();ctx.fillStyle=col;
  if(ty==='iris'){const r=1500*Math.abs(t-.5)*2;ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(W/2,H/2,r,0,7);ctx.fill('evenodd');if(r>10){ctx.beginPath();ctx.arc(W/2,H/2,r,0,7);ctx.lineWidth=10;ctx.strokeStyle=C.ink;ctx.stroke();}}
  else if(ty==='slide'){const x=lerp(W+40,-W-40,t);ctx.fillRect(x,0,W+40,H);ctx.fillStyle=C.ink;ctx.fillRect(x-10,0,10,H);}
  else if(ty==='zig'){const x=lerp(W+300,-300,t);ctx.beginPath();ctx.moveTo(x,0);for(let y=0;y<=H;y+=120)ctx.lineTo(x+((y/120)%2?80:0),y);ctx.lineTo(x+W+600,H);ctx.lineTo(x+W+600,0);ctx.closePath();ctx.fill();}
  else if(ty==='blinds'){const k=1-Math.abs(t-.5)*2,n=12,hh=H/n;for(let i=0;i<n;i++)ctx.fillRect(0,i*hh,W,hh*k+1);}
  else if(ty==='flash'){ctx.globalAlpha=1-Math.abs(t-.5)*2;ctx.fillRect(0,0,W,H);}
  else{const Lm=lerp(1280,-1880,t);ctx.beginPath();ctx.moveTo(Lm+200,0);ctx.lineTo(Lm+W+600,0);ctx.lineTo(Lm+W+400,H);ctx.lineTo(Lm,H);ctx.closePath();ctx.fill();ctx.strokeStyle=C.ink;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(Lm+200,0);ctx.lineTo(Lm,H);ctx.stroke();}
  ctx.restore();}}

// ---- standard frame: sky gradient -> camera (SKY/CAM/KICKS globals) -> scene(f) -> wipes
let cam={x:540,y:960,z:1,r:0};
function stdFrame(f,sceneFn,o={}){
  const sk=skyAt(f);cam=camAt(f);
  for(const k of (typeof KICKS!=='undefined'?KICKS:[])){const d=f-k.f;if(d>=0&&d<14){const e=Math.exp(-d/4)*k.a;cam.x+=Math.sin(d*2.3)*e;cam.y+=Math.cos(d*2.9)*e*.8;cam.r+=Math.sin(d*2)*e*.05;}}
  if(o.drift!==0){cam.x+=Math.sin(f*.031)*3;cam.y+=Math.cos(f*.027)*2;}
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,sk.t);g.addColorStop(1,sk.b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(cam.r*PI/180);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
  sceneFn(f,sk);ctx.restore();
  drawWipes(f);
  if(typeof overlay==='function')overlay(f);   // optional: story-level full-screen overlay (flash, vignette…)
}
