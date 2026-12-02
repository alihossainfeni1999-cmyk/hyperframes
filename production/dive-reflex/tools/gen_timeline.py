"""Writes remotion-3d/src/dive/timeline.json: shots, heartbeat times, spasms, nerve pulses.
The video (TSX) and the sound design (mix_audio.py) both read this file, so heart
thumps, diaphragm spasms and nerve zaps line up exactly with what is on screen."""
import json, numpy as np, sys
out = sys.argv[1]
DURATION = 44.0
SHOTS = [  # id, start, end (s) -- cut points sit on narration word onsets
    ["A_plunge", 0.0, 1.85], ["B_heart", 1.85, 4.75], ["C_trigeminal", 4.75, 8.35],
    ["D1_vagus", 8.35, 10.5], ["D2_heartdrop", 10.5, 14.05], ["E1_limbs", 14.05, 17.1],
    ["E2_reroute", 17.1, 20.35], ["F_spleen", 20.35, 22.9], ["F2_cells", 22.9, 24.95], ["G_urge", 24.95, 28.6],
    ["H_co2", 28.6, 31.4], ["I_diaphragm", 31.4, 35.2], ["J1_title", 35.2, 37.95],
    ["J2_seals", 37.95, 41.1], ["K_wired", 41.1, DURATION]]
# Heart rate: resting ~80 bpm, falls ~22% after facial cold-water immersion
# (within the 10-25% range reported for humans; StatPearls NBK538245).
KEY = [(0, 80), (1.2, 80), (4.5, 72), (9.6, 70), (14.0, 62), (35, 61), (44, 62)]
def bpm(t): return float(np.interp(t, [k[0] for k in KEY], [k[1] for k in KEY]))
beats, t = [], 0.25
while t < DURATION:
    beats.append(round(t, 3)); t += 60.0 / bpm(t)
spasms = [32.35, 33.05, 33.5, 34.2, 34.85]           # diaphragm "spasm, begging for air"
trig_pulses = [5.0, 5.55, 6.1, 6.55, 7.0, 7.45]      # face -> brainstem signals
vagus_pulses = [8.5, 9.1, 9.7, 10.3]                 # brainstem -> heart
json.dump({"duration": DURATION, "fps": 30, "shots": [{"id": a, "start": b, "end": c} for a, b, c in SHOTS],
           "bpmKeys": KEY, "beats": beats, "spasms": spasms, "trigPulses": trig_pulses,
           "vagusPulses": vagus_pulses, "splash": 1.0, "titleHit": 35.32, "whaleCall": 39.9},
          open(out, "w"), indent=1)
print(len(beats), "beats; bpm at 0/5/14/30:", bpm(0), bpm(5), bpm(14), bpm(30))
