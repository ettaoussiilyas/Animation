// v4_people.js — realistic-proportion people for the REALISTIC-FLAT style (kit v4). ~7.5 heads tall, jointed skeleton, shaded clothes,
// 3/4 face with brows/eyes/nose/mouth, outfits (modern + Moroccan + prehistoric + professions), hair/beards/hats, walk/run/talk/point/sit/crouch…
// person({x,y,h,f,dir,pose,expr,outfit,...}) → returns {head:[x,y],hands:[[xFar,yFar],[xNear,yNear]],feet,hip}. (x,y)=point on the ground between the feet.
const SK4={light:'#f3cfae',fair:'#e9bc94',tan:'#d2a074',brown:'#a8724a',dark:'#6e4630'};
const HAIR4={black:'#1b1a1f',brown:'#4a3020',dbrown:'#2e1d12',blond:'#c9a25a',grey:'#a9a9ad',white:'#e8e6e2',red:'#9a4a2a'};
// outfits: top/bottom colours are overridable: person({outfit:'casual',top:'#c0392b',bottom:'#2b3a55',shoe:'#222'})
const OUT4={
  casual:{kind:'tee',top:'#3f7fbf',bottom:'#2f3d5a',shoe:'#e8e8e8',sleeve:.45},
  shirt:{kind:'tee',top:'#e8e4da',bottom:'#3a3f52',shoe:'#2a2a30',sleeve:1,collar:true},
  suit:{kind:'suit',top:'#2b3144',bottom:'#2b3144',shoe:'#17171c',sleeve:1,tie:'#a83242'},
  doctor:{kind:'coat',top:'#f4f6f8',bottom:'#3a8fa8',shoe:'#e8e8e8',sleeve:1,inner:'#3a8fa8'},
  scientist:{kind:'coat',top:'#f1f3f5',bottom:'#3a3f52',shoe:'#2a2a30',sleeve:1,inner:'#6a8fb5'},
  worker:{kind:'tee',top:'#f07a1a',bottom:'#3a4a68',shoe:'#5a4030',sleeve:1,vest:'#f4b21a'},
  student:{kind:'tee',top:'#6a4fa0',bottom:'#2f3d5a',shoe:'#e8e8e8',sleeve:1,hood:true},
  caveman:{kind:'tunic',top:'#8a5a34',bottom:'#8a5a34',shoe:null,sleeve:0},
  jellaba:{kind:'robe',top:'#c9b48a',bottom:'#c9b48a',shoe:'#e0b030',sleeve:1,hood:true,stripe:'#8a6a3a'},
  thobe:{kind:'robe',top:'#f3f1ea',bottom:'#f3f1ea',shoe:'#6a4a30',sleeve:1},
  caftan:{kind:'robe',top:'#7a2a4a',bottom:'#7a2a4a',shoe:'#e0b030',sleeve:1,stripe:'#e0b030'},
  dress:{kind:'dress',top:'#b84a6a',bottom:'#b84a6a',shoe:'#3a2a2a',sleeve:.5},
  longdress:{kind:'robe',top:'#3d6a8a',bottom:'#3d6a8a',shoe:'#3a2a2a',sleeve:1},
  king:{kind:'robe',top:'#8a1f3a',bottom:'#8a1f3a',shoe:'#3a2a2a',sleeve:1,stripe:'#f0c040',fur:true},
  soldier:{kind:'tee',top:'#5a6a4a',bottom:'#4a5a3a',shoe:'#2a2a24',sleeve:1}
};
const EXPR4={neutral:{br:0,rs:0,eye:1,m:'flat'},happy:{br:0,rs:.3,eye:.9,m:'smile'},laugh:{br:-.1,rs:.5,eye:.55,m:'laugh'},sad:{br:.6,rs:.1,eye:.85,m:'frown'},worry:{br:.5,rs:.3,eye:1,m:'wavy'},angry:{br:-.7,rs:-.1,eye:.75,m:'grim'},
  shock:{br:.15,rs:.9,eye:1.3,m:'o'},fear:{br:.6,rs:.8,eye:1.25,m:'open'},think:{br:0,rs:.35,eye:.95,m:'side'},smug:{br:-.25,rs:.2,eye:.8,m:'smirk'},sleep:{br:0,rs:0,eye:.05,m:'flat'},tired:{br:.3,rs:-.1,eye:.55,m:'frown'},pain:{br:.7,rs:0,eye:.35,m:'grim'}};
const D2R4=PI/180;
function pose4(name,f,sp=.28){const p=f*sp,s=Math.sin(p),c=Math.cos(p);const P={th:[0,0],kn:[0,0],sh:[4,-4],el:[10,10],lean:0,bob:0,hd:0};
  switch(name){
    case 'walk':P.th=[26*s,-26*s];P.kn=[38*Math.max(0,c),38*Math.max(0,-c)];P.sh=[-20*s,20*s];P.el=[14,18];P.lean=3;P.bob=Math.abs(s);break;
    case 'run':{const q=f*sp*1.25,S=Math.sin(q),C=Math.cos(q);P.th=[48*S,-48*S];P.kn=[85*Math.max(0,C),85*Math.max(0,-C)];P.sh=[-55*S,55*S];P.el=[90,90];P.lean=14;P.bob=Math.abs(S)*1.8;break;}
    case 'talk':P.sh=[6,34+22*Math.sin(f*.17)];P.el=[14,60+32*Math.sin(f*.17+1)];P.hd=Math.sin(f*.09)*2;break;
    case 'point':P.sh=[5,88];P.el=[0,0];P.lean=4;break;
    case 'wave':P.sh=[5,162];P.el=[0,25*Math.sin(f*.5)+25];break;
    case 'think':P.sh=[6,36];P.el=[14,128];P.hd=4;break;
    case 'sit':P.th=[86,86];P.kn=[86,86];P.sh=[8,22];P.el=[24,64];P.lean=2;break;
    case 'crouch':P.th=[64,64];P.kn=[112,112];P.sh=[30,30];P.el=[30,30];P.lean=24;break;
    case 'carry':P.sh=[68,68];P.el=[72,72];break;
    case 'scared':P.th=[-10,8];P.kn=[8,8];P.sh=[110+4*Math.sin(f*1.7),125];P.el=[80,90+6*Math.sin(f*1.9)];P.lean=-9;break;
    case 'celebrate':P.sh=[165,168];P.el=[10,10];P.bob=Math.abs(Math.sin(f*.3))*1.2;P.th=[-6,6];P.kn=[Math.max(0,20*Math.sin(f*.3)),Math.max(0,20*Math.sin(f*.3))];break;
    case 'work':P.sh=[30,60+60*Math.sin(f*.3)];P.el=[70,70];P.lean=14;break;
    case 'hands_up':P.sh=[150,150];P.el=[10,10];break;
    case 'hold_stomach':P.sh=[28,40];P.el=[110,110];P.lean=18;P.hd=6;break;
    case 'sneak':P.th=[18*s,-18*s];P.kn=[50+10*c,50-10*c];P.sh=[-10*s,10*s];P.el=[30,30];P.lean=18;break;
    case 'dig':P.sh=[40,50+40*Math.sin(f*.28)];P.el=[60,60];P.lean=22;P.th=[16,-8];P.kn=[28,10];break;
    case 'sleep':break;
  }return P;}
function ellipseHair4(cx,cy,rx,ry,col){const g=ctx.createLinearGradient(cx-rx,cy-ry,cx+rx,cy+ry);g.addColorStop(0,lt4(col,.1));g.addColorStop(1,dk4(col,.25));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.fill();}
function person(o){
  const H=o.h||340,f=o.f||0,dir=o.dir||1,age=o.age||'adult',kid=age==='kid',old=age==='old',fem=!!o.female;
  const outfit=Object.assign({},OUT4[o.outfit||'casual']||OUT4.casual);
  if(o.top)outfit.top=o.top;if(o.bottom)outfit.bottom=o.bottom;if(o.shoe!==undefined)outfit.shoe=o.shoe;
  const skin=SK4[o.skin]||o.skin||SK4.fair,hairC=HAIR4[o.hairColor]||o.hairColor||(old?HAIR4.grey:HAIR4.dbrown);
  let P=pose4(o.pose||'idle',f,o.sp||.28);if(o.arms){if(o.arms.l){P.sh[0]=o.arms.l[0];P.el[0]=o.arms.l[1];}if(o.arms.r){P.sh[1]=o.arms.r[0];P.el[1]=o.arms.r[1];}}
  if(o.lean!==undefined)P.lean=o.lean;if(o.hd!==undefined)P.hd=o.hd;if(o.legs){P.th=o.legs.th||P.th;P.kn=o.legs.kn||P.kn;}
  const br=Math.sin(f*.07)*.5+.5;                         // breathing
  const hs=kid?1.5:1.2,u=H*(kid?.88:1);                    // kids: bigger head, shorter limbs
  const TH=.235*u,SH_=.235*u,FT=.04*u,TOR=.29*u*(kid?.92:1),NK=.034*H,UA=.165*u,FA=.15*u,HR=.022*H;
  const rotc=(o.rot||0)*D2R4;
  const reach=i=>TH*Math.cos(P.th[i]*D2R4)+SH_*Math.cos((P.th[i]-P.kn[i])*D2R4);
  const hipY=y_=>y_-FT-Math.max(reach(0),reach(1));
  const X=o.x,Y=o.y+(o.dy||0);
  ctx.save();ctx.translate(X,Y);if(o.alpha!==undefined)ctx.globalAlpha=o.alpha;
  if(o.shadow!==false&&!o.rot)shadow4(0,0,H*.2,.26);
  ctx.translate(0,0);
  // work in local coords: ground at y=0; rotation around hips
  const hy0=-FT-Math.max(reach(0),reach(1))-P.bob*H*.012;
  ctx.translate(0,hy0);if(rotc)ctx.rotate(rotc*dir);ctx.translate(0,-hy0);
  const hip={x:0,y:hy0};
  const sc={x:hip.x+TOR*Math.sin(P.lean*D2R4)*dir,y:hip.y-TOR*Math.cos(P.lean*D2R4)-br*H*.003};
  const J={shF:{x:sc.x+.05*H*dir,y:sc.y+.01*H},shN:{x:sc.x-.032*H*dir,y:sc.y+.012*H},hpF:{x:hip.x+.03*H*dir,y:hip.y},hpN:{x:hip.x-.022*H*dir,y:hip.y}};
  const pt=(a,len,ang)=>({x:a.x+Math.sin(ang*D2R4)*dir*len,y:a.y+Math.cos(ang*D2R4)*len});
  const leg=i=>{const hp=i?J.hpN:J.hpF,kn=pt(hp,TH,P.th[i]),an=pt(kn,SH_,P.th[i]-P.kn[i]);return {hp,kn,an,sa:P.th[i]-P.kn[i]};};
  const arm=i=>{const s=i?J.shN:J.shF,el=pt(s,UA,P.sh[i]),wr=pt(el,FA,P.sh[i]+P.el[i]);return {s,el,wr};};
  const L=[leg(0),leg(1)],A=[arm(0),arm(1)];
  const kindR=outfit.kind==='robe',kindD=outfit.kind==='dress',kindT=outfit.kind==='tunic',kindC=outfit.kind==='coat';
  const legCol=(outfit.kind==='tee'||outfit.kind==='suit')?outfit.bottom:((kindC)?outfit.bottom:skin);
  const sleeveCol=outfit.top,shoeCol=outfit.shoe;
  const drawLeg=(i,far)=>{const l=L[i],w=.066*u,col=far?dk4(legCol,.25):legCol;
    tlimb4(l.hp.x,l.hp.y,l.kn.x,l.kn.y,w*1.05,w*.8,col,{lw:1.6});tlimb4(l.kn.x,l.kn.y,l.an.x,l.an.y,w*.8,w*.6,col,{lw:1.6});
    // foot / shoe
    const fa=-l.sa*D2R4*.35,fl=.095*u,fh=.036*u;ctx.save();ctx.translate(l.an.x,l.an.y);ctx.scale(dir,1);ctx.rotate(fa);const sc2=shoeCol===null?skin:shoeCol;ctx.beginPath();ctx.moveTo(-.02*u,-.01*u);ctx.lineTo(.02*u,-.012*u);ctx.quadraticCurveTo(fl*.7,-.01*u,fl,fh*.2);ctx.quadraticCurveTo(fl*1.02,fh,fl*.7,fh);ctx.lineTo(-.03*u,fh);ctx.quadraticCurveTo(-.045*u,fh*.3,-.02*u,-.01*u);ctx.closePath();
    const gg=ctx.createLinearGradient(0,-fh,0,fh);gg.addColorStop(0,far?dk4(sc2,.2):lt4(sc2,.12));gg.addColorStop(1,dk4(sc2,far?.4:.25));ctx.fillStyle=gg;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=dk4(sc2,.55);ctx.stroke();ctx.restore();};
  const drawArm=(i,far)=>{const a=A[i],w=.054*u;const short=outfit.sleeve<.9;const skinC=far?dk4(skin,.18):skin,slC=far?dk4(sleeveCol,.25):sleeveCol;
    // upper arm
    tlimb4(a.s.x,a.s.y,a.el.x,a.el.y,w*1.1,w*.9,outfit.sleeve>0?slC:skinC,{lw:1.6});
    // forearm
    tlimb4(a.el.x,a.el.y,a.wr.x,a.wr.y,w*.9,w*.68,outfit.sleeve>=.9?slC:skinC,{lw:1.6});
    if(outfit.sleeve>=.9&&!kindR){ctx.fillStyle=dk4(slC,.3);ctx.beginPath();ctx.arc(a.wr.x,a.wr.y,w*.4,0,7);ctx.fill();}
    ctx.fillStyle=skinC;ctx.beginPath();ctx.arc(a.wr.x+Math.sin((P.sh[i]+P.el[i])*D2R4)*dir*HR*.5,a.wr.y+Math.cos((P.sh[i]+P.el[i])*D2R4)*HR*.5,HR,0,7);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=dk4(skin,.5);ctx.stroke();};
  // ---- far side
  drawArm(0,true);drawLeg(0,true);drawLeg(1,false);
  // ---- torso / garments
  const sw=kindR||kindD||kindC?.19:.17,hw=.15,tw=.19;
  const garm=(col)=>{const g=ctx.createLinearGradient(sc.x-tw*H*.5,0,sc.x+tw*H*.5,0);g.addColorStop(dir>0?0:1,lt4(col,.1));g.addColorStop(dir>0?1:0,dk4(col,.28));return g;};
  const torsoPath=()=>{const sl={x:sc.x-dir*.092*H,y:sc.y-.005*H},sr={x:sc.x+dir*.102*H,y:sc.y-.005*H};ctx.beginPath();ctx.moveTo(sl.x,sl.y);ctx.quadraticCurveTo(sc.x,sc.y-.02*H,sr.x,sr.y);ctx.lineTo(hip.x+dir*.085*H,hip.y+.02*H);ctx.lineTo(hip.x-dir*.08*H,hip.y+.02*H);ctx.closePath();};
  if(kindR){ // long robe (jellaba / thobe / caftan / king)
    const an0=L[0].an,an1=L[1].an,yb=Math.min(an0.y,an1.y)+.01*u,xl=Math.min(an0.x,an1.x)-.075*H,xr=Math.max(an0.x,an1.x)+.075*H;
    ctx.beginPath();ctx.moveTo(sc.x-dir*.085*H,sc.y);ctx.quadraticCurveTo(sc.x,sc.y-.022*H,sc.x+dir*.095*H,sc.y);ctx.lineTo(hip.x+dir*.095*H,hip.y+.03*H);ctx.quadraticCurveTo(xr+dir*.01*H,(hip.y+yb)/2,xr,yb);ctx.lineTo(xl,yb);ctx.quadraticCurveTo(xl-dir*.01*H,(hip.y+yb)/2,hip.x-dir*.095*H,hip.y+.03*H);ctx.closePath();
    ctx.fillStyle=garm(outfit.top);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(outfit.top,.5);ctx.stroke();
    ctx.strokeStyle=dk4(outfit.top,.3);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sc.x+dir*.01*H,sc.y+.03*H);ctx.lineTo((xl+xr)/2+dir*.01*H,yb);ctx.stroke();
    if(outfit.stripe){ctx.fillStyle=outfit.stripe;ctx.fillRect(Math.min(xl,xr),yb-.03*H,Math.abs(xr-xl),.016*H);}
    if(outfit.fur){ctx.fillStyle='#f4efe4';ctx.fillRect(Math.min(xl,xr),yb-.012*H,Math.abs(xr-xl),.026*H);}
  } else if(kindD){ ctx.save();torsoPath();ctx.fillStyle=garm(outfit.top);ctx.fill();ctx.restore();
    const kA=L[0].kn,kB=L[1].kn,yk=Math.max(kA.y,kB.y)+.02*H;ctx.beginPath();ctx.moveTo(hip.x-dir*.075*H,hip.y);ctx.lineTo(hip.x+dir*.08*H,hip.y);ctx.lineTo(Math.max(kA.x,kB.x)+.09*H,yk);ctx.lineTo(Math.min(kA.x,kB.x)-.09*H,yk);ctx.closePath();ctx.fillStyle=garm(outfit.bottom);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(outfit.bottom,.5);ctx.stroke();torsoPath();ctx.stroke();
  } else if(kindT){ ctx.save();torsoPath();ctx.fillStyle=garm(outfit.top);ctx.fill();ctx.restore();const kA=L[0].kn,kB=L[1].kn;const yk=hip.y+.1*H;ctx.beginPath();ctx.moveTo(hip.x-dir*.075*H,hip.y-.03*H);ctx.lineTo(hip.x+dir*.085*H,hip.y-.03*H);for(let i=0;i<=6;i++)ctx.lineTo(hip.x+dir*(.09-i*.03)*H,yk+(i%2?.03:0)*H);ctx.closePath();ctx.fillStyle=garm(outfit.top);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(outfit.top,.5);ctx.stroke();torsoPath();ctx.stroke();
    ctx.strokeStyle=dk4(outfit.top,.45);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(sc.x-dir*.06*H,sc.y+.02*H);ctx.lineTo(hip.x+dir*.07*H,hip.y-.01*H);ctx.stroke();
  } else { torsoPath();ctx.fillStyle=garm(outfit.top);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(outfit.top,.5);ctx.stroke();
    if(kindC){const yk=hip.y+(L[0].kn.y-hip.y)*.75;ctx.beginPath();ctx.moveTo(hip.x-dir*.08*H,hip.y);ctx.lineTo(hip.x+dir*.09*H,hip.y);ctx.lineTo(hip.x+dir*.1*H+Math.max(L[0].kn.x,L[1].kn.x)*.1,yk);ctx.lineTo(hip.x-dir*.1*H+Math.min(L[0].kn.x,L[1].kn.x)*.1,yk);ctx.closePath();ctx.fillStyle=garm(outfit.top);ctx.fill();ctx.stroke();ctx.fillStyle=outfit.inner||'#6a8fb5';ctx.beginPath();ctx.moveTo(sc.x+dir*.02*H,sc.y+.005*H);ctx.lineTo(sc.x+dir*.06*H,sc.y+.005*H);ctx.lineTo(hip.x+dir*.045*H,yk);ctx.lineTo(hip.x+dir*.015*H,yk);ctx.closePath();ctx.fill();
      ctx.strokeStyle=dk4(outfit.top,.4);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sc.x+dir*.02*H,sc.y);ctx.lineTo(hip.x+dir*.03*H,yk);ctx.stroke();}
    if(outfit.kind==='suit'){ctx.fillStyle='#f2f2f2';ctx.beginPath();ctx.moveTo(sc.x+dir*.01*H,sc.y);ctx.lineTo(sc.x+dir*.06*H,sc.y);ctx.lineTo(sc.x+dir*.035*H,sc.y+.12*H);ctx.closePath();ctx.fill();ctx.fillStyle=outfit.tie;ctx.beginPath();ctx.moveTo(sc.x+dir*.032*H,sc.y+.012*H);ctx.lineTo(sc.x+dir*.045*H,sc.y+.04*H);ctx.lineTo(sc.x+dir*.038*H,sc.y+.12*H);ctx.lineTo(sc.x+dir*.028*H,sc.y+.04*H);ctx.closePath();ctx.fill();}
    if(outfit.vest){ctx.fillStyle=outfit.vest;ctx.beginPath();ctx.moveTo(sc.x-dir*.05*H,sc.y);ctx.lineTo(sc.x-dir*.01*H,sc.y);ctx.lineTo(hip.x-dir*.01*H,hip.y+.02*H);ctx.lineTo(hip.x-dir*.065*H,hip.y+.02*H);ctx.closePath();ctx.fill();ctx.fillStyle='#e8e8e8';ctx.fillRect(Math.min(hip.x-dir*.065*H,hip.x-dir*.01*H),hip.y-.07*H,.05*H,.012*H);}
    if(outfit.collar){ctx.fillStyle=lt4(outfit.top,.35);ctx.beginPath();ctx.moveTo(sc.x+dir*.0*H,sc.y-.005*H);ctx.lineTo(sc.x+dir*.05*H,sc.y);ctx.lineTo(sc.x+dir*.03*H,sc.y+.04*H);ctx.closePath();ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=dk4(outfit.top,.4);ctx.stroke();}
    if(outfit.kind==='tee'){ctx.fillStyle=dk4(outfit.bottom,.1);ctx.beginPath();ctx.moveTo(hip.x-dir*.065*H,hip.y-.025*H);ctx.lineTo(hip.x+dir*.07*H,hip.y-.025*H);ctx.lineTo(hip.x+dir*.07*H,hip.y+.03*H);ctx.lineTo(hip.x-dir*.065*H,hip.y+.03*H);ctx.closePath();ctx.fill();}
  }
  // ---- neck + head
  const hp=pt({x:sc.x,y:sc.y},NK,0);
  const nk={x:sc.x+Math.sin((P.lean+P.hd)*D2R4)*dir*NK,y:sc.y-NK-.008*H};
  const hr=.072*H*hs,hrx=.056*H*hs,hc={x:nk.x+Math.sin((P.lean*.6+P.hd)*D2R4)*dir*.04*H,y:nk.y-hr*.78};
  const hood=outfit.hood&&(o.hood!==false);
  ctx.fillStyle=dk4(skin,.12);ctx.fillRect(nk.x-.022*H,nk.y,.044*H,.03*H);
  if(hood&&kindR){ctx.beginPath();ctx.moveTo(hc.x-dir*hrx*1.5,hc.y-hr*.5);ctx.quadraticCurveTo(hc.x-dir*hrx*1.7,hc.y+hr*1.3,hc.x-dir*hrx*.4,sc.y+.03*H);ctx.lineTo(hc.x+dir*hrx*.5,sc.y+.03*H);ctx.lineTo(hc.x,hc.y-hr*1.1);ctx.closePath();ctx.fillStyle=dk4(outfit.top,.2);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(outfit.top,.5);ctx.stroke();}
  const hat=o.hat,hijab=hat==='hijab';
  // hair (back layer)
  const hs_=o.hairStyle||(fem?'long':kid?'short':'short');
  if(!hijab&&!hood&&hat!=='turban'){ if(hs_==='long'||hs_==='wavy'){ctx.beginPath();ctx.moveTo(hc.x-dir*hrx*.2,hc.y-hr);ctx.quadraticCurveTo(hc.x-dir*hrx*1.6,hc.y,hc.x-dir*hrx*1.3,hc.y+hr*2.1);ctx.lineTo(hc.x+dir*hrx*.3,hc.y+hr*1.3);ctx.closePath();ctx.fillStyle=dk4(hairC,.15);ctx.fill();}
    if(hs_==='messy'||o.outfit==='caveman'){for(let i=0;i<7;i++){ellipseHair4(hc.x-dir*hrx*(.4+rnd(i)*.9),hc.y+(rnd(i+3)-.2)*hr*1.6,hrx*.4,hr*.45,dk4(hairC,.1));}}}
  if(hijab){ctx.beginPath();ctx.ellipse(hc.x-dir*.005*H,hc.y+hr*.12,hrx*1.28,hr*1.24,0,0,7);ctx.fillStyle=o.hijabColor||'#5a6aa0';ctx.fill();ctx.beginPath();ctx.moveTo(hc.x-hrx*1.2,hc.y+hr*.5);ctx.quadraticCurveTo(hc.x-dir*hrx*1.7,sc.y,hc.x,sc.y+.06*H);ctx.quadraticCurveTo(hc.x+dir*hrx*1.4,sc.y,hc.x+hrx*1.2,hc.y+hr*.5);ctx.closePath();const gh=ctx.createLinearGradient(hc.x-hrx,0,hc.x+hrx,0);gh.addColorStop(0,lt4(o.hijabColor||'#5a6aa0',.1));gh.addColorStop(1,dk4(o.hijabColor||'#5a6aa0',.28));ctx.fillStyle=gh;ctx.fill();}
  // ear
  ctx.fillStyle=dk4(skin,.1);ctx.beginPath();ctx.ellipse(hc.x-dir*hrx*.82,hc.y+hr*.08,.014*H,.022*H,0,0,7);ctx.fill();
  // head
  const hg=ctx.createLinearGradient(hc.x-dir*hrx,hc.y-hr,hc.x+dir*hrx,hc.y+hr);hg.addColorStop(0,lt4(skin,.1));hg.addColorStop(1,dk4(skin,.2));
  ctx.beginPath();ctx.ellipse(hc.x,hc.y,hrx,hr,0,0,7);ctx.fillStyle=hg;ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=dk4(skin,.5);ctx.stroke();
  // nose (profile bump)
  ctx.beginPath();ctx.moveTo(hc.x+dir*hrx*.82,hc.y-hr*.02);ctx.quadraticCurveTo(hc.x+dir*hrx*1.2,hc.y+hr*.2,hc.x+dir*hrx*.84,hc.y+hr*.3);ctx.closePath();ctx.fillStyle=dk4(skin,.04);ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=dk4(skin,.5);ctx.stroke();
  // beard
  const bd=o.beard;if(bd){ctx.save();ctx.beginPath();ctx.ellipse(hc.x,hc.y,hrx,hr,0,0,7);ctx.clip();const bc=dk4(hairC,.1);ctx.fillStyle=bc;
    if(bd==='stubble'){ctx.globalAlpha=.2;ctx.beginPath();ctx.ellipse(hc.x+dir*hrx*.3,hc.y+hr*.74,hrx*.8,hr*.38,0,0,7);ctx.fill();}
    else if(bd==='full'||bd==='long'){ctx.beginPath();ctx.moveTo(hc.x-dir*hrx*.95,hc.y-hr*.1);ctx.quadraticCurveTo(hc.x-dir*hrx*.9,hc.y+hr*1.1,hc.x+dir*hrx*.3,hc.y+hr*(bd==='long'?1.7:1.15));ctx.quadraticCurveTo(hc.x+dir*hrx*1.0,hc.y+hr*.6,hc.x+dir*hrx*.9,hc.y+hr*.3);ctx.lineTo(hc.x+dir*hrx*.5,hc.y+hr*.28);ctx.quadraticCurveTo(hc.x+dir*hrx*.1,hc.y+hr*.4,hc.x-dir*hrx*.3,hc.y+hr*.18);ctx.closePath();ctx.fill();}
    else if(bd==='goatee'){ctx.beginPath();ctx.ellipse(hc.x+dir*hrx*.45,hc.y+hr*.78,hrx*.28,hr*.34,0,0,7);ctx.fill();}
    if(bd==='mustache'||bd==='full'||bd==='goatee'||bd==='long'){ctx.beginPath();ctx.ellipse(hc.x+dir*hrx*.62,hc.y+hr*.34,hrx*.38,hr*.1,-dir*.1,0,7);ctx.fill();}
    ctx.restore();}
  // face
  const ex=EXPR4[o.expr||'neutral']||EXPR4.neutral;let tk=o.talk;if(tk===undefined&&!o.silent){const l=lipAt(f+(o.fo||0));if(l!==null)tk=l;}tk=tk||0;
  const eyeY=hc.y-hr*.06,e1=hc.x+dir*hrx*.12,e2=hc.x+dir*hrx*.64,er=hrx*.19,look=o.look||{x:0,y:0};const blink=blink5(f,o.seed||0);
  for(const [exx,far] of [[e1,false],[e2,true]]){const ry=er*1.05*ex.eye*blink;ctx.beginPath();ctx.ellipse(exx,eyeY,er*(far?.82:1),Math.max(1.2,ry),0,0,7);ctx.fillStyle='#fbfbf8';ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(30,25,35,.7)';ctx.stroke();
    if(blink>.5){ctx.fillStyle='#2a1c16';ctx.beginPath();ctx.arc(exx+dir*er*.25+look.x*er*.5,eyeY+look.y*er*.4,er*.55*(far?.8:1),0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(exx+dir*er*.3+look.x*er*.5,eyeY-er*.22,er*.16,0,7);ctx.fill();}
    // brow
    const by=eyeY-er*(1.8+ex.rs*.9),tilt=ex.br*er*.9*(o.expr==='think'&&far?-.5:1);ctx.strokeStyle=dk4(hairC,.15);ctx.lineWidth=H*.0075;ctx.lineCap='round';ctx.beginPath();const inner=exx-dir*er*(far?.9:1.1),outer=exx+dir*er*(far?.7:1.2);ctx.moveTo(inner,by-tilt);ctx.lineTo(outer,by+tilt*.6);ctx.stroke();}
  // mouth
  const mx=hc.x+dir*hrx*.42,my=hc.y+hr*.5,mw=hrx*.36;ctx.lineCap='round';ctx.strokeStyle='#7a3a3a';ctx.lineWidth=H*.0065;
  const open=Math.max(tk,ex.m==='laugh'?.9:0,ex.m==='o'?.7:0,ex.m==='open'?.6:0);
  if(open>.08){ctx.beginPath();ctx.ellipse(mx,my+open*hr*.06,ex.m==='o'?mw*.35:mw*(.55+.2*open),hr*(.04+.12*open),0,0,7);ctx.fillStyle='#5a1f2a';ctx.fill();ctx.stroke();if(open>.3){ctx.fillStyle='#fff';ctx.fillRect(mx-mw*.4,my-hr*.01+open*hr*.02,mw*.8,hr*.03);}}
  else{ctx.beginPath();if(ex.m==='smile'||ex.m==='smirk'){ctx.moveTo(mx-mw,my);ctx.quadraticCurveTo(mx,my+hr*(ex.m==='smile'?.24:.1),mx+mw*(ex.m==='smirk'?1.1:1),my-(ex.m==='smirk'?hr*.08:0));}else if(ex.m==='frown'){ctx.moveTo(mx-mw*.8,my+hr*.08);ctx.quadraticCurveTo(mx,my-hr*.1,mx+mw*.8,my+hr*.08);}else if(ex.m==='wavy'){ctx.moveTo(mx-mw,my+hr*.04);ctx.quadraticCurveTo(mx-mw*.4,my-hr*.05,mx,my+hr*.04);ctx.quadraticCurveTo(mx+mw*.4,my+hr*.13,mx+mw,my+hr*.02);}else if(ex.m==='grim'){ctx.moveTo(mx-mw,my+hr*.05);ctx.lineTo(mx+mw,my+hr*.05);}else if(ex.m==='side'){ctx.moveTo(mx-mw*.6,my+hr*.04);ctx.lineTo(mx+mw*.9,my-hr*.03);}else{ctx.moveTo(mx-mw*.8,my+hr*.04);ctx.lineTo(mx+mw*.8,my+hr*.04);}ctx.stroke();}
  if(o.sweat||ex.m==='fear'){ctx.fillStyle='#bfe3ff';ctx.beginPath();const sx=hc.x-dir*hrx*.5,sy=hc.y-hr*.7+((f*.9)%30);ctx.moveTo(sx,sy-8);ctx.quadraticCurveTo(sx+6,sy+2,sx,sy+8);ctx.quadraticCurveTo(sx-6,sy+2,sx,sy-8);ctx.fill();}
  if(o.blush){ctx.fillStyle='rgba(240,120,120,.28)';ctx.beginPath();ctx.ellipse(hc.x+dir*hrx*.3,hc.y+hr*.38,hrx*.22,hr*.12,0,0,7);ctx.fill();}
  // glasses
  if(o.glasses){ctx.strokeStyle='#23252e';ctx.lineWidth=H*.0065;for(const exx of [e1,e2]){ctx.beginPath();ctx.ellipse(exx,eyeY,er*1.55,er*1.45,0,0,7);ctx.stroke();ctx.fillStyle='rgba(200,230,255,.18)';ctx.fill();}ctx.beginPath();ctx.moveTo(e1+dir*er*1.55,eyeY);ctx.lineTo(e2-dir*er*1.55,eyeY);ctx.stroke();ctx.beginPath();ctx.moveTo(e1-dir*er*1.55,eyeY);ctx.lineTo(hc.x-dir*hrx*.9,eyeY-er*.2);ctx.stroke();}
  // hair (front) / hats
  const hcol=hairC;
  if(!hijab&&hat!=='turban'&&hat!=='fez'&&hat!=='hood'&&!hood&&hat!=='kufi'){
    if(hs_==='short'||hs_==='long'||hs_==='wavy'||hs_==='messy'||hs_==='buzz'||hs_==='bun'||hs_==='curly'||hs_==='fade'){
      ctx.save();ctx.beginPath();ctx.ellipse(hc.x,hc.y,hrx*1.04,hr*1.04,0,0,7);ctx.clip();ctx.beginPath();
      const fh=hs_==='buzz'?.3:hs_==='fade'?.38:.12;ctx.moveTo(hc.x-dir*hrx*1.2,hc.y+hr*(hs_==='long'?.3:.1));ctx.lineTo(hc.x-dir*hrx*1.2,hc.y-hr*1.3);ctx.lineTo(hc.x+dir*hrx*1.2,hc.y-hr*1.3);ctx.lineTo(hc.x+dir*hrx*1.1,hc.y-hr*(hs_==='buzz'?.55:.5));
      ctx.quadraticCurveTo(hc.x+dir*hrx*.4,hc.y-hr*(.52-fh*.3),hc.x+dir*hrx*.1,hc.y-hr*.3);ctx.quadraticCurveTo(hc.x-dir*hrx*.3,hc.y-hr*.1,hc.x-dir*hrx*.55,hc.y+hr*.18);ctx.closePath();
      const gg=ctx.createLinearGradient(hc.x-hrx,hc.y-hr,hc.x+hrx,hc.y);gg.addColorStop(0,lt4(hcol,.15));gg.addColorStop(1,dk4(hcol,.25));ctx.fillStyle=gg;ctx.fill();ctx.restore();
      ctx.beginPath();ctx.ellipse(hc.x,hc.y,hrx*1.04,hr*1.04,0,PI*1.05,PI*1.95);ctx.lineWidth=1.8;ctx.strokeStyle=dk4(hcol,.5);ctx.stroke();
      if(hs_==='bun'){ellipseHair4(hc.x-dir*hrx*.9,hc.y-hr*.95,hrx*.42,hr*.36,hcol);}
      if(hs_==='curly'||hs_==='messy'){for(let i=0;i<9;i++){const a=PI*(1.05+i*.11);ellipseHair4(hc.x+Math.cos(a)*hrx*1.05*(dir>0?1:-1),hc.y+Math.sin(a)*hr*1.02,hrx*.3,hr*.26,hcol);}}
    }}
  if(hat==='fez'){ctx.save();ctx.translate(hc.x,hc.y-hr*.78);ctx.beginPath();ctx.moveTo(-hrx*.9,hr*.1);ctx.lineTo(-hrx*.7,-hr*.75);ctx.lineTo(hrx*.7,-hr*.75);ctx.lineTo(hrx*.9,hr*.1);ctx.closePath();const g=ctx.createLinearGradient(-hrx,0,hrx,0);g.addColorStop(dir>0?0:1,'#c23a3a');g.addColorStop(dir>0?1:0,'#7a1f24');ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#4a1216';ctx.stroke();ctx.strokeStyle='#111';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-hr*.75);ctx.lineTo(-dir*hrx*.5,-hr*.2+Math.sin(f*.1)*3);ctx.stroke();ctx.restore();}
  if(hat==='turban'){ctx.beginPath();ctx.ellipse(hc.x,hc.y-hr*.35,hrx*1.18,hr*.85,0,0,7);const g=ctx.createLinearGradient(hc.x-hrx,0,hc.x+hrx,0);g.addColorStop(0,o.turbanColor||'#2a5a9a');g.addColorStop(1,dk4(o.turbanColor||'#2a5a9a',.3));ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(o.turbanColor||'#2a5a9a',.5);ctx.stroke();ctx.strokeStyle=dk4(o.turbanColor||'#2a5a9a',.4);ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(hc.x,hc.y-hr*(.1+i*.28),hrx*(1.0-i*.15),PI*1.1,PI*1.9);ctx.stroke();}}
  if(hat==='kufi'){ctx.beginPath();ctx.ellipse(hc.x,hc.y-hr*.72,hrx*.95,hr*.42,0,PI,0);ctx.fillStyle='#f4f1ea';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#9a968c';ctx.stroke();}
  if(hat==='cap'){ctx.beginPath();ctx.ellipse(hc.x,hc.y-hr*.3,hrx*1.06,hr*.82,0,PI,0);const cc=o.capColor||'#2f6fb0';ctx.fillStyle=cc;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(cc,.5);ctx.stroke();ctx.beginPath();ctx.ellipse(hc.x+dir*hrx*.95,hc.y-hr*.28,hrx*.7,hr*.1,0,0,7);ctx.fillStyle=dk4(cc,.2);ctx.fill();ctx.stroke();}
  if(hat==='helmet'||hat==='hardhat'){const cc=o.capColor||'#f4c21a';ctx.beginPath();ctx.ellipse(hc.x,hc.y-hr*.3,hrx*1.15,hr*.85,0,PI,0);ctx.fillStyle=cc;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dk4(cc,.5);ctx.stroke();ctx.fillStyle=dk4(cc,.15);ctx.fillRect(hc.x-hrx*1.3,hc.y-hr*.32,hrx*2.6,hr*.14);ctx.strokeRect(hc.x-hrx*1.3,hc.y-hr*.32,hrx*2.6,hr*.14);}
  if(hat==='crown'){ctx.beginPath();ctx.moveTo(hc.x-hrx*.8,hc.y-hr*.85);ctx.lineTo(hc.x-hrx*.9,hc.y-hr*1.5);ctx.lineTo(hc.x-hrx*.4,hc.y-hr*1.15);ctx.lineTo(hc.x,hc.y-hr*1.6);ctx.lineTo(hc.x+hrx*.4,hc.y-hr*1.15);ctx.lineTo(hc.x+hrx*.9,hc.y-hr*1.5);ctx.lineTo(hc.x+hrx*.8,hc.y-hr*.85);ctx.closePath();const g=ctx.createLinearGradient(0,hc.y-hr*1.6,0,hc.y-hr*.85);g.addColorStop(0,'#ffe27a');g.addColorStop(1,'#d19a1a');ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#7a5a10';ctx.stroke();}
  if(hat==='headband'){ctx.fillStyle=o.capColor||'#c0392b';ctx.fillRect(hc.x-hrx*1.02,hc.y-hr*.42,hrx*2.04,hr*.14);}
  if(hijab){ctx.beginPath();ctx.ellipse(hc.x,hc.y-hr*.1,hrx*1.08,hr*1.12,0,PI*1.02,PI*1.98);ctx.lineWidth=hr*.2;ctx.strokeStyle=o.hijabColor||'#5a6aa0';ctx.stroke();}
  if(hood&&kindR){ctx.beginPath();ctx.ellipse(hc.x,hc.y-hr*.06,hrx*1.04,hr*1.06,0,dir>0?PI*.98:PI*1.4,dir>0?PI*1.6:PI*2.02);ctx.lineWidth=hr*.2;ctx.lineCap='round';ctx.strokeStyle=outfit.top;ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=dk4(outfit.top,.5);ctx.stroke();}
  // ---- near arm over everything
  drawArm(1,false);
  const out={head:[hc.x,hc.y],hands:[[A[0].wr.x,A[0].wr.y],[A[1].wr.x,A[1].wr.y]],feet:[[L[0].an.x,L[0].an.y],[L[1].an.x,L[1].an.y]],hip:[hip.x,hip.y],H};
  if(o.hold)o.hold(A[1].wr.x,A[1].wr.y,(P.sh[1]+P.el[1])*dir,dir);
  if(o.holdFar)o.holdFar(A[0].wr.x,A[0].wr.y,(P.sh[0]+P.el[0])*dir,dir);
  ctx.restore();
  return out;}
// quick world-space helper: position of the near hand etc. isn't needed outside; use person()'s return value.
// walkX(f,f0,f1,x0,x1): linear tween helper for walking characters (use with pose:'walk', dir=sign(x1-x0)).
const walkX=(f,f0,f1,x0,x1)=>lerp(x0,x1,clamp((f-f0)/(f1-f0)));
