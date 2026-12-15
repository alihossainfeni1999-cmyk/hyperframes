---
name: village-drama-2d-cartoon
description: MASTER INSTRUCTION FILE — for any AI assistant. The user uploads THIS file together with (1) a voice-over audio file and (2) its SRT subtitle file, and the AI builds the COMPLETE video automatically in this flat 2D "Village Drama" cartoon style — no further instructions needed. Bengali emotional family-drama cartoons: one reusable vector puppet per character, stage-band village sets, speech-bubble dialogue (no subtitles), motion-graphics inserts, and a strict per-line motion standard (every voice line gets its own visual event). If the user instead only gives a story/script, first produce the narration text and ask for the voice + SRT before building.
version: v1 (2026-11-20) — built from verified frame analysis: 102 interval frames @10s + 25 motion frames @1fps + seek frames to the end card, downloaded file (not browser watch). Analysis frames are kept in the project folder.
---

# Village Drama 2D Cartoon — "Big-Head Village Drama"

## 0. FOR THE AI READING THIS FILE — automatic workflow (do not skip)
**Inputs you will receive:** this file + a voice-over audio + an SRT subtitle file for that voice. Optional: a title, a format (9:16 / 16:9), a page name for the watermark pill.
**Your job, end to end, without waiting for more instructions:**
1. **Verify the pair.** Check the SRT duration matches the audio duration and spot-check that cue text matches the voice (transcribe a few segments). If they clearly mismatch, STOP and tell the user — never guess timings.
2. **Cue→event map.** List every SRT cue and assign each one a visual event per §8.5 (character action, entrance/exit, prop animation, camera move, motion-graphics insert, kinetic text, or transition). No cue may be left as "characters just standing".
3. **Cast from the narration.** Identify every character named/implied in the SRT; build ONE locked puppet per character per §2 (signature colours fixed for the whole film). Identify the quoted dialogue lines inside the narration — those, and only those, become speech bubbles.
4. **Stage what the voice says.** Every place/job/action named in a cue is shown on screen at that moment (§8.5 rule 3). Dialogue exchanges are staged face-to-face (rule 4).
5. **Build and render** at the requested format (default 9:16 vertical, 1080×1920 master, 4K delivery render), voice verbatim and untouched, **no background music** unless the user supplied a track (rule 7).
6. **QA before delivery** (§8 checklist): extract frames across every scene; faces locked, colours un-drifted, bubbles readable and never covering faces, Bengali text shaping correct, every cue's event present, hook stacked with motion in the first seconds, ending = walk-away + slow fade (§8.5 rule 6).
7. **Deliver the finished video file** to the user, with a short honest note of anything that could not be matched. Communicate in the user's language.
**Never:** change the voice wording, add subtitles/caption bars, add a watermark other than the user's own page name (only if they gave one), or copy any other channel's name/branding.

## Mission
Turn the user's story (their voice + SRT, or a script/story outline) into a finished cartoon that is visually indistinguishable in *system* from the reference: same character-generation method, same stage backgrounds, same movement language, same bubble/motion-graphics grammar, same emotional tone. This is a **system clone, not an asset copy** — build NEW characters and sets with the same construction rules; never trace the reference channel's watermark or name.

Reference facts (verified from the downloaded file):
- 1020.4s (17:00), 1280×720, 30fps, 16:9. Audio mean −18.9 dB.
- Watermark in the original: a dark pill bottom-right carrying the source creator's name + faint ghost top-left. **Builds carry the user's own page name in the same pill position/style — only if the user provides one; otherwise no watermark.**
- The story is a circular bookend: the final scene repeats the opening scene/dialogue with the hero now grown.

## 1. How the characters are generated — THE CORE RULE
The reference does **not** generate a new drawing per scene. Every character is built **once** as a flat vector puppet (sprite rig), then reused for the whole film. Pixel-identical faces/poses recur across hundreds of frames — that sameness IS the style. Reproduce it exactly:

### 1.1 Puppet construction (per character, build once, lock it)
- **Head ≈ 40–45% of total height.** Big rounded-rectangle/oval head, flat skin fill (warm tan, ~#EAC9A3), thin dark-brown outline (~3px at 720p), small semicircle ears at mid-head height.
- **Face kit (swap, never redraw):** eyes = large white ovals, black pupil dot, upper eyelid line. Pupils slide (left/right/down) for glance. Eyelid variants: open / half (tired, sad, sick) / closed curve (sleeping, dead, praying) / squeezed (crying).
- **Women:** 3 short eyelashes on each eye's outer corner — mandatory gender marker. Hair is almost never shown loose: headscarf (oronate/আঁচল) covers the head as one flat colour shape + a small bun circle at the back; or a braid (বেণী) = segmented black rope down one side for young girls.
- **Mouth kit (the only "lip" animation):** closed line (neutral) / small open oval (speaking) / downturned arc (sad) / wide open (shouting, shocked) / flat trembling line (holding back tears). Speaking = alternate line↔oval at ~3–4 swaps/sec while the bubble is up. No phoneme lip-sync — do not attempt it.
- **Brows:** one short line/arc per eye; raise (surprise), angle down-in (anger), angle up-in (sadness/worry).
- **Body ≈ 55–60% of height, deliberately simple:** torso = one flat trapezoid/rectangle garment shape; arms = thin lines hanging straight at the sides, skin-dot circle hands; ONE gesture variant per character is enough (arm raised pointing — used for scolding/speaking emphasis). Legs = two thin black stick lines; feet = small black horizontal ovals.
- **Men's kit:** shirt (solid muted colour) + checked lungi (green/grey plaid block below the waist) or trousers for town/office scenes; moustache = one dark curved band above the mouth (adult men); prayer cap (টুপি, white) + white panjabi for elders/hujur; beard = white/grey chin shape for old men.
- **Women's kit:** sari = body trapezoid in one flat colour + a diagonal sash line across the torso + matching headscarf shape. Colour IS identity: give each woman ONE signature colour for the whole film (reference: mother = teal সবুজ-নীল, stepmother = red, grandmother = purple in old age / white widow sari, gossip aunt = purple).
- **Children:** same head, body shrunk to ~55% adult height, bright shirt (hero child = red/orange), shorts. The hero as a child must be recognisable as the same person grown: same hair parting, same eye shape, same face — only body height, clothes and (for men) a moustache change.

### 1.2 Age & state variants (same puppet, small modifiers — never a new face)
- Child → teen → adult: scale body height up in 3 steps; hair stays; add moustache at adult.
- Adult → elder: hair → grey/white, add 2–3 forehead wrinkle arcs + cheek lines, eyes go half-lidded, body may shrink slightly, add walking stick / wheelchair as a prop layer.
- Sick: half-lidded eyes, paler skin fill, lying variant = the SAME puppet rotated 90° on a bed/mat (the reference literally lays the standing sprite sideways — copy that economy, it is part of the charm).
- Dead: closed-eye variant, body on a bed/খাটিয়া, covered with a white sheet shape.
- Accessories / সাজ (incl. মালা-ছড়া style dressing): prayer cap, glasses (thin circles+bridge, for teachers/office men), school bag, book bundle, envelope, exam-fee packet; bride = red sari + headscarf pulled forward; wedding stage decorated with vertical hanging light-garlands (মালার মতো ঝুলন্ত লাইটের সারি) on a deep-red backdrop.

### 1.3 Cast size & crowd rule
- A story carries 4–7 named puppets. Crowds (জানাজা, school, wedding) = duplicate background puppets with only hair/cap/colour swaps, smaller, no face detail change; rows sit/stand in a straight line.
- **Continuity lock:** once a character's colour, hair and face are set in scene 1, they never change except by the age/state modifiers above. QA every scene against the character sheet before rendering (see §8).

## 2. Visual style — the stage
- **Theatre-stage composition, always:** flat horizontal bands — sky (top ~25%, pale blue-grey gradient, 2–3 white blob clouds, tiny "⌄" bird marks) / green horizon strip (grass or field) / tan-earth foreground (~#C8AB7C) where all characters stand on ONE ground line. Almost no perspective; roads are the only diagonal-free exception (grey band + dashed white centre line).
- **Reusable set library (build once, reuse all film — the reference reuses ~8 sets):**
  1. Tin house exterior: green corrugated roof (vertical stripe lines, slight trapezoid), bamboo-lattice walls (diamond crosshatch, tan), blue double door, barred window, tube-well at left, palm trees behind.
  2. Thatched house exterior: dome straw roof (pale gold, curved hatch lines), brick-red walls, haystack (খড়ের গাদা) at right.
  3. Interior: full-frame bamboo-lattice wall, one barred window, floor band at bottom; props on the ground line only (sewing machine on small table, bed/চৌকি, mat).
  4. Bazaar/street row: repeating shopfront blocks with coloured sign bands + awnings, road band in front.
  5. School: long cream building, green name-board with white Bengali text, 5 dark windows, field in front.
  6. Village path/field: palms + green strip only (the "walking/thinking" set).
  7. Hospital: pale mint two-tone wall band, bed with IV stand + saline bag, bench, ward label card.
  8. Hostel room: bunk beds (খাট) left/right, plain wall.
  9. Wedding stage: deep maroon backdrop, hanging light-garlands, cream sofa centre.
- **Palm tree = the signature prop:** brown slightly-curved trunk + 5–6 arcing fronds; a spiky agave-like plant for foreground corners. Place palms in a loose row; reuse the same tree sprite at 2–3 scales.
- **Lighting:** flat day by default. Emotion/time is shown by a **vignette spotlight**: a soft radial light pool in the centre, edges falling to dark brown — used for night, interiors, sickness, grief, and all insert graphics. Night = same set, palette shifted deep blue/brown + one candle/lamp glow circle. NEVER realistic shadows; one soft ellipse under a character at most (usually none).
- **Palette:** muted, earthy, slightly desaturated — tan, sage green, teal, brick, mustard. No neon, no gradients except sky and vignette.

## 3. Movement language (character movement)
- **Walk = horizontal slide.** Character glides left↔right across the ground line at constant speed with a tiny 2-frame vertical bob; legs alternate two stick poses if visible at all. Entrances/exits are slides from frame edge. Vehicles (green mishuk/মিশুক, bus, van-cart) slide the same way, wheels as plain circles.
- **Camera is locked** in ~90% of shots. Movement inside the shot does the work. Occasional slow push-in (scale 100→110%) on a face for a grief/realisation beat, and the "giant head" close-up: head sprite scaled to fill 40–60% of frame height over a blurred/simplified set (used for the hero's sad thinking beats).
- **Micro-animation only:** blinking (eyelid swap every 3–5s), mouth swaps while speaking, pupil glances, a pointing arm, a falling object (plate falls straight down + SFX text), tears = 1–2 blue drops sliding from the eye. Bodies otherwise hold still while their bubble is up.
- **Shot rhythm:** long static wide shots (10–30s) carry dialogue; the film averages roughly one set-up per story beat, not per line. Do NOT cut fast — the slow, still, stage feeling is the style.

## 4. Dialogue & text system
- **Speech bubble:** white rounded rectangle, thin dark outline, small tail to the speaker's head, black Bengali text (bold, ~28–32px at 720p), placed above/beside the speaker, never covering a face. One bubble at a time; it stays for the full line, then pops off (no fade).
- **Thought bubble:** same box but with two small circles trailing to the head (reference: the boy's "দুই দিন" thought).
- **Dialect:** dialogue is written in rural spoken Bengali, warm and simple — "আমার রাজার লাইগা!", "আমারে আপা ডাকবা", "তোর আব্বা কই থাকে?" Keep the user's script wording verbatim; never polish dialect into formal Bengali.
- **Chapter/location label:** small white pill/card centred at the TOP of frame with black Bengali text — day names ("শুক্রবার"), places ("ঢাকা - এক রুমে ছয়জন", "সদর হাসপাতাল", "ওয়ার্ড ৩" as a blue bar), time jumps ("দুই বছর পরে", "ছয় বছর পরে", "আমার দুই রুমের বাসা"). This card is the film's chapter system — every time/place jump gets one.
- **Sound-effect text (শব্দ-লেখা):** comic-style Bengali onomatopoeia placed at the action, slightly rotated, cream/bold — sewing machine "খটখট খটখট", plate crash "ঝনঝন!", slap/door "ঠাস!", phone "ক্রিং ক্রিং" style. It appears exactly on the sound and vanishes with it.
- **No subtitles.** The bubbles ARE the text. (In THIS style there is no caption bar, ever.)

## 5. Motion-graphics inserts (the second visual language)
On emotional/explainer beats the film cuts away from the stage to a **dark vignette void** with flat graphic cards. These inserts are mandatory flavour — plan 4–8 per 15-minute story:
1. **Weekday strip:** 7 vertical cream cards (শনি…শুক্র), each holding a character's face icon; the active day highlights with a red border. Its first use states the film's premise in one graphic — the narrator's line "সপ্তাহে ছয় দিন আমি আম্মার পোলা, শুক্রবারে আব্বার পোলা": mother's face on শনি–বৃহস্পতি, father's face on শুক্র. It RETURNS as a motif (later: the hero's tuition week, "শুক্রবারেও টিউশনি"). Rule: whenever the narration counts days/weeks, show it on this strip, never as plain text.
2. **Icon explainer row:** 2–3 white cards with one simple icon each (thermometer = জ্বর, mishuk = কাজ/যাওয়া, rain cloud = বৃষ্টি; later: letter = চিঠি, shirt = জামা) + a small label under each — shows causes/conditions without acting them.
3. **Timeline / measure bar:** a horizontal ruler bar with an object (plate of food, result card, money packet) placed on it — shows "how little food", "exam fee saved", passing scale of time.
4. **Split screen:** vertical divider, same set both sides (two houses / two families) with dashed lines linking them — comparison or distance.
5. **Phone insert:** a big smartphone sprite centre-frame showing a call screen ("অচেনা নম্বর, রাত ১১টা", red/green call buttons) or a photo of the village — the modern-world intrusion beat.
6. **Object close-up card:** one meaningful object fills the frame on the dark void — the sewing machine, the envelope "আমার মানিকের পরীক্ষার ফি", a stitched family diagram (faces in circles joined by lines). Hold it 3–6s in silence.
7. **End card:** dark vignette void + one small centred white card: "শেষ".

## 6. Transitions
- **Hard cut** between stage scenes (dominant).
- **Fade through the dark vignette** (dip to brown-black 0.5–1s) for time jumps and into/out of inserts — always paired with a chapter label card on arrival.
- **Spotlight iris:** the vignette closes/opens around a face or object for grief/memory beats.
- **Flashback = same set, warmer/brighter grade + slow push-in**, often triggered by a line of dialogue ("আমার রাজার লাইগা" returns at the hospital). No wavy dissolve effects — keep it plain.
- No wipes, spins, or fancy transitions anywhere. Plainness is the signature.

## 7. Story grammar & tone (what kind of story this style tells)
- **Genre:** rural family melodrama / moral tearjerker. Poverty, a sacrificing mother, death, a step-parent, a child's suffering, education as escape, success, return, forgiveness. The reference arc (use as the template skeleton, write NEW stories on it):
  1. **Bookend opening:** a small present-day scene with a line of dialogue that will repeat at the end with new meaning ("ওই যে, হুজুরের পোলা!").
  2. Happy poor family established in 2–3 stage scenes (one signature prop = mother's sewing machine = her labour/love).
  3. Illness/death beat — played quietly: night, vignette, a falling plate, SFX text, then the জানাজা wide shot.
  4. New hardship enters (stepmother) — shown through small cruelties: food measure-bar insert, sleeping on the floor mat, schoolyard taunts.
  5. The dead mother's hidden sacrifice is revealed by an OBJECT (the saved exam-fee envelope) — the mid-film tear peak.
  6. Time jumps by label cards; hero studies/works in the city (hostel, tuition weekday-strip returns), still poor, still kind.
  7. Crisis call (phone insert, night) — the past asks for help; hero returns without bitterness.
  8. Reconciliation: the wrongdoer admits fault in one plain line; wedding/family stage scene gathers EVERYONE (including the reformed wrongdoer and the aged father in a wheelchair).
  9. **Bookend closes:** opening scene replays, hero now grown with his own child; weekday strip / signature prop gets the final insert; "শেষ" card.
- **Tone rules:** slow, sincere, zero irony, zero comedy relief except tiny village-gossip warmth. Every emotional beat is UNDERPLAYED visually (still puppets, one bubble) and carried by dialogue + music. Moral is spoken plainly by a character, never by a narrator card.
- **Voice/audio (VERIFIED from the reference audio):** ONE narrator — the grown hero telling his own life story in first person ("আমাদের পাড়ায় আমায় নাম ধইরা কেউ ডাকতো না, সবাই ডাকতো শুক্রবারের পোলা… আমার যখন চার বছর, তখন আমাদের একটাই ঘর। টিনের চাল… আব্বা বাজারে সিএনজি চালাইতো, আম্মা ঘরে বইসা মেশিনে জামা সেলাই করতো"). Short quoted dialogue lines inside the narration are what appear in the speech bubbles on screen. Soft sad instrumental underlay throughout; SFX exactly where SFX-text appears. So production needs ONE narration audio + its SRT (supplied by the user); map quoted lines to bubbles, everything else plays over stage action/inserts. Wording stays verbatim — never rewrite the narration.

## 8. Production workflow (when the user gives a story)
1. **Break the story into beats** on the §7 skeleton; flag the bookend line, the signature prop, the hidden-sacrifice object, and the reconciliation line. If any is missing in a script-first job, propose one and confirm with the user before building. (In the automatic voice+SRT workflow, work with what the narration contains — do not invent new story beats.)
2. **Character sheet first:** build/lock every puppet (§1) — standing pose, face kit, outfit, age variants — and save the sheet as an image. Do not start scenes before the sheet exists.
3. **Set list:** pick from the §2 library; build only the sets the story needs (max ~8); reuse ruthlessly.
4. **Storyboard table:** scene # | set | puppets + variants | bubble dialogue (verbatim) | insert/transition | est. seconds. One stage set-up per beat.
5. **Build in Remotion** (the reference stack for this lane): puppets and sets as SVG/React components with props for expression, outfit colour, age modifier; bubbles, label cards, SFX text, and all §5 inserts as reusable components. Animate with slide/bob/mouth-swap primitives only.
6. **Audio:** the user's supplied voice (verbatim). NO background music by default (§8.5 rule 7); SFX synced to SFX-text frames.
7. **QA (frame-level):** extract frames every 2s + across every transition; check (a) every face matches the locked character sheet, (b) outfit colours never drift, (c) bubbles never cover faces and text never clips (Bengali shaping!), (d) chapter cards on every time/place jump, (e) inserts land on their story beats, (f) bookend scenes match each other except the intended age change.
8. **Deliver:** the finished video file at the ordered format (default 9:16; 1080×1920 master, 4K delivery render). Communicate in the user's language, finished file first, honest flags after.

## 8.5 Professional motion standard — STANDING rules for this style
These rules OVERRIDE the reference's slower habits whenever they conflict. Core principle: every line of voice must carry its own visual event — "প্রতিটা কথার সাথে মিল রেখে যেখানে যে মোশনটা হবে, যে আফটার ইফেক্টটা হবে, যে টেক্সট ট্রানজিশন হবে" — point by point, professionally.
1. **HOOK IN THE FIRST SECONDS — never open on one static object.** The first 3–10s must stack motion: object enters with motion (drop/bounce/slide), kinetic text pops word-by-word on the spoken words, a graphic accent lands (✕, highlight, icon). A single held insert with plain voice = the audience leaves. (v1 failure: 10s of motionless sandals.)
2. **EVERY CUE GETS A VISUAL EVENT.** Build a cue→event map before animating: each SRT cue (or each sentence) gets at least one of — character action, entrance/exit, prop animation, camera move (push-in/pan), motion-graphics insert, kinetic text, or a transition. If a segment would just be two puppets standing while the voice plays (v1 failure at 60–70s), it is NOT finished — redesign that beat.
3. **SHOW WHAT THE VOICE SAYS (literal visual matching).** If the line names a place/job/action, the screen must show THAT place/job/action at that moment: "বাবা বাজারের মুদি দোকানে কাজ করতেন" ⇒ father working at the grocery shop (counter, scale, goods), not the father at home. Occupations, locations and actions in the narration are staging orders, not background flavour.
4. **DIALOGUE = FACE-TO-FACE.** When a character addresses another (আবদার, request, confrontation, comfort), stage them মুখোমুখি: puppets turned toward each other (flip + pupils looking at each other), close together, bubble between/above them. Side-by-side facing the camera is only for posed/family-tableau shots, never for an exchange.
5. **TEXT EFFECTS LAND ON THE WORD, WHERE THEY BELONG.** Chapter cards, SFX text, kinetic words and highlights appear exactly on the spoken word they illustrate, at the place of the action — not early, not late, not floating in a corner. Every text element must justify its position and timing against the cue sheet.
6. **EMOTIONAL ENDING = MOVEMENT + FADE.** The closing moral line is staged as cinema, not a tableau: e.g. the father walks away from camera (slide + shrink toward the door/background), the hero watches, and the picture fades SLOWLY to black under the last line; the "শেষ" card then fades in on the dark. Never end on a frozen standing pose.
7. **BGM: NO droning/synthetic pad.** A generated ambient pad was rejected in review — it "কানে ধরে" (grates on the ear). Default for this style is VOICE ONLY. Add music only if the user supplies a track or approves a specific one; never ship a self-generated drone under the voice.
8. **FORMAT FOLLOWS THE ORDER.** Default is 9:16 vertical for short stories; 16:9 only when the user asks. Recompose staging for the target ratio (stacked staging, bigger puppets, face-to-face pairs centred) — never letterbox a horizontal master into vertical.

## 9. Hard don'ts
- Don't generate characters with AI image/video models per scene — faces WILL drift and the style dies. Puppets are code/SVG assets, locked once.
- Don't add camera shake, parallax depth, realistic lighting, or 3D — flat stage only.
- Don't add subtitles/caption bars, and don't copy the reference channel's watermark/name.
- Don't modernise the dialect or add jokes/irony the story didn't have.
- Don't skip the inserts to "save time" — the weekday strip, icon rows and object close-ups are half the channel's identity.

## 8.6 Movement & pose system — why the reference feels ALIVE (verified frame-by-frame, 2026-11-23)
The reference channel's smoothness does NOT come from walk cycles. It comes from pose variety + micro-motion:
1. **POSE VARIANTS of the same puppet** — a character is never "just standing" when the story says otherwise:
   - sitting on a bench/চৌকি: body lowered onto the bench, men's legs DANGLE over the front edge (feet must NOT touch the floor), a woman's sari covers down the bench front; small props (pot, tiffin) sit on the bench between people.
   - sitting on a stool (পিড়ি) / ground: skirt or lungi spreads into a wide, low base; feet peek at the front corners.
   - lying sick / deathbed: the SAME puppet rotated 90° on a bed prop, head on the pillow.
   - behind a shop counter: furniture occludes the lower body (bust staging).
   In the starter project these are `pose="sitBench" | "sitGround"`, the puppet rotated -90° over `BedProp`, or a counter prop drawn over the puppet.
2. **PHONE = ARM POSE, never a floating phone.** The arm bends at the elbow, the forearm rises beside the head, and the phone sits IN the hand at the ear (`armR="phone"`). A phone rectangle drawn next to the head with straight arms is a defect. Other arm poses: `armR="chest"` (hand on chest — illness, pleading), `"gesture"` (speaking emphasis), `"hold"` (carrying a prop — draw the prop at the hand), `"point"`, `"down"`.
3. **MICRO-MOTION IN EVERY SCENE.** Speaker's mouth animates, everyone blinks, heads tilt a little, the LISTENER's expression changes as a reaction while the other speaks, a character shifts a half-step. A scene where only the bubble changes is not finished. (The starter Puppet has an idle breathing bob + speaking bob built in — keep it on.)
4. **ENTRANCES ARE CUTS ON THE DIALOGUE TURN.** A character appears exactly when their line starts — no walk-ins needed — but the scene around them keeps moving (see 3 and 5).
5. **AMBIENT MOTION ALWAYS:** falling leaves, drifting clouds, birds, dusk/night light pools, lantern glow. At least one ambient element moves in every outdoor scene.
6. **TRANSITIONS:** use short crossfades (8–12 frames, overlap the Sequences and wrap the incoming scene in the starter's `XIn`) for soft/emotional cuts; hard cuts for shocks. Dramatic scenes may use letterbox bars.
7. **EXTRA INSERTS from the reference:** THOUGHT BUBBLE (cloud + two small circles, starter `ThoughtBubble`) holding a mini-scene of a memory or wish; TOP-DOWN MAP with labels and an animated arrow/highlight for land/property stories; PROGRESSIVE PROP BUILDING across scenes (a grave gains posts → fence → bricks → sand → finished as the story advances).

## 10. MANDATORY QA REPORT — no delivery without it
Before delivering ANY finished video in this style, produce a written QA report and check every item with rendered stills (not from memory of the code):
- A table with one row per SRT cue: cue #, time, the visual event on screen at that moment, still checked (yes/no). Any cue whose visual does not match its words = fix and re-render before delivery.
- One still per scene at its midpoint + one at every pose change (sitting, phone, lying) — verify the pose reads correctly and feet/props are placed right.
- Final line of the report: format (WxH), duration, loudness (LUFS), voice-only or music.
A delivery message without this report is incomplete. "Mostly matched" is a fail — report mismatches honestly and fix them first.
