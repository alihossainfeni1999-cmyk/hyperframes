# Render "The Entire Human Body" V2 on Windows (19:51, 1920×1080, 30 fps)

V2 = word-synced explanatory visuals (labels, arrows, flow animations, number cards, diagrams) and **no burned-in captions**.
Your original MP4 is not touched: V2 renders to a **new file name**.

## Commands (PowerShell)

If you already have the project folder from last time:

```powershell
cd $HOME\hyperframes
git pull
cd human-body-3d
npm.cmd install
npx.cmd remotion render src/index.ts FullV2 out\Factomind3D-The-Entire-Human-Body-V2.mp4 --gl=angle --concurrency=50% --browser-executable="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
```

If the folder is somewhere else, `cd` into that `hyperframes` folder first. First time on this computer:

```powershell
git clone -b claude/human-body-trending-content-7osail https://github.com/alihossainfeni1999-cmyk/hyperframes
```

Then run the `cd human-body-3d`, `npm.cmd install` and `npx.cmd remotion render ...` lines above.

- Output: `human-body-3d\out\Factomind3D-The-Entire-Human-Body-V2.mp4` (H.264 + AAC, original narration and music).
- Subtitles for YouTube: `human-body-3d\subtitles\Factomind3D_Human_Body_EN.srt`
  (upload in YouTube Studio → Subtitles → English → Upload file → With timing).
- Keep the laptop plugged in and stop it from sleeping while it renders.

## If something goes wrong
- `running scripts is disabled` → you typed `npm` / `npx`; use `npm.cmd` / `npx.cmd` as above.
- esbuild install error → `npm.cmd install-scripts approve esbuild` then `npm.cmd rebuild esbuild`.
- `No browser found` → keep the `--browser-executable=...msedge.exe` part.
- Render stops part-way → run the same command again with `--frames=START-END` for the missing part,
  or simply rerun (it starts over).
- Faster on NVIDIA GPUs: replace `--gl=angle` with `--gl=angle-egl` (if the picture looks wrong, go back to `--gl=angle`).
