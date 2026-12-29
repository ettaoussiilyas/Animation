window.TOTAL=900;window.AMBIENT='dust';
const SKY=[{f:0,t:'#2a1138',b:'#0e0620'},{f:90,t:'#ffd9a0',b:'#ffb978'},{f:180,t:'#0b0f33',b:'#2b1a63'},{f:270,t:'#1a2050',b:'#3a4170'},{f:360,t:'#5fd3ff',b:'#0a4f9e'},{f:450,t:'#d9f2ee',b:'#eaf7ff'},{f:540,t:'#bfe6ff',b:'#eaf7ff'},{f:630,t:'#cfe9ff',b:'#f9efd8'},{f:720,t:'#0e1233',b:'#1a1f5c'},{f:810,t:'#ffe8b0',b:'#fff4d8'}];
const CAM=camK([[0,540,960,1.25],[90,540,960,1,0,'eio'],[90,540,960,1,0,'cut'],[180,540,960,1,0,'eio'],[180,540,980,1,0,'cut'],[270,540,960,1.12,0,'eio'],[270,300,960,1.05,0,'cut'],[360,780,960,1.05,0,'eio'],[360,540,960,1.1,0,'cut'],[450,540,940,1,0,'eio'],[450,540,960,1,0,'cut'],[540,540,960,1.15,0,'eio'],[540,540,960,1,0,'cut'],[630,540,960,1.1,0,'eio'],[630,540,960,1,0,'cut'],[720,540,960,1.1,0,'eio'],[720,540,960,1.2,0,'cut'],[810,540,900,1,0,'eio'],[900,540,960,1.15,0,'eio']]);
const KICKS=[{f:226,a:16},{f:824,a:12}];
const WIPES=[{c:90,col:'#ffb347',type:'circle'},{c:180,col:'#7a5cff',type:'zoom'},{c:270,col:'#141a44',type:'door'},{c:360,col:'#5fd3ff',type:'ink'},{c:450,col:'#ffffff',type:'diamond'},{c:540,col:'#ff4f79',type:'curtain'},{c:630,col:'#25b8a8',type:'stripes'},{c:720,col:'#ffffff',type:'glitch'},{c:810,col:'#ffd23f',type:'spin'}];
const s_=(f,a)=>f-a;
function scene(f,sk){
  if(f<90){bgStage(f);
    kidA({x:540,y:1200,s:1.8,f,silent:true,expr:f<50?'happy':'laugh',enter:{from:-260,f0:4,f1:44},act:f>=50?'bow':null,a0:50,jacket:C.juice});
    titleCard(f,'الكيت الجديد','النسخة الثالثة',14,86,{y:560,col:C.juice});}
  else if(f<180){const g=f-90;bgSouk(g);
    cat({x:300,y:1240,s:1.1,f:g,face:1});
    kidA({x:700,y:1210,s:1.8,f:g,silent:true,expr:'happy',hat:'fez',outfit:'robe',jacket:C.cream,beard:'mustache',appear:6,L:'wave'});
    wordsIn(g,['أسواق','وأزقة','وفوانيس'],10,8,540,430,{size:84,hl:[2],col:C.ink,stroke:0});fanous(900,640,1,g);}
  else if(f<270){const g=f-180;bgSpace(g);
    bot({x:300,y:1150,s:1.6,f:g,expr:g<40?'happy':'shock'});
    const rx=tween(g,10,80,-200,1250,'eio'),ry=700-Math.sin(g*.1)*20;rocket(rx,ry,1,g,1,.9);
    if(g>=40&&g<86)motionTrail(rx-120,ry,160,g);
    shockwave(300,1000,pr(g,46,74),'#fff',500);comicBurst('واو!',720,520,popIn(g,48,10)*(g<82?1:0),-.1);satellite(850,300,.8,g);}
  else if(f<360){const g=f-270;bgCity(g,{night:1});
    car(tween(g,0,70,-300,640,'eoQ'),1280,1.3,g,C.juice,g<70?3:0);
    kidA({x:880,y:1250,s:1.6,f:g,silent:true,expr:'shock',hairStyle:'curly',skin:'#c68a5a',jacket:C.yellow,appear:40});
    lowerThird(g,'سيارة · فوانيس · مدينة',12,84,{y:1560});}
  else if(f<450){const g=f-360;bgOcean(g);
    kidA({x:540,y:1290,s:1.7,f:g,silent:true,expr:'wink',hat:'hijab',jacket:C.teal,outfit:'dress',appear:3,L:'wave'});
    fish(tween(g,0,90,1200,-200,'lin'),600,1.3,g,'#ffd23f');wordsIn(g,['تحت','الماء'],8,10,540,380,{size:120,hl:[1]});starsBurst(540,700,pr(g,40,70));}
  else if(f<540){const g=f-450;bgLab(g);
    chartBars(300,760,330,240,[.35,.6,.45,.9],g,4);chartPie(790,640,120,[.45,.3,.25],g,14);chartLine(540,1010,420,200,[.2,.5,.35,.75,.95],g,24);
    kidA({x:900,y:1290,s:1.4,f:g,silent:true,act:'think',jacket:C.navy,glasses:true});say(g,'أرقام واضحة!',34,86,640,520,880,1100);}
  else if(f<630){const g=f-540;bgForest(g);
    cat({x:360,y:1290,s:1.2,f:g,expr:g<40?'happy':'shock'});bird(tween(g,0,90,-100,1200,'lin'),500+Math.sin(g*.1)*30,1,g);
    kidA({x:760,y:1260,s:1.8,f:g,silent:true,expr:'laugh',act:'hop',a0:30,hairStyle:'ponytail'});typeText(g,'نص يُكتب أمامك',6,12,540,420,{size:100,col:C.ink,stroke:0});}
  else if(f<720){const g=f-630;bgRiad(g);
    piggy(780,1130,1.2,g);coinsFly(g,10,300,900,780,1010,8,30);giftBox(300,1260,1.1,pr(g,30,50));
    kidA({x:540,y:1250,s:1.8,f:g,silent:true,act:'celebrate',a0:20,hat:'turban',outfit:'robe',jacket:C.navy,beard:'full',age:1});confetti(g,40,50,540,600);
    marker(g,540,430,560,8,30);T('مغربي أصيل',540,420,110,C.ink,{});}
  else if(f<810){const g=f-720;bgGrid(g);
    phone(240,820,1.3,-.15);laptop(560,900,1.1);wifiIcon(860,700,1.2,g);atom(540,520,1,g);battery(300,1230,1.1,tween(g,0,60,.2,.95,'eio'));
    captionWords(g,[{t:'تقنية',f:0},{t:'وعلم',f:14},{t:'وأرقام',f:28},{t:'وكل',f:42},{t:'شيء',f:56}],{y:1560});glitchFx(g,0,6,40);}
  else{const g=f-810;bgDesert(g);
    sunProp(860,420,70,g);pyramid(760,1250,1.1);
    kidA({x:300,y:1260,s:1.8,f:g,silent:true,act:'celebrate',a0:10,hat:'cap',jacket:C.juice});medal(540,720,1.4+Math.sin(g*.2)*.05,'١');
    confetti(g,6,70,540,500,50);titleCard(g,'شكرا على المشاهدة','',20,82,{y:900,col:C.teal});}
}
window.drawFrame=f=>stdFrame(f,scene,{vig:.2,fade:[8,14,900]});
