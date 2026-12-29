// v5_anim.js — loaded AFTER v4_people.js. Better motion for people and animals (same API, old stories keep working).
// PEOPLE : living idle (weight shift, breathing sway, head micro-motion), irregular blinks + eye saccades, nicer walk (elbow flex, counter head),
//          richer talk gestures, SMOOTH POSE BLENDING:  person({pose:'idle', to:'talk', mix:t})  where t=0..1 (use pmix5(f,f0,f1) for eased t).
// ANIMALS: quad5 (=quad4 replacement): IK legs with real gait (walk/trot/run), foot-planted strides, body bob+pitch, neck/head nod, jaw, blink, ear flick,
//          wagging/swishing multi-joint tail, poses idle graze lie sit bark(speak), kinds dog wolf horse sheep donkey cow cat camel goat lion.
//          returns {speed} = px/frame the animal should travel for its feet not to slide (x += speed*dir). birds4 = flapping wings.
const ease5=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const pmix5=(f,f0,f1)=>ease5(Math.max(0,Math.min(1,(f-f0)/Math.max(1,f1-f0))));
const hash5=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function blink5(f,seed=0){const per=96,g=f+seed*37,k=Math.floor(g/per),off=Math.floor(hash5(k+seed)*60)+10,t=(g%per)-off,dbl=hash5(k*3+seed)>.75;
  const prof=t=>t<0||t>6?1:1-Math.sin(t/6*Math.PI)*.92;let v=prof(t);if(dbl)v=Math.min(v,prof(t-9));return Math.max(.08,v);}
function look5(f,seed=0){const k=Math.floor(f/52+seed),t=Math.min(1,(f%52)/6),e=ease5(t);
  return {x:(hash5(k-1+seed*7)+(hash5(k+seed*7)-hash5(k-1+seed*7))*e-.5)*1.0,y:(hash5(k*2-2+seed*3)+(hash5(k*2+seed*3)-hash5(k*2-2+seed*3))*e-.5)*.5};}

// ---------- poses (override of pose4)
const _pose4=pose4;let __mix5=null;
function base5(name,f,sp){const P=_pose4(name,f,sp);const s=Math.sin(f*sp),c=Math.cos(f*sp);
  const sw=Math.sin(f*.02);
  if(name==='idle'){P.sh=[4+2.5*Math.sin(f*.045+1),-4+2.5*Math.sin(f*.045)];P.el=[10+4*Math.sin(f*.05+2),10+4*Math.sin(f*.05)];P.lean=.8*Math.sin(f*.03);P.hd=1.4*Math.sin(f*.035);P.th=[1.6*sw,-1.6*sw];P.kn=[Math.max(0,2.5*sw),Math.max(0,-2.5*sw)];}
  else if(name==='walk'){P.el=[10+24*Math.max(0,-s),10+24*Math.max(0,s)];P.hd=-1.3*s;P.lean=3+1.2*Math.abs(c);}
  else if(name==='talk'){P.sh=[6+3*Math.sin(f*.07),34+22*Math.sin(f*.17)+10*Math.sin(f*.043)];P.el=[14+8*Math.sin(f*.11),60+32*Math.sin(f*.17+1)];P.hd=Math.sin(f*.09)*2+Math.sin(f*.23)*1.3;P.lean=1+Math.sin(f*.05);P.th=[1.2*sw,-1.2*sw];}
  else if(name==='think'){P.el[1]=128+4*Math.sin(f*.06);P.hd=4+1.2*Math.sin(f*.03);}
  else if(name==='point'){P.sh[1]=88+2*Math.sin(f*.05);}
  if(!P.hd)P.hd=1*Math.sin(f*.035);
  return P;}
const mixP5=(A,B,t)=>{const m=(a,b)=>a+(b-a)*t,v=(a,b)=>[m(a[0],b[0]),m(a[1],b[1])];return {th:v(A.th,B.th),kn:v(A.kn,B.kn),sh:v(A.sh,B.sh),el:v(A.el,B.el),lean:m(A.lean,B.lean),bob:m(A.bob,B.bob),hd:m(A.hd,B.hd)};};
pose4=function(name,f,sp=.28){const A=base5(name,f,sp);if(__mix5&&__mix5.to){return mixP5(A,base5(__mix5.to,f,sp),ease5(Math.max(0,Math.min(1,__mix5.t||0))));}return A;};
const _person5=person;
person=function(o){o=Object.assign({},o);__mix5=o.to?{to:o.to,t:o.mix||0}:null;if(!o.look)o.look=look5(o.f||0,o.seed||0);const r=_person5(o);__mix5=null;return r;};

// ---------- animals
const AK5={
 dog:{c:'#b8895a',bl:150,bh:62,ll:78,nk:50,hs:34,ml:1.0,ear:'drop',tail:'dog',nu:.35,paw:1},
 wolf:{c:'#8d949e',bl:170,bh:66,ll:92,nk:56,hs:36,ml:1.2,ear:'point',tail:'dog',nu:.3,paw:1},
 horse:{c:'#8a5a3a',bl:230,bh:96,ll:150,nk:120,hs:46,ml:1.75,ear:'point',tail:'horse',nu:.95,mane:1},
 sheep:{c:'#f1ede4',bl:150,bh:84,ll:60,nk:40,hs:30,ml:.85,ear:'side',tail:'short',nu:.4,wool:1,face:'#d8ccb8'},
 donkey:{c:'#8f8a84',bl:190,bh:80,ll:120,nk:80,hs:42,ml:1.5,ear:'long',tail:'cow',nu:.7},
 cow:{c:'#f2f2f2',bl:210,bh:96,ll:100,nk:60,hs:42,ml:1.1,ear:'side',tail:'cow',nu:.15,spots:1},
 cat:{c:'#c98a4a',bl:110,bh:44,ll:52,nk:34,hs:28,ml:.45,ear:'cat',tail:'cat',nu:.4,paw:1},
 camel:{c:'#c9a26a',bl:230,bh:92,ll:170,nk:140,hs:42,ml:1.2,ear:'side',tail:'cow',nu:1.0,curve:1,hump:1},
 goat:{c:'#e6dfd2',bl:140,bh:62,ll:76,nk:48,hs:30,ml:.95,ear:'side',tail:'short',nu:.6,horn:1,beard:1},
 lion:{c:'#d2a050',bl:190,bh:78,ll:90,nk:56,hs:40,ml:1.0,ear:'round',tail:'lion',nu:.3,paw:1,lmane:1}
};
function ik5(hx,hy,tx,ty,l1,l2,bend){let dx=tx-hx,dy=ty-hy,d=Math.hypot(dx,dy)||1;const dm=l1+l2-.01;if(d>dm){dx*=dm/d;dy*=dm/d;d=dm;tx=hx+dx;ty=hy+dy;}
  const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),mx=hx+dx*a/d,my=hy+dy*a/d;return {kx:mx+bend*(-dy/d)*h,ky:my+bend*(dx/d)*h,fx:tx,fy:ty};}
function foot5(q,S,lift,duty){q-=Math.floor(q);if(q<duty)return {x:S*(.5-q/duty),y:0};const u=(q-duty)/(1-duty),e=u*u*(3-2*u);return {x:S*(-.5+e),y:-lift*Math.sin(Math.PI*u)};}
const GAIT5={walk:{duty:.68,off:[0,.25,.5,.75],cyc:36,S:.36,lift:.16,bob:.012,pitch:.012},trot:{duty:.5,off:[0,.5,.5,0],cyc:24,S:.5,lift:.2,bob:.03,pitch:.02},run:{duty:.36,off:[0,.1,.5,.6],cyc:17,S:.95,lift:.34,bob:.07,pitch:.07}};
// order of off[]: [nearHind, nearFore, farHind, farFore]
function quad5(x,y,s=1,f=0,o={}){
  const kind=o.kind||'dog',K=AK5[kind]||AK5.dog,c=o.col||K.c,dir=o.dir||1,seed=o.seed||0;
  let pose=o.pose||(o.walk===0?'idle':'walk');const sp=o.speed||(o.walk>0&&o.walk!==1?o.walk:1);
  const moving=pose==='walk'||pose==='trot'||pose==='run';const G=GAIT5[pose]||GAIT5.walk;
  const sz=Math.sqrt(K.ll/80),cyc=G.cyc*sz/sp,q0=f/cyc;
  const S=K.bl*G.S,speed=moving?S/(G.duty*cyc):0;
  const hs=K.hs,bl=K.bl,bh=K.bh;
  const ph=q0*2*Math.PI;
  let bob=0,pitch=0,breath=1+.014*Math.sin(f*.1+seed);
  if(moving){bob=-Math.abs(Math.sin(ph*(pose==='run'?1:2)))*K.ll*G.bob*2;pitch=Math.sin(ph*(pose==='run'?1:2)+1)*G.pitch;}
  const lieAmt=pose==='lie'?1:0,sitAmt=pose==='sit'?1:0,grz=pose==='graze'?1:0;
  const baseY=-(K.ll+bh*.35);let bodyY=baseY+bob+(lieAmt?K.ll*.82:0)+(sitAmt?K.ll*.5:0);
  ctx.save();ctx.translate(x,y);ctx.scale(s*dir,s);
  shadow4(0,0,bl*.7,.25);
  const hipX0=-bl*.36,shX0=bl*.34;
  // sit: rotate whole body about hind anchor
  const sitAng=sitAmt?-.38:0;
  const rotBody=(px,py)=>{const a=pitch+sitAng,cx=hipX0,cy=baseY+bh*.3;const dx=px-cx,dy=py-cy;return [cx+dx*Math.cos(a)-dy*Math.sin(a),cy+dx*Math.sin(a)+dy*Math.cos(a)+(bodyY-baseY)];};
  const anc=(ax)=>rotBody(ax,baseY+bh*.22);
  const dk=(k,a)=>dk4(k,a),lt=(k,a)=>lt4(k,a);
  const L1=(K.ll+bh*.1)*.52,L2=L1;
  const hoof=K.paw?null:dk4(c,.6);
  const drawLeg=(ax,tx,ty,bend,far,pawFlat)=>{const [px,py]=anc(ax);const r=ik5(px,py,tx,ty,L1,L2,bend);const col2=far?dk(c,.25):c;
    tlimb4(px,py,r.kx,r.ky,hs*.66,hs*.44,col2);tlimb4(r.kx,r.ky,r.fx,r.fy,hs*.44,hs*.32,col2);
    ctx.fillStyle=K.paw?(far?dk(c,.3):dk(c,.1)):hoof;ctx.beginPath();if(K.paw)ctx.ellipse(r.fx+hs*.1,r.fy-hs*.05,hs*.28,hs*.14,0,0,7);else ctx.ellipse(r.fx+2,r.fy-hs*.08,hs*.2,hs*.12,0,0,7);ctx.fill();};
  // foot targets
  const tgt=(ax,i,hind)=>{const bx=ax+(hind?-4:4);if(moving){const p=foot5(q0+G.off[i],S,K.ll*G.lift,G.duty);return [bx+p.x,p.y];}
    let ox=0,oy=0;if(pose==='idle'&&i===1)ox=Math.max(0,Math.sin(f*.02+seed))*0;return [bx+ox,oy];};
  const legs=[[hipX0+14,0,true,true],[shX0-14,1,false,true],[hipX0-14,2,true,false],[shX0+14,3,false,false]]; // far first
  // order index mapping: off idx 0 nearHind,1 nearFore,2 farHind,3 farFore
  const far=[[hipX0+14,2,true],[shX0-14,3,false]],near=[[hipX0-14,0,true],[shX0+14,1,false]];
  const legDraw=(a)=>{const [ax,i,hind]=a;const farSide=i>=2;
    if(lieAmt){const [px,py]=anc(ax);const cl=farSide?dk(c,.25):c;if(hind){ctx.beginPath();ctx.ellipse(px+hs*.2,-hs*.55,hs*.9,hs*.55,0,0,7);ctx.fillStyle=cl;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk(c,.5);ctx.stroke();}else{tlimb4(px,-hs*.45,px+hs*1.9,-hs*.2,hs*.5,hs*.34,cl);}return;}
    if(sitAmt&&hind){const [px,py]=anc(ax);ctx.beginPath();ctx.ellipse(px+hs*.3,-hs*.7,hs*1.0,hs*.75,-.2,0,7);ctx.fillStyle=farSide?dk(c,.25):c;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk(c,.5);ctx.stroke();ctx.beginPath();ctx.ellipse(px+hs*1.1,-hs*.12,hs*.6,hs*.14,0,0,7);ctx.fillStyle=dk(c,.12);ctx.fill();return;}
    const [tx,ty]=tgt(ax,i,hind);drawLeg(ax,tx,ty,hind?1:-1,farSide);};
  far.forEach(legDraw);
  // tail
  const tailAmt=K.tail;const wagAmp=o.wag?.55:(pose==='bark'?.4:.12);
  const [tx0,ty0]=rotBody(-bl*.49,baseY-bh*.12);
  const tn=tailAmt==='horse'?6:tailAmt==='cat'?6:tailAmt==='short'?2:4;const tl=tailAmt==='horse'?K.ll*.9:tailAmt==='cat'?bl*.75:tailAmt==='short'?hs*.7:tailAmt==='lion'?bl*.55:tailAmt==='cow'?K.ll*.9:bl*.42;
  let ang=Math.PI+(tailAmt==='horse'||tailAmt==='cow'?.9:tailAmt==='cat'?.35:tailAmt==='lion'?.7:tailAmt==='short'?-.5:-.15)*1;ang=Math.PI*1.0+(-.3);
  const pts=[[tx0,ty0]];let ax2=tx0,ay2=ty0;
  const baseA=(tailAmt==='horse'||tailAmt==='cow'?Math.PI*.5+.35:tailAmt==='cat'?Math.PI+.25:tailAmt==='lion'?Math.PI*.5+.7:tailAmt==='short'?Math.PI+.7:Math.PI+.45)+pitch;
  for(let i=1;i<=tn;i++){const sway=Math.sin(f*(o.wag?.5:.07)-i*.7+seed)*wagAmp*(i/tn+.3)+(moving?Math.sin(ph-i*.8)*.18*i/tn:0);
    const curl=tailAmt==='cat'?(i/tn)*-.9:tailAmt==='horse'||tailAmt==='cow'?(i/tn)*.15:0;
    const a=baseA+curl+sway;ax2+=Math.cos(a)*tl/tn;ay2+=Math.sin(a)*tl/tn;pts.push([ax2,ay2]);}
  ctx.lineCap='round';ctx.lineJoin='round';const tw=tailAmt==='horse'?hs*.5:tailAmt==='cat'?hs*.28:tailAmt==='short'?hs*.35:hs*.26;
  ctx.strokeStyle=dk(c,.45);ctx.lineWidth=tw+3;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
  ctx.strokeStyle=tailAmt==='horse'?dk(c,.35):c;ctx.lineWidth=tw;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
  if(tailAmt==='lion'||tailAmt==='cow'){const e=pts[pts.length-1];ctx.fillStyle=dk(c,.55);ctx.beginPath();ctx.ellipse(e[0],e[1]+hs*.2,hs*.22,hs*.4,0,0,7);ctx.fill();}
  // body
  ctx.save();const [bcx,bcy]=rotBody(0,bodyY);ctx.translate(bcx,bcy);ctx.rotate(pitch+sitAng);ctx.scale(1,breath);
  const hump=K.hump?bh*.65:0;
  ctx.beginPath();ctx.moveTo(-bl*.5,-bh*.2);ctx.bezierCurveTo(-bl*.52,-bh*.55,-bl*.3,-bh*.52,-bl*.1,-bh*.5-hump*.4);
  if(hump){ctx.bezierCurveTo(-bl*.02,-bh*.5-hump*1.35,bl*.12,-bh*.5-hump*1.35,bl*.2,-bh*.5-hump*.3);}
  ctx.bezierCurveTo(bl*.3,-bh*.5,bl*.46,-bh*.48,bl*.52,-bh*.1);ctx.bezierCurveTo(bl*.55,bh*.3,bl*.35,bh*.55,bl*.15,bh*.5);ctx.bezierCurveTo(-bl*.05,bh*.35,-bl*.2,bh*.38,-bl*.38,bh*.42);ctx.bezierCurveTo(-bl*.55,bh*.4,-bl*.55,bh*.1,-bl*.5,-bh*.2);ctx.closePath();
  const gb=ctx.createLinearGradient(0,-bh*.6,0,bh*.55);gb.addColorStop(0,lt(c,.18));gb.addColorStop(.6,c);gb.addColorStop(1,dk(c,.3));ctx.fillStyle=gb;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk(c,.5);ctx.stroke();
  ctx.save();ctx.clip();
  if(K.spots){ctx.fillStyle='#2a2a30';for(const [a,b,r] of [[-40,-6,28],[30,12,24],[75,-24,17],[-85,14,18]]){ctx.beginPath();ctx.ellipse(a,b,r,r*.78,.3,0,7);ctx.fill();}}
  ctx.fillStyle='rgba(255,255,255,.1)';ctx.beginPath();ctx.ellipse(-bl*.05,-bh*.3,bl*.35,bh*.12,0,0,7);ctx.fill();
  ctx.restore();
  if(K.wool){for(let i=0;i<16;i++){const wx=-bl*.46+i*(bl*.92/15),wy=-bh*.26+Math.sin(i*2.1)*9+(i%3)*5;ctx.fillStyle=i%2?'#ffffff':'#e8e2d4';ctx.beginPath();ctx.arc(wx,wy,20+Math.sin(i)*4,0,7);ctx.fill();ctx.strokeStyle='rgba(120,110,90,.35)';ctx.lineWidth=1.5;ctx.stroke();}
    for(let i=0;i<9;i++){const wx=-bl*.4+i*(bl*.8/8);ctx.fillStyle=i%2?'#f6f2e8':'#e4ddcc';ctx.beginPath();ctx.arc(wx,bh*.12+Math.sin(i)*6,17,0,7);ctx.fill();}}
  ctx.restore();
  near.forEach(legDraw);
  // neck + head
  const [nx,ny]=rotBody(bl*.42,baseY-bh*.2);
  let hx=nx+K.nk*.85,hy=ny-K.nk*K.nu,hAng=0;
  const nod=moving?Math.sin(ph*(pose==='run'?1:2)-.6)*(pose==='run'?5:3):Math.sin(f*.03+seed)*1.5;hy+=nod;
  if(grz){const chew=Math.sin(f*.35)*2;hx=nx+K.nk*.7;hy=-hs*.55+chew;hAng=.95;}
  if(pose==='idle'||pose==='bark'||pose==='sit'){hAng=Math.sin(f*.02+seed)*.14+(pose==='bark'?-.2:0);hx+=Math.sin(f*.02+seed)*3;}
  if(lieAmt){hx=nx+K.nk*.9;hy=ny+K.nk*.1+bodyY-baseY;hAng=.2+Math.sin(f*.05)*.03;}
  if(o.look)hAng+=o.look*.3;if(o.headAng)hAng+=o.headAng;
  if(K.curve){const mx2=nx+K.nk*.15,my2=ny-K.nk*K.nu*.6;tlimb4(nx,ny,mx2,my2,hs*1.05,hs*.8,c);tlimb4(mx2,my2,hx,hy,hs*.8,hs*.66,c);}
  else tlimb4(nx,ny,hx,hy,hs*1.0,hs*.72,c);
  if(K.mane){ctx.strokeStyle=dk(c,.5);ctx.lineWidth=hs*.3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(hx-hs*.1,hy-hs*.55);ctx.quadraticCurveTo(nx+K.nk*.1,ny-K.nk*.7,nx-hs*.4,ny+4);ctx.stroke();}
  if(K.lmane){ctx.fillStyle=dk(c,.45);ctx.beginPath();ctx.ellipse(hx-hs*.15,hy+hs*.1,hs*1.05,hs*1.0,0,0,7);ctx.fill();ctx.strokeStyle=dk(c,.65);ctx.lineWidth=2;ctx.stroke();}
  ctx.save();ctx.translate(hx,hy);ctx.rotate(hAng);
  const spk=o.speak!==undefined?o.speak:(pose==='bark'?Math.max(0,Math.sin(f*.55))*1:0);const ml=K.ml;
  const cx0=hs*.35+ml*hs*.4;
  // jaw (behind muzzle)
  ctx.save();ctx.translate(hs*.15,hs*.2);ctx.rotate(spk*.5);ctx.beginPath();ctx.ellipse(cx0-hs*.15,hs*.08,ml*hs*.5,hs*.17,0,0,7);ctx.fillStyle=dk(c,.25);ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=dk(c,.5);ctx.stroke();
  if(spk>.15){ctx.beginPath();ctx.ellipse(cx0-hs*.15,-hs*.02,ml*hs*.42,hs*.1*spk*1.5,0,0,7);ctx.fillStyle='#5a1f2a';ctx.fill();}ctx.restore();
  // ear (back)
  const fl=((f+seed*53)%140)<8?Math.sin(((f+seed*53)%140)/8*Math.PI)*.5:0;
  const ear=()=>{ctx.save();ctx.translate(-hs*.1,-hs*.38);ctx.rotate(-.15-fl+(pose==='graze'?.3:0));ctx.fillStyle=dk(c,.15);ctx.strokeStyle=dk(c,.5);ctx.lineWidth=2;ctx.beginPath();const k=K.ear;
    if(k==='point'){ctx.moveTo(-hs*.12,0);ctx.lineTo(-hs*.1,-hs*.75);ctx.lineTo(hs*.3,-hs*.05);}else if(k==='drop'){ctx.moveTo(-hs*.1,0);ctx.quadraticCurveTo(-hs*.55,hs*.1,-hs*.4,hs*.65);ctx.lineTo(hs*.15,hs*.1);}
    else if(k==='long'){ctx.moveTo(-hs*.1,0);ctx.lineTo(-hs*.25,-hs*1.15);ctx.lineTo(hs*.25,-hs*.05);}else if(k==='cat'){ctx.moveTo(-hs*.25,0);ctx.lineTo(-hs*.1,-hs*.65);ctx.lineTo(hs*.32,-hs*.05);}
    else if(k==='round'){ctx.ellipse(0,-hs*.1,hs*.2,hs*.2,0,0,7);}else{ctx.ellipse(-hs*.25,hs*.05,hs*.42,hs*.17,.5,0,7);}
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();};
  if(K.horn){ctx.strokeStyle='#cfc6b0';ctx.lineWidth=hs*.16;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-hs*.4);ctx.quadraticCurveTo(-hs*.4,-hs*1.1,-hs*.8,-hs*.9);ctx.stroke();}
  // skull + muzzle
  const hgd=ctx.createLinearGradient(0,-hs*.5,0,hs*.5);hgd.addColorStop(0,lt(K.face||c,.15));hgd.addColorStop(1,dk(K.face||c,.2));
  ctx.beginPath();ctx.ellipse(0,0,hs*.62,hs*.5,0,0,7);ctx.fillStyle=hgd;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk(c,.5);ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx0,hs*.1,ml*hs*.5,hs*.3,.08,0,7);ctx.fillStyle=hgd;ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx0*0+hs*.4,0,hs*.35,hs*.4,0,0,7);ctx.fillStyle=hgd;ctx.fill();
  ctx.fillStyle=dk(c,.65);ctx.beginPath();ctx.ellipse(cx0+ml*hs*.46,hs*.02,hs*.14,hs*.11,0,0,7);ctx.fill();
  ctx.strokeStyle=dk(c,.55);ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(cx0+ml*hs*.38,hs*.2);ctx.quadraticCurveTo(cx0,hs*.28+spk*hs*.1,hs*.2,hs*.22);ctx.stroke();
  const bl2=blink5(f,seed);ctx.fillStyle='#fbfbf8';ctx.beginPath();ctx.ellipse(hs*.22,-hs*.1,hs*.15,Math.max(1,hs*.14*bl2),0,0,7);ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(30,25,35,.7)';ctx.stroke();
  if(bl2>.5){ctx.fillStyle='#10142a';ctx.beginPath();ctx.arc(hs*.26,-hs*.09,hs*.09,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(hs*.29,-hs*.13,hs*.03,0,7);ctx.fill();}
  ear();
  if(K.beard){ctx.fillStyle=dk(c,.15);ctx.beginPath();ctx.moveTo(cx0+ml*hs*.2,hs*.3);ctx.lineTo(cx0+ml*hs*.05,hs*.75);ctx.lineTo(cx0-hs*.15,hs*.3);ctx.closePath();ctx.fill();}
  if(kind==='cat'){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.2;for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(cx0+hs*.1,hs*.12);ctx.lineTo(cx0+hs*.55,hs*.12+d*hs*.12);ctx.stroke();}}
  ctx.restore();
  ctx.restore();
  return {speed:speed*s*dir,head:[x+hx*s*dir,y+hy*s],ground:y};
}
quad4=quad5;

// ---------- birds with real wing flaps (each bird has its own phase, occasional glide)
birds4=function(x,y,s=1,f=0,n=5,col='#2a2f3d'){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=3.2;ctx.lineCap='round';ctx.lineJoin='round';
  for(let i=0;i<n;i++){const bx=i*70+Math.sin(f*.05+i)*8-n*35,by=Math.abs(i-n/2)*28+Math.sin(f*.08+i*2)*10;const glide=Math.sin(f*.02+i*1.7)>.55;const w=glide?.25:Math.sin(f*.3+i*.9);
    ctx.save();ctx.translate(bx,by);ctx.beginPath();ctx.ellipse(0,1,5,2.5,0,0,7);ctx.fill();
    for(const d of [-1,1]){const el=[d*16,-14*w-4],tp=[d*34,-6*w*1.6+(w<0?10*-w:0)+5];ctx.beginPath();ctx.moveTo(d*3,0);ctx.lineTo(el[0],el[1]);ctx.lineTo(tp[0],tp[1]);ctx.stroke();}ctx.restore();}ctx.restore();};
