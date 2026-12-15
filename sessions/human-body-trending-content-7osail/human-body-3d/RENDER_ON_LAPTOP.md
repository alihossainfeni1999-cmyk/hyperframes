# Render the full video on your own computer (GPU = much faster)

1. Install **Node.js LTS** (https://nodejs.org) and **Git** (https://git-scm.com).
2. Open PowerShell (Windows) or Terminal (Mac) and run:

```bash
git clone -b claude/human-body-trending-content-7osail https://github.com/alihossainfeni1999-cmyk/hyperframes
cd hyperframes/human-body-3d
npm install
npx remotion render src/index.ts Full out/Factomind3D-The-Entire-Human-Body.mp4 --gl=angle
```

The finished video (1080p, with the mixed voice + music) will be in `out/`.
Tip: if your GPU is NVIDIA and rendering looks slow, try `--gl=angle-egl` or `--gl=vulkan`.
