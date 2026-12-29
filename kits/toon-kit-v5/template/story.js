// TEMPLATE story.js (kit v3) — copy next to index.html, edit, then:
//   bash tools/stills.sh "0,60,120,..." (LOOK) -> RESUME=1 node render.cjs frames all -> write work/cues.json -> bash tools/pipeline.sh in/voice.wav "title"
window.TOTAL = 300;                                 // = round(voice seconds * 30)
window.AMBIENT = 'dust';                            // optional: 'dust' | 'fireflies' | 'embers' | 'snow' | 'none'
const SKY=[{f:0,t:'#ffe8b0',b:'#fff4d8'},{f:150,t:'#bfe6ff',b:'#eaf7ff'}];
const CAM=camK([[0,540,960,1.3],[60,540,960,1,0,'eio'],[150,540,900,1.2,0,'eio']]);   // [f,x,y,zoom,roll,'ease'|'cut']
const KICKS=[{f:90,a:14}];
const WIPES=[{c:150,col:'#ff4d6d',type:'circle'}];  // types: slant iris slide zig blinds flash circle curtain door diamond stripes radial ink glitch spin pixel zoom
function scene(f,sk){
  if(f<150){ bgForest(f);                // bgDesert bgCity bgSpace bgOcean bgForest bgClass bgLab bgSouk bgRiad bgGrid bgPaper bgBlobs bgStage
    kidA({x:540,y:1180,s:1.8,f,expr:f<60?'shock':'happy',hat:'fez',outfit:'robe',jacket:C.cream,enter:{from:-250,f0:5,f1:50},L:'wave'});   // talk = LIP[f] automatically
    wordsIn(f,['مرحبا','بكم'],20,8,540,420,{size:110,hl:[1]});
  } else { bgClass(f);
    kidA({x:540,y:1200,s:1.8,f,expr:'laugh',act:'celebrate',a0:150});
    titleCard(f,'الدرس','عنوان فرعي',160,260,{y:520});
  }
}
window.drawFrame=f=>stdFrame(f,scene,{vig:.22});
