# Workflow: topic → finished MP4

Project layout (one folder per reel, e.g. `D:\downloads\daily vedios\<month>\<date>\<topic> reel\`):
```
<topic> reel/
  script.txt                 the approved Tanglish script + fact notes
  voice.wav                  the user's recording (any name)
  <Title>_v1.mp4, _v2.mp4    deliverables, copied up from reel/renders
  reel/                      copy of the skill's template/
    index.html  script.json  src/  tools/  vendor/  fonts/
    data/  lines.json words.json mix.wav (cues.json)
    work/  voice48.wav v16.raw words_en.json segments.txt
    review/ sheets and frames      renders/ mp4s
```

## 1. Script (wait for OK)
- Tanglish = Telugu in Latin letters + common English words ("start chesaru", "factory ki"). Simple spoken words, no heavy Telugu.
- Hook in line 1 (a surprising action), a "Enduku?" style question in line 2, conflict / crash in the middle, a turn ("Mari … ela?"), process / scale, and a callback ending that ties back to the viewer.
- Every line leads into the next one. Tag shots `[1] … [16]`. ~190 words ≈ 55-80 s of the user's pace (they speak ~2.4 words/s with pauses; the shrimp script was 190 words → 81.9 s — warn if it will run long).
- Add FACT NOTES (dates, numbers, sources) under the script. Check facts before showing.
- Save as `script.txt` in the project root. Show it, wait for approval and the voice.

## 2. Set up the project
```bash
cp -r ~/.claude/skills/diorama-reel/template "<project>/reel"
```
Optional before the voice exists: put the script lines (one per row, plus `TITLE` / `KEYS` rows) in `reel/work/script.txt` and run `python tools/estimate.py work/script.txt` to get draft timing, so the set and shots can be built and previewed.

## 3. Voice → timing
```bash
cd "<project>/reel"
bash tools/prep_audio.sh "../<voice>.wav"            # prints the duration
python tools/transcribe.py work/v16.raw en work/words_en.json   # ~1-2 min on CPU
```
Then write `work/segments.txt` by hand: read whisper's phrase times from the console output / `words_en.json`, and split the
REAL script text into phrases at the speaker's pauses (format in the header of `tools/align.py`; the shrimp one is
`examples/godavari-shrimp/align.py` — its SEG list is exactly this). Include `TITLE`, `DUR` (from prep_audio), `KEYS`
(words that glow in the caption accent colour: topic nouns, money, numbers, places) and optionally `ACCENT #RRGGBB`.
```bash
python tools/align.py work/segments.txt              # -> data/lines.json, data/words.json, script.json
```
If the user says something different from the script, write what they actually SAID in segments.txt (captions must match the voice).

## 4. Build the film
- Plan ~1 shot per 2.5-3 s (the shrimp reel: 30 shots in 82 s). Write a shot table first: id, start word, what we see, camera move, what pops on which word.
- Design the topic's own world in `src/shots.js` (and new pieces in `src/world.js` if needed). Keep the look recipe from API.md: outdoor() sky presets, PBR materials, lit canvas boards for labels, paper cut-out people tinted per time-of-day.
- Each shot: `add(id, Wd('firstWord', line) - 0.06…0.1, note, (lt, d, t, blit) => { show…(); beat(...); people.set(); pops; shoot(...); blit(); })`.

## 5. Check loop (every version)
```bash
node tools/capture.mjs check     # must end CHECK OK (also lists shot lengths: flag any shot > 4 s)
node tools/capture.mjs beats     # must end BEATS OK (longest gap <= 2.0 s)
node tools/capture.mjs sheet review/sheet_v1.jpg 0.5 9
```
Open the sheet with Read and look at it honestly: framing (heads cut? people too small? caption over a face?), empty or
black frames, props floating, labels unreadable, same-looking shots in a row, colours flat. Pull full frames with
`frames` for anything suspicious. Fix and re-sheet until it is clean. Keep each sheet (`sheet_v1`, `sheet_v2`, …).

## 6. Render and deliver
```bash
node tools/capture.mjs video renders/<name>_v1.mp4 --draft   # quick look (optional)
node tools/capture.mjs video renders/<name>_v1.mp4           # final, crf 18, with data/mix.wav
cp renders/<name>_v1.mp4 "../<Title_With_Underscores>_v1.mp4"
```
Full render of an 82 s reel at 30 fps takes a while — run it in the background and tell the user. Spot-check the MP4
with `ffmpeg -ss 10 -i out.mp4 -frames:v 1 check.jpg` and confirm audio is present (`ffprobe`). Report the file path and length.

## 7. Feedback rounds
Each round of user feedback → bump the version (`_v2`), keep the previous MP4. Note in the reply what changed.
