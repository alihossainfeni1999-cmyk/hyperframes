#!/usr/bin/env bash
# নতুন মেশিনে সব দরকারি জিনিস একবারে নামানোর স্ক্রিপ্ট
set -e
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || sudo apt-get install -y ffmpeg
pip install -q faster-whisper pillow
python3 -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8', download_root='models')"
(cd ../remotion-3d && npm install)
(cd ../growkaz-stickman-studio && npm install)
echo "✅ সেটআপ শেষ"
