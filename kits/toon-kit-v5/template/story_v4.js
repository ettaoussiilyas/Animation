// TEMPLATE story.js (kit v4 — REALISTIC-FLAT style). Copy next to index.html as story.js. Same workflow as v3.
// Look: soft gradients, thin tonal edges, ~7-head people, light/atmosphere, ONE-WORD captions at the top, calm documentary music (doc/cine/drama/wonder/history).
window.TOTAL=300;window.AMBIENT='none';
const SKY=[{f:0,t:'#8e98a3',b:'#c5cbd1'}];                 // unused by v4 scenes (they paint sky4 themselves) but required by stdFrame
const CAM=camK([[0,540,960,1.08],[300,540,960,1.0,0,'eio']]);
const KICKS=[];const WIPES=[{c:150,col:'#0b1230',type:'blinds'}];
// one-word captions: [frame,'word',highlight?]  (build from timing.py word times)
const CAPS=wcapItems([[10,'قبل',0],[30,'آلاف',1],[48,'السنين',1],[70,'عاش',0],[90,'الإنسان',0]]);
function scene(f,sk){
  if(f<150){ sky4('overcast');cloud4(200+f*.2,260,1.3,'#cfd4da');cloud4(800-f*.15,420,1,'#c3c8ce');
    mount4(980,'#7b8896',3,5,380,.35);hill4(1130,170,.006,1.2,'#c19a6b',{grass:'#6b9a45',tex:70,bot:1500});cutaway4(1500);
    tree4(860,1190,1,'oak',f);rock4(560,1215,.8);grass4(0,1080,1500,f);
    person({x:walkX(f,0,140,120,560),y:1500,h:330,f,dir:1,outfit:'caveman',hairStyle:'messy',beard:'full',skin:'tan',pose:'walk',expr:'worry'});
    rain4(f);
  } else { sky4('night');stars4(f);moon4(850,280,50);hill4(1200,150,.005,2.0,'#2a3a52',{grass:'#3f5f3a',tex:50,bot:1500});cutaway4(1500,{col:'#5a3c26'});
    fire4(500,1500,1.1,f);smoke4(500,1420,f,{h:480,col:'#6a7078'});
    person({x:300,y:1500,h:330,f,dir:1,outfit:'caveman',hairStyle:'messy',beard:'full',skin:'tan',pose:'talk',expr:'happy'});
  }
  wcap(f,CAPS);
}
// optional full-screen colour grade (night/dusk/storm) — called by stdFrame:
function overlay(f){ if(f>=150)grade4('#0a1040',.18); else grade4('#10162a',.10); vignette4(.35); }
window.drawFrame=f=>stdFrame(f,scene,{vig:0});
