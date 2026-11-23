# Factomind 3D — "Why Does Your Brain Remember Bad Things More Than Good?"

> নির্দেশনা বাংলায়; ভয়েসওভার, প্রম্পট, ক্যাপশন ও SEO ইংরেজিতে।

---

## ০. জেনারেট করা অ্যাসেট (ElevenLabs, Nano Banana Pro + Nickrad ভয়েস)

| ফাইল | কী |
|---|---|
| `assets/00_character_reference.png` | ক্যারেক্টার রেফারেন্স (সব সিনে এটাই রেফারেন্স হিসেবে দেওয়া হয়েছে) |
| `assets/scene1_hook.png` … `assets/scene7_takeaway.png` | ৭টি সিনের স্টিল, 1536×2752 (9:16) |
| `assets/thumbnail_base_no_text.png` / `assets/thumbnail_final_1080x1920.jpg` | থাম্বনেইল — লেখা ছাড়া ও "BAD MEMORIES?!" সহ |
| `assets/voiceover_raw.mp3` | ElevenLabs-এর মূল টেক (Multilingual v2, ভয়েস "Nickrad"), 27.6 সেকেন্ড |
| `assets/voiceover_35s_scene_synced.mp3` | প্রতিটি লাইন নিজের সিনের শুরু +0.3s-এ বসানো, ঠিক 35.0 সেকেন্ড — **এডিটে এটাই ব্যবহার করুন** |
| `edit/subtitles.srt` | মাপা টাইমিং-এর সাবটাইটেল |
| `edit/timeline.csv` | এডিটিং টাইমলাইন: সিন, ইমেজ, ভয়েস ইন/আউট, ক্যাপশন, ক্যামেরা, ট্রানজিশন, SFX |
| `edit/overlays/*.png` | স্বচ্ছ ক্যাপশন/সাবটাইটেল/"Conceptual animation" লেবেল (1080×1920) |
| `edit/animatic_preview_1080x1920.mp4` | রাফ-কাট প্রিভিউ: স্টিল + ক্যামেরা মুভ + ক্যাপশন + ভয়েস (মিউজিক/SFX ছাড়া) |
| `tools/build.py` | থাম্বনেইল/SRT/টাইমলাইন/প্রিভিউ আবার বানানোর স্ক্রিপ্ট |

**নির্দেশনা:** আসল মুভমেন্টের জন্য প্রতিটি `sceneN_*.png` image-to-video টুলে (Kling/Runway/Veo) দিন এবং নিচের Motion Prompt ব্যবহার করুন। তারপর `edit/timeline.csv` অনুযায়ী ক্লিপগুলো ৫ সেকেন্ড করে বসান, `voiceover_35s_scene_synced.mp3` আর `subtitles.srt` ইমপোর্ট করুন, SFX ও মিউজিক যোগ করুন।

> নোট: মূল ভয়েস টেক 27.6 সেকেন্ড ছিল (অনুমানের চেয়ে দ্রুত)। তাই লাইনগুলো আলাদা করে প্রতিটি সিনের শুরুতে বসানো হয়েছে — প্রতিটি সিনে ভিজুয়াল শ্বাস নেওয়ার জায়গা থাকে এবং কাট ভয়েসের সাথে মিলে যায়।

---

## ১. টপিক, হুক ও বৈজ্ঞানিক ভিত্তি

- **হুক (প্রথম ২ সেকেন্ড):** "That embarrassing moment from years ago? Your brain still replays it."
- **বৈজ্ঞানিক ভিত্তি:**
  - **Negativity bias** — নেতিবাচক তথ্য প্রায়ই মনোযোগ, মূল্যায়ন ও শেখায় বেশি ওজন পায় (Baumeister et al., 2001; Rozin & Royzman, 2001)। এটা একটা *প্রবণতা*, সর্বজনীন নিয়ম নয়।
  - **Emotional arousal** স্মৃতি এনকোডিং/কনসলিডেশনে প্রভাব ফেলতে পারে; এতে amygdala hippocampus-সহ মেমরি সিস্টেমকে মডুলেট করে (McGaugh, 2004; Phelps, 2004)। Amygdala স্মৃতি "জমা রাখে" না।
  - **Vivid ≠ accurate** — আবেগঘন স্মৃতি খুব স্পষ্ট *মনে হলেও* সময়ের সাথে ভুল হতে পারে (Talarico & Rubin, 2003, flashbulb memory গবেষণা)।
  - **ইতিবাচক স্মৃতিও টেকসই** হতে পারে।
- **সতর্কতা:** বিবর্তনীয় ব্যাখ্যা ("বিপদ চিনলে বাঁচা সহজ") একটি *যুক্তিসঙ্গত ফ্রেমিং*, প্রমাণিত একক কারণ নয় — তাই স্ক্রিপ্টে "may have helped" বলা হয়েছে। ভিডিওতে মস্তিষ্কের আলো/পার্টিকেল সবই **রূপক অ্যানিমেশন**, বাস্তব নিউরাল অ্যাক্টিভিটি নয়।

---

## ২. প্রজেক্ট স্পেসিফিকেশন ও ভয়েসওভার

| বিষয় | মান |
|---|---|
| দৈর্ঘ্য | 35 সেকেন্ড (7 সিন × 5 সেকেন্ড) |
| অনুপাত | 9:16, 1080×1920 |
| স্টাইল | Cinematic stylized 3D animation |
| দর্শক | US/গ্লোবাল, বিজ্ঞানপ্রেমী প্রাপ্তবয়স্ক |
| ভয়েস | American English, energetic কিন্তু সহানুভূতিশীল |

**শব্দসংখ্যা: 77 (গণনা করে যাচাই করা)** → 135 WPM-এ ≈ 34 সেকেন্ড। প্রতিটি সিনে 10–12 শব্দ। এটা আনুমানিক — ElevenLabs থেকে এক্সপোর্টের পর আসল দৈর্ঘ্য মেপে নিন।

| সিন | সময় | ভয়েসওভার | শব্দ |
|---|---|---|---|
| 1 | 00–05 | That embarrassing moment from years ago? Your brain still replays it. | 11 |
| 2 | 05–10 | Psychologists call part of this negativity bias. Bad things grab attention. | 11 |
| 3 | 10–15 | For early humans, noticing danger fast may have helped them survive. | 11 |
| 4 | 15–20 | Emotion can strengthen memories, as the amygdala works with the hippocampus. | 11 |
| 5 | 20–25 | But vivid doesn't mean accurate. Emotional memories can still be wrong. | 11 |
| 6 | 25–30 | And good memories can last too. Laughter. Love. Big wins. | 10 |
| 7 | 30–35 | So your brain isn't against you. It's just trying to protect you. | 12 |

---

## ৩. ক্যারেক্টার রেফারেন্স প্রম্পট

**নির্দেশনা:** প্রথমে এই প্রম্পট দিয়ে একটা রেফারেন্স ইমেজ বানান। সেরা ছবিটা বেছে নিয়ে সেটাকে প্রতিটি সিনে **character reference / image reference** হিসেবে দিন এবং একই seed রাখুন। নিজের কোনো ক্যারেক্টার ডিজাইন থাকলে সেটাই ব্যবহার করুন।

```
Character reference sheet, cinematic stylized 3D animation character, young adult man in his mid-20s, short neatly textured dark brown hair, warm brown eyes, medium skin tone, friendly expressive face with soft defined features, slim average build, plain navy-blue crew-neck T-shirt, dark grey jeans, white sneakers. Front view, three-quarter view and side view on a neutral soft grey studio background, soft key light from upper left with subtle cool rim light, high-detail skin shading, Pixar-quality stylized realism, consistent proportions, vertical 9:16 composition, no text, no logo, no watermark.
```

**লক করা বৈশিষ্ট্য (প্রতি প্রম্পটে একই থাকবে):** short dark brown hair, brown eyes, medium skin, navy-blue T-shirt, stylized 3D, soft key + cool rim light.

---

## ৪. সিন টাইমলাইন (সারসংক্ষেপ)

| # | সময় | শট উদ্দেশ্য | ক্যাপশন | ক্যামেরা | ট্রানজিশন |
|---|---|---|---|---|---|
| 1 | 00–05 | হুক: লজ্জার স্মৃতি ফিরে আসা | STILL REPLAYING IT? | ফাস্ট পুশ-ইন | লাল শার্ড ফ্ল্যাশ → |
| 2 | 05–10 | Negativity bias পরিচয় | NEGATIVITY BIAS | স্লো অর্বিট | ব্রেইন জুম-থ্রু → |
| 3 | 10–15 | আদিম মানুষ ও বিপদ | DANGER = PRIORITY | হ্যান্ডহেল্ড ড্রিফট | পাতার ওয়াইপ → |
| 4 | 15–20 | Amygdala + hippocampus | EMOTION STRENGTHENS MEMORY | স্লো ডলি-ইন | গ্লো ডিজলভ → |
| 5 | 20–25 | Vivid ≠ accurate | VIVID ≠ ACCURATE | স্ট্যাটিক → মাইক্রো পুশ | গ্লিচ/ফেড → |
| 6 | 25–30 | ইতিবাচক স্মৃতি টেকসই | GOOD MEMORIES LAST TOO | উষ্ণ ক্রেন-আপ | সোনালি লাইট লিক → |
| 7 | 30–35 | ভারসাম্যপূর্ণ সমাপ্তি | YOUR BRAIN PROTECTS YOU | স্লো পুল-ব্যাক | ফেড টু ব্ল্যাক/লুপ |

---

## ৫. সিন-বাই-সিন বিস্তারিত প্রম্পট

**নির্দেশনা:** প্রতিটি সিনে আগে **Still Image Prompt** দিয়ে ছবি বানান, তারপর সেই ছবি image-to-video টুলে (Kling/Runway/Veo/Hailuo ইত্যাদি) দিয়ে **Motion Prompt** ব্যবহার করুন। প্রম্পটে কোনো লেখা নেই — ক্যাপশন এডিটরে বসাবেন।

### সিন 1 — 00:00–00:05 · হুক
- **উদ্দেশ্য:** ২ সেকেন্ডের মধ্যে রিলেটেবল অস্বস্তি দেখানো।
- **ভয়েসওভার:** "That embarrassing moment from years ago? Your brain still replays it."
- **ক্যাপশন:** STILL REPLAYING IT?
- **SFX:** 0.0s রিভার্স হুশ + গ্লাস শিমার; 1.5s দূরের ক্রাউড হাসি (মাফলড, রিভার্ব); 4.5s হার্টবিট থাম্প।

**Still Image Prompt**
```
Cinematic stylized 3D animation, vertical 9:16, extreme close-up of a young adult man with short dark brown hair, brown eyes, medium skin, navy-blue T-shirt, lying awake in bed at night, eyes wide with a cringing embarrassed expression, a glowing red translucent glass-like memory shard floating above his face showing a blurred silhouette of a crowd laughing, cool blue moonlight from a window, red glow reflecting on his skin, shallow depth of field, dramatic contrast, high detail, no text, no subtitles, no watermark.
```
**Motion Prompt**
```
Fast smooth push-in toward the man's face, the red memory shard flickers and pulses like a replaying flashback, he winces and squeezes his eyes shut, subtle particles drift from the shard, slight camera shake on the pulse, consistent character, 5 seconds, 9:16.
```

### সিন 2 — 00:05–00:10 · Negativity bias
- **উদ্দেশ্য:** ধারণাটির নাম ও সংজ্ঞা।
- **ভয়েসওভার:** "Psychologists call part of this negativity bias. Bad things grab attention."
- **ক্যাপশন:** NEGATIVITY BIAS
- **SFX:** লো সিনথ সুইপ; লাল পালসের সাথে সফট অ্যালার্ম পিং; সোনালি পার্টিকেলে নরম চাইম।

**Still Image Prompt**
```
Cinematic stylized 3D animation, vertical 9:16, a semi-transparent glassy human brain floating in a dark blue void, inside it many small warm golden memory orbs drifting calmly while a few sharp red glowing orbs are larger, brighter and pull thin light threads toward the center, symbolic metaphorical visualization not real neural activity, the young man with short dark brown hair and navy-blue T-shirt seen small in the lower foreground looking up at it, volumetric light, elegant scientific aesthetic, no text, no labels, no watermark.
```
**Motion Prompt**
```
Slow orbit around the glass brain, red orbs pulse and attract light threads while golden orbs drift gently and fade slightly, the man in the foreground tilts his head upward, soft volumetric light shifts, 5 seconds, 9:16.
```

### সিন 3 — 00:10–00:15 · আদিম মানুষ
- **উদ্দেশ্য:** বিবর্তনীয় ফ্রেমিং — নিশ্চয়তা নয়, সম্ভাবনা।
- **ভয়েসওভার:** "For early humans, noticing danger fast may have helped them survive."
- **ক্যাপশন:** DANGER = PRIORITY
- **SFX:** বনের অ্যাম্বিয়েন্স, পাতার খসখস, ডাল ভাঙার "স্ন্যাপ" (2.0s), নিচু গর্জন (দূরে)।

**Still Image Prompt**
```
Cinematic stylized 3D animation, vertical 9:16, an early human hunter-gatherer in simple hide clothing crouching in a misty prehistoric forest at dawn, alert eyes focused on tall grass where a faint pair of glowing eyes of a hidden predator is barely visible, golden god rays through tall trees, a subtle red outline glow around the hidden danger as a symbolic attention highlight, tense atmosphere, rich detail, no text, no watermark.
```
**Motion Prompt**
```
Slow handheld drift toward the hunter, grass sways, the hunter's head snaps toward the rustling grass and he freezes, the subtle red glow around the hidden eyes pulses once, birds fly off in the background, 5 seconds, 9:16.
```

### সিন 4 — 00:15–00:20 · Amygdala ও hippocampus
- **উদ্দেশ্য:** আবেগ কীভাবে স্মৃতি শক্তিশালী করতে পারে — দুই অঞ্চলের *ইন্টারঅ্যাকশন*।
- **ভয়েসওভার:** "Emotion can strengthen memories, as the amygdala works with the hippocampus."
- **ক্যাপশন:** EMOTION STRENGTHENS MEMORY · এডিটরে ছোট লেবেল: "Amygdala", "Hippocampus" + কোণে "Conceptual animation"
- **SFX:** ইলেকট্রিক হাম, ডেটা-পালস টিক, লো বাস রাইজ।

**Still Image Prompt**
```
Cinematic stylized 3D medical-style animation, vertical 9:16, side cross-section of a translucent human head and brain in a dark lab-like void, anatomically plausible placement deep in the medial temporal lobe: a small almond-shaped amygdala glowing soft red and the adjacent curved seahorse-shaped hippocampus glowing cool cyan, a stream of light particles flowing between them as a conceptual metaphor, rest of the brain dim and glassy, clean scientific lighting, high detail, no text, no labels, no watermark.
```
**Motion Prompt**
```
Slow dolly-in toward the medial temporal region, the amygdala pulses red and sends a stream of particles to the hippocampus, which brightens cyan in response, gentle rotation of the brain, conceptual visualization, 5 seconds, 9:16.
```

### সিন 5 — 00:20–00:25 · Vivid ≠ accurate
- **উদ্দেশ্য:** স্পষ্ট স্মৃতি মানেই সঠিক নয়।
- **ভয়েসওভার:** "But vivid doesn't mean accurate. Emotional memories can still be wrong."
- **ক্যাপশন:** VIVID ≠ ACCURATE
- **SFX:** গ্লাস ক্র্যাক (1.5s), ডিজিটাল গ্লিচ, ধুলো উড়ে যাওয়ার হুশ।

**Still Image Prompt**
```
Cinematic stylized 3D animation, vertical 9:16, the young man with short dark brown hair, brown eyes, medium skin and navy-blue T-shirt holding a bright, sharply detailed glowing memory fragment like a framed glass photograph in his hands, the edges of the image beginning to crack, blur and dissolve into drifting particles, some details inside subtly shifting, his expression curious and slightly doubtful, dark background with teal and red accent light, no text, no watermark.
```
**Motion Prompt**
```
Near-static shot with a subtle micro push-in, the vivid memory fragment slowly loses detail, edges crumble into particles, objects inside the memory shift position and colors change, the man narrows his eyes questioningly, 5 seconds, 9:16.
```

### সিন 6 — 00:25–00:30 · ইতিবাচক স্মৃতি
- **উদ্দেশ্য:** ভারসাম্য — ভালো স্মৃতিও টেকে।
- **ভয়েসওভার:** "And good memories can last too. Laughter. Love. Big wins."
- **ক্যাপশন:** GOOD MEMORIES LAST TOO
- **SFX:** উষ্ণ চাইম, হালকা হাসি ও হাততালি (মাফলড), মিউজিক মেজর কর্ডে খুলে যায়।

**Still Image Prompt**
```
Cinematic stylized 3D animation, vertical 9:16, the young man with short dark brown hair, brown eyes, medium skin and navy-blue T-shirt smiling warmly, surrounded by floating glowing golden memory bubbles showing him laughing with friends at a dinner table, hugging family, and celebrating a graduation, warm golden-hour lighting, soft bokeh, joyful emotional atmosphere, high detail, no text, no watermark.
```
**Motion Prompt**
```
Gentle crane-up as the golden memory bubbles float upward and glow brighter, the man laughs softly and looks around at them, warm light leaks drift across the frame, 5 seconds, 9:16.
```

### সিন 7 — 00:30–00:35 · সমাপ্তি
- **উদ্দেশ্য:** শান্ত, ভারসাম্যপূর্ণ টেকঅ্যাওয়ে; লুপ-ফ্রেন্ডলি শেষ।
- **ভয়েসওভার:** "So your brain isn't against you. It's just trying to protect you."
- **ক্যাপশন:** YOUR BRAIN PROTECTS YOU
- **SFX:** নরম রাইজার, শেষে ডিপ সাব-হিট + শিমার রিভার্স (লুপে সিন 1-এ মিশে যায়)।

**Still Image Prompt**
```
Cinematic stylized 3D animation, vertical 9:16, the young man with short dark brown hair, brown eyes, medium skin and navy-blue T-shirt standing calmly with a peaceful slight smile, eyes softly open, a gentle orbit of balanced golden and red memory particles swirling around him in harmony, soft blue twilight background, cinematic rim light, serene mood, high detail, no text, no watermark.
```
**Motion Prompt**
```
Slow pull-back as gold and red particles orbit the man in a calm balanced rhythm, he takes a relaxed breath and his shoulders drop, particles slowly settle, light gently dims at the end, 5 seconds, 9:16.
```

---

## ৬. ElevenLabs সেটিংস ও কপি-রেডি স্ক্রিপ্ট

**নির্দেশনা:**
1. ElevenLabs → Text to Speech-এ যান।
2. মডেল: **Eleven Multilingual v2** (স্থিতিশীল) বা **Eleven v3** (বেশি এক্সপ্রেসিভ)।
3. ভয়েস: উষ্ণ, এনার্জেটিক American male/female narrator (যেমন Voice Library-তে "narration / documentary / conversational" ফিল্টার)।
4. শুরুর সেটিংস (মডেল অনুযায়ী অপশন ভিন্ন হতে পারে): **Stability 40–50%**, **Similarity 75%**, **Style 15–25%**, **Speaker Boost ON**, Speed 1.0–1.05।
5. ৩–৪টা টেক জেনারেট করে সেরাটা নিন; দৈর্ঘ্য 33–35 সেকেন্ড হলে ঠিক আছে। বেশি লম্বা হলে Speed 1.05–1.1 বা সিন বিরতি কমান।
6. MP3 44.1kHz/192kbps বা WAV এক্সপোর্ট করুন।

**কপি-পেস্ট স্ক্রিপ্ট:**
```
That embarrassing moment from years ago? Your brain still replays it.

Psychologists call part of this negativity bias. Bad things grab attention.

For early humans, noticing danger fast may have helped them survive.

Emotion can strengthen memories, as the amygdala works with the hippocampus.

But vivid doesn't mean accurate. Emotional memories can still be wrong.

And good memories can last too. Laughter. Love. Big wins.

So your brain isn't against you. It's just trying to protect you.
```
> উচ্চারণ টিপ: "amygdala" = *uh-MIG-duh-luh*, "hippocampus" = *hip-oh-KAM-pus*। ভুল হলে স্ক্রিপ্টে সাময়িকভাবে "uh-MIG-duh-luh" লিখে জেনারেট করুন।

---

## ৭. সাবটাইটেল, SFX, মিউজিক, এডিট ও এক্সপোর্ট

### সাবটাইটেল (SRT — আসল ভয়েসওভার থেকে মাপা টাইমিং)
ফাইল: `edit/subtitles.srt` — CapCut/Premiere-এ সরাসরি ইমপোর্ট করুন। টাইমিং `assets/voiceover_35s_scene_synced.mp3`-এর সাথে মেলানো।
```
1
00:00:00,150 --> 00:00:02,010
That embarrassing moment from years ago?

2
00:00:02,030 --> 00:00:03,580
Your brain still replays it.

3
00:00:05,350 --> 00:00:08,220
Psychologists call part of this negativity bias.

4
00:00:08,240 --> 00:00:09,890
Bad things grab attention.

5
00:00:10,350 --> 00:00:12,210
For early humans, noticing danger fast

6
00:00:12,230 --> 00:00:14,010
may have helped them survive.

7
00:00:15,370 --> 00:00:16,720
Emotion can strengthen memories,

8
00:00:16,740 --> 00:00:19,250
as the amygdala works with the hippocampus.

9
00:00:20,490 --> 00:00:22,370
But vivid doesn't mean accurate.

10
00:00:22,390 --> 00:00:24,410
Emotional memories can still be wrong.

11
00:00:25,360 --> 00:00:27,210
And good memories can last too.

12
00:00:27,230 --> 00:00:29,360
Laughter. Love. Big wins.

13
00:00:30,350 --> 00:00:31,540
So your brain isn't against you.

14
00:00:31,560 --> 00:00:33,220
It's just trying to protect you.
```
**সাবটাইটেল স্টাইল:** Montserrat ExtraBold/ Poppins Bold, 70–80px, সাদা টেক্সট + কালো স্ট্রোক 6px, কী-ওয়ার্ড হাইলাইট (BAD, NEGATIVITY BIAS, DANGER, AMYGDALA, VIVID, GOOD) — লালচে বা সোনালি। স্ক্রিনের নিচ থেকে ~25–30% উপরে রাখুন (YouTube UI এড়াতে)। সিন ক্যাপশন (৩–৬ শব্দ) উপরের তৃতীয়াংশে।

### মিউজিক ও SFX মিক্স
| সময় | অডিও | লেভেল (ন্যারেশন -6 dB ধরে) |
|---|---|---|
| 0–10s | টেনস অ্যাম্বিয়েন্ট সিনথ প্যাড, লো পালস | মিউজিক -22 থেকে -24 dB |
| 10–20s | টেনশন বাড়ে, পারকাশন যোগ | -22 dB |
| 20–25s | গ্লিচ ব্রেক, মিউজিক প্রায় ড্রপ | -26 dB |
| 25–35s | উষ্ণ মেজর কর্ড, হোপফুল রেজলভ | -20 থেকে -22 dB |
| সব SFX | সিন অনুযায়ী (উপরে দেওয়া) | -14 থেকে -18 dB, ভয়েসের নিচে |

- ভয়েসে সাইডচেইন/অটো-ডাকিং ব্যবহার করুন। ফাইনাল লাউডনেস ≈ **-14 LUFS integrated**, true peak ≤ -1 dBTP।
- রয়্যালটি-ফ্রি মিউজিক: YouTube Audio Library বা লাইসেন্সকৃত সোর্স।

### এডিট নির্দেশনা (CapCut / Premiere / DaVinci)
1. ভয়েসওভার টাইমলাইনে রাখুন, তারপর ৭টি ক্লিপ ৫ সেকেন্ড করে বসান; ভয়েসের বিরতি অনুযায়ী ±0.3s কাট মেলান।
2. সিন 4-এ ছোট লেবেল ও কোণে "Conceptual animation" লেখা যোগ করুন।
3. সিন 7-এর শেষ ফ্রেম ও সিন 1-এর শুরু মিলিয়ে সিমলেস লুপ তৈরি করুন।
4. হালকা কালার গ্রেড: শ্যাডোতে টিল, হাইলাইটে উষ্ণ; ফিল্ম গ্রেইন 5–8%।

### এক্সপোর্ট
**1080×1920, H.264 MP4, 30 fps, 12–16 Mbps VBR, AAC 320 kbps 48 kHz, দৈর্ঘ্য ≤ 35s।**

---

## ৮. থাম্বনেইল

- **কনসেপ্ট:** ক্যারেক্টারের ক্লোজ-আপ, চোখ বড়, এক পাশে লাল ফাটা স্মৃতির শার্ড, অন্য পাশে ছোট ম্লান সোনালি অর্ব — কন্ট্রাস্ট।
- **হেডলাইন (এডিটরে যোগ করবেন):** **BAD MEMORIES?!** — হলুদ/সাদা, মোটা ফন্ট, উপরে।

```
Cinematic stylized 3D animation, vertical 9:16 thumbnail composition, dramatic close-up of a young adult man with short dark brown hair, brown eyes, medium skin and navy-blue T-shirt, shocked wide-eyed expression, on the left a large glowing red cracked glass memory shard casting red light on his face, on the right a small faint golden memory orb, dark deep-blue background, high contrast, strong rim light, empty space at the top for a headline, ultra sharp, eye-catching, no text, no watermark.
```

---

## ৯. SEO প্যাকেজ

**টাইটেল (প্রধান):** Why Do Bad Memories Stick in Your Brain? 🧠 #shorts
**A/B বিকল্প:**
- Why You Remember Embarrassing Moments 😳🧠
- Your Brain Isn't Against You — Here's Why Bad Memories Stick

**ডেসক্রিপশন:**
```
Why does that one embarrassing moment replay in your head years later? 🧠

Psychologists call part of it negativity bias — our tendency to give bad information extra attention. Emotion can also strengthen memory formation, as the amygdala interacts with the hippocampus. But vivid doesn't always mean accurate, and good memories can last too.

Note: brain glows and particles in this video are conceptual animations, not real neural recordings.

Sources:
• Baumeister et al. (2001), "Bad Is Stronger Than Good," Review of General Psychology
• Rozin & Royzman (2001), "Negativity Bias, Negativity Dominance, and Contagion," Personality and Social Psychology Review
• McGaugh (2004), "The Amygdala Modulates the Consolidation of Memories of Emotionally Arousing Experiences," Annual Review of Neuroscience
• Talarico & Rubin (2003), "Confidence, Not Consistency, Characterizes Flashbulb Memories," Psychological Science

Subscribe to Factomind 3D for more cinematic science in under a minute.

#shorts #psychology #brainscience
```
**প্রধান হ্যাশট্যাগ (৩টি):** #shorts #psychology #brainscience
**অতিরিক্ত:** #neuroscience #memory #negativitybias #sciencefacts

**ট্যাগ:**
```
negativity bias, emotional memory, psychology facts, brain science, amygdala, hippocampus, memories, neuroscience, science shorts, why do we remember bad things, embarrassing memories, factomind 3d
```
- **ক্যাটাগরি:** Education
- **অডিয়েন্স:** **"No, it's not made for kids"** — কন্টেন্টটি প্রাপ্তবয়স্ক/সাধারণ বিজ্ঞানপ্রেমী দর্শকের জন্য; শিশুদের লক্ষ্য করে বানানো নয়।
- **ভাষা:** English; ক্যাপশন ট্র্যাক: English SRT আপলোড করুন।

**পিন করা কমেন্ট:**
```
What's the one cringe memory your brain WON'T let go of? 😅 (No judgment.) And tell us a good memory that's stuck with you too 💛
```

**টেস্টিং পরামর্শ:** ২–৩টি টাইটেল/থাম্বনেইল ভ্যারিয়েন্ট পরীক্ষা করুন (YouTube Studio-এর Test & Compare থাকলে)। ৪৮–৭২ ঘণ্টা পর Impressions, CTR, Average view duration ও retention গ্রাফ দেখুন — যেখানে ড্রপ, সেই সিনের হুক/ভিজুয়াল বদলান। কোনো নির্দিষ্ট CTR বা retention সংখ্যা ভাইরাল হওয়ার নিশ্চয়তা দেয় না।

---

## ১০. ফ্যাক্ট-চেক ও QA চেকলিস্ট

### ফ্যাক্ট-চেক
- [x] "Part of this" — negativity bias একমাত্র কারণ বলা হয়নি
- [x] "Bad things grab attention" — প্রবণতা হিসেবে, সর্বজনীন নিয়ম নয়
- [x] "May have helped them survive" — বিবর্তনীয় দাবি শর্তসাপেক্ষ
- [x] "Amygdala works with the hippocampus" — amygdala স্মৃতি "স্টোর করে" বলা হয়নি
- [x] "Vivid doesn't mean accurate" — flashbulb memory গবেষণার সাথে সামঞ্জস্যপূর্ণ
- [x] ইতিবাচক স্মৃতিও টেকসই — ভারসাম্য রক্ষা
- [x] ব্রেইন ভিজুয়াল "conceptual" হিসেবে চিহ্নিত

> **রেফারেন্স নোট:** উপরের রেফারেন্সগুলো সুপরিচিত পিয়ার-রিভিউড গবেষণা, তবে এই সেশনে লাইভ ব্রাউজ করে যাচাই করা হয়নি — আপলোডের আগে একবার Google Scholar-এ শিরোনাম/সাল মিলিয়ে নিন।

### প্রোডাকশন QA
- [ ] ৭টি সিনে ক্যারেক্টারের চুল, চোখ, ত্বক, নেভি টি-শার্ট একই
- [ ] কোনো জেনারেটেড ফ্রেমে লেখা/ওয়াটারমার্ক/বিকৃত হাত-মুখ নেই
- [ ] ভয়েস ৩৩–৩৫ সেকেন্ড; সিন কাট ভয়েসের সাথে মেলানো
- [ ] "amygdala", "hippocampus" উচ্চারণ ঠিক
- [ ] সাবটাইটেল YouTube UI-এর নিচে চাপা পড়ছে না; ফোনে পড়া যায়
- [ ] মিউজিক ভয়েস ঢাকছে না; লাউডনেস ≈ -14 LUFS
- [ ] সিন 4-এ "Conceptual animation" লেবেল আছে
- [ ] 1080×1920, 30 fps, H.264 MP4 এক্সপোর্ট
- [ ] টাইটেল, ডেসক্রিপশন, ট্যাগ, ক্যাটাগরি Education, অডিয়েন্স সেটিং, পিন কমেন্ট সম্পন্ন
