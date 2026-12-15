# বাংলা কার্টুন শর্টস — ৯:১৬ টেমপ্লেট

স্ক্রিপ্ট লিখুন → কণ্ঠ বানান → এক কমান্ডে **১০৮০×১৯২০ কার্টুন ভিডিও**, যেখানে চরিত্ররা কথা বলে (ঠোঁট নড়ে, চোখের পলক পড়ে),
বাংলা সাবটাইটেল, শিরোনাম, শেষ কার্ড, পরিবেশের শব্দ আর মিউজিকসহ। YouTube Shorts / Facebook Reels / TikTok-এর জন্য তৈরি।

## ৩ ধাপে নতুন ভিডিও
```bash
cd bangla-studio/shorts-template
python3 shorts.py new    amar-porbo      # ১. নতুন পর্ব (episodes/amar-porbo/episode.txt তৈরি হবে)
#   → episode.txt খুলে স্ক্রিপ্ট লিখুন
python3 shorts.py voices amar-porbo      # ২. কোন কণ্ঠ বাকি দেখাবে (API key থাকলে নিজেই বানাবে)
python3 shorts.py preview amar-porbo     #    (ঐচ্ছিক) সব শটের ছবি একসাথে দেখুন
python3 shorts.py render amar-porbo      # ৩. ভিডিও → episodes/amar-porbo/out/amar-porbo.mp4
```
নমুনা হিসেবে `episodes/chayer-cupe-jhor/` দেখুন, যেটার সব কণ্ঠ তৈরি আছে।

## স্ক্রিপ্ট লেখার নিয়ম (`episode.txt`)
```
# শিরোনাম: চায়ের কাপে ঝড়                  ← শুরুর টাইটেল
# উপশিরোনাম: এক কাপ চা, হাজারটা মতামত
# শেষ_কার্ড: প্রথম লাইন | দ্বিতীয় লাইন (হলুদ) | তৃতীয় লাইন
# মিউজিক: playful        (playful / calm / tension / sad / hopeful / mystery …)
# পরিবেশ: city           (city / rain / wind / murmur / roomtone)

kalu: [cheerfully] আসেন আসেন, গরম চা রেডি!    ← চরিত্র: সংলাপ
mut +bab: [shouting] তুমি চুপ থাকো!           ← দুইজন একসাথে (প্রথমজনকে দেখাবে)
@pause 1.5        ← নীরবতা (সেকেন্ড), দোকানের ছবি দেখাবে
@shot bab         ← ১.৬ সেকেন্ড কারও চুপচাপ শট (প্রতিক্রিয়া)
@sfx ding -9      ← পরের অংশের শুরুতে সাউন্ড (নাম, জোর dB)
@dark / @candle / @light    ← লোডশেডিং / মোমবাতি / স্বাভাবিক আলো
```
- `[cheerfully]`, `[shouting]`, `[whispers]`, `[laughs]` — কণ্ঠের আবেগ (ElevenLabs v3/v4)। সাবটাইটেলে দেখাবে না।
- ছোট লাইনে `!` থাকলে ক্যামেরা একটু কাঁপবে আর ক্লোজআপে যাবে।
- সাউন্ডের নাম: `whoosh hit ding pop stinger footstep phonebuzz phonering applause cheer powerup glitch` ইত্যাদি
  (`python3 ../../growkaz-stickman-studio/audio/sfx.py --list`)।

## চরিত্র (`characters.json`)
| id | নাম | কণ্ঠ |
|---|---|---|
| `kalu` | কালু মামা (৩৮, চা দোকানদার) | Rayan — জোরালো, ঢাকাইয়া |
| `mut` | মোতালেব সাহেব (৬০, অবসরপ্রাপ্ত কেরানি) | Dr Mahmood — বয়স্ক, ভারী |
| `bab` | বাবলু (১৯, ফেসবুকপ্রেমী) | Huzaifa — তরুণ, উত্তেজিত |
| `tan` | তানভীর (২৩, ছাত্র) | Tazim — স্বাভাবিক তরুণ |
| `jol` | জলিল (৪৫, রিকশাচালক) | Jafor — মাঝবয়সী, শান্ত |
| `rah` | রহিম চাচা (৬২, গ্রামের মুরুব্বি) | Subhajit — ধীর, উষ্ণ |

প্রতিটা চরিত্রের ৩টা ছবি আছে `characters/<id>/` ফোল্ডারে: `closed.png` (মুখ বন্ধ), `open.png` (মুখ খোলা), `blink.png` (চোখ বন্ধ)।

### নতুন চরিত্র যোগ করতে (~৪০০ ক্রেডিট)
১. Seedream 5.5 দিয়ে ৯:১৬ কার্টুন ছবি (মুখ বন্ধ, কোমর থেকে উপরে, মুখ ফ্রেমের উপরের-মাঝামাঝি)
২. সেই ছবি থেকে এডিট: *"Edit only the mouth: change it to OPEN … Keep EVERYTHING else exactly identical"*
৩. আরেকটা এডিট: *"Edit only the eyes: make both eyes CLOSED …"*
৪. `characters/<id>/` ফোল্ডারে রাখুন, `characters.json`-এ নাম, রং, voice_id যোগ করুন
৫. `python3 shorts.py faces` চালালে মুখের অবস্থান নিজে মেপে `characters.json`-এ লিখে দেবে

অথবা Claude-কে বলুন: *"নতুন চরিত্র বানাও: …"*

## কণ্ঠ
- **Claude দিয়ে:** "এই পর্বের কণ্ঠ বানাও" বললে `voice/001.mp3, 002.mp3 …` নামে বানিয়ে রাখবে।
- **নিজের কম্পিউটারে:** `export ELEVENLABS_API_KEY=...` দিয়ে `python3 shorts.py voices <নাম>` চালান।
  মডেল বদলাতে `ELEVENLABS_MODEL=eleven_v3` (ডিফল্ট)।
- দুইজন একসাথে বললে দ্বিতীয়জনের ফাইল `010_bab.mp3` ধরনের নাম।

## খরচ
| কাজ | ক্রেডিট |
|---|---|
| ভিডিও রেন্ডার (এই কম্পিউটারে) | **০** |
| কণ্ঠ | প্রতি অক্ষরে ~১ (৬০ সেকেন্ডের শর্টসে ~৭০০–৯০০) |
| নতুন চরিত্র | ~৪০০ |
