# Lessons + rules (from the Godavari Shrimp reel, v1 → v2)

## Style identity
- The look = **realistic 3D world + flat painted people**. World: PBR materials, real sky presets, reflective water, soft shadows, DOF, bloom, light grain/vignette. People: gouache-shaded paper cut-outs with a white paper border, always facing camera, casting real shadows.
- Each reel gets its **own world** for its topic (factory, hospital, market, river, school…). Reuse the engine, people, captions, tools — do not reuse the shrimp village as the main set.
- Time of day carries the story mood: dawn = beginning/hope, noon = boom, storm = problem, night = crisis/work, sunset = ending. Tint the cut-outs to match.
- Labels / numbers / names are 3D `board()`s placed in the world (lit), not flat overlays. Title card at the end ties back to line 1.

## Timing
- Everything on `Wd('word', line)`. A cut lands 0.06-0.1 s **before** its first word.
- ~1 shot per 2.5-3 s. A shot longer than ~4 s needs 2+ internal beats (pop, expression change, push-in, swing).
- Run `beats` — the silent tail at the end of a shot and the final title card are where gaps hide.
- Whisper `en` on the Tanglish voice gives good word TIMES but wrong text: always write the real script text into segments.txt yourself; spread words by syllables (align.py does it).
- If the voice runs long (the 190-word script became 81.9 s), don't speed the audio — add shots so it never drags.

## Motion
- Camera: `softBack(lt / d)` for push-ins and crane-downs; `eio` only for long travels; `shake` for shocks (storm, virus, crash); never a locked-off static frame.
- Props: `popIn` / `popInOut` with spring scale; coins/shrimp/boxes jump in staggered (`spring((t - t0 - i*0.05)/0.6)`).
- People: change `mood` on the word that motivates it; `talk(t)` only when that character speaks; `blink(t, offset)` with a different offset per person.

## Framing / logic checks on every sheet
- Main character's head and feet inside frame for mids; caption band (~y 1440 of 1920) must not cover a face.
- No props floating above the ground or sunk in it; no person standing in water unless intended.
- Labels readable at phone size (board height ≥ 0.25 m at 5 m distance; bigger for wides).
- Consecutive shots must differ (angle, scale, or set). Repeating the same camera twice reads as a freeze.
- The story must be literally shown: if the VO says "padi, tarvata vandalu" (10, then hundreds), the ponds visibly go 1 → 10 → hundreds.

## Render
- `check` and `beats` must be OK before any `video` render. Render finals in the background; the 82 s reel is ~2460 frames.
- Deliver as `<Title_With_Underscores>_vN.mp4` in the project root, keep every version, tell the user what changed.
