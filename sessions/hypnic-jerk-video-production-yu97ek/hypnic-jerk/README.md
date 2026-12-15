# Why You Feel Like You're Falling Before Sleep — Factomind 3D Short

| ফাইল | কী |
|---|---|
| `final_short.mp4` | চূড়ান্ত ভিডিও, 1080×1920, 30fps, ৪২ সেকেন্ড, ভয়েস + সাউন্ড + ক্যাপশন + Subscribe/Like/Comment এন্ড কার্ড |
| `captions.srt` | YouTube-এ আলাদা subtitle হিসেবে আপলোডের জন্য |
| `../voiceovers/hypnic-jerk-take1.mp3` | মূল ভয়েসওভার (ElevenLabs, Steven – Deep Documentary Narrator) |
| `../voiceovers/hypnic-jerk-cta.mp3` | শেষের কমেন্ট/লাইক/সাবস্ক্রাইব লাইন, ৩২.২ সেকেন্ডে বসানো |

## আপলোড প্যাকেজ

- **Title:** Why You Feel Like You're Falling Before Sleep
- **Cover text:** FALLING BEFORE SLEEP?
- **Pinned comment:** Does this usually happen to you when you're exhausted or after late coffee?
- **Description:**

  Ever jolted awake just as you were drifting off? That's a hypnic jerk (a "sleep start"), and roughly 70% of adults get them. Researchers think it may be a brief nerve misfire in the brainstem as your muscles relax — your brain may read that sudden relaxation as falling. It's harmless, but late caffeine, stress and poor sleep can make it happen more often.

  Sources: Sleep Foundation — Hypnic Jerk (2025); NIH/PMC — Hypnic Jerks, Major Depressive Disorder, and Antidepressant Use (2023).

  #shorts #science #sleep #hypnicjerk #facts

## শট তালিকা

| সময় | শট |
|---|---|
| 0:00–0:01.1 | সিঁড়ির ধাপ মিস করে পা শূন্যে |
| 0:01.1–0:04 | ম্যাচ-কাট: বিছানায় একই পা ঝাঁকি খায়, ক্যামেরা ঘুরে বিছানা দেখায় |
| 0:04–0:08.6 | শোবার ঘর: পা কেঁপে ওঠে, চোখ খুলে যায় |
| 0:08.6–0:14.2 | X-ray (fresnel glow শেল), brainstem-এ অ্যাম্বার আলো, ৭০% কাউন্টার |
| 0:14.2–0:21.8 | স্নায়ুর নেটওয়ার্কে পালস → পায়ের পেশি শিথিল |
| 0:21.8–0:27.7 | পেশি তন্তুর ক্লোজ-আপ: শিথিল → রিফ্লেক্স সংকোচন |
| 0:27.7–0:32.6 | ঘড়ি ১১:৩০ ও কফি → শান্ত ঘুম |
| 0:32.6–0:42 | এন্ড কার্ড: HAS THIS HAPPENED TO YOU? → COMMENT, LIKE, SUBSCRIBE (কার্সর ক্লিক + বেল) |

## আবার রেন্ডার করতে

```bash
cd remotion-3d
npm install
B=/path/to/chrome-headless-shell   # অথবা বাদ দিন, Remotion নিজে ডাউনলোড করবে
npx remotion render HypnicJerk out/hypnic_video.mp4 --muted --gl=swangle --browser-executable=$B
python3 scripts/hypnic_sfx.py out/hypnic_sfx.wav
ffmpeg -i out/hypnic_video.mp4 -i ../voiceovers/hypnic-jerk-take1.mp3 -i ../voiceovers/hypnic-jerk-cta.mp3 -i out/hypnic_sfx.wav \
  -filter_complex "[1:a]aresample=48000[v1];[2:a]aresample=48000,adelay=32200|32200[v2];[v1][v2]amix=inputs=2:duration=longest:normalize=0[v];[3:a]volume=0.55[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 42 ../hypnic-jerk/final_short.mp4
```

কোড: `remotion-3d/src/hypnic/` (Three.js দৃশ্য, ক্যাপশন, টাইমিং)।

## বাংলা ভার্সন (`final_short_bn.mp4`)

- ভয়েস: ElevenLabs "Rahat" (`../voiceovers/hypnic-jerk-bn.mp3` + `hypnic-jerk-bn-cta.mp3`, CTA ৩৮.৬ সেকেন্ডে)
- ফুটেজ: একই ৭টা Google Flow ক্লিপ, বাংলা ভয়েসের সময়ে কাটা (`flow-clips/build_base_bn.sh`)
- শেষে "সাবস্ক্রাইব"-এর বদলে **ফলো**
- সাবটাইটেল: `captions_bn.srt`
- **Title:** ঘুমানোর আগে কেন মনে হয় পড়ে যাচ্ছেন?
- **Pinned comment:** আপনার কি বেশি ক্লান্ত থাকলে বা রাতে কফি খাওয়ার পর এমন হয়?
- **Description:** ঘুমিয়ে পড়ার ঠিক আগে হঠাৎ পড়ে যাওয়ার অনুভূতি আর পায়ের ঝাঁকুনি — একে বলে হিপনিক জার্ক। প্রায় ৭০% প্রাপ্তবয়স্কের এটা হয়। গবেষকদের ধারণা, পেশি শিথিল হওয়ার সময় ব্রেনস্টেমে স্নায়ুর ক্ষণিক ভুল সংকেত এর কারণ হতে পারে। এটি ক্ষতিকর নয়, তবে দেরিতে ক্যাফেইন, মানসিক চাপ বা কম ঘুমে বাড়তে পারে। সূত্র: Sleep Foundation (2025); NIH/PMC (2023). #shorts #বিজ্ঞান #ঘুম #hypnicjerk

রেন্ডার: `REMOTION_LANG=bn npx remotion render HypnicJerkFlow ...`, সাউন্ড: `REMOTION_LANG=bn npx tsx scripts/hypnic_cues.ts > out/cues_bn.json && python3 scripts/hypnic_sfx.py out/hypnic_sfx_bn.wav out/cues_bn.json`
