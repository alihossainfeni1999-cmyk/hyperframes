#!/usr/bin/env bash
# Install everything needed to make Bengali HyperFrames videos on a fresh
# Debian/Ubuntu container. Safe to re-run.
#
#   bash tools/setup-bengali.sh
#
# Installs:
#   - hyperframes CLI (npm, global)
#   - Bengali fonts (Noto Sans/Serif Bengali, Hind Siliguri, Anek Bangla, ...)
#   - Offline Bengali text-to-speech: Coqui TTS + bn VITS voices (female, male)
#     -> commands: bn-tts, bn-voiceover
#   - Whisper (via hyperframes) with the large-v3 model for Bengali speech
#     -> needs huggingface.co reachable; skipped if it is not
set -euo pipefail
cd "$(dirname "$0")/.."
REPO=$(pwd)
HF_VERSION=0.9.56
VENV=/opt/bn-tts
MODELS=$VENV/models
CA=/root/.ccr/ca-bundle.crt

echo "== hyperframes CLI"
command -v hyperframes >/dev/null && [ "$(hyperframes --version)" = "$HF_VERSION" ] \
  || npm install -g "hyperframes@$HF_VERSION"

echo "== Bengali fonts + build tools"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq \
  fonts-noto-core fonts-beng fonts-beng-extra git cmake build-essential python3-venv >/dev/null
mkdir -p /usr/share/fonts/truetype/bengali-extra
cp -n my-video/assets/fonts/HindSiliguri-*.ttf "my-video/assets/fonts/AnekBangla[wdth,wght].ttf" \
  /usr/share/fonts/truetype/bengali-extra/ 2>/dev/null || true
fc-cache -f >/dev/null

echo "== Bengali TTS (Coqui VITS, offline)"
[ -x $VENV/bin/python ] || python3 -m venv $VENV
$VENV/bin/pip install -q --upgrade pip
$VENV/bin/pip install -q "coqui-tts[codec]" torch torchaudio six bangla bnnumerizer bnunicodenormalizer soundfile numpy
mkdir -p $MODELS
for g in female male; do
  d=$MODELS/tts_models--bn--custom--vits_$g
  if [ ! -f $d/model_file.pth ]; then
    tmp=$(mktemp -d)
    curl -sSfL -o $tmp/m.zip "https://github.com/coqui-ai/TTS/releases/download/v0.13.3_models/tts_models--bn--custom--vits_$g.zip"
    unzip -q -o $tmp/m.zip -d $MODELS && rm -rf $tmp
  fi
done
install -m 0644 tools/bn_voiceover.py $VENV/bn_voiceover.py

cat > /usr/local/bin/bn-tts <<'EOF'
#!/usr/bin/env bash
# Bengali text-to-speech (offline, Coqui VITS bn models)
# Usage: bn-tts [-v female|male] -t "বাংলা লেখা" -o out.wav
#        bn-tts [-v female|male] -f script.txt -o out.wav
set -euo pipefail
voice=female; text=""; file=""; out=""
while getopts "v:t:f:o:h" o; do
  case $o in
    v) voice=$OPTARG;; t) text=$OPTARG;; f) file=$OPTARG;; o) out=$OPTARG;;
    *) sed -n '2,4p' "$0"; exit 1;;
  esac
done
[ -n "$file" ] && text=$(cat "$file")
[ -z "$text" ] || [ -z "$out" ] && { sed -n '2,4p' "$0"; exit 1; }
M=/opt/bn-tts/models/tts_models--bn--custom--vits_$voice
[ -d "$M" ] || { echo "unknown voice: $voice (female|male)"; exit 1; }
/opt/bn-tts/bin/tts --model_path "$M/model_file.pth" --config_path "$M/config.json" \
  --text "$text" --out_path "$out" >/dev/null
echo "saved $out ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")s)"
EOF
cat > /usr/local/bin/bn-voiceover <<'EOF'
#!/usr/bin/env bash
# Bengali voiceover with exact word timings. See: bn-voiceover --help
exec /opt/bn-tts/bin/python /opt/bn-tts/bn_voiceover.py "$@"
EOF
chmod +x /usr/local/bin/bn-tts /usr/local/bin/bn-voiceover

echo "== Whisper large-v3 for Bengali (optional)"
if curl -sS -m 15 -o /dev/null https://huggingface.co 2>/dev/null; then
  tmp=$(mktemp -d)
  ffmpeg -v error -f lavfi -i "sine=frequency=440:duration=1" -ar 16000 $tmp/t.wav
  NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=$CA \
    hyperframes transcribe $tmp/t.wav -d $tmp --engine whisper --model large-v3 --language bn >/dev/null 2>&1 \
    && echo "whisper large-v3 ready" || echo "whisper setup failed (optional)"
  rm -rf $tmp
else
  echo "huggingface.co not reachable: skipped (only needed to transcribe your own recordings)"
fi

echo "== done"
hyperframes --version
fc-list :lang=bn family | sort -u | tr '\n' ' '; echo
