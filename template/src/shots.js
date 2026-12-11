// STARTER shot list — one shot per script line on a generic village set, so the template renders with ANY script.
// Replace it with the reel's real shot list (see examples/godavari-shrimp/shots.js for a full 30-shot film).
// Rules: every cut / pop / camera key sits on a spoken word: Wd('word', line). No linear motion. A beat every < 2 s.
import * as THREE from 'three';
import { clamp, lerp, eio, rnd, spring, softBack, easeOutBack, popIn, popInOut } from './core/lib.js';
import { T, L, Le, Wd, lineWords } from './core/timing.js';
import * as WD from './world.js';
import { V3 } from './world.js';
import { Person, HOLD } from './people.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const std = (o) => new THREE.MeshStandardMaterial(o);

// cast: painted paper cut-outs (see people.js header for every look option)
export const LOOKS = {
  farmer: { skin: '#8A5A3C', hair: 'short', shirt: '#F1EEE6', lower: 'lungi', lowerCol: '#2F4E8C', lowerCol2: '#DCE3F0', check: true, towel: '#B8322E', mustache: true },
  elder: { skin: '#7A4E34', hair: 'grey', banian: true, shirt: '#F4F1EA', lower: 'dhoti', lowerCol: '#F2EEE4', border: '#C9A13B', mustache: true },
  amma: { skin: '#9A6444', hair: 'bun', lower: 'saree', sareeCol: '#C8452E', sareeBorder: '#2E7A4A', blouse: '#2E7A4A' },
  youth: { skin: '#94603F', hair: 'short', shirt: '#5E8F4E', shirtCheck: '#2E5A2A', lower: 'lungi', lowerCol: '#E8E2D4', lowerCol2: '#8A2E2E', check: true },
  worker: { skin: '#9A6444', hair: 'net', coat: '#F4F6F8', gloves: '#3E7FD0', lower: 'pants', lowerCol: '#3A4A6A', mask: true },
  city: { skin: '#E8C2A0', hair: 'cap', capCol: '#1F3F7A', shirt: '#B8322E', lower: 'pants', lowerCol: '#2E4466' },
};
// cut-outs are unlit (MeshBasic) — tint them to match each time of day so they sit in the light
export const TINT = { dawn: '#FFE6D0', noon: '#FFFFFF', storm: '#8D97A8', night: '#7D8CB0', sunset: '#FFD2B4', inside: '#F4F8FF' };

export function buildShots(E) {
  const S = [], CUES = [], BEATS = new Set();
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 1500);
  const add = (id, at, note, draw, trans) => S.push({ id, at, note, draw, trans });
  const beat = (...ts) => ts.forEach((x) => BEATS.add(+x.toFixed(2)));
  const cue = (t, name) => CUES.push({ t, name });   // sound-effect cues → data/cues.json (node tools/capture.mjs cues)
  /** camera from→to and target at→at2 over k (0..1, already eased); look = engine look + fov/roll/shake */
  const shoot = (scene, people, from, to, at, at2, k, look = {}) => {
    if (cam.fov !== (look.fov || 40)) { cam.fov = look.fov || 40; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tg = at2 ? mix(at, at2, k) : at; cam.lookAt(tg);
    if (look.roll) cam.rotateZ(look.roll);
    if (look.shake) { cam.position.x += Math.sin(look.t * 53) * look.shake; cam.position.y += Math.sin(look.t * 71) * look.shake; }
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { bloom: 0.3, aperture: 0.0012, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(look.focusAt || tg) });
  };
  const pop = (obj, k, base = 1) => { obj.visible = k > 0.001; obj.scale.setScalar(Math.max(0.001, k * base)); };

  // ═════════ SET · VILLAGE (sky, grass, palms, hut, pond) ═════════
  const VL = WD.outdoor(E, { shadowBox: 30 }), vl = VL.scene; WD.textures();
  const tex = (t, r) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(r, r); return c; };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), std({ map: tex(WD.TEX.paddyFar, 90), roughness: 0.95 }));
  ground.position.y = -0.06; ground.receiveShadow = true; vl.add(ground);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(24, 14).rotateX(-Math.PI / 2), std({ map: tex(WD.TEX.mud, 6), roughness: 1 }));
  yard.position.set(0, -0.04, 2); yard.receiveShadow = true; vl.add(yard);
  const pond = new THREE.Mesh(new THREE.PlaneGeometry(14, 9).rotateX(-Math.PI / 2), WD.waterMat('#3D6B5C')); pond.position.set(-2, -0.02, -9); pond.receiveShadow = true; vl.add(pond);
  const paddy = WD.paddy({ x0: -26, x1: 26, z0: -34, z1: -14 }); vl.add(paddy);
  const palms = [[-12, -4], [-14, 6], [13, -6], [15, 4], [9, -16], [-9, -18], [20, -12]].map(([x, z], i) => { const p = WD.palm(i, 8 + rnd(i) * 4); p.position.set(x, 0, z); vl.add(p); return p; });
  const hut = WD.hut(); hut.position.set(7, 0, -2); hut.rotation.y = -0.45; vl.add(hut);
  const farmer = new Person(LOOKS.farmer), elder = new Person(LOOKS.elder, { height: 1.62 }), amma = new Person(LOOKS.amma, { height: 1.55 });
  const people = [farmer, elder, amma]; people.forEach((p) => vl.add(p.group));
  const title = WD.board(['YOUR', 'TITLE'], { w: 3.4, h: 1.5, bg: 'rgba(12,22,30,0.62)', fg: '#FFFFFF', lit: true, sizes: [150, 150] }); vl.add(title);
  const qBoard = WD.board('?', { w: 0.6, h: 0.6, bg: '#FFD43B', fg: '#2A1A10', lit: true, radius: 140 }); vl.add(qBoard);

  const showVL = (o = {}) => {
    const tod = o.tod || 'dawn';
    VL.focusAt.copy(o.sunAt || V3(0, 0, -4)); VL.setTOD(tod, o.tod2, o.k || 0, { stars: o.stars || 0 });
    people.forEach((p) => { p.show(false); p.mat.color.set(TINT[o.tint || tod] || '#FFFFFF'); });
    title.visible = qBoard.visible = false;
    palms.forEach((p) => p.userData.sway(o.t || 0)); WD.WIND.value = (o.t || 0); WD.animWater(o.t || 0);
  };
  const look = (o = {}) => ({ exposure: VL.look.exposure, bloom: 0.25, ...o });

  // ═════════ SHOTS · one per script line (STARTER — replace with the real shot list) ═════════
  const CAMS = [ // [from, to, at, at2]  — alternate wide crane / mid push / close-up
    [V3(-10, 14, 28), V3(-2, 2.2, 9), V3(0, 0, -6), V3(0, 1.2, 0)],
    [V3(3.5, 1.9, 6.5), V3(2.2, 1.7, 4.8), V3(0, 1.3, 0), V3(0, 1.4, 0)],
    [V3(-4, 3, 7), V3(-2.6, 2.2, 5.2), V3(-0.5, 1.2, -1), V3(0, 1.3, 0)],
  ];
  T.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const at = i === 0 ? 0 : ln.start - 0.08;
    add(`S${String(i + 1).padStart(2, '0')}`, at, `line ${i}: ${ln.text.slice(0, 40)}`, (lt, d, t, blit) => {
      showVL({ t, tod: i % 4 === 3 ? 'sunset' : 'dawn' });
      // beats: every ~1.4 s of speech a word triggers something (expression / pop / zoom)
      const hits = []; ws.forEach((w) => { if (!hits.length || w.s - hits[hits.length - 1] >= 1.4) hits.push(w.s); });
      for (let h = hits[hits.length - 1] + 1.6; h < at + d - 0.3; h += 1.6) hits.push(h);   // fill the silent tail too (2-second rule)
      beat(...hits);
      const nHit = hits.filter((h) => t >= h).length;
      const moods = ['neutral', 'worried', 'happy', 'proud', 'shock', 'laugh'];
      farmer.show(true).at(0, 0, 0).set({ mood: moods[(i + nHit) % moods.length], blink: blink(t), talk: talk(t, t < ln.end), armL: [12, 10], armR: nHit % 2 ? [150, 10] : [24, 40], look: [0.2, 0] });
      elder.show(true).at(-1.6, 0, -1.2).set({ mood: nHit > 1 ? 'laugh' : 'neutral', blink: blink(t, 1.3), armL: [8, 6], armR: [10, 10] });
      if (i === 0) { pop(title, popIn(lt, 0.3, 0.8)); title.position.set(0, 2.5, -1.5); }
      if (/\?/.test(ln.text)) { pop(qBoard, popInOut(t, ws[0].s, ln.end)); qBoard.position.set(0.5, 2.2, 0.2); }
      const [from, to, a, a2] = CAMS[i % CAMS.length];
      const k = i % 3 === 0 ? softBack(lt / d) : eio(clamp(lt / d)) * 0.6 + 0.4 * spring(lt / Math.max(0.5, d));
      shoot(vl, people, from, to, a, a2, k, look({ aperture: 0.0012, t, shake: 0 })); blit();
    });
  });

  S.forEach((s) => BEATS.add(+s.at.toFixed(2)));
  window.OP._beats = () => [...BEATS].sort((a, b) => a - b);
  return { shots: S, cues: CUES };
}
