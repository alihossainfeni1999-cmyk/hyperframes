"""Free local image generation with FLUX.1-schnell (Apache-2.0) via stable-diffusion.cpp on CPU.

Usage: venv/bin/python flux_gen.py prompts.json out_dir [width] [height]
prompts.json: [{"id": "heart", "prompt": "...", "seed": 1}, ...]
"""
import json, os, sys, time, inspect
from stable_diffusion_cpp import StableDiffusion

M = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
jobs = json.load(open(sys.argv[1]))
out = sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
H = int(sys.argv[4]) if len(sys.argv) > 4 else 576
os.makedirs(out, exist_ok=True)

sd = StableDiffusion(
    diffusion_model_path=os.path.join(M, 'flux1-schnell-Q4_K_S.gguf'),
    clip_l_path=os.path.join(M, 'clip_l.safetensors'),
    t5xxl_path=os.path.join(M, 't5xxl-Q5_K_M.gguf'),
    vae_path=os.path.join(M, 'ae.safetensors'),
    vae_decode_only=True,
    n_threads=os.cpu_count(),
)
params = inspect.signature(sd.generate_image).parameters
for j in jobs:
    dst = os.path.join(out, j['id'] + '.png')
    if os.path.exists(dst):
        print('skip', dst, flush=True)
        continue
    t = time.time()
    kw = dict(prompt=j['prompt'], width=W, height=H, cfg_scale=1.0, seed=j.get('seed', 42))
    if 'sample_steps' in params:
        kw['sample_steps'] = j.get('steps', 4)
    if 'sample_method' in params:
        kw['sample_method'] = 'euler'
    imgs = sd.generate_image(**kw)
    imgs[0].save(dst)
    print(f'done {dst} in {time.time() - t:.0f}s', flush=True)
