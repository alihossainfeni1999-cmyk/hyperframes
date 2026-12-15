# Which Circle Is Bigger? Your Brain Might Trick You
**Factomind 3D | Science & Facts** — YouTube Short, 22 s, 1080 × 1920, 30 fps

## Voiceover script (English, timestamped)
| Time | Voiceover | On-screen action |
|---|---|---|
| 0:00.0 – 0:02.0 | "Which orange circle looks bigger?" | Both groups visible, labels **A** and **B** |
| 0:02.0 – 0:05.0 | *(silence — let viewers choose)* | Hold still |
| 0:05.0 – 0:06.0 | — | Blue discs fade out |
| 0:06.0 – 0:08.0 | "They're exactly the same size." (start at 0:06.3) | Orange discs slide together; **soft click at 0:08.0** when they align |
| 0:08.0 – 0:09.3 | — | White ring flashes around the perfect overlap |
| 0:09.3 – 0:14.4 | "The circles around them change how big each center looks." (start at 0:09.6) | Discs return; A's small discs fade in (11.0–11.8), B's large discs fade in (11.9–12.7) |
| 0:14.4 – 0:18.0 | "This is called the Ebbinghaus illusion." (start at 0:14.6) | Opening layout, caption names the illusion |
| 0:18.0 – 0:22.0 | "Now that you know, does one still look bigger?" (start at 0:18.3) | Same as frame 1 → seamless loop |

Word count ≈ 35 → comfortable pace at ~150 wpm.

## Burned-in captions (bold white / yellow, lower-middle, clear of Shorts UI)
| In | Out | Caption |
|---|---|---|
| 0:00.0 | 0:04.8 | Which orange circle / looks bigger? |
| 0:08.0 | 0:09.3 | **EXACT SAME SIZE** (yellow) |
| 0:09.4 | 0:14.4 | The circles around them / change how big each / center looks |
| 0:14.4 | 0:18.0 | This is called the / **EBBINGHAUS ILLUSION** (yellow) |
| 0:18.0 | 0:22.0 | Now that you know, / does one still / look bigger? |

### SRT (for YouTube subtitles upload)
```
1
00:00:00,000 --> 00:00:02,000
Which orange circle looks bigger?

2
00:00:06,300 --> 00:00:08,300
They're exactly the same size.

3
00:00:09,600 --> 00:00:13,800
The circles around them change how big each center looks.

4
00:00:14,600 --> 00:00:17,600
This is called the Ebbinghaus illusion.

5
00:00:18,300 --> 00:00:21,600
Now that you know, does one still look bigger?
```

## Accuracy guarantees (checked by the script, see `verify_report.txt`)
- Both orange discs are linked copies of **one mesh** (`OrangeDisc`), scale 1.0, height z = 0.
- Only **location** is animated on the orange discs (no scaling) — overlap error at the click frame: **0.000000000 units**.
- Straight overhead **orthographic** camera (ortho scale 16 → 9 × 16 units = 1080 × 1920).
- Every disc stays inside the frame on all checked frames; captions stay out of the bottom 22 % and right 14 %.

## Run on Windows (PowerShell)
```powershell
# 1) build + verify + save .blend (no render)
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P .\optical_illusion_short.py

# 2) full render to MP4 (Cycles; uses OpenImageDenoise automatically in official Blender builds)
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P .\optical_illusion_short.py -- --render

# faster on a GPU laptop (EEVEE)
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P .\optical_illusion_short.py -- --render --engine EEVEE

# quick 540x960 preview
& "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P .\optical_illusion_short.py -- --render --preview
```
Change `4.2` to the Blender version you have installed (any 4.x/5.x works).
Output files appear next to the script: `optical_illusion_short.blend`, `optical_illusion_short.mp4`, `frames\`, `click.wav`, `verify_report.txt`.
Rendering is resumable: if it stops, run the same command again and already-rendered frames are reused.
