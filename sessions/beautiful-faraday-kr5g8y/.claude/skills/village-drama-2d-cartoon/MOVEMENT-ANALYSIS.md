# Movement Analysis — reference video nPkuc6VvYog (same channel, 11m14s, 1920x1080)
Verified from the downloaded file + extracted frames (overview 45 frames, bursts at 10fps around entrances, 5fps around the phone call, the land-map insert and the night bench scene).

## Why it feels smooth/alive (the real techniques)
1. POSE VARIANTS of the same puppet — the character is never just standing:
   - standing (default)
   - seated on a bench/চৌকি: body lowered onto the bench, men's legs DANGLE over the front edge (feet do NOT touch the floor), women's sari covers down the bench front; a small pot/tiffin sits on the bench between people
   - seated on a small stool (পিড়ি) / ground: skirt or lungi spreads into a wide low base, feet peek at the front corners
   - lying on a bed (sick/deathbed): the same puppet rotated 90 degrees on a bed prop, head on a pillow
   - behind a shop counter: only head+torso visible, furniture occludes the rest
2. PHONE POSE: the arm bends at the elbow, forearm goes UP beside the head, and the phone (small dark rectangle) sits IN the hand at the ear. During the call, props appear progressively (grave posts pop in one by one).
3. MICRO-MOTION inside every scene: the speaker's mouth opens/closes, eyes blink, heads tilt slightly, expressions swap per line, listeners REACT (their faces change while the other speaks), characters shift a half-step closer. Nothing stands frozen.
4. ENTRANCES ARE CUTS on the dialogue turn (a character appears beside the bed exactly when his line starts) — but the scene itself never freezes.
5. AMBIENT MOTION everywhere: falling leaves, drifting clouds, birds, dusk light pools / spotlight on the ground at night, lantern glow.
6. TRANSITIONS: crossfades/dissolves between scenes (not only hard cuts); dramatic scenes get letterbox bars.
7. INSERTS: thought bubble (cloud + two small circles) containing a mini-scene of the memory/wish; top-down LAND MAP with labels and an animated red arrow + spotlight highlight; object close-ups (a radio appears alone on the empty grave scene); progressive prop building across scenes (grave: posts -> fence -> bricks -> sand pile -> finished).
8. Dialogue staging: speaker faces the listener, bubble tail points at the speaker, listener's expression changes as reaction.

## What our puppet was missing (fixed 2026-11-23)
- Ours had ONE arm variant (pointing) and a phone drawn floating beside the head. Now: pose="sitBench" | "sitGround", armR="phone" | "chest" | "gesture" | "hold" | "point" | "down", BedProp + rotated puppet for lying, ThoughtBubble component, XIn crossfade helper, idle breathing bob + speaking bob on every puppet.
