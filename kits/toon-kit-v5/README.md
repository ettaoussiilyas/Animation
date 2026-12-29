# toon-kit v5 — v4 + better ANIMATION (people + animals). New file v5_anim.js (loaded after v4_people.js in index.html; old stories run unchanged)
PEOPLE: idle now breathes/shifts weight, blinks irregularly (seed:n per person to desync crowds), eyes saccade, walk flexes elbows, talk gestures richer.
 SMOOTH POSE BLEND: person({pose:'idle', to:'talk', mix:pmix5(f,f0,f1)})  (eased 0..1) — use between sentences instead of hard pose cuts.
ANIMALS: quad5(x,y,s,f,{kind,dir,pose,seed,wag,speak,headAng}) (quad4 is now an alias). kinds: dog wolf horse sheep donkey cow cat camel goat lion.
 pose: walk trot run idle graze lie sit bark.  Returns {speed}: px/frame to move so feet do NOT slide:  x += r.speed (speed already includes dir) .
 wag:true wags tail; speak:0..1 opens jaw (or pose:'bark'). birds4 now flaps wings with glides.
 Sheets: node render_sheet5.cjs 1,2,3 -> v5_animals_a.png (kinds) v5_animals_b.png (poses) v5_people.png (idle/blend/talk/walk).
 Known limits: sit/lie are simple side-view poses; run is a bound gait; no elephant yet.

# toon-kit v4 — v3 + REALISTIC-FLAT style (still flat 2D, no 3D)
v4 = v3 + two new files loaded after v3_anim.js: **v4_env.js** (scenery, light, weather, buildings, vehicles, interiors, animals, one-word captions) and **v4_people.js** (realistic-proportion people). v3 stories run unchanged.
WHEN TO USE: v4 look = documentary / explainer / history / science / health / news — soft gradients, thin tonal edges (no thick black outline), ~7-head people, atmosphere (rain, fog, fire glow, night). Keep v3 bean-head cartoon only for children's/comic topics.

## v4 workflow (same as v3, new template)
copy template/story_v4.js → story.js (shows wide hill+cutaway scene, rain, night+fire, person, one-word captions + overlay grade). Sheets: v4_people_sheet.png v4_face_sheet.png v4_scene_sheet.png v4_env_sheet.png v4_animals_sheet.png (node render_sheet4.cjs 1,2,3,4,5).

## v4 API  (world coords, draw inside scene(); names end in 4)
Sky/light: sky4('clear|day|sunny|overcast|storm|dawn|dusk|golden|night|deepnight|indoor', other?, k) sun4 moon4 stars4(f) cloud4 horizon4 glow4(x,y,r,col,a) lightBeam4 shadow4 mist4 grade4(col,a) (screen-space → call in overlay(f)) vignette4.
Terrain: hill4(base,amp,k,phase,col,{grass,tex,bot}) cutaway4(y) ground4 mount4(base,col,seed,n,h,haze) ter4(x,…) rock4 bush4 tree4(x,y,s,'oak|pine|palm|olive|bare',f) grass4.
Weather/FX: rain4(f,{n,wind}) snow4 smoke4(x,y,f,{h,w,col}) fire4(x,y,s,f) sea4(y,f,{sun}).
Buildings: house4 block4 skyline4(y,seed,{lit}) minaret4 kasbah4 window4. Vehicles: car4 boat4. Interiors: room4(f,{night}) sofa4 table4 shelf4 bed4 lampFloor4.
Animals: quad4(x,y,s,f,{kind:'dog|wolf|horse|sheep|donkey|cow',dir,walk}) birds4.
Captions (reference-video style, ONE word at a time, top of frame): wcap(f, wcapItems([[frame,'كلمة',highlight?],…]), {y:190,size:104}).
People: person({x,y,h:340,f,dir:1|-1,pose,expr,outfit,hat,hairStyle,hairColor,beard,skin,glasses,female,age:'kid|adult|old',hold:(x,y,ang,dir)=>…,arms:{l:[sh,el],r:[sh,el]},rot,silent}) → {head,hands,feet,hip}.
 poses: idle walk run talk point wave think sit crouch carry scared celebrate work hands_up hold_stomach sneak dig sleep(+rot:90).  expr: neutral happy laugh sad worry angry shock fear think smug sleep tired pain (talk uses LIP[f] automatically).
 outfits: casual shirt suit doctor scientist worker student caveman jellaba thobe caftan dress longdress king soldier (override top/bottom/shoe). hats: fez turban kufi cap helmet crown headband hijab(hijabColor) hood. hair: short fade buzz long wavy bun curly messy bald. beard: stubble full long goatee mustache. skin: light fair tan brown dark.
 walkX(f,f0,f1,x0,x1) tweens position for walking characters.

## MUSIC POLICY (v4)
Default music family = NON-childish: doc (warm piano+strings, explainers/health/science), cine (cinematic build), drama (tense, crime/mysteries/danger), wonder (awe: space/nature/discovery), history (oud+frame drum, Arab/Moroccan history). Soft ambience beds still allowed.
Children's styles (playful, pentatonic, upbeat) ONLY for kids' topics, toys, cartoons for children, birthdays — never for serious/educational adult content. cues.json: {"music":{"style":"doc","bpm":76,"stop":<frame>,"fade":1.5}}.

# (v3 reference below)
# toon-kit v3 — flat 2D (no 3D, ever)
v3 = v2 + new layers. Old stories still run unchanged. index.html loads: toon2d.js · anim.js · world.js · **v3_bg.js · v3_props.js · v3_anim.js**.

## Workflow (unchanged)
1. python3 tools/timing.py in/voice.wav script.txt → segments + phrase frames
2. python3 tools/lipsync.py in/voice.wav work/lip.js   (kidA reads LIP[f] automatically)
3. copy template/story.js; bash tools/stills.sh "0,60,..." and LOOK
4. RESUME=1 node render.cjs frames all
5. write work/cues.json; bash tools/pipeline.sh in/voice.wav "title"   (audio + mix + loudness + QA; works with no voice too)
Sheets: character_sheet.png props_sheet.png backgrounds_sheet.png transitions_sheet.png text_fx_sheet.png (node render_sheet.cjs). Demo: examples/demo_story.js + demo_cues.json.

## NEW graphics
Backgrounds (draw first, inside scene): bgDesert bgCity(f,{night:1}) bgSpace bgOcean bgForest bgClass bgLab bgSouk bgRiad bgGrid bgPaper bgBlobs bgStage — o.gy = ground line. Parallax uses cam automatically.
Pieces: groundV3 zellige archDoor fanous pine cactus flower planet fish seaweed bubbles glowDisc rayFan ridge par(p,fn).
Props (x,y,s,…): rocket satellite phone laptop car plane bike coffee pizza apple cash piggy bag giftBox magnet battery atom globe bolt pyramid pencil ruler backpack microscope telescope sunProp rainCloud thermometer shield megaphone lockProp hourglass pinMap flagProp cameraProp micProp headphones noteIcon wifiIcon dropProp flame snowflakeIcon medal
Charts: chartBars chartLine chartPie (animate on f).  New characters: bot({x,y,s,f,col,expr}) cat({…}) bird(x,y,s,f,col,face)  (expr happy shock angry sad love; talk 0..1)
Palette: PAL.* (zelBlue zelRed zelGreen zelGold leaf rose violet…)

## NEW animation
Easing: eio eoQ ib eoS eioS lin + old sm eo bo el bn; tween(f,a,b,from,to,ease) stag pulse shake2 breathe fadeBlack.
Camera: CAM=camK([[f,x,y,zoom,roll,'eio'|'lin'|'eoQ'|'bo'|'cut'],…]) (ease applies to the segment ending at that key).
Acting: kidA({…kid opts, enter:{from,f0,f1}, exit:{to,f0,f1}, appear:f0, act:'hop|celebrate|nod|shake|bow|shiver|fall|think|wave', a0, rot, dy, silent}) — auto lip-sync, auto walk cycle on enter/exit. say(f,txt,f0,f1,x,y,tx,ty).
Text: wordsIn typeText waveText shakeText marker underline titleCard lowerThird comicBurst captionWords(karaoke) exMark dizzy.
Transitions (WIPES type): slant iris slide zig blinds flash circle curtain door diamond stripes radial ink glitch spin pixel zoom ({c,col,type,d}).
FX: shockwave sparks starsBurst fireflies dustMotes embers lightning vignette spotlight shine ripple coinsFly motionTrail glitchFx scanlines. stdFrame opts: {vig, ambient:'dust|fireflies|embers|snow', scan, fade:[in,out,total]} or globals AMBIENT / VIG.

## NEW sound (tools/audio.py)
Music styles: lofi epic playful mystery upbeat tech chaabi ambient news hiphop + pentatonic hijaz calm tense. Options: bpm key(semitones) energy seed fade stop.
~55 SFX (see header of audio.py): swoosh_up/down riser:sec impact magic levelup tada typing cash shutter notify glitch applause bubble boing bounce door knock splash …  Repeats are humanised.
Ambience beds in cues "amb": wind rain sea birds crowd night fire city.
Mix rules unchanged: music −16 dB under voice, SFX ≈ −6 dB, one linear gain + peak limiter. No-voice video: mix.py uses a nominal voice level.

## Rules
Safe area: centre 60 % width; top 150 / bottom 250 px clear. Keep camera zoom ≤1.2 when text is wide. Draw water before ground. Never redeclare library names with const. Arabic text: 1–6 words via T()/card()/wordsIn.
