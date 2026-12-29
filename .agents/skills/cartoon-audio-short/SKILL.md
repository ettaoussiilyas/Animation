---
name: "cartoon-audio-short"
description: "Make a flat 2D animated video in Arabic or English, in any format: cartoon story, explainer, ad or promo, lesson, data or news recap, list, kinetic text. Ideas, script, then voiceover to finished MP4. Use for any 2D video, animation, motion graphics request, including Arabic such as فيديو ثنائي الأبعاد، كرتون، أنميشن، موشن جرافيك، شورتس."
---

# 2D video maker: idea → script → voiceover → finished MP4

This skill makes any kind of flat 2D animated video, not only cartoon stories: stories, explainers, ads and promos, lessons, data and news recaps, top-N lists, kinetic text. The look is always fully flat 2D: bold flat-colour shapes, a small fixed palette, a uniform outline where the style uses one, parallax layers and 2D camera moves (pan, zoom, roll). No 3D, no textures, no realistic lighting.

Default output is 1080x1920 (9:16), 30 fps, exactly as long as the voiceover. Other sizes are allowed (see Format). The user's voice is unchanged. The music bed and SFX are synthesized: music **16 dB under the voice**, SFX at **50 % of the voice level** or less.

## If this skill arrived as files in the chat
The user may send `SKILL.md` and `cartoon-short-kit.zip` and say something like "read this skill, install it and use it" (اقرأ هذه المهارة، وثبّتها، واستخدمها). Then:
1. Read this whole file and follow it. Don't explain what a skill is and don't ask setup questions.
2. Unzip the kit to a writable folder (see 4.0). Confirm `tools/setup.sh`, `timing.py` and `mix.py` are there.
3. If this environment has a personal skills folder (for example `~/.claude/skills/`), copy `SKILL.md` and the kit into `cartoon-audio-short/` there. If it has none, don't say it's permanently installed: say in one line that it's ready for this chat and the two files need sending again in a new chat.
4. Reply in one short line and go straight to Stage 1.

## Language: Arabic or English
- **Chat:** answer in the language of the user's messages from the first reply. If they write Arabic or ask for Arabic, every message is Arabic: questions, option labels and descriptions, the task list, ideas, progress notes, errors and the delivery note. Use simple everyday words, and match their dialect if they write in one (Moroccan Darija, Egyptian, Gulf, Levantine, Iraqi and so on). English stays only for file names and commands, on their own line so right-to-left text doesn't scramble them.
- **Script:** the script's language follows the chat unless they ask otherwise. "أريد أفكار بالعربي" typed at any question means Stage 2, in Arabic.
- **Arabic variety:** write simple standard Arabic unless they write or ask for a dialect. Don't stop to ask. If they write in a dialect, offer the script in that dialect. End the script reply with one line: "تريده بلهجة ثانية؟ اكتب اللهجة وسأعيد كتابته." Never mix standard and dialect in one script unless they ask.
- **Fixed questions in Arabic.** Use this wording:
  - "من أين نبدأ؟"
    - "الصوت جاهز": ارفع الملف الصوتي، ومعه النص إن وُجد، وسأصنع الفيديو.
    - "عندي نص": سأحسّنه وأعطيك نصائح للتسجيل، ثم أصنع الفيديو بعد رفع الصوت.
    - "أحتاج إلى أفكار ونص": سأقترح عشر أفكار أصلية، ثم أكتب النص للفكرة التي تختارها.
  - "ما نوع الفيديو؟"
    - "قصة كرتونية": حكاية قصيرة بشخصيات ونهاية مفاجئة.
    - "شرح": كيف يعمل شيء أو لماذا يحدث.
    - "إعلان أو ترويج": منتج أو خدمة أو علامة.
    - "درس تعليمي": خطوات أو مفهوم يُتعلَّم.
    - "أرقام وأخبار": إحصاءات أو خط زمني أو خريطة.
    - "قائمة أو نص متحرك": أفضل خمسة، أو اقتباس، أو رسالة قصيرة.
  - "ما المقاس؟"
    - "عمودي 9:16 (مُوصى به)": تيك توك وريلز وشورتس.
    - "أفقي 16:9": يوتيوب وعروض تقديمية.
    - "مربع 1:1": منشورات.
  - "كم مدة الفيديو؟"
    - "من 20 إلى 30 ثانية (مُوصى به)": نحو 40 إلى 60 كلمة.
    - "من 30 إلى 45 ثانية": نحو 60 إلى 90 كلمة.
    - "من 45 إلى 60 ثانية": نحو 90 إلى 120 كلمة.
    - "من 60 إلى 90 ثانية": نحو 120 إلى 180 كلمة، للشرح والدروس.

## Video types and styles
Pick the type from the request, or ask in Stage 1. The type sets the script formula (Stage 3) and the default style.

| Type | Typical use | Default style |
|---|---|---|
| Story | A short tale with a twist, history, folklore, animals | Flat cartoon |
| Explainer | How or why something works, a concept, a process | Flat motion graphics |
| Ad / promo | A product, service, app, brand or event | Flat motion graphics, in the brand's colours |
| Lesson / how-to | Steps, a skill, a study topic | Whiteboard or flat motion graphics |
| Data / news recap | Statistics, a timeline, a map, a comparison | Flat motion graphics or 2D map |
| List / kinetic text | Top-N, quotes, a motivational message, an announcement | Kinetic text on flat shapes |
| Music-only / no voice | Intro, loop, logo sting, mood piece | Any style |

Style presets. Use one style per video, and let the user override the default:
- **Flat cartoon**: bean-head cut-out characters, bold outline, props that carry jokes.
- **Flat motion graphics**: shapes, icons, charts, text cards and simple flat UI mockups. Few or no characters.
- **Whiteboard / doodle**: light paper background, one ink colour plus two accents, strokes that draw on as the words are spoken.
- **2D map explainer**: a flat parchment or clean map, territories as flat colour fills with dark outlines (one colour per faction, fill transitions as the main storytelling device), routes that draw on, pins, and 2D zooms. Best for history, geography, trade and wars. Chibi cut-out characters and prop gags (signs, price tags, crowns, coins) are welcome.
- **Paper cut-out**: layered flat pieces with a soft flat shadow, slightly rough edges.
- **Retro arcade**: a fixed HUD on a 2D canvas (title bar, health bars, a glowing arena on a dark grid, floating damage numbers, "POWER UP!" banners), round token characters, deterministic seeded physics (precompute the state for every frame, never use wall-clock time), screen shake and particles on hits. Best for comparisons and "who wins" formats.

**Reference videos.** When the user sends a video link as a style reference, analyse it first (for example with vidIQ `vidiq_watch_shortform_content`), pick the closest type and style, and copy only the look, pacing and structure. Never copy its characters, story or shots. Protected characters (anime, game, film, brand mascots) are always replaced with original ones.

## Format
- Sizes: 9:16 is 1080x1920 (default), 16:9 is 1920x1080, 1:1 is 1080x1080, 4:5 is 1080x1350. 30 fps.
- The kit scripts may assume 1080x1920. Check `render.mjs`, `sheet.py` and `finish.sh` for a hard-coded size, and change it in the project copy only, never in the kit.
- Safe areas: keep the action in the centre 60 % of the width for 9:16 and 4:5. Keep important things out of the top 150 px and bottom 250 px in 9:16, where phone interface covers the picture. For 16:9, keep a 5 % margin on every side.

## Rules
- Stories, characters, layouts and shots are always original. Never recreate another creator's video shot for shot. Offer an original take on the same idea instead.
- No real, named living people as characters, and no other company's mascots or logos. For an ad or promo, the user's own brand name, logo, colours and fonts are fine when they provide them. Use them as the palette and don't redraw a logo from memory.
- Claims in ads and explainers come from the user's own material or verified sources. Don't invent statistics, prices, results, testimonials or awards.
- No captions unless the user asks, except that for explainers, ads and lessons you offer them in one line at delivery, since many people watch without sound. Diegetic text (a sign, a label, a headline, a chart title, a price) is fine, and it must read correctly (not mirrored). Text in the video uses the script's language: an Arabic video gets "بِيعَ", not "SOLD". Draw it as in 4.3.
- Never edit or re-time the voice. The picture is timed to it, and every visual reaction lands 0-3 frames before its word.
- **Audio levels:** the music bed sits 16 dB under the voice (gated RMS), so narration stays clear. SFX sit at 50 % or slightly less, with peaks capped so no hit pokes out over the narration. Always mix with `mix.py`, never by hand. Use no ducking or compression that would change this ratio; only one linear gain plus a peak limiter goes on the whole mix.
- Keep the user informed with a task list. Send a stills contact sheet before the long render.

## Stage 1: Intake (always first)
If an audio file is already attached, skip to Stage 4. If a script was also given, use it for the timing.
Otherwise ask one AskUserQuestion with up to four questions (or plain text if that tool is missing). Skip any question the user has already answered, and use the defaults silently when the request makes them obvious:
1. **Where are you starting from?**
   - **Voiceover ready**: ask them to upload it, plus the script text if they have it (the script makes the timing exact). Go to Stage 4 when it arrives.
   - **I have a script, need the voiceover**: tighten the script per Stage 3 if needed, give it back with recording tips, ask for the upload, then go to Stage 4.
   - **Need video ideas and a script**: go to Stage 2.
2. **What kind of video?** The types in the table above.
3. **What size?** The default is 9:16.
4. **How long?** The default is 20-30 s. Explainers and lessons may go up to 90 s. In an Arabic chat, use the wording under Language.
For an ad or promo, also ask for what the video is about, the audience, the one action they want viewers to take, and any brand colours, logo or fonts. For an explainer, lesson or data video, ask for the topic and any source material. Ask the style only if the default doesn't fit or they want to choose.
If the user wants no voice, the video is music and SFX only. Ask for the exact length, plan the shots against it, and use 4.7 with the no-voice note.

## Stage 2: 10 video ideas
Give exactly 10 ideas in one reply, numbered, and ask the user to reply with a number (or "more"). If they chose a type, all 10 are of that type. If not, mix types. Each idea gets:
- **Title** (5-8 words, curiosity-driven).
- **Hook line**: the first spoken sentence. For a story, a paradox stated as fact ("A man sold the Eiffel Tower. Twice."). For an explainer, a surprising question or fact. For an ad, the viewer's problem.
- **The payoff** in one line: for a story, the ironic twist. For an explainer or lesson, the one thing the viewer will know afterwards. For an ad, the single promise and the action.
- **Why it animates well**: the 2-3 big visual moments (a collapse, a reveal, a chase, a chart building, a process unfolding).
- **Source status**: say plainly whether a claim is documented, disputed or folklore (stories and explainers). For an ad, say what the user must confirm.

What makes an idea "perfect" for this format:
- One clear idea with a physical cause and effect, or one process, you can show.
- Stories: a clear everyman character, stakes that escalate, and a twist in the last line.
- Explainers and lessons: one main takeaway, an everyday analogy, and no more than three points.
- A setting or visual set that can be built from simple flat shapes and layers.
- Mix the 10 across eras and themes: ancient, medieval, modern, science, nature, animals, inventions, money, health, technology, everyday life.
- For anything presented as true, verify the key facts with a web search before offering it. Don't present a viral legend as fact. If the user wants it anyway, frame it as "legend says".
- No real living people as the butt of a joke, nothing graphic and nothing political.

For Arabic ideas:
- Write the title, hook, payoff and notes in Arabic. Write the hook as a natural Arabic sentence, not a translation. Give foreign names their usual Arabic spelling.
- Mix stories and topics from Arab and Islamic history, science and daily life with world ones, so the list feels made for this audience.
- Search in Arabic as well as English. Popular Arabic stories spread without sources too, so label them with the source status in the same way.
- Never show prophets, their companions or other sacred figures as characters. Don't joke about religion, sects, tribes or nationalities.

## Stage 3: Script (after they pick)
Write the narration only (no stage directions in the spoken text). English is sized at about 3.7 words/s: 20 s ≈ 75 words, 30 s ≈ 110, 60 s ≈ 220, 90 s ≈ 330. **Arabic is slower, about 2 words/s: 20 s ≈ 40 words, 30 s ≈ 60, 60 s ≈ 120, 90 s ≈ 180.** Arabic words carry more syllables, and real Arabic voices measured 1.6-2.1 words/s.

Use the formula for the chosen type:
- **Story:**
  1. **Hook** (sentence 1, no setup): the absurd fact.
  2. **Setting** in 1-2 lines: when, where, who, a concrete detail.
  3. **Escalation**, 2-4 beats, each bigger. Others doubt or mock. Use one exaggeration joke.
  4. **Mystery or pivot**: "But when..." / "You see," introduces the real mechanism, often with an everyday analogy.
  5. **Twist / payoff**: short, ironic, and the last words of the video.
- **Explainer:** hook (a surprising question or fact) → the problem or why it matters → the answer in 2-3 steps, each with a picture you can show → an everyday analogy → a one-line takeaway.
- **Ad / promo:** hook (the viewer's problem, in their words) → the product as the answer → 2-3 benefits, one per shot → one proof from the user's real material → a clear call to action as the last words.
- **Lesson / how-to:** hook (what they will be able to do) → numbered steps, one idea per sentence group → a common mistake → a one-line recap.
- **Data / news recap:** hook (the biggest number or change) → context → 2-4 figures, each shown as a chart, a counter or a map marker → what it means → one closing line. Name the source in the script or in the reply.
- **List / kinetic text:** hook → items counted down or up, one short line each → a closing line. For quotes and messages, keep every line short enough to read as it appears.

Use plain spoken English, contractions, sentences around 8-15 words, and numbers written as words. Never describe what the viewer already sees.

For an Arabic script:
- Keep sentences to about 6-12 words, and use the formula above. Pivots such as "لكن عندما…" and "والسبب؟" work well.
- Write numbers and years as words (ألف وتسعمئة وأربعة وتسعون), and spell foreign words and brand names in Arabic letters, so the voice reads them correctly.
- Punctuate for the voice: "،" and "." for breaths, "…" for a pause before a reveal, and "؟" for questions. The timing also uses this punctuation.
- Give one copyable voice block ready to paste into the voice generator:
  - **Tashkeel** on every word in standard Arabic, which helps most on names and words with more than one reading. Leave off case endings a narrator wouldn't say. For a dialect, write the words as they are spoken and leave out tashkeel unless a word is ambiguous. If they ask for no tashkeel, or it sounds wrong, remove it.
  - **Audio tags** for Eleven v3 in English, such as [excited], [curious], [serious], [whispers], [warmly]. Use one or two per sentence group at most, only where the words earn them.
  - **Dialect sounds:** write letters where the spoken sound needs them. For Iraqi, "g" is گ and "ch" is چ (تِگْدَر, لْگِيت), since ك reads as "k". For Moroccan Darija, write the spoken form (for example the verb prefixes كا and غا), and test the first sentences, since voice generators vary.
  - **Parts:** for a script over about 700 characters, split it into numbered parts at sentence ends.
- Word count and length use the Arabic rate above, with tags and tashkeel ignored.

Then reply with:
- The script in a copyable block, with the word count and estimated length.
- A one-paragraph visual plan (the shots you'll animate, and the style).
- Recording tips: one steady, warm narrator voice (for ads, a brighter and faster one); ElevenLabs works well (a deep narrator voice, speed about 1.05-1.1, stability about 45-55 %). Mp3 or wav is fine. Leave natural pauses at sentence ends. Export without music.
- Arabic recording tips: use Eleven v3, because older models read the [tags] aloud. Start with Stability on Natural and speed about 0.95, and try the first sentences before generating everything. With another generator, delete the tags first. Their own voice works too, without the tags or tashkeel.
- The ask: **"Upload the voiceover when it's ready and I'll make the full video."**
Keep the final script text. It drives the timing in Stage 4, so no speech recognition is needed. If they recorded a changed version, ask for the final text.

## Stage 4: Build the video (after the voiceover is uploaded)
Do everything from here without stopping. Ask only if the timing cannot be resolved.

The picture is fully flat 2D: no three.js, no depth, no 3D lighting. Everything is drawn on a 2D canvas (or Pillow) as layered shapes with flat colour, and "camera" moves are 2D pan, zoom and rotate of the whole layer stack. Flat art renders in milliseconds per frame, so iteration is cheap. Spend that saved time on timing, staging and gags (stories) or clarity and pacing (explainers, ads, data).

### 4.0 Get the kit
The kit contains `timing.py`, `mix.py`, `audio.py`, `finish.sh`, `sheet.py`, `render.mjs`, the `toon.ts` Pen library from github.com/mromidev/claude-animated-shorts (MIT) and the Lalezar Arabic font (SIL OFL). The 3D engine and `vendor/three.module.js` in older kits are not used any more; ignore them. Find the kit in this order and treat it as read-only:
1. A `kit/` folder next to this `SKILL.md`, found with `find / -name SKILL.md -path "*cartoon-audio-short*" 2>/dev/null`.
2. An already unzipped `cartoon-short-kit` folder.
3. `cartoon-short-kit.zip` among the files sent in this chat: `find / -name "cartoon-short-kit*.zip" 2>/dev/null`, unzipped to `~/cartoon-short-kit-src/`.

Then run `bash <kit>/tools/setup.sh ~/shorts/<slug>` to copy the tools into a project folder. If there is no kit at all, build the same few pieces yourself: they are small (a timing script, a mixer, a renderer loop).
- Requirements: Python 3 with numpy + Pillow (with raqm for Arabic shaping), ffmpeg. Node 22 + Playwright Chromium only if you draw with the HTML canvas path (4.3).
- If package registries are blocked, work with what is installed and say which package you skipped. Never disable TLS or route around the proxy.

### 4.1 Timing
Run `python3 timing.py voice.mp3 script.txt --out work`. Add `--lang ar` for Arabic if there's no script. The script can be the exact voice block: it strips [tags] and tashkeel, and it splits phrases at Arabic punctuation too.
- With whisper or faster-whisper installed, it uses word timestamps and keeps the script's own words, so a misheard dialect word can't change the text.
- Otherwise it aligns script phrases (split at punctuation) to silence-detected speech segments.
- With no ASR and no script, ask for the script. Claude cannot hear audio.
- Check `work/phrases.json`: pauses should fall at sentence ends. Total frames = round(duration × 30).
- For a no-voice video, skip this step: total frames = round(length × 30), and the shot plan sets the beats.

### 4.2 Shot plan (`work/PLAN.md` before code)
Make one row per shot: frames, words, background, what is on screen (characters and poses, or icons, charts, text cards), camera move, effects and SFX cue.
- Frame 0 is already the hook image.
- Usually one shot per phrase. Merge tiny phrases into the next shot.
- Every sentence gets a picture: a literal object, a character action, an icon, a chart or a text card. Props carry the jokes in stories. In explainers, ads and lessons, one idea per shot, and elements build on screen as each word is spoken.
- Flat art lives or dies on staging, so vary shot size on purpose: hook close-up → wide reveal → two-shot or full layout → insert on the key object or number → reaction or emphasis close-up → pull-back for the payoff. A "close-up" is a zoom of 1.6-2.5× on the same layers.
- Use a flat colour mood per beat instead of lighting: warm for normal, amber for decline or drama, deep blue for explanation. A time jump or a topic jump gets a 6-frame white flash or a wipe.
- The payoff line gets an emphasis (stories: music stops, low hit, fast zoom-in with a 3° roll; ads: the logo or call to action lands with a pop on the final word). The last shot's physical payoff lands on the final word.

### 4.3 Look and world (`web/world2d.js`, or `world.py` with Pillow)
A shot is a stack of layers drawn back to front. Each layer has a parallax factor, so camera pans slide near layers more than far ones. That is the whole depth system.
- **Palette**: pick 5-7 flat colours for the whole video (one background family, one main family, two accents, one dark ink colour) and reuse them. For an ad, use the user's brand colours. No gradients except a simple two-stop sky or background and a soft flat shadow ellipse under objects.
- **Shapes**: bold shapes with a uniform dark outline (6-8 px at 1080 wide) where the style uses outlines, rounded corners, no texture. Add one or two flat detail marks (plank lines, brick lines, grass ticks, grid lines) to break big areas. Do not paint realistic textures.
- **Layers**: background → far shapes (hills, skyline, mountains, grid) → mid set (buildings, props, panels) → characters or the main subject → foreground frame pieces that move faster than the rest. Foreground pieces should stay at the edges so they never cover a face or a key figure.
- **Set pieces** (collapses, falls, doors, panels sliding in) are shape groups with their own pivot, driven by a 0..1 progress value from `worldAt(f)` with eased, staggered parts.
- **Charts and data**: bars grow and lines draw on with eased motion, numbers count up to the value on its spoken word, labels come from the source data, and axes are minimal. A chart shows one message. Use a highlight colour for the number being discussed and a muted colour for the rest.
- **Icons and UI**: build icons from basic shapes at one consistent size and stroke weight. A phone or app screen is a flat rounded rectangle with simple blocks. Don't copy a real app's interface or a real brand's logo.
- **Effects**: dust puffs, speed lines, stars, sweat drops, Zzz, sparkle, pops and underline swipes are small flat shapes spawned on events. Something always moves.
- **Text on anything** (signs, tags, banners, titles, labels, kinetic text): draw whole strings with the bundled Lalezar font. For Arabic, draw right-to-left with shaping on (canvas `direction = 'rtl'`, or Pillow with `features` and raqm). Never draw Arabic letter by letter, add letter spacing, reverse the string or use a font that has no Arabic letters. Keep each piece of on-screen text to one to six words with no tashkeel, large enough to read on a phone. Text in an Arabic video is Arabic. Text must never be mirrored.

### 4.4 Cast and elements (`web/cast.js`, built on `toon.ts` Pen)
Characters are optional. Use them in stories and where a person helps (an ad's customer, a lesson's student). For other videos, build a small set of reusable elements (icons, a pointer hand, panels, objects) in the same style.
- Characters are flat bean-head cut-outs: a body shape, a round head, simple face, hands and feet as separate pieces, all with the same outline weight as the world.
- Draw each character as separate parts (head, torso, upper and lower arms, legs, hat or hair) so they can rotate at joints. This is what makes flat animation feel alive and keeps the character reusable across poses.
- Give each character or element a distinct silhouette and one signature colour or prop, so viewers can tell them apart at thumbnail size.
- Arm poses: hang, point, up, wave, hip, belly, temple, lift, reach, cheek, cross, thumb. Expressions: neutral, happy, shock, worry, smug, angry, snore, squint, stubborn. Mouth shapes follow stressed words, not every syllable.
- Add outfits and props as extra parts in the same style. Render a test sheet before using a new design.
- Characters sit on a flat soft shadow ellipse. A detached part (a lifted hat) is its own part, positioned from the head's anchor point.

### 4.5 Motion: smooth and alive (`web/motion.js`)
- **Camera**: a 2D camera with x, y, zoom and roll, keyframed with `camFromKeys(keys, f, {kicks})`. Use smootherstep glides (18-45 f), `easeOut` for reveals and whips, and via-points for curved moves. Every hold creeps (1-2 % zoom drift) and nothing is static for 4+ frames. Use 3° rolls on drama and 7-frame flip-shakes on impacts. Keep the camera calmer in explainers, lessons and data videos, so that figures stay readable.
- **Continuity**: prefer continuous moves (zoom out from a close-up into the wide, pan across a set, push into an object). Hard cut only on place or time jumps, with a flash. A whip-pan with motion blur (blend 2-3 offset copies), a slide wipe or a shape wipe is a good flat-style transition. A rewind icon with directional blur works for flashbacks.
- **Elements enter on their word**: a pop (scale 0 → 1.1 → 1), a slide with overshoot, a draw-on stroke, or a wipe. They leave with a quick shrink or slide, never a fade only. Stagger a list by 4-6 frames.
- **Kinetic text**: words appear on their spoken frame, the key word gets a scale pop or a colour change, and a line never stays still for more than a second without a slow drift.
- **Characters never freeze**: `idle(f, seed)` on every character (breathing squash, small sway), blinks on a random schedule, head bobs on stressed words.
- **Actions**: anticipation → overshoot → settle. Squash and stretch on jumps and landings (volume roughly kept). A stamp is a 2-frame dip + dust puff + kick. Laughs are an alternating tilt + bob.
- **Walks**: bob and a leg swing driven by distance travelled, feet planted when the body moves with the ground. Keep the bob at 3-7 %.
- **Secondary motion**: cloth and flags wave, leaves and clouds drift, water ripples, background shapes drift slowly.
- Every visual reaction lands 0-3 frames before its word.

### 4.6 Look check (before the full render)
Render stills at each shot's middle plus the transitions and key actions: `node render.mjs stills/a "5,40,..."` (or `python3 render.py`), then `python3 sheet.py stills/a stills/sheet_a.jpg`. Look at the sheet and fix these traps:
- **Safe area for the chosen size** (see Format): action in the safe zone, nothing important under phone interface areas.
- Faces or key figures covered by foreground pieces. Characters, icons or text too small to read at phone size (a head at least 15 % of frame height in mediums, body text at least 4 % of frame height).
- Outline weights that differ between objects, or colours outside the palette.
- Mirrored text. A detached part positioned the wrong way.
- Arabic text with separated letters, reversed word order or empty boxes. Zoom in on every sign, label and title before the full render.
- Chart numbers that don't match the source, or labels that overlap.
Send the sheet to the user with a one-line shot summary, then start the full render.

### 4.7 Sound (`audio.py` → stems → `mix.py`)
Rewrite the cue table for the video; the synths stay. `audio.py` writes only stems (`music.wav`, `sfx.wav`).
- Music: a short, light loop that fits the type (stories: plucked bass, soft kick/snare, a simple lead; explainers and ads: a clean, steady beat with a soft pad; data videos: minimal and calm; arcade: chiptune). For stories, it stops at the twist line, then a low drone continues.
- SFX on events (in frames/30): whooshes on camera moves and wipes, pops on elements entering, ticks on counters, boings on squash and stretch, thunk on stamps, rumble+crash on collapses, ting on reveals and key figures, sting on the twist or the call to action, creaks, snap, splash, snore.
- Mix with `python3 mix.py voice.mp3 music.wav sfx.wav`. It sets music to 16 dB under the voice's gated RMS and SFX to 50 % (−6 dB) with peaks capped at 0.7× the voice peak. It prints the measured levels: confirm music shows −16.0 dB vs voice and SFX is at or below −6 dB.
- **No-voice video:** there is no voice to measure against. Mix the music and SFX stems with one linear gain to about −14 LUFS and the same −1 dBFS peak limiter, with SFX about 6 dB under the music's peaks. Say in the delivery note that it was mixed without a voice.
- Lock picture timing before making sound. Any timing change means re-running audio.py and mix.py.

### 4.8 Render + finish
- Run the frame renderer in the background (`run_in_background`) and watch it with a Monitor loop that reports progress and catches errors or process exit. `RESUME=1` continues after an interruption. Flat frames are fast, so a 30 s video usually renders in a few minutes.
- Run `bash finish.sh "Title"`. It applies one linear gain to about −14 LUFS plus a −1 dBFS peak limiter, encodes H.264 CRF 17 + AAC at the project's size (1080x1920 by default), 30 fps, exactly as long as the voiceover, runs freeze/black and loudness QA, and writes `out/qa_sheet.jpg`. Look at the sheet. Frozen spans ≥0.4 s or black frames need a fix. In an explainer or data video, a held chart is allowed to be still if it keeps a slow drift.
- Deliver the MP4 with SendUserFile and a few lines on what each shot shows, in the chat's language. For an explainer, lesson, ad or data video, list the sources or the facts the user should double-check. Offer captions, tweaks, another size, or the next idea from the list. If they want Arabic captions, draw whole phrases right to left with the bundled font, inside the safe area.

## Architecture (reference for editing the kit)
- `story.js` (or `story.py`) exports SHOTS, `shotAt`, `camAt`, `worldAt`, `actorsAt(f, T)`, `fxAt(f, T)`. All are pure functions of the frame, so any frame can be rendered alone and renders can resume. Non-story videos use the same functions, with `actorsAt` returning elements such as icons, charts and text instead of characters.
- The renderer draws layers back to front for frame `f` with the 2D camera transform, writes `frames/f0000.jpg`, and loops over a frame range.
- `mix.py`: gated-RMS level lock (music 16 dB under the voice, SFX at 50 %). `finish.sh`: linear loudness gain, limiter, encode, QA.
- Characters: the Pen API from mromidev/claude-animated-shorts `templates/bridge/toon.ts`, extended by the cast file.