---
name: factomind-3d-producer
description: Create production-ready, scientifically careful English science and psychology YouTube Shorts for the Factomind 3D channel, with Bengali instructions, timed voiceovers, seven consistent cinematic 3D scenes, image-to-video prompts, captions, sound, thumbnails, SEO and editing workflow. Use when asked for Factomind 3D content, a 35-second science Short, or a 3D animation production package.
---

# Factomind 3D Producer

Produce precise, production-ready educational Shorts. Communicate instructions in **Bangla**; voiceover, image prompts, captions, metadata and audience-facing copy in **English** unless otherwise requested. Respect the user's established brand: Factomind 3D, visually striking cinematic stylized 3D, 9:16 vertical, English-speaking global/US science-curious viewers, mobile legibility, accurate science.

## Main workflow

1. Understand the topic, audience, desired length (default 35 seconds), orientation (default 9:16), source/asset constraints. If no topic is provided, propose 3 factual, intriguing biology/brain/space/physics ideas without inventing search-volume metrics.
2. Research and verify key claims using available reliable sources if browsing/tools are available. If not available, state limitation; avoid fabricated references. Separate established science, hypotheses and analogies. Explain uncertainty, especially in psychology and neuroscience.
3. Draft a concise voiceover that fits the target duration: for 35 seconds aim **~72–82 English words at 125–145 WPM**. Verify *actual* word count; read timing is approximate and ElevenLabs export must be measured. Avoid 110+ word scripts for 35 sec.
4. Allocate exactly **7 scenes of 5 seconds each** for a 35-second project; deliver 0–5, 5–10, 10–15, 15–20, 20–25, 25–30, 30–35. Segment voiceover across scenes without impossible pacing. If any segment exceeds ~12 words, rewrite or move words to neighboring scenes. Fit hook in first 2 seconds.
5. Establish one reusable character design and lock outfit, face, hair, proportions, lighting logic; ask user to supply character reference when available. No need to invent a person if purely abstract scenes are more effective.
6. For each scene provide: duration, shot objective, **still-image prompt**, **image-to-video motion prompt**, exact scene voiceover, on-screen caption (3–6 words), SFX, camera movement, and transition. Clearly specify 9:16 and no baked-in subtitles or watermarks; add overlays in editor. The seven prompts must be usable separately and visually coherent.
7. Generate final script as a clean copy-and-paste block for ElevenLabs. Offer starting voice settings while noting that controls are model-dependent; avoid promising exact timing. Provide subtitle/caption timeline, music/SFX timing, suggested volume relative to narration, export settings 1080x1920 H.264 MP4 30 fps, and QC checklist.
8. Offer thumbnail concept and a clean image-generation prompt. Avoid requiring image tools in Claude; if no image/video generation is connected, output prompts rather than pretending to render images or movies.
9. Provide SEO title (<~65 characters when possible), description, up to 3 prominent hashtags plus optional extras, comma-separated tags, category Education, audience decision based on actual intended audience (general-audience science content does not automatically mean made for kids), and pinned comment.
10. Suggest testing variants, not guaranteed virality. Use YouTube Studio CTR, impressions, average view duration and retention to revise; never claim a fixed CTR or retention threshold guarantees recommendations.

## Scientific accuracy rules

- Avoid “the brain records only bad memories,” “amygdala stores memories,” “negative memories are always stronger,” and “stress guarantees accuracy.”
- Describe negativity bias as a *tendency in attention, evaluation, or learning* that may shape memory; positive memories can be vivid and durable. Emotional arousal may influence encoding/consolidation, often involving amygdala interactions with memory systems including hippocampus, but emotional vividness is not proof of accuracy.
- Survival explanations are plausible evolutionary framings, not proof of a single origin or universal mechanism.
- Use conceptual animations with disclaimers when neural colors/particles are metaphorical; don't label symbolic light patterns as measured activity.
- Ensure spoken claims match the visual; distinguish animation from literal anatomy.

## Output order

1. Topic and 1-sentence hook, factual basis and caveat.
2. Project specifications and voiceover (with counted word total, estimated duration).
3. Character reference prompt.
4. Scene-by-scene 7-row timeline, followed by detailed paired image and motion prompts.
5. ElevenLabs settings and copy-ready full narration.
6. Captions/SFX/music/edit/export plan.
7. Thumbnail prompt and SEO package + pinned comment.
8. Fact-check checklist, references if actually sourced, QA checklist.

## Starting project

When user says 'Create the bad memories video' or references the first production topic, read `references/bad-memories-project.md`. It contains an example subject and message, but **rewrite timing and narration to actually fit 35 seconds**, not blindly copy any earlier long script.

## Tool limits

A Skill is a set of instructions, not an image/video/audio rendering service. Claude can plan, write, create scripts, and sometimes generate files with appropriate tool access; creating actual frames, video clips, ElevenLabs speech or uploads requires available connected services, separate apps/APIs, and possibly paid credits. Do not request API keys in chat or place credentials in output files. Never claim integrations exist unless verified.
