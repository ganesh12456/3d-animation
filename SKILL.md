---
name: diorama-reel
description: Make a 9:16 Telugu Tanglish (or any language) voiceover reel in the user's own "Diorama" style - a realistic-looking three.js world (PBR sky, reflective water, soft shadows, depth of field, bloom, film grade) with painted 2D paper cut-out Indian characters standing in it, word-synced 1-3 word captions with keyword highlight, spring/softBack camera moves and a beat every < 2 s. Built from the Godavari Shrimp Revolution reel (v2, 81.9 s, 30 shots). Pure code (no AI images), headless-Chrome capture to MP4 with the user's voice. Use when the user wants a new reel "like the shrimp video", "same style as last video", a Diorama / three.js + 2D characters reel, or gives a topic / script / voice.wav for their daily reel.
---

# Diorama Reel (three.js world + 2D paper cut-out people)

The user's own style. Everything is code: `template/` is a working project, `examples/godavari-shrimp/` is the
finished reference film (its `shots.js` has 30 real shots to copy patterns from, `contact_sheet_final.jpg` shows the look).

| File | Read it when |
|---|---|
| `references/WORKFLOW.md` | Always — the step-by-step from topic to MP4, with every command |
| `references/API.md` | Building sets and shots (engine look, world kit, people, timing helpers, shot pattern) |
| `references/LESSONS.md` | Before writing shots and before every render (rules + mistakes already made) |

## Non-negotiables (user's global rules)
- **No linear motion** for entrances, props or camera. Use `spring`, `easeOutBack`, `softBack`, `popIn`, `popInOut` from `src/core/lib.js` (already in the template — do not re-add).
- **2-second rule**: nothing static for more than 2.0 s. Every shot calls `beat(...)` on its visual changes; `node tools/capture.mjs beats` must print `BEATS OK` before any render.
- Every cut, pop and camera key is placed on a spoken word: `Wd('word', line)` — never hard-coded seconds.

## The flow (details in WORKFLOW.md)
1. **Script first.** Write the Tanglish script (simple words, ~45-60 s unless the user says otherwise, each line leading into the next, `[N]` shot tags, fact notes). Show it and **wait for the user's OK**.
2. **Wait for the user's voice.wav** (they record it themselves). Optionally build shots early on `tools/estimate.py` draft timing, but never render a final from it.
3. Copy `template/` into the new project folder as `reel/` (never work inside `~/.claude/skills`).
4. Audio → `tools/prep_audio.sh` → `tools/transcribe.py` → hand-write `work/segments.txt` with the REAL script text on whisper's times → `tools/align.py`.
5. Design a **new set for the topic** (the user wants each reel to have its own identity — reuse the engine, people and helpers, not the shrimp village look). Write `src/shots.js` (replace the starter).
6. Loop: `check` → `beats` → `sheet` → look at the sheet → fix → repeat. Then `video` → `renders/<name>_v1.mp4`, copy to the project root as `<Title>_v1.mp4`. Next rounds of feedback become v2, v3…

## Quick commands (run inside the project's `reel/` folder)
```bash
bash tools/prep_audio.sh "../voice.wav"
python tools/transcribe.py work/v16.raw en work/words_en.json
python tools/align.py work/segments.txt
node tools/capture.mjs check            # boot, shot list, captions, errors -> CHECK OK
node tools/capture.mjs beats            # 2-second rule -> BEATS OK
node tools/capture.mjs sheet review/sheet_v1.jpg 0.5 9
node tools/capture.mjs frames review/f "3.2,10.5"
node tools/capture.mjs video renders/title_v1.mp4 [--draft]   # add start end to render a slice
node tools/capture.mjs preview          # http://127.0.0.1:8765 to watch with sound
```
Needs Node 22+, ffmpeg, Chrome or Edge, Python with `faster_whisper` (all present on this machine).
