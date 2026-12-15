// Prints the SFX cue JSON for scripts/hypnic_sfx.py from the shared timing data.
// Usage: [REMOTION_LANG=bn] npx tsx scripts/hypnic_cues.ts > out/cues.json
import { CTA_START, CUES, DURATION_S, SHOTS } from "../src/hypnic/timing";

console.log(
  JSON.stringify({
    dur: DURATION_S,
    bedroom: SHOTS.bedroom[0],
    kick: CUES.kick,
    xray: SHOTS.xray[0],
    muscle: SHOTS.muscle[0],
    misfire: CUES.misfire,
    spark: CUES.spark,
    cup: SHOTS.table[0] + 0.06,
    endcard: SHOTS.endCard[0],
    comment: CUES.comment,
    like: CUES.like,
    click: CUES.sub + 0.75,
    cta: CTA_START,
  }),
);
