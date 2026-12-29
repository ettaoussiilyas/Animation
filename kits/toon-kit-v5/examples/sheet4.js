// v4 sheets. ?p=1 people  ?p=2 scenes  ?p=3 env pieces
const PAGE=(new URLSearchParams(location.search)).get('p')||'1';
const lab=(t,x,y,sz=20,col='#fff')=>{ctx.save();ctx.fillStyle=col;ctx.font='bold '+sz+'px DejaVu Sans';ctx.direction='ltr';ctx.textAlign='center';ctx.fillText(t,x,y);ctx.restore();};
cam={x:540,y:960,z:1,r:0};
if(PAGE==='1'){
  sky4('indoor');ctx.fillStyle='#d5cfc4';ctx.fillRect(0,0,W,H);
  const outs=[['casual',{}],['shirt',{beard:'stubble'}],['suit',{glasses:1,hairStyle:'fade'}],['doctor',{female:1,hairStyle:'bun',skin:'tan'}],['scientist',{glasses:1,old:1,hairColor:'grey',beard:'full'}],['worker',{hat:'helmet',skin:'brown'}],
   ['jellaba',{hat:'hood',beard:'mustache',skin:'tan'}],['thobe',{hat:'kufi',beard:'full'}],['caftan',{female:1,hairStyle:'long'}],['dress',{female:1,hairStyle:'wavy',hairColor:'blond',skin:'light'}],['caveman',{hairStyle:'messy',beard:'full',skin:'tan'}],['king',{hat:'crown',beard:'full',hairColor:'grey'}]];
  outs.forEach(([o,x],i)=>{const cx=135+(i%4)*270,cy=470+Math.floor(i/4)*480;person({x:cx,y:cy,h:300,f:12,outfit:o,expr:'happy',pose:i%3===0?'idle':i%3===1?'talk':'idle',silent:true,...x});lab(o,cx,cy+36);});
  person({x:150,y:1760,h:300,f:30,outfit:'casual',pose:'walk',expr:'neutral',silent:true});lab('walk',150,1800);
  person({x:400,y:1760,h:300,f:30,outfit:'student',pose:'run',expr:'fear',silent:true});lab('run',400,1800);
  person({x:640,y:1760,h:300,f:30,outfit:'shirt',pose:'point',expr:'shock',silent:true});lab('point',640,1800);
  person({x:880,y:1760,h:300,f:30,outfit:'casual',pose:'sit',expr:'think',silent:true});lab('sit',880,1800);
  person({x:1010,y:1700,h:190,age:'kid',f:30,outfit:'student',pose:'celebrate',expr:'laugh',silent:true});
}
else if(PAGE==='4'){ sky4('indoor');ctx.fillStyle='#d5cfc4';ctx.fillRect(0,0,W,H);
  ['neutral','happy','laugh','sad','worry','angry','shock','fear','think','smug','tired','pain'].forEach((e,i)=>{const cx=135+(i%4)*270,cy=420+Math.floor(i/4)*480;person({x:cx,y:cy+1180,h:1400,f:12,outfit:['casual','shirt','jellaba','doctor'][i%4],hat:i%4===2?'hood':undefined,beard:i%3===0?'stubble':undefined,expr:e,silent:true,talk:e==='shock'?0:undefined,shadow:false,hairStyle:'short'});lab(e,cx,cy+36);});
}
else if(PAGE==='5'){ sky4('day');ground4(900,'#7da855');cloud4(300,200,1.2);
  ['dog','wolf','horse','sheep','donkey','cow'].forEach((k,i)=>{const x=200+(i%2)*600,y=1100+Math.floor(i/2)*330;quad4(x,y,1,20+i*5,{kind:k,dir:i%2?-1:1});lab(k,x,y+40,20,'#223');});
  birds4(540,500,1.3,10,6);tree4(150,900,1.3,'palm',5);tree4(950,900,1,'olive',2);bush4(540,900,1.2);rock4(700,900,1);
}
else if(PAGE==='2'){
  // reference-style wide scene: hill + cutaway cave + caveman, rain/night variations
  sky4('overcast');hill4(1180,260,.006,1.2,'#c19a6b',{grass:'#6b9a45',tex:70,bot:1500});cutaway4(1500);
  ctx.fillStyle='rgba(12,14,30,.75)';ctx.beginPath();ctx.ellipse(700,1500,300,150,0,PI,0);ctx.fill();
  fire4(690,1500,1.1,20);smoke4(690,1420,20,{h:420});person({x:330,y:1500,h:300,f:20,outfit:'caveman',hairStyle:'messy',beard:'full',pose:'walk',silent:true,skin:'tan'});
  rain4(20);grade4('#10162a',.12);
  lab('hill+cutaway+rain+fire',540,60,24,'#222');
}
else{
  sky4('dusk');stars4(5,40,0,500,.5);moon4(900,260,46);cloud4(250,300,1.2);mount4(900,'#4a5a7a',2,5,360,.3);mount4(1000,'#3a4a62',5,6,300,.15);hill4(1120,120,.01,.5,'#3a5a3a',{grass:'#5f8f45',tex:40,bot:1500});
  skyline4(1120,3,{col:'#5a6a86',lit:.4,haze:.2});house4(260,1250,240,170,{lit:1});minaret4(840,1250,.8);tree4(520,1250,1.1,'oak',5);tree4(1000,1250,1,'pine',2);
  ground4(1250,'#6a8f4a');car4(300,1560,1,'#c0392b',10,{glow:true});boat4(800,1560,.7,5);quad4(180,1800,1,12,{kind:'dog'});quad4(520,1800,.9,12,{kind:'horse'});quad4(860,1800,1,12,{kind:'sheep'});sea4(1650,10,{});
}
