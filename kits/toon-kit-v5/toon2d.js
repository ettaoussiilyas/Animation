// toon2d.js — flat 2D cartoon graphics kit (canvas). Load BEFORE story.js.
// Story file must define globals: SKY (keys), CAM (keys), KICKS, WIPES, night(f), and call drawFrame(f).
const W=1080,H=1920,PI=Math.PI;
const ARFONT='"Lalezar","Cairo","Noto Kufi Arabic","Noto Sans Arabic","DejaVu Sans"';
const C={ink:'#1d2140',cream:'#fff3d6',white:'#ffffff',juice:'#ff4f79',wood:'#d08a4a',woodD:'#a96a33',
  teal:'#25b8a8',yellow:'#ffd23f',navy:'#3a4a8f',skin:'#f2b985',hair:'#5b3a29',glass:'#dff4ff'};
const cv=document.getElementById('c');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const sm=t=>{t=clamp(t);return t*t*t*(t*(6*t-15)+10);};
const eo=t=>1-Math.pow(1-clamp(t),3);
const bo=t=>{t=clamp(t);const s=1.70158;return 1+(s+1)*Math.pow(t-1,3)+s*Math.pow(t-1,2);};
const pr=(f,a,b)=>clamp((f-a)/(b-a));
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mixc=(a,b,t)=>{const A=hx(a),B=hx(b);t=clamp(t);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};

// ---------- helpers
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function shape(fill,lw=7){if(fill){ctx.fillStyle=fill;ctx.fill();}if(lw){ctx.lineWidth=lw;ctx.strokeStyle=C.ink;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}}
function limb(x1,y1,x2,y2,wo,wi,col){ctx.lineCap='round';ctx.strokeStyle=C.ink;ctx.lineWidth=wo;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=wi;ctx.stroke();}
function T(s,x,y,size,color=C.ink,o={}){ctx.save();ctx.translate(x,y);ctx.rotate(o.rot||0);ctx.scale(o.sc||1,o.sc||1);
  ctx.font=`bold ${size}px ${ARFONT}`;ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
  if(o.stroke){ctx.lineWidth=o.stroke;ctx.strokeStyle=C.ink;ctx.lineJoin='round';ctx.strokeText(s,0,0);}
  ctx.fillStyle=color;ctx.fillText(s,0,0);ctx.restore();}
function sparkle(x,y,r,col,rot=0){if(r<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();
  const p=[[0,-r],[.25,-.25],[1,0],[.25,.25],[0,1],[-.25,.25],[-1,0],[-.25,-.25]];
  p.forEach((q,i)=>{const X=q[0]*(i%2?r:(i==0||i==4?1:r)),Y=q[1];});
  ctx.moveTo(0,-r);ctx.lineTo(r*.25,-r*.25);ctx.lineTo(r,0);ctx.lineTo(r*.25,r*.25);ctx.lineTo(0,r);ctx.lineTo(-r*.25,r*.25);ctx.lineTo(-r,0);ctx.lineTo(-r*.25,-r*.25);ctx.closePath();
  ctx.fillStyle=col;ctx.fill();ctx.restore();}
function burst(x,y,t,n,r0,r1,col,lw=9){if(t<=0||t>=1)return;ctx.save();ctx.globalAlpha=1-t;ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';
  for(let i=0;i<n;i++){const a=i/n*PI*2+0.3;const a0=r0+(r1-r0)*eo(t)*0.55,a1=r0+(r1-r0)*eo(t);ctx.beginPath();ctx.moveTo(x+Math.cos(a)*a0,y+Math.sin(a)*a0);ctx.lineTo(x+Math.cos(a)*a1,y+Math.sin(a)*a1);ctx.stroke();}ctx.restore();}
function puff(x,y,t,sc=1,col=C.cream){if(t<=0||t>=1)return;ctx.save();ctx.globalAlpha=1-t;ctx.fillStyle=col;
  for(let i=0;i<5;i++){const a=PI+ i/4*PI;const d=eo(t)*70*sc;ctx.beginPath();ctx.arc(x+Math.cos(a)*d*1.2,y+Math.sin(a)*d*0.5-10,(22-t*10)*sc,0,7);ctx.fill();}ctx.restore();}
function coin(x,y,r,rot){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.ellipse(0,0,Math.max(3,r*Math.abs(Math.cos(rot))),r,0,0,7);shape(C.yellow,5);
  ctx.beginPath();ctx.ellipse(0,0,Math.max(2,r*.55*Math.abs(Math.cos(rot))),r*.55,0,0,7);ctx.strokeStyle='#e0a800';ctx.lineWidth=4;ctx.stroke();ctx.restore();}


// ---------- generic engines (read globals SKY / CAM from story.js)
function skyAt(f){let i=0;while(i<SKY.length-1&&SKY[i+1].f<=f)i++;const a=SKY[i],b=SKY[i+1];if(!b)return a;const t=sm((f-a.f)/(b.f-a.f));return {t:mixc(a.t,b.t,t),b:mixc(a.b,b.b,t)};}
function camAt(f){let i=0;while(i<CAM.length-1&&CAM[i+1].f<=f)i++;const a=CAM[i],b=CAM[i+1];if(!b||b.cut)return {...a};const t=sm((f-a.f)/(b.f-a.f));
 return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t),r:lerp(a.r,b.r,t)};}

// ---------- scene pieces
function hills(f,sk,cam){
  const far=mixc(sk.b,C.ink,.22),near=mixc(sk.b,C.ink,.38);
  const lay=(p,col,base,A,k,ph)=>{ctx.save();ctx.translate(cam.x*(1-p),cam.y*(1-p));ctx.beginPath();ctx.moveTo(-1400,1500);
    for(let x=-1400;x<=2600;x+=40)ctx.lineTo(x,base+A*Math.sin(x*k+ph)+A*.5*Math.sin(x*k*2.7+ph*2));ctx.lineTo(2600,1500);ctx.closePath();shape(col,0);ctx.restore();};
  lay(.4,far,1090,70,.0042,1);lay(.7,near,1170,48,.0065,3);
}
function floorAndFence(f,sk){
  // fence
  for(let x=-900;x<2000;x+=76){rr(x,1160,44,100,[22,22,4,4]);shape(C.cream,6);}
  ctx.fillStyle=C.cream;rr(-900,1195,3000,22,6);shape(C.cream,6);
  // floor
  ctx.fillStyle=C.wood;ctx.fillRect(-1400,1250,4000,1400);
  ctx.fillStyle=C.ink;ctx.fillRect(-1400,1244,4000,9);
  ctx.strokeStyle='rgba(29,33,64,.28)';ctx.lineWidth=4;
  for(let k=1;k<12;k++){ctx.beginPath();ctx.moveTo(-1400,1250+k*85);ctx.lineTo(2600,1250+k*85);ctx.stroke();}
  for(let k=0;k<12;k++)for(let x=-1400+((k%2)*130);x<2600;x+=260){ctx.beginPath();ctx.moveTo(x,1250+k*85);ctx.lineTo(x,1250+(k+1)*85);ctx.stroke();}
}
function table(){
  ctx.fillStyle=C.woodD;rr(352,1196,26,118,6);shape(C.woodD,6);rr(702,1196,26,118,6);shape(C.woodD,6);
  rr(318,1166,444,34,12);shape(C.wood,7);ctx.strokeStyle='rgba(29,33,64,.3)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(350,1182);ctx.lineTo(560,1182);ctx.moveTo(620,1182);ctx.lineTo(730,1182);ctx.stroke();
}
function cup(x,y,o){
  const {level=.85,col=C.juice,frost=0,tilt=.1,stick=true,f=0}=o;
  const bw=56,tw=76,h=150;
  // stick behind liquid? draw glass back
  ctx.beginPath();ctx.moveTo(x-bw,y);ctx.lineTo(x+bw,y);ctx.lineTo(x+tw,y-h);ctx.lineTo(x-tw,y-h);ctx.closePath();shape(C.glass,0);
  if(level>0){const lh=h*level*.92;const wl=bw+(tw-bw)*(lh/h);
    const surf=Math.sin(f*.2)*2;
    ctx.beginPath();ctx.moveTo(x-bw,y);ctx.lineTo(x+bw,y);ctx.lineTo(x+wl,y-lh+surf);ctx.lineTo(x-wl,y-lh-surf);ctx.closePath();ctx.fillStyle=col;ctx.fill();
    if(frost>0){const fh=lh*frost;const wf=bw+(tw-bw)*(fh/h);ctx.beginPath();ctx.moveTo(x-bw,y);ctx.lineTo(x+bw,y);ctx.lineTo(x+wf,y-fh);ctx.lineTo(x-wf,y-fh);ctx.closePath();
      ctx.fillStyle=mixc(C.juice,'#ffffff',.55);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=5;ctx.lineCap='round';
      for(let i=0;i<5;i++){const yy=y-fh*(0.15+i*.17);ctx.beginPath();ctx.moveTo(x-30+i*6,yy);ctx.lineTo(x-14+i*6,yy-14);ctx.stroke();}
      if(frost>=1){ctx.beginPath();ctx.moveTo(x-5,y-8);ctx.lineTo(x+8,y-fh*.5);ctx.lineTo(x-4,y-fh*.8);ctx.strokeStyle='rgba(29,33,64,.25)';ctx.lineWidth=3;ctx.stroke();}}
  }
  if(stick){ctx.save();ctx.translate(x,y-12);ctx.rotate(tilt);rr(-11,-232,22,240,10);shape(C.wood,6);ctx.restore();}
  ctx.beginPath();ctx.moveTo(x-bw,y);ctx.lineTo(x+bw,y);ctx.lineTo(x+tw,y-h);ctx.lineTo(x-tw,y-h);ctx.closePath();shape(null,7);
  ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x-tw+16,y-h+18);ctx.lineTo(x-bw+14,y-26);ctx.stroke();
}
function pop(x,y,rot,s,bite=0,col=C.juice){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);
  rr(-12,-4,24,100,10);shape(C.wood,6);
  const top=-150;ctx.beginPath();ctx.moveTo(-48,0);ctx.lineTo(-48,top+48);ctx.arc(0,top+48,48,PI,PI*2-(bite>0?0.9:0));
  if(bite>0){const by=top+48-Math.sin(.9)*0+0;ctx.lineTo(30,top+34);ctx.arc(26,top+44,16,-1.2,1.2);ctx.lineTo(48,top+86);}
  ctx.lineTo(48,0);ctx.closePath();shape(col,7);
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-26,-16);ctx.lineTo(-26,top+60);ctx.stroke();
  ctx.restore();
}
function thermo(x,y,L,col){ctx.save();rr(x-20,y-130,40,230,20);shape(C.white,7);ctx.beginPath();ctx.arc(x,y+104,34,0,7);shape(col,7);
  rr(x-9,y+98-L*200,18,L*200+8,9);ctx.fillStyle=col;ctx.fill();
  ctx.strokeStyle=C.ink;ctx.lineWidth=4;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(x+20,y-100+i*40);ctx.lineTo(x+36,y-100+i*40);ctx.stroke();}
  ctx.beginPath();ctx.arc(x,y+104,34,0,7);ctx.lineWidth=7;ctx.stroke();ctx.restore();}
function cloud(x,y,s,f){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();[[-70,0,50],[-20,-30,62],[40,-14,56],[82,8,40]].forEach(c=>{ctx.moveTo(c[0]+c[2],c[1]);ctx.arc(c[0],c[1],c[2],0,7);});
  ctx.lineWidth=16;ctx.strokeStyle=C.ink;ctx.lineJoin='round';ctx.stroke();ctx.fillStyle='#4f5878';ctx.fill();
  ctx.strokeStyle='#bfe0ff';ctx.lineWidth=7;ctx.lineCap='round';for(let i=0;i<6;i++){const dx=-80+i*32;const dy=((f*9+i*47)%130);ctx.beginPath();ctx.moveTo(dx,50+dy);ctx.lineTo(dx-6,66+dy);ctx.stroke();}ctx.restore();}
function cart(x,y,f){ctx.save();ctx.translate(x,y);
  rr(-8,-420,16,340,6);shape(C.woodD,6);
  for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(0,-400);ctx.arc(0,-400,190,PI+i*PI/6,PI+(i+1)*PI/6);ctx.closePath();shape(i%2?C.cream:C.juice,6);}
  rr(-160,-190,320,140,18);shape(C.cream,7);rr(-160,-120,320,24,0);ctx.fillStyle=C.teal;ctx.fill();
  T('بوبسيكل',0,-150,50,C.ink);
  ctx.beginPath();ctx.arc(-100,-32,34,0,7);shape(C.cream,7);ctx.beginPath();ctx.arc(100,-32,34,0,7);shape(C.cream,7);
  ctx.restore();}

// ---------- character v2 -------------------------------------------------
// Flat cel look: uniform ink outline + one hard-edged shade crescent. Still 100 % 2D.
function shp(pf,fill,lw=7,o={}){const {dark=.15,dx=-9,dy=-11}=o;
  pf();ctx.fillStyle=fill;ctx.fill();
  if(dark>0){ctx.save();pf();ctx.clip();ctx.fillStyle=mixc(fill,C.ink,dark);ctx.fillRect(-3000,-3000,6000,6000);ctx.translate(dx,dy);pf();ctx.fillStyle=fill;ctx.fill();ctx.restore();}
  if(lw){pf();ctx.lineWidth=lw;ctx.strokeStyle=C.ink;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}}
const ARMPOSE={wave:f=>({a:142+Math.sin(f*.5)*24}),cheer:f=>({a:158+Math.sin(f*.4)*6}),point:()=>({a:92}),stop:()=>({a:104}),hip:()=>({a:38}),shrug:f=>({a:62+Math.sin(f*.25)*4}),hold:()=>({a:64}),down:()=>({a:10}),think:()=>({a:128})};
const lipAt=f=>(typeof LIP!=='undefined'&&LIP[f]!==undefined)?LIP[f]:null;
// kid({x,y,s,f,face,expr,talk,hairStyle,hat,beard,glasses,outfit,skin,jacket,pants,hair,shoes,L,R,walk,run,sq,tilt,look,tears,sweat,age,seed})
//  expr: neutral happy laugh shock worry smug proud sad angry wink think love sleepy cry
//  hairStyle: cap bald spiky long bun curly ponytail afro fringe
//  hat: turban fez crown top cap hijab pith kufi beanie   (hatCol optional)
//  beard: full mustache goatee   outfit: shirt suit robe dress   L/R: {a:deg} | {t:[wx,wy]} | 'wave'|'cheer'|'point'|'stop'|'hip'|'shrug'|'hold'|'think'|'down'
//  talk: 0..1 mouth opening (pass lipAt(f) for lip-sync)
function kid(o){
  const {x,y,s=1.8,f=0,seed=0,jacket=C.teal,pants=C.navy,hair=C.hair,skin=C.skin,face=1,expr='neutral',walk=0,run=0,sq=1,tilt=0,suit=false,pockets=0,look=0,sweat=0,tears=0,
    talk=null,hairStyle='cap',beard=null,beardCol=null,hat=null,hatCol=null,glasses=false,outfit=suit?'suit':'shirt',shoes=C.cream,age=0,blush=1,cape=null}=o;
  let L=o.L||{a:12},R=o.R||{a:12};
  const rs=v=>typeof v==='string'?(ARMPOSE[v]?ARMPOSE[v](f):{a:12}):v;
  const walking=walk||run;
  if(walking&&!o.L)L={a:12+Math.sin(walk+PI)*34};
  if(walking&&!o.R)R={a:12+Math.sin(walk)*34};
  L=rs(L);R=rs(R);
  const out={};
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(29,33,64,.22)';ctx.beginPath();ctx.ellipse(0,4,76*s,15*s,0,0,7);ctx.fill();
  const idle=Math.sin(f*.13+seed*2)*.018;
  const hop=walking?Math.abs(Math.sin(walk))*(run?14:7):0;
  ctx.scale(face*s*(1-(sq-1)*.6-idle*.5),s*(sq+idle));
  ctx.translate(0,-hop);
  const sy=sq+idle;
  const W2=(lx,ly)=>[x+lx*s*face,y+(ly-hop)*s*sy];
  const hipY=-46,legL=44;
  // cape (behind everything)
  if(cape){const sw=Math.sin(f*.2+seed)*10+(walking?-18:0);ctx.beginPath();ctx.moveTo(-50,-150);ctx.lineTo(50,-150);ctx.lineTo(84+sw,-26);ctx.lineTo(-84+sw*.5,-26);ctx.closePath();shp(()=>{ctx.beginPath();ctx.moveTo(-50,-150);ctx.lineTo(50,-150);ctx.lineTo(84+sw,-26);ctx.lineTo(-84+sw*.5,-26);ctx.closePath();},cape,7,{dark:.14});}
  // legs + shoes (hidden under robe/dress except shoes)
  const longGarment=(outfit==='robe'||outfit==='dress');
  for(const sd of [-1,1]){const a=walking?Math.sin(walk+(sd>0?PI:0))*(run?.9:.6):0;const h0=sd*24,ex=h0+Math.sin(a)*legL,ey=hipY+Math.cos(a)*legL;
    if(!longGarment)limb(h0,hipY,ex,ey,34,22,pants);
    ctx.beginPath();ctx.ellipse(ex+5,ey+3,23,12,0,0,7);shape(shoes,6);}
  // torso / robe
  if(longGarment){
    const hem=outfit==='robe'?-8:-16;
    shp(()=>{ctx.beginPath();ctx.moveTo(-50,-156);ctx.quadraticCurveTo(-60,-156,-64,-130);ctx.lineTo(-84,hem);ctx.quadraticCurveTo(0,hem+16,84,hem);ctx.lineTo(64,-130);ctx.quadraticCurveTo(60,-156,50,-156);ctx.closePath();},jacket,7);
    ctx.strokeStyle='rgba(29,33,64,.35)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-150);ctx.lineTo(0,hem+6);ctx.stroke();
    if(outfit==='robe'){ctx.beginPath();ctx.moveTo(-22,-156);ctx.lineTo(0,-112);ctx.lineTo(22,-156);ctx.closePath();shape(mixc(jacket,C.ink,.2),5);}
  }else{
    shp(()=>rr(-58,-156,116,114,38),jacket,7);
    if(outfit==='suit'){ctx.beginPath();ctx.moveTo(-18,-156);ctx.lineTo(0,-110);ctx.lineTo(18,-156);ctx.closePath();shape(C.white,5);ctx.beginPath();ctx.moveTo(0,-132);ctx.lineTo(10,-108);ctx.lineTo(0,-70);ctx.lineTo(-10,-108);ctx.closePath();shape(C.yellow,5);}
    else{ctx.strokeStyle='rgba(29,33,64,.35)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-150);ctx.lineTo(0,-50);ctx.stroke();}
  }
  if(pockets>0){for(const sd of [-1,1]){ctx.save();ctx.translate(sd*56,-60);ctx.rotate(sd*1.1*pockets);ctx.beginPath();ctx.ellipse(sd*6,10,11,8+16*pockets,0,0,7);shape(C.white,5);ctx.restore();}}
  // arms
  const sh=-136;
  function arm(sd,spec){let ex,ey;const sx=sd*56;
    if(spec.t){const lx=(spec.t[0]-x)/(s*face),ly=(spec.t[1]-y)/(s*sy)+hop;const dx=lx-sx,dy=ly-sh;const d=Math.hypot(dx,dy)||1;const len=clamp(d,50,122);ex=sx+dx/d*len;ey=sh+dy/d*len;}
    else{const a=spec.a*PI/180;ex=sx+sd*Math.sin(a)*92;ey=sh+Math.cos(a)*92;}
    limb(sx,sh,ex,ey,32,20,jacket);
    const mx=sx+(ex-sx)*.86,my=sh+(ey-sh)*.86;ctx.beginPath();ctx.arc(mx,my,12,0,7);shape(outfit==='suit'?C.white:mixc(jacket,C.white,.5),4);
    ctx.beginPath();ctx.arc(ex,ey,17,0,7);shape(skin,6);return W2(ex,ey);}
  out.L=arm(-1,L);out.R=arm(1,R);
  // ---- head
  const bob=Math.sin(f*.13+seed*2+.8)*2.5;
  ctx.save();ctx.translate(0,-148+bob);ctx.rotate(tilt);
  const HC=()=>{ctx.beginPath();ctx.arc(0,-62,74,0,7);};
  const hc=age?mixc(hair,'#d6d6e0',.8):hair;
  const hpal=hat==='hijab'?(hatCol||C.juice):null;
  // back-hair layers
  if(hairStyle==='afro'){ctx.beginPath();ctx.arc(0,-84,98,0,7);shape(hc,7);}
  if(hairStyle==='long'){shp(()=>rr(-84,-110,168,170,52),hc,7,{dark:.1});}
  if(hairStyle==='ponytail'){ctx.beginPath();ctx.ellipse(-86,-50+Math.sin(f*.2)*5,22,46,.4,0,7);shape(hc,7);}
  if(hpal){shp(()=>{ctx.beginPath();ctx.moveTo(-84,-80);ctx.quadraticCurveTo(-98,10,-70,70);ctx.lineTo(70,70);ctx.quadraticCurveTo(98,10,84,-80);ctx.closePath();},hpal,7);}
  // ears
  for(const sd of [-1,1]){ctx.beginPath();ctx.arc(sd*72,-58,14,0,7);shape(skin,6);}
  // head
  shp(HC,skin,7,{dark:.12,dx:-8,dy:-10});
  // hair front
  const cap=()=>{ctx.beginPath();const a1=PI*1.03,a2=PI*1.97;ctx.arc(0,-62,76,a1,a2);ctx.quadraticCurveTo(0,-116,Math.cos(a1)*76,-62+Math.sin(a1)*76);ctx.closePath();};
  if(!hat||hat==='crown'||hat==='fez'||hat==='turban'||hat==='kufi'||hat==='beanie'||hat==='top'||hat==='pith'||hat==='cap'){
    if(hairStyle!=='bald'&&!(hat==='turban'||hat==='pith'||hat==='top'||hat==='cap'||hat==='kufi')){
      if(hairStyle==='fringe'){shp(()=>{ctx.beginPath();ctx.arc(0,-62,76,PI*1.0,PI*2.0);ctx.quadraticCurveTo(50,-96,-6,-92);ctx.quadraticCurveTo(-52,-88,-76,-62);ctx.closePath();},hc,7,{dark:.1});}
      else shp(cap,hc,7,{dark:.1});
      if(hairStyle==='spiky'){for(let i=0;i<5;i++){const px=-52+i*26;ctx.beginPath();ctx.moveTo(px-14,-122);ctx.lineTo(px,-154-((i%2)*14));ctx.lineTo(px+14,-122);ctx.closePath();shape(hc,6);}}
      if(hairStyle==='bun'){ctx.beginPath();ctx.arc(0,-146,28,0,7);shape(hc,7);}
      if(hairStyle==='curly'){for(let i=0;i<6;i++){const a=PI*1.08+i*(PI*.84/5);ctx.beginPath();ctx.arc(Math.cos(a)*76,-62+Math.sin(a)*76,20,0,7);shape(hc,6);}}
    }}
  // face
  const blink=((f+seed*37)%96)<4;const eyeY=-60;
  const lk=look*5;
  const closed=blink||expr==='happy'||expr==='proud'||expr==='laugh'||expr==='wink'||expr==='love';
  ctx.strokeStyle=C.ink;ctx.fillStyle=C.ink;ctx.lineWidth=6;ctx.lineCap='round';
  for(const sd of [-1,1]){const ex=sd*27+lk;
    const shut=(expr==='wink'&&sd>0)||blink&&expr!=='love'&&expr!=='shock'||expr==='happy'||expr==='proud'||expr==='laugh';
    if(expr==='love'){ctx.beginPath();ctx.moveTo(ex,eyeY+12);ctx.bezierCurveTo(ex-22,eyeY-6,ex-10,eyeY-24,ex,eyeY-8);ctx.bezierCurveTo(ex+10,eyeY-24,ex+22,eyeY-6,ex,eyeY+12);ctx.closePath();shape(C.juice,4);}
    else if(shut){ctx.beginPath();if(blink&&!['happy','proud','laugh','wink'].includes(expr)){ctx.moveTo(ex-10,eyeY);ctx.lineTo(ex+10,eyeY);}else ctx.arc(ex,eyeY+5,11,PI*1.1,PI*1.9);ctx.stroke();}
    else if(expr==='shock'){ctx.beginPath();ctx.arc(ex,eyeY,17,0,7);shape(C.white,5);ctx.beginPath();ctx.arc(ex+look*4,eyeY,5,0,7);ctx.fillStyle=C.ink;ctx.fill();}
    else if(expr==='sleepy'){ctx.beginPath();ctx.arc(ex,eyeY+2,9,0,PI);ctx.fill();ctx.beginPath();ctx.moveTo(ex-13,eyeY-2);ctx.lineTo(ex+13,eyeY-2);ctx.stroke();}
    else{const py=expr==='think'?-6:(expr==='sad'?3:0);ctx.beginPath();ctx.arc(ex,eyeY+py,10,0,7);ctx.fillStyle=C.ink;ctx.fill();ctx.beginPath();ctx.arc(ex+3,eyeY+py-4,3.4,0,7);ctx.fillStyle=C.white;ctx.fill();ctx.fillStyle=C.ink;
      if(expr==='sad'||expr==='cry'){ctx.beginPath();ctx.arc(ex-3,eyeY+py+4,2.4,0,7);ctx.fillStyle='#bfe9ff';ctx.fill();ctx.fillStyle=C.ink;}}
    // brows
    ctx.lineWidth=5.5;ctx.beginPath();
    if(expr==='worry'||expr==='sad'||expr==='cry'){ctx.moveTo(sd*46,eyeY-17);ctx.lineTo(sd*14,eyeY-34);}
    else if(expr==='angry'){ctx.moveTo(sd*46,eyeY-34);ctx.lineTo(sd*12,eyeY-16);}
    else if(expr==='smug'){ctx.moveTo(sd*42,eyeY-8);ctx.lineTo(sd*14,eyeY-8);}
    else if(expr==='shock'){ctx.moveTo(sd*40,eyeY-34);ctx.quadraticCurveTo(sd*28,eyeY-44,sd*14,eyeY-34);}
    else if(expr==='think'&&sd>0){ctx.moveTo(sd*40,eyeY-38);ctx.quadraticCurveTo(sd*28,eyeY-46,sd*14,eyeY-34);}
    else if(!closed&&expr!=='sleepy'){ctx.moveTo(sd*40,eyeY-28);ctx.quadraticCurveTo(sd*27,eyeY-35,sd*14,eyeY-28);}
    ctx.stroke();ctx.lineWidth=6;}
  if(glasses){ctx.lineWidth=5;for(const sd of [-1,1]){ctx.beginPath();ctx.arc(sd*27+lk,eyeY,22,0,7);ctx.fillStyle='rgba(223,244,255,.35)';ctx.fill();ctx.stroke();}ctx.beginPath();ctx.moveTo(-5+lk,eyeY);ctx.lineTo(5+lk,eyeY);ctx.stroke();}
  if(blush)for(const sd of [-1,1]){ctx.fillStyle='rgba(255,79,121,.32)';ctx.beginPath();ctx.ellipse(sd*46,-34,13,8,0,0,7);ctx.fill();}
  ctx.strokeStyle='rgba(29,33,64,.4)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(lk*.5+2,-48);ctx.quadraticCurveTo(lk*.5+9,-42,lk*.5+2,-38);ctx.stroke();
  if(age){ctx.strokeStyle='rgba(29,33,64,.35)';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-26,-100+i*8);ctx.lineTo(26,-100+i*8);ctx.stroke();}}
  // beard (behind mouth)
  const bc=beardCol||(age?'#d6d6e0':hair);
  if(beard==='full'){shp(()=>{ctx.beginPath();ctx.moveTo(-72,-50);ctx.quadraticCurveTo(-66,22,0,26);ctx.quadraticCurveTo(66,22,72,-50);ctx.quadraticCurveTo(56,-44,40,-34);ctx.quadraticCurveTo(0,-52,-40,-34);ctx.quadraticCurveTo(-56,-44,-72,-50);ctx.closePath();},bc,6,{dark:.12});}
  if(beard==='goatee'){ctx.beginPath();ctx.ellipse(0,10,24,20,0,0,7);shape(bc,6);}
  // mouth
  ctx.strokeStyle=C.ink;ctx.lineWidth=6;ctx.lineCap='round';
  const mY=beard==='full'?-26:-34;
  const tk=(talk!==null&&talk!==undefined)?clamp(talk):null;
  if(tk!==null&&!['laugh','cry'].includes(expr)){const w=13+8*tk,h=4+20*tk;ctx.beginPath();ctx.ellipse(0,mY+4,w,h,0,0,7);shape('#7a2438',6);if(tk>.45){ctx.beginPath();ctx.ellipse(0,mY+4+h*.45,w*.55,h*.38,0,0,7);ctx.fillStyle=C.juice;ctx.fill();}}
  else if(expr==='neutral'||expr==='proud'||expr==='wink'||expr==='love'){ctx.beginPath();ctx.arc(0,mY+-6,14,.15*PI,.85*PI);ctx.stroke();}
  else if(expr==='happy'){ctx.beginPath();ctx.moveTo(-24,mY);ctx.quadraticCurveTo(0,mY+44,24,mY);ctx.closePath();shape('#7a2438',6);ctx.beginPath();ctx.ellipse(0,mY+16,11,7,0,0,7);ctx.fillStyle=C.juice;ctx.fill();}
  else if(expr==='laugh'){ctx.beginPath();ctx.moveTo(-30,mY-4);ctx.quadraticCurveTo(0,mY+62,30,mY-4);ctx.closePath();shape('#7a2438',6);ctx.beginPath();ctx.ellipse(0,mY+20,15,9,0,0,7);ctx.fillStyle=C.juice;ctx.fill();ctx.fillStyle=C.white;ctx.fillRect(-20,mY-2,40,8);}
  else if(expr==='shock'){ctx.beginPath();ctx.ellipse(0,mY+10,12,17,0,0,7);shape('#7a2438',6);}
  else if(expr==='worry'){ctx.beginPath();ctx.arc(0,mY+22,17,1.15*PI,1.85*PI);ctx.stroke();}
  else if(expr==='sad'){ctx.beginPath();ctx.arc(0,mY+22,15,1.1*PI,1.9*PI);ctx.stroke();}
  else if(expr==='cry'){ctx.beginPath();ctx.moveTo(-24,mY+22);ctx.quadraticCurveTo(0,mY-14,24,mY+22);ctx.closePath();shape('#7a2438',6);}
  else if(expr==='angry'){ctx.beginPath();ctx.moveTo(-18,mY+10);ctx.lineTo(18,mY+10);ctx.stroke();}
  else if(expr==='smug'){ctx.beginPath();ctx.moveTo(-20,mY+8);ctx.quadraticCurveTo(6,mY+18,26,mY-6);ctx.stroke();}
  else if(expr==='think'){ctx.beginPath();ctx.ellipse(10,mY+10,8,6,0,0,7);shape('#7a2438',5);}
  else if(expr==='sleepy'){ctx.beginPath();ctx.ellipse(0,mY+10,8,10,0,0,7);shape('#7a2438',5);}
  if(beard==='mustache'||beard==='full'){const my=beard==='full'?-46:-48;for(const sd of [-1,1]){ctx.beginPath();ctx.ellipse(sd*16,my,18,8,sd*-.25,0,7);shape(bc,5);}}
  if(outfit==='suit'&&!beard){for(const sd of [-1,1]){ctx.beginPath();ctx.ellipse(sd*13,-46,13,5,sd*-.25,0,7);ctx.fillStyle='#8a8aa0';ctx.fill();}}
  // tears / sweat / anger
  const tr=tears||(expr==='cry'?1:0);
  if(tr){for(const sd of [-1,1])for(let k=0;k<3;k++){const t=((f*.045)+k/3+(sd>0?.17:0))%1;ctx.beginPath();ctx.ellipse(sd*30+sd*t*8,-48+t*84,5.5,8.5,0,0,7);shape('#6cc4ff',2.5);}}
  if(sweat>0){const syy=-110+sweat*20;ctx.beginPath();ctx.moveTo(62,syy-24);ctx.quadraticCurveTo(80,syy,62,syy+10);ctx.quadraticCurveTo(44,syy,62,syy-24);ctx.fillStyle='#8fd8ff';ctx.fill();ctx.lineWidth=5;ctx.stroke();}
  if(expr==='angry'){ctx.save();ctx.translate(54,-124);ctx.strokeStyle=C.juice;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-12,-8);ctx.lineTo(0,0);ctx.lineTo(-12,8);ctx.moveTo(12,-8);ctx.lineTo(0,0);ctx.lineTo(12,8);ctx.stroke();ctx.restore();}
  // hats
  const hcol=hatCol;
  if(hat==='turban'){const c=hcol||C.cream;ctx.beginPath();ctx.ellipse(0,-124,80,34,0,0,7);shape(c,7);ctx.beginPath();ctx.ellipse(8,-152,56,32,0,0,7);shape(c,6);ctx.strokeStyle='rgba(29,33,64,.35)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-70,-116);ctx.quadraticCurveTo(-10,-150,60,-128);ctx.moveTo(-60,-134);ctx.quadraticCurveTo(0,-166,64,-146);ctx.moveTo(-30,-160);ctx.quadraticCurveTo(20,-176,50,-160);ctx.stroke();ctx.beginPath();ctx.arc(-36,-128,11,0,7);shape(C.juice,4);}
  if(hat==='fez'){const c=hcol||C.juice;shp(()=>{ctx.beginPath();ctx.moveTo(-52,-118);ctx.lineTo(-40,-186);ctx.lineTo(40,-186);ctx.lineTo(52,-118);ctx.closePath();},c,7);ctx.strokeStyle=C.yellow;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(40,-186);ctx.quadraticCurveTo(76,-176,70,-134);ctx.stroke();ctx.beginPath();ctx.arc(70,-130,8,0,7);shape(C.yellow,4);}
  if(hat==='kufi'){const c=hcol||C.white;shp(()=>{ctx.beginPath();ctx.moveTo(-68,-110);ctx.quadraticCurveTo(0,-176,68,-110);ctx.closePath();},c,7);ctx.strokeStyle='rgba(29,33,64,.3)';ctx.lineWidth=4;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*22,-118);ctx.lineTo(i*18,-146+Math.abs(i)*8);ctx.stroke();}}
  if(hat==='crown'){const c=hcol||C.yellow;ctx.save();ctx.translate(0,-130);ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(-44,-46);ctx.lineTo(-20,-22);ctx.lineTo(0,-56);ctx.lineTo(20,-22);ctx.lineTo(44,-46);ctx.lineTo(40,0);ctx.closePath();shape(c,7);ctx.beginPath();ctx.arc(0,-16,7,0,7);shape(C.juice,3);ctx.restore();}
  if(hat==='top'){const c=hcol||'#3a3a52';ctx.beginPath();ctx.ellipse(0,-126,88,18,0,0,7);shape(c,7);shp(()=>rr(-50,-214,100,92,10),c,7);ctx.fillStyle=C.juice;ctx.fillRect(-50,-152,100,16);}
  if(hat==='cap'){const c=hcol||C.juice;shp(()=>{ctx.beginPath();ctx.arc(0,-62,78,PI*1.02,PI*1.98);ctx.quadraticCurveTo(0,-122,-78,-62);ctx.closePath();},c,7);ctx.beginPath();ctx.ellipse(70,-92,44,13,.12,0,7);shape(mixc(c,C.ink,.15),6);}
  if(hat==='beanie'){const c=hcol||C.yellow;shp(()=>{ctx.beginPath();ctx.arc(0,-62,80,PI*1.0,PI*2.0);ctx.closePath();},c,7);ctx.beginPath();ctx.arc(0,-148,16,0,7);shape(C.white,5);}
  if(hat==='pith'){const c=hcol||'#e6d2a8';ctx.beginPath();ctx.ellipse(0,-122,94,22,0,0,7);shape(c,7);shp(()=>{ctx.beginPath();ctx.moveTo(-62,-122);ctx.quadraticCurveTo(0,-206,62,-122);ctx.closePath();},c,7);ctx.fillStyle=C.wood;ctx.fillRect(-60,-132,120,10);}
  if(hat==='hijab'){const c=hcol||C.juice;shp(()=>{ctx.beginPath();ctx.moveTo(-82,-60);ctx.quadraticCurveTo(-84,-146,0,-148);ctx.quadraticCurveTo(84,-146,82,-60);ctx.quadraticCurveTo(60,-100,0,-104);ctx.quadraticCurveTo(-60,-100,-82,-60);ctx.closePath();},c,7);}
  ctx.restore();
  ctx.restore();
  out.head=W2(0,-148-62);
  return out;
}
function lay(p,fn){ctx.save();ctx.translate(cam.x*(1-p),cam.y*(1-p));fn();ctx.restore();}
