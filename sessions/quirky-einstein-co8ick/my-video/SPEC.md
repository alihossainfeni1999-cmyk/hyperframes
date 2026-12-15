# SPEC — বাংলার ছয় ঋতু

GOAL:    The viewer feels one Bengali year pass through one courtyard and leaves with
         "এক বছরে ছয়বার নতুন হয় বাংলা".
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps.
TIME:    36 s x 30 = 1080 frames. The voice is the clock (assets/audio/voice.lines.json).

LOOK:    Cut paper. Every layer is a flat-colour paper piece with a 0 6 8 drop shadow at 0.22,
         paper fibre noise at 7% over everything. No gradients, no glow.
         Each season is one palette (sky / hills / field / ground / canopy), switched by
         re-colouring the same pieces:
           গ্রীষ্ম  sky #F4C45A  hills #7C9A3A  field #9DB43E  ground #D69A58  canopy #3F7D2C
           বর্ষা    sky #7D8B92  hills #2F5E3A  field #3E7D3C  ground #8A5A36  canopy #2C6A2A
           শরৎ     sky #93CDEB  hills #5D8F3E  field #7BAF45  ground #CB955C  canopy #3C7A2E
           হেমন্ত   sky #EAD6A2  hills #8E8A3A  field #D9A82E  ground #CF9A5C  canopy #4A7A2E
           শীত     sky #DADFDC  hills #8E9C90  field #A9B08A  ground #B9926B  canopy #50704A
           বসন্ত    sky #F6D7BF  hills #6FA040  field #8FC04A  ground #D29C5E  canopy #5C9A34
         Ink #2A1D12 (titles), paper-white #FBF6EA (title card), accent mango #F08A1C only on
         mangoes, a butterfly and the end title's one word; umbrella red #C8322B only in the monsoon.
         Display: Hind Siliguri 700, season name 150 px, months 46 px (Hind Siliguri 600).
         Captions: Hind Siliguri 600, 46 px, ink on #FBF6EA paper strip sized to the text.
OBJECTS: mud hut with thatched roof and a door (left); mango tree, the hero, canopy 520 px
         wide, 600 px tall incl. trunk (centre-right); date palm with a clay pot (right);
         field strip and far hills behind; sun; rain clouds; white clouds; kash flowers;
         paddy sheaves; fog bands; mango blossom; a cuckoo.
MOTION:  colour changes 0.9 s power2.inOut, landing on the season word;
         paper pieces enter by dropping or rising into place, 0.6 s back.out(1.4);
         exits 0.4 s power2.in; titles cut in left-to-right with a clip wipe 0.35 s, hold
         still while read.
SHOTS:   one locked frame that rebuilds itself.
         0.0–4.9   hook: summer courtyard, a mango drops at 0.7 s; title "বাংলার ছয় ঋতু".
         4.9–8.2   গ্রীষ্ম: sun swells, mangoes ripen orange.
         8.2–12.0  বর্ষা: dark clouds drop in, rain, puddles, everything darkens.
         12.0–16.7 শরৎ: rain stops, blue sky, white clouds, kash flowers rise.
         16.7–21.4 হেমন্ত: field turns gold, paddy sheaves pop up by the hut.
         21.4–26.5 শীত: fog bands slide in, colours pale, a pot hangs on the palm.
         26.5–30.3 বসন্ত: fresh green, blossom pops on the mango, a cuckoo lands.
         30.3–36.0 end: the six skies flick past, the tree bears mangoes again;
                   title "বাংলার ছয় ঋতু" holds.
SOUND:   ElevenLabs voice (Girija, eleven_v4); soft flute-and-drone bed at 0.14 (MusicGen, local).
BANNED:  dark void ground; glow, particles, gradients; everything centred; everything
         fading and sliding up; titles that drift after landing; corner labels.
QA:      0.0 (thumbnail not black), 1.2 (mango on ground), 6, 10, 14, 19, 24, 28, 34.
