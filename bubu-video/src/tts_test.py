import sys, torch, scipy.io.wavfile as w
from transformers import VitsModel, AutoTokenizer
m = VitsModel.from_pretrained("facebook/mms-tts-ben"); tk = AutoTokenizer.from_pretrained("facebook/mms-tts-ben")
text = sys.argv[1]
with torch.no_grad(): out = m(**tk(text, return_tensors="pt")).waveform
w.write(sys.argv[2], m.config.sampling_rate, out.squeeze().numpy())
print("ok", out.shape[-1] / m.config.sampling_rate, "sec")
