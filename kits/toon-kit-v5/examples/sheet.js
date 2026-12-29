// Character & props sheets (v2). Page 1 = cast, page 2 = props/backgrounds/fx. render_sheet.cjs writes both PNGs.
const PAGE=(new URLSearchParams(location.search)).get('p')||'1';
const lab=(t,x,y,sz=20)=>{ctx.fillStyle=C.ink;ctx.font='bold '+sz+'px DejaVu Sans';ctx.direction='ltr';ctx.textAlign='center';ctx.fillText(t,x,y);};
ctx.fillStyle='#fff3d6';ctx.fillRect(0,0,W,H);
if(PAGE==='1'){
  T('الشخصيات — v2',540,56,56,C.ink);
  const ex=['neutral','happy','laugh','shock','worry','smug','proud','sad','angry','wink','think','love','sleepy','cry'];
  ex.forEach((e,i)=>{const x=80+(i%7)*154,y=250+Math.floor(i/7)*215;kid({x,y,s:.5,f:10,expr:e,L:{a:15},R:{a:i%2?150:15},seed:i});lab(e,x,y+26,16);});
  // hair styles
  const hs=['cap','bald','spiky','long','bun','curly','ponytail','afro','fringe'];
  hs.forEach((h,i)=>{const x=80+(i%7)*154,y=770+Math.floor(i/7)*215;kid({x,y,s:.5,f:10,expr:'happy',hairStyle:h,hair:i%3?C.hair:'#2a2a3a',jacket:[C.teal,C.juice,C.yellow,C.navy,C.teal,C.juice,C.yellow,C.navy,C.teal][i],L:{a:15},R:{a:15},seed:i});lab(h,x,y+26,16);});
  // hats
  const ht=['turban','fez','kufi','crown','top','cap','beanie','pith','hijab'];
  ht.forEach((h,i)=>{const x=80+(i%7)*154,y=1260+Math.floor(i/7)*215;kid({x,y,s:.5,f:10,expr:'happy',hat:h,hijab:0,jacket:[C.cream,C.teal,C.navy,C.juice,C.navy,C.yellow,C.juice,C.wood,C.teal][i],L:{a:15},R:{a:15},seed:i+3,outfit:i%3===0?'robe':'shirt'});lab(h,x,y+26,16);});
  // outfits / extras
  kid({x:100,y:1730,s:.5,f:10,expr:'smug',outfit:'suit',beard:'full',glasses:true,age:1,hat:null,L:{a:15},R:{a:15}});lab('suit·beard·glasses·age',100,1756,13);
  kid({x:290,y:1730,s:.5,f:10,expr:'happy',outfit:'dress',jacket:C.juice,hairStyle:'long',L:'wave',R:{a:15}});lab('dress·long·wave',290,1756,13);
  kid({x:480,y:1730,s:.5,f:10,expr:'cry',hairStyle:'bun',L:{a:15},R:{a:15}});lab('cry',480,1756,13);
  kid({x:670,y:1730,s:.5,f:22,expr:'happy',walk:22*.5,hat:'kufi',beard:'mustache',jacket:C.navy,cape:C.juice,seed:2});lab('walk·cape',670,1756,13);
  kid({x:860,y:1730,s:.5,f:10,expr:'neutral',talk:.8,skin:'#c68a5a',hairStyle:'curly',hair:'#2a2a3a',L:'cheer',R:'point'});lab('talk·skin·cheer·point',860,1756,13);
  [[C.skin,'skin'],['#f6d3b3','light'],['#c68a5a','tan'],['#8d5a3a','brown'],['#5a3a28','dark']].forEach(([c,n],i)=>{ctx.fillStyle=c;ctx.fillRect(60+i*190,1800,170,50);ctx.strokeStyle=C.ink;ctx.lineWidth=4;ctx.strokeRect(60+i*190,1800,170,50);lab(n,145+i*190,1880,15);});
}else{
  T('الأغراض والخلفيات والمؤثرات',540,56,52,C.ink);
  const P=[['crate',x=>crate(x,0,.7)],['sack',x=>sack(x,0,.8)],['goldBar',x=>goldBar(x,-10,.9)],['key',x=>keyProp(x-30,-30,.6)],['book',x=>bookProp(x,0,.6)],['book open',x=>bookProp(x,0,.5,C.juice,1)],['scroll',x=>scrollProp(x,-110,.45)],
    ['map',x=>mapProp(x,-90,150,180)],['ship',x=>ship(x,0,.55)],['camel',x=>camel(x,0,.48)],['house',x=>house(x,0,110,100)],['palace',x=>palace(x,0,.7)],['castle',x=>castle(x,0,.34)],['tent',x=>tent(x,0,.6)],
    ['teapot',x=>teapot(x+20,-110,.5)],['tea glass',x=>teaGlass(x,0,.9)],['lamp',x=>lamp(x,0,.8)],['clock',x=>clock(x,-90,70,6)],['calendar',x=>calendar(x,-110,.45,ar(7))],['flask',x=>flask(x,0,.5)],
    ['magnifier',x=>magnifier(x-30,-110,.7)],['gear',x=>gear(x,-80,48,.3)],['trophy',x=>trophy(x,0,.5)],['chest',x=>chest(x,0,.6,1)],['scale',x=>balanceScale(x,0,.45,.12)],['tree',x=>tree(x,0,.4)],['palm',x=>palm(x,0,.4,5)],['check/x',x=>{checkMark(x-30,-60,.7);xMark(x+34,-60,.7);}],['heart/star',x=>{heartShape(x-30,-60,1);starShape(x+36,-60,34);}],['bubble',x=>bubble(x,-100,110,70,x-20,-30,{txt:'أهلا',size:30})]];
  P.forEach(([n,fn],i)=>{const x=95+(i%6)*178,y=250+Math.floor(i/6)*215;ctx.save();ctx.translate(0,y);fn(x);ctx.restore();lab(n,x,y+28,16);});
  // backgrounds strip
  const bg=(i,name,fn)=>{const x=40+i*340,y=1160;ctx.save();ctx.beginPath();ctx.rect(x,y,320,420);ctx.clip();ctx.translate(x,y);ctx.scale(.3333,.3333);ctx.fillStyle='#ffe9b8';ctx.fillRect(0,0,960,1260);fn();ctx.restore();ctx.strokeStyle=C.ink;ctx.lineWidth=5;ctx.strokeRect(x,y,320,420);lab(name,x+160,y+450,18);};
  bg(0,'desert',()=>{sunDisc(700,300,90);dunes(700,40,.004,0,'#f1c27d');dunes(900,30,.007,200,'#d9a05b');palm(240,900,1.3,3);});
  bg(1,'sea',()=>{ctx.fillStyle='#cfe9ff';ctx.fillRect(0,0,960,1260);softCloud(260,260,1.2);softCloud(700,420,1);water(620,5);ship(480,640,1.6,5);});
  bg(2,'night city',()=>{ctx.fillStyle='#161c45';ctx.fillRect(0,0,960,1260);stars(6,50,960,600);moonDisc(720,300,110);skyline(980,'#3a4a8f','dome',3);ground(980,'#252c63');});
  // fx strip
  ctx.fillStyle='#e8f0ff';ctx.fillRect(40,1660,1000,200);ctx.strokeStyle=C.ink;ctx.lineWidth=5;ctx.strokeRect(40,1660,1000,200);
  ctx.save();ctx.beginPath();ctx.rect(40,1660,1000,200);ctx.clip();confetti(9,0,30,180,1780,30);rainFx(8,14,'#7aa7d8',300,420,1660,1860);speedLines(5,'rgba(29,33,64,.4)',5,1670,1850);ringFx(580,1760,.4,C.juice,120);burst(700,1760,.3,10,30,100,C.juice);heartsFx(860,1840,10);steamFx(980,1830,4);ctx.restore();
  lab('confetti · rain · speed lines · ring · burst · hearts · steam',540,1885,16);
}
