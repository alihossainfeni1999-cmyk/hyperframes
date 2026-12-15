# hyperframes
My HyperFrames project setup

## বাংলা ভিডিও (Bengali setup)

নতুন মেশিনে সব কিছু একবারে ইনস্টল করতে:

```bash
bash tools/setup-bengali.sh
```

এটি ইনস্টল করে:

- **hyperframes** CLI (v0.9.56)
- **বাংলা ফন্ট**: Hind Siliguri, Anek Bangla, Noto Sans/Serif Bengali ইত্যাদি। প্রজেক্টের ফন্টগুলো `my-video/assets/fonts/`-এ আছে, তাই রেন্ডারের জন্য ইন্টারনেট লাগে না।
- **বাংলা ভয়েস (অফলাইন TTS)**: Coqui VITS, মহিলা ও পুরুষ কণ্ঠ
- **Whisper large-v3**: নিজের রেকর্ড করা বাংলা অডিও ট্রান্সক্রাইব করতে (huggingface.co লাগে)

### বাংলা ভয়েসওভার + ক্যাপশন টাইমিং

`script.txt`-এ প্রতি লাইনে একটি বাক্য লিখুন, তারপর:

```bash
cd my-video
bn-voiceover script.txt -o assets/audio/voice -v female   # অথবা -v male
hyperframes transcribe assets/audio/voice.transcript.json   # ক্যাপশনের টাইমিং ইমপোর্ট
```

এতে `voice.wav` (ভয়েস), `voice.transcript.json` (প্রতিটি শব্দের সময়) আর `voice.lines.json` (প্রতিটি লাইনের সময়) তৈরি হয়। ক্যাপশনের লেখা হুবহু স্ক্রিপ্টের মতো থাকে।

একটি বাক্য দ্রুত শুনতে: `bn-tts -v female -t "নমস্কার" -o test.wav`

### নিজের রেকর্ড করা বাংলা অডিও

```bash
NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt \
  hyperframes transcribe my-voice.mp3 --engine whisper --model large-v3 --language bn
```
