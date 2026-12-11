# API — what's in the template

Frames are a **pure function of time**: `draw(t)` must give the same picture for the same `t` (capture jumps around).
Never use `Math.random()` or `performance.now()` in shots — use `rnd(i)` and `t`.

## src/main.js (don't usually edit)
Finds the shot whose `at <= t`, calls `sh.draw(lt, d, t, blit)` (lt = time inside the shot, d = shot length, t = film time),
adds a 0.16 s warm flash into each cut (`trans: 'flash'`), fades in/out, then draws the caption. Exposes `window.OP` for capture.
`script.json` → `title`, `keys` (caption highlight words), `accent` (highlight colour).

## src/core/lib.js — math + motion
`clamp lerp seg(t,a,b) eo eio eob rnd(i) TAU` and the weighted motion set:
- `spring(t)` damped overshoot 0→1 (settles by t≈1.6) — props, pops, people jumping in.
- `easeOutBack(t)` one overshoot — labels, boards.
- `softBack(t)` gentle overshoot — **camera push-ins / crane-downs** (`k = softBack(lt / d)`).
- `popIn(lt, t0, dur=.7)` 0 before t0, then spring → scale of a prop that appears on a word.
- `popInOut(t, t0, t1, dur=.6)` appears at t0, shrinks away at t1.
- `eio` is allowed only for long camera travels between two framed positions (still eased, never `t` alone).

## src/core/timing.js — the voice clock
`T.dur, T.lines[i] {text,start,end}, T.words[] {w,line,s,e}` · `L(i)` line start · `Le(i)` line end ·
`Wd('word', line)` start of first word in that line starting with that prefix (throws if missing → script drift is caught) ·
`lineWords(i)`.

## src/core/engine.js — the realistic look
`makeEngine(canvas)` → `E.render(scene, camera, look)`: NeutralToneMapping, PCF soft shadows, env map, bokeh DOF, bloom, grade (vignette, grain, warm, sat).
`look = { bloom .25-.4, bloomThreshold .85, focus (m, auto = distance to target), aperture (.0008 wide … .002 close-up, 0 = off), maxblur .006, exposure, vignette .18, grain .008, sat 1.12, warm .02 }`.
URL quality flags: `?res=0.6` (render 3D smaller), `?aa=0`, `?shadow=1024` — pass via `QS='&res=0.6' node tools/capture.mjs …` for fast drafts.

## src/world.js — the world kit (all procedural, no image files)
| Piece | Notes |
|---|---|
| `outdoor(E, {shadowBox})` | scene + sky dome + sun + hemi + fog. `.setTOD('dawn'|'noon'|'storm'|'night'|'sunset', tod2, k, {stars, flash})` blends presets and env maps; `.focusAt` = where the sun's shadow box centres; `.look.exposure`. |
| `textures()` → `TEX.mud grass paddyFar concrete tiles corr ripple dot` | canvas-noise textures; clone + set repeat before use. |
| `canvasTex(w,h,draw,{repeat})`, `merge(geos)` | make your own textures / merge geometry. |
| `waterMat(col)`, `animWater(t)` | reflective rippled water (call animWater every frame). |
| `paddy({x0,x1,z0,z1})` | instanced rice field; `.userData.set((x,z) => height 0..1)`; wind via `WIND.value`. |
| `palm(seed, height)` | `.userData.sway(t)` each frame. |
| `hut()` | `.userData.win` (set emissive at night). |
| `board(lines, {w,h,bg,fg,lit,sizes,post,radius,accent})` | canvas text signs / labels / speech bubbles / title cards. Use `lit: true` for labels so they stay readable in any light. |
| `milestone(name, km)` | Indian highway stone — great "place name" establishing prop. |
| `pondField({...})` | grid of ponds, `.update((i,p) => ({level, bund, col}))`, `.ponds[]`. |
| `aerator()` | paddle wheel, `.userData.update(t, on)`. |
| `shrimpMesh(kind, s)`, `shrimpSwarm(kind, n, s)` | kinds `tiger white cooked dead`; swarm `.userData.update(i => ({x,y,z,ry,rx,rz,s}) or null)` — the instancing pattern to reuse for ANY crowd of objects. |
| `virus(r)`, `truck(label, sub)` (`.userData.roll(dist)`), `containers(n)` (`.userData.color(i,col)`), `oneContainer`, `crane()` (`.userData.hook(z, drop)`), `ship()` | |
New topic → add new pieces here in the same style: PBR `MeshStandardMaterial`/`MeshPhysicalMaterial`, canvas textures, `castShadow/receiveShadow`, animated by a function of `t`.

## src/people.js — painted paper cut-out people
`new Person(look, {height: 1.55-1.75})` → `.at(x,y,z)` `.show(bool)` `.set(state)` `.scale(s)`; `.mat.color.set(tint)`; `face(cam)` is called by `shoot()`. Idle sway/bob/tilt is added automatically.
- look: `skin`, `hair: short|bun|grey|cap|net|turban`, `hairCol`, `capCol`, `shirt`, `shirtCheck`, `sleeve`, `banian`, `coat`, `gloves`, `mask`, `towel`, `mustache`, `lower: lungi|dhoti|pants|saree`, `lowerCol`, `lowerCol2`, `check`, `border`, `sareeCol`, `sareeBorder`, `blouse`.
- state: `mood: neutral|happy|laugh|shock|sad|worried|proud|angry`, `look:[dx,dy]`, `blink`, `talk 0..1`, `tears`, `sweat`, `armL/armR: [shoulder°, elbow°]` (0 hanging, 150 = arm up), `walk: phase|null`, `lean°`, `bob`, `tilt`, `holdL/holdR: HOLD.torch|tray|basket|fork|money|box`.
- Ready casts in the template `LOOKS`: farmer, elder, amma, youth, worker, city. Make new looks per topic (doctor, student, fisherman, shopkeeper…) by adding options in `drawPerson`.
- Cut-outs are unlit → tint per time of day with `TINT[tod]` (dawn warm, night blue, storm grey).

## src/shots.js — the shot pattern
```js
const s05 = Wd('Aa', 4) - 0.08;                          // cut just before the word
add('S05', s05, 'what we see (shows in check)', (lt, d, t, blit) => {
  showSet({ t, tod: 'noon' });                           // reset the set: hide every prop, set sky, sway palms, water
  beat(Wd('dabbulu', 4), Wd('cheruvulu', 4));            // the visual changes in this shot (2-second rule)
  farmer.show(true).at(0, 0, 0).set({ mood: t < Wd('cheruvulu', 4) ? 'worried' : 'happy', blink: blink(t), talk: talk(t) });
  pop(label, popIn(t, Wd('dabbulu', 4)));                // prop springs in ON the word
  const k = softBack(lt / d);                            // camera ease
  shoot(scene, people, V3(-6,6,12), V3(-1.5,3,8), V3(0,0,-4), V3(0,0.3,-2), k, look({ aperture: 0.001, t, shake: 0 }));
  blit();                                                // copy the 3D frame to the 2D canvas (captions go on top)
});
```
`shoot(scene, people, camFrom, camTo, target, target2, k, look)` also takes `fov`, `roll`, `shake` (+ `t`).
Use one `show…()` per set that resets EVERYTHING, so props never leak between shots.
Sound cues: `cue(t, 'whoosh')` → `node tools/capture.mjs cues` → `data/cues.json` (mix them into data/mix.wav with ffmpeg if wanted).
Debug: define `window.OP.ray = () => …` (see the shrimp example) and run `node tools/capture.mjs ray "12.5"` to see what the centre of frame hits.
