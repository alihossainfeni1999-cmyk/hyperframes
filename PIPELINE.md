# Video Pipeline (script → published video)

Existing example: `growkaz-stickman-studio/projects/zero-bacteria`

| # | Stage | Tool / skill | Output |
|---|-------|--------------|--------|
| 1 | Research & idea | vidIQ (`keyword_research`, `outliers`, `trending_videos`, `youtube_video_idea`) | Topic + title candidates |
| 2 | Script | `/script-forge` (long) or `/shorts-story-writer` (Shorts) | 450–600 word script |
| 3 | Voice script polish | `/voice-script` | TTS-friendly script |
| 4 | Voiceover | ElevenLabs (`api.elevenlabs.io`) or vidIQ `voiceover_generate` | `voiceovers/<name>.mp3` |
| 5 | Timestamps + shot list | `/new-video` (Whisper) | `projects/<name>/story`, `timeline` |
| 6 | Visual style | `/video-styles` (emerald, ember, arctic, sakura, retro) | Style in `config.json` |
| 7 | Scenes + render | `/render-video` (16:9 or 9:16, 720p–4K) | `projects/<name>/out/*.mp4` |
| 8 | Music + SFX | `/video-sound` | Final mixed MP4 |
| 9 | Packaging | vidIQ (`generate_titles`, `score_title`, `generate_thumbnail`, `score_thumbnail`, `generate_video_chapters`) | Title, thumbnail, tags, chapters |
| 10 | Publish | vidIQ (`video_upload`, `social_post_publish`) | YouTube / Shorts / Reels / TikTok |

Alternative visual engines already in the repo: `remotion-3d` (3D/Remotion), `my-video` (HyperFrames HTML).
Bengali story animation: `bengali-2d-story-animation` skill.

## Per-video checklist
- [ ] Niche + format (long 16:9 / Short 9:16) + language
- [ ] Idea picked and scored
- [ ] Script written, fact-checked, polished for voice
- [ ] Voiceover generated and approved
- [ ] Timestamps and shot list reviewed
- [ ] Style chosen, contact sheet approved
- [ ] Preview rendered, then final render
- [ ] Music/SFX mixed
- [ ] Title, thumbnail, description, tags ready
- [ ] Uploaded (approval required before publishing)
