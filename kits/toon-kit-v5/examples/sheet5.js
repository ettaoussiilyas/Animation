// v5 sheet: animals gaits/poses + people blend
const lab=(t,x,y,sz=20,col='#223')=>{ctx.save();ctx.fillStyle=col;ctx.font='bold '+sz+'px DejaVu Sans';ctx.direction='ltr';ctx.textAlign='center';ctx.fillText(t,x,y);ctx.restore();};
cam={x:540,y:960,z:1,r:0};
const PG=(new URLSearchParams(location.search)).get('p')||'1';
sky4('day');ground4(700,'#7da855');
if(PG==='1'){
 const ks=['dog','wolf','horse','sheep','donkey','cow','cat','camel','goat','lion'];
 ks.forEach((k,i)=>{const x=270+(i%2)*540,y=330+Math.floor(i/2)*330;quad5(x,y,.9,18+i*3,{kind:k,dir:i%2?-1:1});lab(k,x,y+40);});
}else{
 const ps=['walk','trot','run','idle','graze','lie','sit','bark'];
 ps.forEach((p,i)=>{const x=270+(i%2)*540,y=330+Math.floor(i/2)*400;quad5(x,y,1,25+i*2,{kind:i<4||i>5?'dog':(i===4?'horse':'cat'),pose:p,dir:1});lab(p,x,y+40);});
}
if(PG==='3'){ctx.fillStyle='#d5cfc4';ctx.fillRect(0,0,1080,1920);
 [['idle',null,0],['idle','talk',.5],['talk',null,0],['walk',null,0],['think',null,0],['idle','point',1]].forEach(([a,b,m],i)=>{const cx=180+(i%3)*360,cy=700+Math.floor(i/3)*700;person({x:cx,y:cy,h:520,f:40+i*9,outfit:['casual','shirt','jellaba'][i%3],pose:a,to:b||undefined,mix:m,expr:'happy',silent:true,seed:i});lab(a+(b?'→'+b+' '+m:''),cx,cy+40);});}
