// v3_bg.js — richer backgrounds (all flat 2D). Load after world.js.
// Every bgXxx(f,o) draws in scene space (call inside scene(), before characters). o.gy = ground line y (default 1250).
// Layers use parallax against the global `cam`, so camera pans feel deep without any 3D.
const PAL={ink:'#1d2140',sand:'#f1c27d',sandD:'#d9a35c',sky:'#bfe6ff',night:'#141a44',night2:'#222a66',mint:'#7fe0c6',coral:'#ff7a5c',violet:'#7a5cff',
  rose:'#ff4f79',sun:'#ffd23f',leaf:'#3fbf7f',leafD:'#2a9a63',zelBlue:'#1f5fbf',zelRed:'#c93a3a',zelGreen:'#1f8f6a',zelGold:'#e8b53f',clay:'#c9775a'};
function par(p,fn){ctx.save();ctx.translate(cam.x*(1-p),cam.y*(1-p)*.35);fn();ctx.restore();}
function grad(x,y,w,h,c1,c2,hor){const g=hor?ctx.createLinearGradient(x,y,x+w,y):ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);}
function groundV3(y,col,o={}){const {line=true,tex='none',f=0}=o;grad(-1400,y,4000,1500,col,mixc(col,C.ink,.22));
  if(line){ctx.fillStyle=C.ink;ctx.fillRect(-1400,y-3,4000,8);}
  ctx.fillStyle=mixc(col,C.white,.25);ctx.fillRect(-1400,y+5,4000,10);
  if(tex==='dots'){ctx.fillStyle=mixc(col,C.ink,.15);for(let i=0;i<60;i++){ctx.beginPath();ctx.ellipse(-1200+rnd(i)*3600,y+40+rnd(i+90)*400,10+rnd(i+5)*14,4,0,0,7);ctx.fill();}}
  if(tex==='planks'){ctx.strokeStyle='rgba(29,33,64,.25)';ctx.lineWidth=4;for(let k=1;k<10;k++){ctx.beginPath();ctx.moveTo(-1400,y+k*k*7+k*20);ctx.lineTo(2600,y+k*k*7+k*20);ctx.stroke();}}}
function glowDisc(x,y,r,col,rings=4){for(let i=rings;i>=1;i--){ctx.globalAlpha=.16;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r*(1+i*.35),0,7);ctx.fill();}ctx.globalAlpha=1;}
function rayFan(x,y,f,n=14,len=1600,col='rgba(255,255,255,.12)',sp=.004){ctx.save();ctx.translate(x,y);ctx.rotate(f*sp);ctx.fillStyle=col;for(let i=0;i<n;i++){const a=i/n*PI*2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*len,Math.sin(a)*len);ctx.lineTo(Math.cos(a+PI/n*.9)*len,Math.sin(a+PI/n*.9)*len);ctx.closePath();ctx.fill();}ctx.restore();}
function ridge(base,amp,k,ph,col,y1=2200,x0=-1400,x1=2600,round=0){ctx.beginPath();ctx.moveTo(x0,y1);for(let x=x0;x<=x1;x+=30)ctx.lineTo(x,base+amp*Math.sin(x*k+ph)+amp*.45*Math.sin(x*k*2.3+ph*1.7));ctx.lineTo(x1,y1);ctx.closePath();ctx.fillStyle=col;ctx.fill();}
function pine(x,y,s=1,col=PAL.leafD){ctx.save();ctx.translate(x,y);ctx.scale(s,s);rr(-14,-60,28,60,4);shape(C.woodD,5);for(let i=0;i<3;i++){const w=110-i*24,yy=-50-i*70;shp(()=>{ctx.beginPath();ctx.moveTo(0,yy-90);ctx.lineTo(w,yy);ctx.lineTo(-w,yy);ctx.closePath();},mixc(col,C.white,i*.08),6,{dark:.18});}ctx.restore();}
function cactus(x,y,s=1,col='#4fb36b'){ctx.save();ctx.translate(x,y);ctx.scale(s,s);shp(()=>rr(-26,-190,52,190,26),col,6);shp(()=>rr(-84,-130,40,24,12),col,6);shp(()=>rr(-84,-150,26,70,13),col,6);shp(()=>rr(44,-110,40,24,12),col,6);shp(()=>rr(58,-130,26,60,13),col,6);ctx.restore();}
function flower(x,y,s=1,col=PAL.rose,f=0){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(f*.06+x)*.05);ctx.scale(s,s);ctx.strokeStyle=C.ink;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-70);ctx.stroke();ctx.strokeStyle=PAL.leaf;ctx.lineWidth=6;ctx.stroke();
  for(let i=0;i<5;i++){const a=i/5*PI*2;ctx.beginPath();ctx.arc(Math.cos(a)*16,-84+Math.sin(a)*16,14,0,7);shape(col,4);}ctx.beginPath();ctx.arc(0,-84,10,0,7);shape(C.yellow,4);ctx.restore();}
function fanous(x,y,s=1,f=0,col=PAL.zelGold,on=1){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(f*.05+x)*.04);ctx.scale(s,s);ctx.strokeStyle=C.ink;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,-120);ctx.lineTo(0,-84);ctx.stroke();
  if(on)glowDisc(0,0,60,'rgba(255,210,90,1)',3);shp(()=>{ctx.beginPath();ctx.moveTo(-16,-84);ctx.lineTo(16,-84);ctx.lineTo(48,-30);ctx.lineTo(18,30);ctx.lineTo(-18,30);ctx.lineTo(-48,-30);ctx.closePath();},col,6,{dark:.2});
  ctx.fillStyle=on?'#fff3b0':'#7a6a40';for(const [a,b] of [[-26,-40],[0,-40],[26,-40],[-12,-4],[12,-4]]){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+9,b+18);ctx.lineTo(a,b+36);ctx.lineTo(a-9,b+18);ctx.closePath();ctx.fill();}
  ctx.beginPath();ctx.arc(0,40,10,0,7);shape(col,5);ctx.restore();}
// zellige (Moroccan tile) band / pattern, drawn inside rect
function zellige(x,y,w,h,s=60,c1=PAL.zelBlue,c2=PAL.zelGold,c3=PAL.zelGreen){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle=mixc(c1,C.ink,.3);ctx.fillRect(x,y,w,h);
  for(let j=0;j*s<h+s;j++)for(let i=0;i*s<w+s;i++){const cx=x+i*s+s/2,cy=y+j*s+s/2,r=s*.46;ctx.save();ctx.translate(cx,cy);ctx.rotate(PI/4);ctx.fillStyle=(i+j)%2?c1:c3;ctx.fillRect(-r*.7,-r*.7,r*1.4,r*1.4);ctx.rotate(PI/4);ctx.fillStyle=c2;ctx.fillRect(-r*.42,-r*.42,r*.84,r*.84);ctx.rotate(PI/4);ctx.fillStyle=(i+j)%2?c3:c1;ctx.fillRect(-r*.2,-r*.2,r*.4,r*.4);ctx.restore();}
  ctx.restore();ctx.lineWidth=5;ctx.strokeStyle=C.ink;ctx.strokeRect(x,y,w,h);}
function archDoor(x,y,w,h,col='#f6e3c0',inner='#2a2f66',trim=PAL.zelBlue){ // horseshoe-ish arch, base at y
  ctx.save();ctx.translate(x,y);shp(()=>{ctx.beginPath();ctx.moveTo(-w/2-16,0);ctx.lineTo(-w/2-16,-h+w/2);ctx.arc(0,-h+w/2,w/2+16,PI,0);ctx.lineTo(w/2+16,0);ctx.closePath();},trim,6,{dark:.18});
  ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(-w/2,-h+w/2);ctx.arc(0,-h+w/2,w/2,PI,0);ctx.lineTo(w/2,0);ctx.closePath();ctx.fillStyle=inner;ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=C.ink;ctx.stroke();ctx.restore();}

// ---------------- full backgrounds
function bgDesert(f,o={}){const gy=o.gy||1250;
  par(.05,()=>{rayFan(800,330,f,12,2000,'rgba(255,255,255,.10)',.003);glowDisc(800,330,110,'#fff2b0',4);ctx.beginPath();ctx.arc(800,330,110,0,7);shape(PAL.sun,0);});
  par(.2,()=>{ridge(gy-250,60,.003,1,mixc('#f6c98a','#ffffff',.2));});
  par(.4,()=>{ridge(gy-130,80,.0045,3,'#efb86c');for(let i=0;i<3;i++){ctx.fillStyle='rgba(29,33,64,.5)';const cx=-200+i*700+((f*.3)%80);ctx.fillRect(cx,gy-150,10,26);}});
  par(.7,()=>{ridge(gy-40,50,.007,5,'#e6a85a');});
  groundV3(gy,PAL.sand,{tex:'dots'});par(1,()=>{cactus(160,gy+4,.9);cactus(980,gy+30,.7);});}
function bgCity(f,o={}){const gy=o.gy||1250,night=o.night||0;
  const bcol=(p)=>mixc(night?'#2c3470':'#9fb4e8',night?'#0c1030':'#ffffff',p);
  if(night){par(.02,()=>{stars(f,50,1500,800,-100);moonDisc(850,260,80);});}else par(.03,()=>{softCloud(200+(f*.3)%1500-300,300,1.4);softCloud(800+(f*.2)%1500-300,200,1);});
  const bld=(seed,base,n,col,hh,ww)=>{for(let i=0;i<n;i++){const w=ww*(.7+rnd(i+seed)*.8),h=hh*(.5+rnd(i*3+seed)*.9),x=-500+i*ww*1.1;ctx.fillStyle=col;ctx.fillRect(x,base-h,w,h+200);ctx.fillStyle=C.ink;ctx.fillRect(x,base-h,w,5);
    const wc=night?'#ffd978':mixc(col,C.white,.35);for(let a=0;a<w-30;a+=34)for(let b=20;b<h-20;b+=44){if(night&&rnd(a*7+b+i+seed)<.45)continue;ctx.fillStyle=wc;ctx.fillRect(x+16+a,base-h+b,18,24);}}};
  par(.15,()=>bld(1,gy-60,16,bcol(.15),700,150));par(.35,()=>bld(9,gy,13,bcol(.4),520,190));par(.6,()=>bld(5,gy+30,10,bcol(.65),380,230));
  groundV3(gy+30,night?'#3a4170':'#8a93b5');ctx.fillStyle=night?'#2b3158':'#6d7699';ctx.fillRect(-1400,gy+30,4000,18);
  ctx.fillStyle='rgba(255,255,255,.6)';for(let x=-200-(f*3%160);x<1400;x+=160)ctx.fillRect(x,gy+150,90,10);
  par(1,()=>{for(const x of [140,540,940]){ctx.fillStyle=C.ink;ctx.fillRect(x-5,gy-240,10,270);ctx.fillRect(x-5,gy-240,52,8);if(night)glowDisc(x+46,gy-224,26,'#fff0a0',3);ctx.beginPath();ctx.arc(x+46,gy-224,14,0,7);ctx.fillStyle=night?'#fff3b0':'#c8d2f0';ctx.fill();}});}
function bgSpace(f,o={}){grad(-1400,-300,4000,2800,'#0b0f33','#2b1a63');
  par(.03,()=>{for(let i=0;i<8;i++){ctx.globalAlpha=.12;ctx.fillStyle=['#7a5cff','#ff4f79','#25b8a8'][i%3];ctx.beginPath();ctx.arc(rnd(i)*1500-200,rnd(i+9)*1700,200+rnd(i+3)*160,0,7);ctx.fill();}ctx.globalAlpha=1;});
  par(.08,()=>stars(f,70,1500,1900,-100));par(.18,()=>stars(f+30,40,1500,1900,-100));
  par(.3,()=>{planet(180,420,.9,'#ff9b54','#ffd08a',f,true);planet(900,1280,.55,'#5cc8ff','#bfeaff',f,false);});
  const t=(f%240)/240;if(t<.35){const k=t/.35;ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(1100-k*900,100+k*500);ctx.lineTo(1100-k*900+120,100+k*500-70);ctx.stroke();}}
function bgOcean(f,o={}){grad(-1400,-300,4000,2800,'#5fd3ff','#0a4f9e');
  par(.05,()=>{ctx.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<7;i++){ctx.beginPath();const x=i*220-100+Math.sin(f*.01+i)*40;ctx.moveTo(x,-100);ctx.lineTo(x+120,-100);ctx.lineTo(x+360,1700);ctx.lineTo(x+120,1700);ctx.closePath();ctx.fill();}});
  par(.3,()=>{for(let i=0;i<10;i++){const x=((rnd(i)*1500+f*(1+rnd(i+4)*2))%1700)-300,y=300+rnd(i+7)*900;fish(x,y,.7+rnd(i+2)*.5,f+i*9,['#ff9b54','#ffd23f','#ff6f91'][i%3]);}});
  const gy=o.gy||1330;grad(-1400,gy,4000,800,'#e9d28f','#a98f55');ctx.fillStyle=C.ink;ctx.fillRect(-1400,gy-3,4000,7);
  par(.9,()=>{for(let i=0;i<9;i++)seaweed(-100+i*150+rnd(i)*40,gy+6,.8+rnd(i+3)*.6,f,i);});
  bubbles(f,18);}
function seaweed(x,y,s,f,i){ctx.save();ctx.translate(x,y);ctx.lineCap='round';for(const [w,c] of [[34*s,C.ink],[22*s,i%2?'#2fbf7a':'#1f9a62']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(0,0);for(let k=1;k<=6;k++)ctx.lineTo(Math.sin(f*.07+i+k*.7)*18*k/3*s,-k*42*s);ctx.stroke();}ctx.restore();}
function fish(x,y,s=1,f=0,col='#ff9b54'){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const w=Math.sin(f*.3)*.18;shp(()=>{ctx.beginPath();ctx.moveTo(-46,0);ctx.lineTo(-76,-26+w*40);ctx.lineTo(-76,26+w*40);ctx.closePath();},mixc(col,C.ink,.15),5,{dark:0});
  shp(()=>{ctx.beginPath();ctx.ellipse(0,0,56,34,0,0,7);},col,6);ctx.beginPath();ctx.arc(26,-6,9,0,7);ctx.fillStyle=C.white;ctx.fill();ctx.beginPath();ctx.arc(28,-6,4.5,0,7);ctx.fillStyle=C.ink;ctx.fill();ctx.restore();}
function bubbles(f,n=14,x0=-200,x1=1300){ctx.save();ctx.lineWidth=4;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<n;i++){const sp=1.3+rnd(i)*2.4,y=1950-((f*sp+rnd(i+5)*2200)%2200),x=x0+rnd(i+1)*(x1-x0)+Math.sin(f*.05+i)*18,r=8+rnd(i+2)*20;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();}ctx.restore();}
function bgForest(f,o={}){const gy=o.gy||1250;
  par(.03,()=>{glowDisc(220,300,90,'#fff4b8',4);ctx.beginPath();ctx.arc(220,300,90,0,7);ctx.fillStyle='#fff9d0';ctx.fill();softCloud(700+(f*.25)%1500-300,260,1.3);});
  par(.2,()=>{ridge(gy-300,90,.0035,2,'#8fd3a8');});par(.35,()=>{ridge(gy-170,70,.005,4,'#5fbf86');for(let i=0;i<12;i++)pine(-300+i*190,gy-110+Math.sin(i)*20,.55,'#3c9f6e');});
  par(.65,()=>{for(let i=0;i<8;i++)pine(-200+i*260+rnd(i)*60,gy-10,.85+rnd(i+1)*.3,i%2?PAL.leafD:'#2f8f5a');});
  groundV3(gy,'#6fcf7f',{tex:'dots'});par(1,()=>{for(let i=0;i<8;i++)flower(-100+i*190+rnd(i)*60,gy+60+rnd(i+3)*140,.8,[PAL.rose,C.yellow,'#fff','#b58cff'][i%4],f);});
  for(let i=0;i<3;i++){const x=((f*(1.5+i*.4)+i*500)%1500)-200,y=350+i*120+Math.sin(f*.1+i)*18;ctx.strokeStyle=C.ink;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-22,y);ctx.quadraticCurveTo(x-11,y-14*Math.sin(f*.5+i),x,y);ctx.quadraticCurveTo(x+11,y-14*Math.sin(f*.5+i),x+22,y);ctx.stroke();}}
function bgClass(f,o={}){const gy=o.gy||1250;ctx.fillStyle='#fbe7c4';ctx.fillRect(-1400,-300,4000,gy+300);ctx.fillStyle='#f0cf9c';ctx.fillRect(-1400,gy-160,4000,160);ctx.fillStyle=C.ink;ctx.fillRect(-1400,gy-163,4000,6);
  shp(()=>rr(120,320,840,520,18),'#2e6f5e',10,{dark:.18});ctx.fillStyle='#3d8a75';ctx.fillRect(138,338,804,484);ctx.fillStyle=C.woodD;ctx.fillRect(120,840,840,22);
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(200,420);ctx.quadraticCurveTo(300,380,380,430);ctx.moveTo(210,520);ctx.lineTo(520,520);ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(760,834,40,10);
  clockProp(1000,230,70,f);windowFrame(-60,420,.9);groundV3(gy,'#c58b4e',{tex:'planks'});}
function clockProp(x,y,r,f){clock(x,y,r,f,.05);}
function windowFrame(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);shp(()=>rr(0,0,230,300,12),'#bfe6ff',8,{dark:.1});ctx.strokeStyle=C.ink;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(115,0);ctx.lineTo(115,300);ctx.moveTo(0,150);ctx.lineTo(230,150);ctx.stroke();ctx.restore();}
function bgLab(f,o={}){const gy=o.gy||1250;ctx.fillStyle='#d9f2ee';ctx.fillRect(-1400,-300,4000,gy+300);ctx.strokeStyle='rgba(29,33,64,.12)';ctx.lineWidth=3;for(let x=-1400;x<2600;x+=120){ctx.beginPath();ctx.moveTo(x,-300);ctx.lineTo(x,gy);ctx.stroke();}for(let y=0;y<gy;y+=120){ctx.beginPath();ctx.moveTo(-1400,y);ctx.lineTo(2600,y);ctx.stroke();}
  for(const [y,xs] of [[420,[120,420,720]],[760,[260,560,860]]]){rr(60,y,960,24,6);shape(C.woodD,6);xs.forEach((x,i)=>{flask(x,y,.55,.4+((i+y/100)%3)*.2,[C.teal,C.juice,C.yellow][(i+(y>500?1:0))%3]);});}
  ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(-1400,gy-230,4000,18);groundV3(gy,'#8fa8b8',{tex:'none'});shp(()=>rr(-100,gy-210,1280,210,10),'#e8eef2',8,{dark:.12});}
function bgSouk(f,o={}){const gy=o.gy||1250;grad(-1400,-300,4000,gy+300,'#ffd9a0','#ffb978');
  par(.25,()=>{for(let i=0;i<6;i++)archDoor(-250+i*360,gy-90,190,420,'#f6e3c0','#3a2a55',[PAL.zelBlue,PAL.zelRed,PAL.zelGreen][i%3]);});
  par(.6,()=>{zellige(-1400,gy-540,4000,70,50);for(let i=0;i<9;i++)fanous(-200+i*190,gy-640+rnd(i)*80,.75,f+i*13,[PAL.zelGold,PAL.zelRed,PAL.zelGreen][i%3]);});
  ctx.fillStyle='#f3d3a0';ctx.fillRect(-1400,gy-120,4000,130);ctx.fillStyle=C.ink;ctx.fillRect(-1400,gy-123,4000,6);
  for(let x=-1400;x<2600;x+=240){ctx.fillStyle=(x/240)%2?'#d6563c':'#f4eadf';ctx.beginPath();ctx.moveTo(x,gy-120);ctx.lineTo(x+240,gy-120);ctx.lineTo(x+210,gy-60);ctx.lineTo(x+30,gy-60);ctx.closePath();ctx.fill();}
  groundV3(gy,'#cfa072',{tex:'dots'});}
function bgRiad(f,o={}){const gy=o.gy||1250;grad(-1400,-300,4000,gy+300,'#cfe9ff','#f9efd8');ctx.fillStyle='#f6e3c0';ctx.fillRect(-1400,gy-640,4000,640);zellige(-1400,gy-640,4000,64,48);
  for(const x of [-60,540,1140])archDoor(x,gy-90,260,560,'#f6e3c0','#31407a',PAL.zelGreen);
  rr(-1400,gy-90,4000,90,0);ctx.fillStyle='#e8c99a';ctx.fill();zellige(-1400,gy,4000,420,70,PAL.zelBlue,PAL.zelGold,PAL.zelRed);
  par(1,()=>{palm(120,gy-40,.7,f);palm(960,gy-40,.7,f+20);});}
function bgGrid(f,o={}){const gy=o.gy||1250;grad(-1400,-300,4000,2800,'#0e1233','#1a1f5c');ctx.strokeStyle='rgba(110,130,255,.22)';ctx.lineWidth=3;const sc=((f*.5)%100);for(let x=-1400;x<2600;x+=100){ctx.beginPath();ctx.moveTo(x,-300);ctx.lineTo(x,2400);ctx.stroke();}for(let y=-300-100+sc;y<2400;y+=100){ctx.beginPath();ctx.moveTo(-1400,y);ctx.lineTo(2600,y);ctx.stroke();}
  for(let i=0;i<7;i++){const x=rnd(i)*1100,y=((rnd(i+3)*2000+f*(1+rnd(i)*2))%2200)-100;ctx.globalAlpha=.5;ctx.fillStyle=['#7a5cff','#25b8a8','#ff4f79'][i%3];ctx.beginPath();ctx.arc(x,y,6+rnd(i+1)*8,0,7);ctx.fill();}ctx.globalAlpha=1;}
function bgPaper(f,o={}){ctx.fillStyle='#fbf7ec';ctx.fillRect(-1400,-300,4000,2800);ctx.fillStyle='rgba(29,33,64,.12)';for(let x=-1400;x<2600;x+=54)for(let y=-300;y<2400;y+=54){ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();}}
function bgBlobs(f,o={}){const c=o.cols||['#7a5cff','#ff4f79','#25b8a8','#ffd23f'];grad(-1400,-300,4000,2800,o.c1||'#241b5e',o.c2||'#4b2a8f');for(let i=0;i<7;i++){ctx.globalAlpha=.35;ctx.fillStyle=c[i%c.length];ctx.beginPath();const x=540+Math.cos(f*.01*(1+i*.2)+i*2)*(300+i*60),y=960+Math.sin(f*.013*(1+i*.15)+i)*(500+i*40),r=140+i*34;ctx.ellipse(x,y,r*(1+.2*Math.sin(f*.03+i)),r,f*.01+i,0,7);ctx.fill();}ctx.globalAlpha=1;}
function bgStage(f,o={}){const gy=o.gy||1250;grad(-1400,-300,4000,2800,'#2a1138','#0e0620');for(const x of [-100,1180]){const sw=Math.sin(f*.03)*10;ctx.fillStyle='#9b1c3a';ctx.beginPath();ctx.moveTo(x-300,-300);ctx.lineTo(x+300,-300);ctx.lineTo(x+160+sw,gy);ctx.lineTo(x-260,gy);ctx.closePath();ctx.fill();ctx.strokeStyle=C.ink;ctx.lineWidth=6;ctx.stroke();}
  ctx.save();ctx.globalAlpha=.22;ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.moveTo(500,-300);ctx.lineTo(580,-300);ctx.lineTo(900,gy);ctx.lineTo(180,gy);ctx.closePath();ctx.fill();ctx.restore();groundV3(gy,'#6b3b1f',{tex:'planks'});ctx.fillStyle='rgba(255,246,200,.35)';ctx.beginPath();ctx.ellipse(540,gy+40,380,40,0,0,7);ctx.fill();}
// planet with optional ring
function planet(x,y,s,col,col2,f=0,ring=false){ctx.save();ctx.translate(x,y);ctx.scale(s,s);if(ring){ctx.save();ctx.rotate(-.35);ctx.beginPath();ctx.ellipse(0,0,230,52,0,PI,PI*2);ctx.lineWidth=22;ctx.strokeStyle=col2;ctx.stroke();ctx.restore();}
  shp(()=>{ctx.beginPath();ctx.arc(0,0,130,0,7);},col,8,{dark:.22,dx:-22,dy:-18});ctx.save();ctx.beginPath();ctx.arc(0,0,126,0,7);ctx.clip();ctx.fillStyle=col2;ctx.globalAlpha=.55;ctx.fillRect(-140,-34,280,22);ctx.fillRect(-140,28,280,30);ctx.restore();
  if(ring){ctx.save();ctx.rotate(-.35);ctx.beginPath();ctx.ellipse(0,0,230,52,0,0,PI);ctx.lineWidth=22;ctx.strokeStyle=col2;ctx.stroke();ctx.restore();}ctx.restore();}
