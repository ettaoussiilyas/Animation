// v3 sheets. ?p=1 cast  ?p=2 props  ?p=3 backgrounds  ?p=4 transitions  ?p=5 text+fx
const PAGE=(new URLSearchParams(location.search)).get('p')||'1';
const lab=(t,x,y,sz=18,col=C.ink)=>{ctx.save();ctx.fillStyle=col;ctx.font='bold '+sz+'px DejaVu Sans';ctx.direction='ltr';ctx.textAlign='center';ctx.fillText(t,x,y);ctx.restore();};
ctx.fillStyle='#fff3d6';ctx.fillRect(0,0,W,H);
cam={x:540,y:960,z:1,r:0};
if(PAGE==='1'){
  T('الشخصيات v3',540,56,56,C.ink);
  const ex=['neutral','happy','laugh','shock','worry','smug','proud','sad','angry','wink','think','love','sleepy','cry'];
  ex.forEach((e,i)=>{const x=80+(i%7)*154,y=250+Math.floor(i/7)*215;kid({x,y,s:.5,f:10,expr:e,L:{a:15},R:{a:i%2?150:15},seed:i});lab(e,x,y+26,16);});
  // new cast
  const Y=720;
  bot({x:100,y:Y,s:.62,f:10,col:'#8fa3ff'});lab('bot happy',100,Y+28);
  bot({x:260,y:Y,s:.62,f:10,col:'#ff9bb0',expr:'shock'});lab('bot shock',260,Y+28);
  bot({x:420,y:Y,s:.62,f:10,col:'#7fe0c6',expr:'angry',R:150});lab('bot angry',420,Y+28);
  bot({x:580,y:Y,s:.62,f:10,col:'#ffd23f',expr:'sad'});lab('bot sad',580,Y+28);
  cat({x:760,y:Y,s:.7,f:10});lab('cat',760,Y+28);
  cat({x:930,y:Y,s:.7,f:10,col:'#9aa6c4',expr:'shock',face:-1});lab('cat shock',930,Y+28);
  bird(540,850,.7,10);lab('bird',540,900);bird(720,850,.7,16,'#ff7aa8');lab('bird',720,900);
  // acts
  const acts=['hop','celebrate','nod','shake','bow','shiver','fall','think','wave'];
  acts.forEach((a,i)=>{const x=80+(i%7)*154,y=1130+Math.floor(i/7)*215;kidA({x,y,s:.5,f:14,act:a,a0:6,expr:'happy',seed:i,jacket:[C.teal,C.juice,C.yellow,C.navy][i%4],silent:true,L:undefined});lab('act:'+a,x,y+26,15);});
  kidA({x:480,y:1345,s:.5,f:30,enter:{from:200,f0:10,f1:50},silent:true,expr:'happy',hat:'fez',outfit:'robe',jacket:C.cream});lab('enter',480,1371,15);
  // moroccan / varied cast
  const cast=[{hat:'fez',outfit:'robe',jacket:C.cream,beard:'mustache'},{hat:'hijab',jacket:C.juice,outfit:'dress'},{hairStyle:'curly',skin:'#c68a5a',jacket:C.yellow},{hat:'turban',outfit:'robe',jacket:C.navy,beard:'full',age:1},{hairStyle:'ponytail',jacket:C.teal,glasses:true},{hat:'cap',jacket:C.juice,pockets:1}];
  cast.forEach((c,i)=>{const x=100+i*170,y=1760;kid({x,y,s:.5,f:10,expr:'happy',L:{a:15},R:{a:15},seed:i,...c});});
  lab('cast mix',540,1800);
}
if(PAGE==='2'){
  T('الأغراض v3',540,50,50,C.ink);
  const P=[['rocket',(x,y)=>rocket(x,y+10,.5,5)],['satellite',(x,y)=>satellite(x,y,.6,5)],['phone',(x,y)=>phone(x,y,.6)],['laptop',(x,y)=>laptop(x,y,.6)],['car',(x,y)=>car(x,y+50,.55,5,C.juice,2)],['plane',(x,y)=>plane(x,y,.45)],
   ['bike',(x,y)=>bike(x,y+50,.55,4)],['coffee',(x,y)=>coffee(x,y,.7,10)],['pizza',(x,y)=>pizza(x,y,.7)],['apple',(x,y)=>apple(x,y,.7)],['cash',(x,y)=>cash(x,y,.6)],['piggy',(x,y)=>piggy(x,y+10,.7,5)],
   ['bag',(x,y)=>bag(x,y,.7)],['giftBox',(x,y)=>giftBox(x,y+10,.7,.6)],['magnet',(x,y)=>magnet(x,y,.7)],['battery',(x,y)=>battery(x,y,.7,.7)],['atom',(x,y)=>atom(x,y,.6,10)],['globe',(x,y)=>globe(x,y,.7,10)],
   ['bolt',(x,y)=>bolt(x,y,.8)],['pencil',(x,y)=>pencil(x,y,.6,-.5)],['ruler',(x,y)=>ruler(x,y,.5,-.4)],['backpack',(x,y)=>backpack(x,y,.8)],['microscope',(x,y)=>microscope(x,y,.7)],['telescope',(x,y)=>telescope(x,y-10,.6)],
   ['sunProp',(x,y)=>sunProp(x,y,40,5)],['rainCloud',(x,y)=>rainCloud(x,y-30,.6,5,1)],['thermometer',(x,y)=>thermometer(x,y,.6,.7)],['shield',(x,y)=>shield(x,y,.7)],['megaphone',(x,y)=>megaphone(x,y,.7,-.2,5)],['lockProp',(x,y)=>lockProp(x,y+20,.7)],
   ['hourglass',(x,y)=>hourglass(x,y,.7,.4)],['pinMap',(x,y)=>pinMap(x,y+60,.8)],['flagProp',(x,y)=>flagProp(x-20,y+60,.6,5)],['cameraProp',(x,y)=>cameraProp(x,y,.7)],['micProp',(x,y)=>micProp(x,y-10,.7)],['headphones',(x,y)=>headphones(x,y,.7,5)],
   ['noteIcon',(x,y)=>noteIcon(x,y,.7)],['wifiIcon',(x,y)=>wifiIcon(x,y,.7,5)],['dropProp',(x,y)=>dropProp(x,y,.7)],['flame',(x,y)=>flame(x,y,.7,5)],['snowflake',(x,y)=>snowflakeIcon(x,y,.7,5)],['medal',(x,y)=>medal(x,y,.7)],
   ['pine',(x,y)=>pine(x,y+70,.7)],['cactus',(x,y)=>cactus(x,y+70,.6)],['flower',(x,y)=>flower(x,y+60,.9)],['fanous',(x,y)=>fanous(x,y,.8,5)],['planet',(x,y)=>planet(x,y,.45,'#ff9b54','#ffd08a',0,true)],['fish',(x,y)=>fish(x,y,.9,5)],
   ['chartBars',(x,y)=>chartBars(x,y+60,150,100,[.4,.7,.5,.9],60,0)],['chartLine',(x,y)=>chartLine(x,y+60,150,100,[.2,.45,.35,.7,.9],60,0)],['chartPie',(x,y)=>chartPie(x,y,70,[.4,.35,.25],60,0)],['bot',(x,y)=>bot({x,y:y+70,s:.55,f:5})],['cat',(x,y)=>cat({x,y:y+70,s:.55,f:5})],['bird',(x,y)=>bird(x,y,.6,5)]];
  P.forEach(([n,fn],i)=>{const x=90+(i%6)*180,y=170+Math.floor(i/6)*190;ctx.save();ctx.beginPath();ctx.rect(x-88,y-90,176,180);ctx.clip();fn(x,y);ctx.restore();lab(n,x,y+100,14);});
}
if(PAGE==='3'){
  T('الخلفيات v3',540,46,46,C.ink);
  const B=[['desert',bgDesert],['city day',f=>bgCity(f)],['city night',f=>bgCity(f,{night:1})],['space',bgSpace],['ocean',bgOcean],['forest',bgForest],['class',bgClass],['lab',bgLab],['souk',bgSouk],['riad',bgRiad],['grid',bgGrid],['paper',bgPaper],['blobs',bgBlobs],['stage',bgStage]];
  const sky=['#ffe8b0','#bfe6ff','#1a2050','#0b0f33','#5fd3ff','#bfe6ff','#fbe7c4','#d9f2ee','#ffd9a0','#cfe9ff','#0e1233','#fbf7ec','#241b5e','#2a1138'];
  B.forEach(([n,fn],i)=>{const k=.235,x=18+(i%4)*262,y=90+Math.floor(i/4)*470;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,sky[i]);g.addColorStop(1,mixc(sky[i],'#ffffff',.5));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);fn(20,{});
    kid({x:540,y:1250,s:1.5,f:10,expr:'happy',hat:i%2?'fez':null,outfit:i%2?'robe':'shirt',jacket:i%2?C.cream:C.juice,L:'wave',R:{a:15},silent:true});ctx.restore();lab(n,x+130,y+460,16);ctx.strokeStyle=C.ink;ctx.lineWidth=3;ctx.strokeRect(x,y,W*k,H*k);});
}
if(PAGE==='4'){
  T('الانتقالات — 17 نوع',540,46,46,C.ink);
  WIPE_TYPES.forEach((ty,i)=>{const k=.16,x=18+(i%6)*176,y=80+Math.floor(i/6)*340;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#bfe6ff');g.addColorStop(1,'#eaf7ff');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);bgForest(10,{});kid({x:540,y:1250,s:1.8,f:10,expr:'laugh',L:'cheer',R:'cheer',silent:true});
    window.WIPES=[{c:100,col:i%2?C.juice:C.teal,type:ty}];drawWipes(['slant','slide','zig','iris'].includes(ty)?101:98);ctx.restore();window.WIPES=[];lab(ty,x+k*W/2,y+k*H+20,15);});
}
if(PAGE==='5'){
  T('نصوص متحركة ومؤثرات',540,46,46,C.ink);
  const panel=(i,fn,name)=>{const k=.33,x=14+(i%3)*355,y=80+Math.floor(i/3)*372;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.rect(0,0,W,H*.58);ctx.clip();bgBlobs(20,{});fn();ctx.restore();ctx.strokeStyle=C.ink;ctx.lineWidth=3;ctx.strokeRect(x,y,W*k,H*.58*k);lab(name,x+W*k/2,y+H*.58*k+18,15);};
  const f=40;
  panel(0,()=>wordsIn(f,['كيف','تعمل','الجاذبية','؟'],6,6,540,420,{size:100,hl:[2]}),'wordsIn');
  panel(1,()=>typeText(22,'نص يُكتب أمامك',2,12,540,420,{size:96}),'typeText');
  panel(2,()=>waveText('كلمات تتحرك',540,420,f,100,C.white),'waveText');
  panel(3,()=>titleCard(20,'العنوان','عنوان فرعي هنا',2,60,{y:420}),'titleCard');
  panel(4,()=>{lowerThird(30,'الدكتور رياض',2,90,{y:600});comicBurst('بووم',540,400,1);},'lowerThird+comicBurst');
  panel(5,()=>captionWords(30,[{t:'هذه',f:0},{t:'جملة',f:10},{t:'تُقرأ',f:20},{t:'كلمة',f:30},{t:'كلمة',f:40}],{y:420}),'captionWords');
  panel(6,()=>{chartBars(300,700,300,220,[.3,.6,.9,.5],60,0);chartPie(780,560,120,[.4,.35,.25],60,0);},'charts');
  panel(7,()=>{marker(60,540,430,500,0,30);T('مهم جدا',540,420,110,C.white,{stroke:14});underline(60,540,500,460,10,40);},'marker+underline');
  panel(8,()=>{shockwave(540,500,.4);sparks(540,500,.4);starsBurst(540,500,.35);},'shockwave sparks stars');
  panel(9,()=>{fireflies(40,16);embers(40,20);dustMotes(40);},'ambient fx');
  panel(10,()=>{kidA({x:540,y:800,s:1.6,f:20,expr:'think',act:'think',silent:true});say(20,'ماذا لو؟',0,90,540,380,540,640);},'kidA + say');
  panel(11,()=>{coinsFly(20,0,200,800,880,300);piggy(860,420,1,5);spotlight(540,500,300,.6);},'coinsFly+spotlight');
}
