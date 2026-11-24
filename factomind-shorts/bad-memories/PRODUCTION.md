# Factomind 3D — Why Do Bad Memories Stick? (35s Short)

> Skill: `factomind-3d-producer` · ফরম্যাট: 9:16, 1080×1920, 30 fps, H.264 · দৈর্ঘ্য: 35 সেকেন্ড (৭টি সিন × ৫ সেকেন্ড)

**ফাইনাল ভিডিও:** `remotion-3d/out/factomind-bad-memories-short.mp4`
**সোর্স কোড:** `remotion-3d/src/bad-memories/` (composition `BadMemories`)
**অডিও:** `remotion-3d/public/bad-memories/` (vo1–vo7.wav, music_el.mp3, whoosh.mp3, impact_el.mp3, mix.wav, captions.json)

## ১. টপিক, হুক ও বৈজ্ঞানিক ভিত্তি

- **Hook (প্রথম ২ সেকেন্ড):** "That embarrassing moment from years ago? Your brain still replays it."
- **ভিত্তি:** Negativity bias হলো মনোযোগ, মূল্যায়ন ও শেখার একটি *প্রবণতা* — মস্তিষ্ক শুধু খারাপ স্মৃতি রাখে এমন নয়। আবেগ-জাগানো ঘটনায় amygdala, hippocampus-এর সাথে মিলে স্মৃতি গঠন/consolidation প্রভাবিত করতে পারে।
- **সতর্কতা:** বিবর্তনীয় ব্যাখ্যা "সম্ভাব্য" (may have) — প্রমাণিত একক কারণ নয়। Vivid স্মৃতি মানেই সঠিক নয়। ভালো স্মৃতিও দীর্ঘস্থায়ী হতে পারে। ব্রেইনের আলো/পার্টিকেল প্রতীকী — অন-স্ক্রিনে "Symbolic visualization" / "Conceptual illustration" লেখা আছে।

## ২. ভয়েসওভার (English) — 79 শব্দ

| সিন | সময় | লাইন | শব্দ | অডিও দৈর্ঘ্য |
|---|---|---|---|---|
| 1 | 0–5 | That embarrassing moment from years ago? Your brain still replays it. | 11 | 3.96s |
| 2 | 5–10 | One reason is negativity bias: we tend to notice bad things more. | 12 | 4.53s |
| 3 | 10–15 | For early humans, noticing danger may have helped them survive. | 10 | 3.56s |
| 4 | 15–20 | Emotional moments engage the amygdala, which can help the hippocampus strengthen memories. | 12 | 4.62s |
| 5 | 20–25 | But vivid doesn't mean accurate. Emotional memories still fade and change. | 11 | 4.62s |
| 6 | 25–30 | And good memories can last just as long, like laughing with friends. | 12 | 3.58s |
| 7 | 30–35 | Your brain isn't against you. It's just trying to keep you safe. | 12 | 3.55s |

প্রতিটি লাইন তার সিন শুরুর 0.1s পরে বাজে, তাই ভয়েস ও ভিজ্যুয়াল মিলে থাকে (মাপা দৈর্ঘ্য, অনুমান নয়)।

**ElevenLabs-এ কপি-পেস্ট করার জন্য (পুরো স্ক্রিপ্ট):**

```
That embarrassing moment from years ago? Your brain still replays it. One reason is negativity bias: we tend to notice bad things more. For early humans, noticing danger may have helped them survive. Emotional moments engage the amygdala, which can help the hippocampus strengthen memories. But vivid doesn't mean accurate. Emotional memories still fade and change. And good memories can last just as long, like laughing with friends. Your brain isn't against you. It's just trying to keep you safe.
```

ElevenLabs শুরুর সেটিং (মডেলভেদে আলাদা): Voice "Miles – Clear Explainer Narrator", Stability ~45%, Similarity ~75%, Style ~15%, Speed 1.0। এক্সপোর্টের পর আসল দৈর্ঘ্য মেপে নিন।

> **নোট:** ফাইনাল রেন্ডারে ভয়েস, মিউজিক ও সব SFX **ElevenLabs** দিয়ে তৈরি (voice: Miles, model eleven_v4; music: eleven_music_v2_5; SFX: eleven_text_to_sound_v2)। প্রতিটি লাইন আলাদা জেনারেট করে শুরু-শেষের নীরবতা কেটে নেওয়া হয়েছে; লাইন 4 ও 5 সামান্য দ্রুত (×1.06, ×1.05) করা হয়েছে যাতে ৫ সেকেন্ডের সিনে আঁটে।

## ৩. ক্যারেক্টার / ভিজ্যুয়াল স্টাইল

স্টাইলাইজড low-poly 3D, ডার্ক সিনেমাটিক ব্যাকগ্রাউন্ড, holographic fresnel-glow ব্রেইন। রঙের ভাষা: **লাল = নেতিবাচক/সতর্কতা**, **সোনালি = ইতিবাচক**, **নীল = স্মৃতি সিস্টেম**। মানুষ চরিত্র মুখবিহীন ক্যাপসুল-ফিগার (সব সিনে একই অনুপাত)।

AI ইমেজ টুলে বানাতে চাইলে character reference prompt:
`Stylized cinematic 3D character, young adult man, short dark brown hair, brown eyes, medium skin, navy-blue T-shirt, soft rim light, dark moody background, Pixar-like proportions, 9:16 vertical, no text, no watermark.`

## ৪. সিন-বাই-সিন টাইমলাইন

| # | সময় | অন-স্ক্রিন টাইটেল | ভিজ্যুয়াল (রেন্ডার করা) | ক্যামেরা | SFX | ট্রানজিশন |
|---|---|---|---|---|---|---|
| 1 | 0–5 | THAT MEMORY AGAIN? | লাল ক্রিস্টাল "স্মৃতি", প্রতি 1.25s-এ পালস রিং, চারপাশে ঘুরতে থাকা মেমরি-ফ্রেম | ধীর push-in | impact boom (0s) | — |
| 2 | 5–10 | NEGATIVITY BIAS | স্বচ্ছ ব্রেইন; লাল সিগন্যাল ভেতরে টানছে, সোনালি দূরে ভাসছে | ধীর orbit | whoosh | white flash |
| 3 | 10–15 | DANGER = SURVIVAL? | চাঁদের আলোয় low-poly বন, অন্ধকারে জ্বলন্ত চোখ, আদি মানুষ ঝুঁকে পড়ে | dolly-in | whoosh | white flash |
| 4 | 15–20 | EMOTION BOOSTS MEMORY | Amygdala (কমলা) + Hippocampus (নীল) হাইলাইট, পালস চলাচল | orbit + push | whoosh | white flash |
| 5 | 20–25 | VIVID ≠ ACCURATE | উজ্জ্বল সূর্যাস্তের "স্মৃতি" ভক্সেল ছবি — রঙ হারায়, টুকরো হয়ে উড়ে যায় | ধীর orbit | whoosh + impact (20s) | white flash |
| 6 | 25–30 | GOOD MEMORIES LAST TOO | ক্যাম্পফায়ারে তিন বন্ধু হাসছে, সোনালি স্পার্ক | orbit | whoosh | white flash |
| 7 | 30–35 | IT'S TRYING TO PROTECT YOU | ব্রেইনের চারপাশে লাল ও সোনালি রিং ভারসাম্যে ঘোরে, এন্ড কার্ড "FACTOMIND 3D" | pull-back | whoosh | fade out |

### AI image/video টুলের জন্য বিকল্প প্রম্পট (ইচ্ছা হলে)

সবগুলোর শেষে যোগ করুন: `cinematic stylized 3D render, 9:16 vertical, dramatic rim lighting, no text, no subtitles, no watermark.`

1. **Still:** Glowing red crystal shard floating in darkness, translucent memory fragments orbiting it, red particles. **Motion:** Slow push-in, shard pulses, shockwave ring expands every second.
2. **Still:** Semi-transparent holographic human brain, red light streams flowing inward, faint golden sparks drifting outside. **Motion:** Slow orbit, red streams accelerate inward.
3. **Still:** Early human crouching at the edge of a moonlit low-poly forest, two glowing eyes in the dark between trees. **Motion:** Slow dolly forward, eyes blink, figure tenses.
4. **Still:** Translucent brain, anatomically placed amygdala glowing orange and hippocampus glowing blue. **Motion:** Gentle orbit, light pulses travel from amygdala along hippocampus.
5. **Still:** Bright sunset memory image made of glowing cubes inside a golden frame. **Motion:** Cubes lose color, detach and drift away.
6. **Still:** Three friends laughing around a warm campfire at night, golden sparks rising. **Motion:** Slow orbit, heads tilt back in laughter, fire flickers.
7. **Still:** Calm holographic brain with balanced orbiting rings of red and gold particles. **Motion:** Slow pull-back, rings rotate in opposite directions.

## ৫. ক্যাপশন / সাউন্ড / এক্সপোর্ট

- **সাবটাইটেল:** শব্দ-ভিত্তিক (Whisper টাইমিং), প্রতি পেজে সর্বোচ্চ ৩ শব্দ, সক্রিয় শব্দ হলুদ, স্ক্রিনের নিচের-মাঝখানে (Shorts UI এড়িয়ে)।
- **মিউজিক:** ElevenLabs-এ তৈরি ইনস্ট্রুমেন্টাল সিনেমাটিক অ্যাম্বিয়েন্ট স্কোর (৩৬s) — শুরুতে টেনশন, শেষে উষ্ণ আশাবাদী কর্ড। ভয়েসের নিচে sidechain ducking।
- **লেভেল:** ভয়েস প্রধান; মিউজিক প্রায় −18 থেকে −22 dB ভয়েসের নিচে; whoosh প্রতিটি কাটের 0.45s আগে। ফাইনাল লাউডনেস −14 LUFS, true peak −1.5 dB।
- **এক্সপোর্ট:** 1080×1920, 30 fps, H.264 MP4, AAC অডিও।

## ৬. থাম্বনেইল

- হেডলাইন: **BAD MEMORIES?!**
- প্রম্পট: `Holographic glowing human brain with red light streams pouring into it, a cracked red crystal memory shard in the foreground, dark cinematic background, high contrast, 9:16 vertical, empty space at top for text, no text, no watermark.`

## ৭. SEO প্যাকেজ

- **Title:** Why Do Bad Memories Stick in Your Brain? 🧠 #shorts
- **Description:**
  Why does that one embarrassing moment replay in your head for years? Psychologists point to negativity bias — our tendency to pay more attention to bad things. Emotional moments can engage the amygdala, which helps the hippocampus strengthen memories. But vivid doesn't mean accurate, and good memories can last just as long.
  Visuals are conceptual 3D illustrations, not recordings of real brain activity.
  #shorts #psychology #brainscience
- **Hashtags:** #shorts #psychology #brainscience (ঐচ্ছিক: #neuroscience #memory #sciencefacts)
- **Tags:** negativity bias, emotional memory, bad memories, why do i remember embarrassing moments, psychology facts, brain science, amygdala, hippocampus, neuroscience, memory, science shorts, factomind 3d
- **Category:** Education · **Audience:** Not made for kids (সাধারণ দর্শকদের জন্য বিজ্ঞান কনটেন্ট মানেই "made for kids" নয়)
- **Pinned comment:** What's one memory your brain refuses to let go of — good or bad? 👇 (Follow for more 3D brain science.)

## ৮. ফ্যাক্ট-চেক ও QA চেকলিস্ট

- [x] "মস্তিষ্ক শুধু খারাপ স্মৃতি রাখে" — এমন দাবি নেই; "we tend to notice" ব্যবহৃত।
- [x] "Amygdala স্মৃতি জমা রাখে" — বলা হয়নি; "can help the hippocampus strengthen memories"।
- [x] বিবর্তনীয় দাবি "may have helped" দিয়ে সীমিত, অন-স্ক্রিনে "A likely evolutionary explanation"।
- [x] Vivid ≠ accurate এবং ভালো স্মৃতিও টেকে — দুটোই বলা হয়েছে।
- [x] প্রতীকী ভিজ্যুয়ালে disclaimer আছে।
- [x] প্রতিটি সিনের ভয়েস লাইন < ৫s (মাপা)।
- [ ] আপলোডের আগে ফোনে দেখে নিন সাবটাইটেল Shorts UI-র নিচে ঢাকা পড়ছে কিনা।
- [ ] YouTube Studio-তে CTR, average view duration, retention দেখে hook/থাম্বনেইল বদলে A/B টেস্ট করুন — কোনো ফলাফলের গ্যারান্টি নেই।

**রেফারেন্স:** এই সেশনে বাহ্যিক সোর্স ব্রাউজ করে যাচাই করা হয়নি; দাবিগুলো স্কিলের নির্দেশিত সতর্ক ভাষায় লেখা। আপলোডের আগে চাইলে Baumeister et al. (2001) "Bad is stronger than good" এবং amygdala–hippocampus emotional memory রিভিউ (যেমন McGaugh) মিলিয়ে নিন।
