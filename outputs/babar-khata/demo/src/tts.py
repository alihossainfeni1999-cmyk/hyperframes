import json, sys, subprocess, urllib.request
sys.path.insert(0, '.'); from segs import SEGS
V = sys.argv[1] if len(sys.argv)>1 and len(sys.argv[1])>5 else "JBFqnCBsd6RMkjVDRZzb"
only = [int(a) for a in sys.argv[1:] if len(a)<4] or range(len(SEGS))
for i in only:
    body = json.dumps({"text": SEGS[i][1], "model_id": "eleven_v3", "language_code": "bn",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128", body,
                                 {"xi-api-key": "dummy", "Content-Type": "application/json"})
    try:
        open(f"vo/{i:02d}.mp3", "wb").write(urllib.request.urlopen(req, timeout=120).read())
    except urllib.error.HTTPError as e:
        print(i, e.code, e.read()[:300]); continue
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"vo/{i:02d}.mp3"], capture_output=True, text=True).stdout.strip()
    print(i, d)
