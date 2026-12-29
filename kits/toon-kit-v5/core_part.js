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

