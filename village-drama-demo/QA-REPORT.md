# QA Report — "আব্বার ফোন" (Village Drama demo, 9:16)

Each row was checked against rendered stills (`tools/stills.mjs`) and a frame sheet of the final MP4 taken every 2 s.

| Cue | Time (s) | Voice | Visual event on screen | Still checked |
|---|---|---|---|---|
| 1 | 0.60–4.34 | প্রতি রাইতে ঠিক দশটায়, আব্বার ফোন আসতো। | Hook: camera pans and zooms out from the wall clock to the father at night, phone at his ear. "প্রতি রাত ১০টা" card pops on "দশটায়"; "ক্রিং ক্রিং!" text, ring sound and screen shake land on "ফোন". The moon glow pulses. | yes |
| 2 | 5.04–11.40 | আমি তখন শহরের অফিসে… মন চাইতো না। | City office, son behind the desk (bust staging). "শহরের অফিস" card on "শহরের". A stack of papers drops with "কাজের চাপ!" on "কাজের চাপে". The desk phone buzzes with "ক্রিং ক্রিং" on "ফোনটা". The son glances at it, then turns away annoyed on "মন চাইতো না". | yes |
| 3 | 12.10–16.14 | আব্বা শুধু একটা কথাই জিগাইতো, "বাবা, খাইছস?" | Split screen of the phone call: father at home on top, son in the office below. The father's bubble "বাবা, খাইছস?" pops on "বাবা" and his mouth animates. | yes |
| 4 | 16.74–21.15 | আমি বিরক্ত হইয়া কইতাম, "আব্বা, পরে কথা কমু।" | The son's brows turn angry on "বিরক্ত". His bubble "আব্বা, পরে কথা কমু।" appears and his mouth animates. The father reacts: eyes down, sad mouth, half-closed lids. The son hangs up ("টুট্‌!"), the phone pose drops and the father's panel dims. | yes |
| 5 | 22.35–27.66 | একদিন রাত দশটা বাজলো… কিন্তু ফোনটা আর আসলো না। | Insert on a dark vignette. "একদিন, রাত ১০টা" card. The clock's minute hand sweeps to 10:00 and lands on "দশটা", with "টিক… টিক…" text and tick sounds. The clock shrinks and a silent phone ("কোনো কল নাই") rises. Kinetic words pop one by one; a red ✕ stamps on "না". | yes |
| 6 | 28.66–34.15 | চাচা ফোন দিয়া কইলো, "তোর আব্বার শরীর ভালো না, তাড়াতাড়ি বাড়ি আয়।" | Phone insert: incoming call from "চাচা" with a vibrating phone, ring sound, "ক্রিং ক্রিং!" and a "রাত ১১টা" card. Cut to the son on the phone at night, shocked (open mouth, raised brows), with a slow push-in. The chacha inset talks; his bubble shows the quoted line; "ধক্‌!" on "শরীর ভালো না". | yes |
| 7 | 34.85–38.72 | বাড়ি গিয়া দেখি, আব্বা বিছানায় শুইয়া আছে। | Village home by day. "গ্রামের বাড়ি" card on "বাড়ি". The son slides in from the right; the father lies on the bed (the same puppet rotated 90°, head on the pillow, eyes half-closed). Dust motes drift. | yes |
| 8 | 39.32–43.01 | আমারে দেইখা আস্তে কইলো, "বাবা, খাইছস?" | Cut to a closer shot: son with hand on chest, father's bubble "বাবা, খাইছস?" with mouth animating, then a faint smile. The son's tears start. | yes |
| 9 | 44.21–50.79 | সেইদিন বুঝলাম… ভালোবাসা লুকাইয়া আছিলো। | Giant-head close-up of the son over a blurred background, with a slow push-in, tears, sad brows and a warm spotlight. A thought bubble with the father on the phone ("বাবা, খাইছস?") opens on "ওই একটা প্রশ্নের". A heart with "ভালোবাসা" pops on "ভালোবাসা". | yes |
| 10 | 51.69–56.87 | এখন প্রতি রাইতে দশটায়… আমিই আব্বারে ফোন করি। | Bookend with the roles reversed. Split screen with an "এখন" card on "এখন". The father waits at home looking at the clock; "ক্রিং ক্রিং!" and the ring land on "ফোন"; the father answers smiling and the son smiles. A slow push-in fades to black from 56.9 to 58.9 s, then the "শেষ" card. | yes |

**Pose checks:** father lying (rotated puppet, head on the pillow), phone poses (phone held in the hand at the ear, never floating), hand-on-chest pose, desk occlusion in the office. Bubbles never cover a face, and Bengali text shapes correctly (Hind Siliguri / Noto Sans Bengali).

**Known limits:** the voice is Microsoft's free neural Bengali voice (bn-BD-Pradeep), because ElevenLabs had too few credits left. The narration is close to the village dialect script, but the synthetic accent is standard Bengali. Puppet faces come from the skill's locked PNG assets; mouth, blink, brow and tear changes are drawn on top as overlays.

**Final:** 1080×1920 (9:16), 30 fps, 60.48 s, voice plus phone and clock SFX only (no background music), loudness −16.0 LUFS integrated, true peak below −1.5 dBTP.
