# Gate 2 Plan — rbi2000

## Scope
- Roman Hinglish 9:16 Remotion documentary, 1080x1920 @ 30fps, 1950 frames (65s).
- Composition id `Rbi2000Vertical`; local assets and evidence only, zero live network fetches in render code.
- STOP before `git commit` / `git push`; no local full MP4 render (ARM64 proot OOM safety).

## Evidence pack (`projects/rbi2000/`)
- `evidence.json`: verified primary sources, exact dates, numbers, quotes, Wayback `archive_url`, and oEmbed references.
- `oembed/*.json`: exact X oEmbed responses for `2018300704818164141` and `2075078294144438691`.
- `media/rights.jsonl` and `exports/attribution.txt`: licensed visual assets with author/license/source.
- `vo_script_hinglish.md`: exact spoken words, 65s, Roman Hinglish, dated stat labels.
- `scene-script.json`: declarative beats, source refs, captions, cue bounds.

## Visual assets (`public/documentary/rbi2000/assets/`)
- `rbi2000_obverse.jpg` — RBI / GODL-India, framed inside evidence card with credit.
- `rbi2000_reverse.jpg` — RBI / GODL-India, framed inside evidence card with credit.
- `rbi_mumbai_hq.jpg` — DesiBoy101 / CC BY 4.0, 1200px downscale of original, credited.

## Composition (`src/documentary/compositions/Rbi2000Vertical.tsx`)
- Reuse `CyberHookKit.tsx` (`ThemeBackdrop`, `TerminalCard`, `RollingCounter`, `ProgressBar`, `HighlightCard`, `StampSlam`, `TimelineRail`) and `cyberHookMath.ts`.
- Add `SourceTweetCard` sibling in the same folder only if needed to render exact @RBI tweet text.
- Mood flip: crimson tension → emerald/mint takeaway at frame 420.
- Persistent `TimelineRail`, active-word Roman Hinglish captions in safe zone, 2-4s pattern interrupts, dated labels on every 2023 stat.
- Current closing 3-step checklist: 19 RBI Issue Offices / India Post / legal tender; expired 30 Sep 2023 bank window explicitly marked CLOSED.

## Audio (`tools/audio/gen-rbi2000-audio.py`)
- Python stdlib + FFmpeg only; deterministic seed; 65s BGM + SFX cue sheet.
- Preview mode (`BGM + SFX`) when `public/documentary/rbi2000/vo.wav` absent.
- Full master mode when `vo.wav` present: sidechain ducking + `1–4 kHz` EQ dip + two-pass `loudnorm` to `-14 LUFS` / `-1.5 dBTP`.
- Outputs `public/documentary/rbi2000/audio/master.wav` (or preview.wav) plus `audio/check.json` with ffprobe/loudness data.

## Verification
- `npx tsc --noEmit`
- `node --test tests/rbi2000.test.mjs` (evidence/citations, caption and cue bounds, duration ≤ 1950, local asset existence, no live URLs in composition/TX, attribution completeness, audio output sanity).
- Audio script run + FFprobe/loudness sanity check.
- CI workflow `.github/workflows/render-rbi2000.yml` mirrors `render-cyber-hook-demo.yml` with `tsc`, `node --test`, audio generation, Remotion MP4 render, ffprobe summary, artifact upload.
