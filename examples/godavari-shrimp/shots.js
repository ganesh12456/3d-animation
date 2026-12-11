// GODAVARI SHRIMP REVOLUTION — shot list. Every cut / pop / camera key sits on a spoken word: Wd('word', line).
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eio, eo, rnd, spring, softBack, easeOutBack, popIn, popInOut } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as WD from './world.js';
import { V3 } from './world.js';
import { Person, HOLD } from './people.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const std = (o) => new THREE.MeshStandardMaterial(o);

const LOOKS = {
  raju: { skin: '#8A5A3C', hair: 'short', shirt: '#F1EEE6', lower: 'lungi', lowerCol: '#2F4E8C', lowerCol2: '#DCE3F0', check: true, towel: '#B8322E', mustache: true },
  old: { skin: '#7A4E34', hair: 'grey', banian: true, shirt: '#F4F1EA', lower: 'dhoti', lowerCol: '#F2EEE4', border: '#C9A13B', mustache: true },
  amma: { skin: '#9A6444', hair: 'bun', lower: 'saree', sareeCol: '#C8452E', sareeBorder: '#2E7A4A', blouse: '#2E7A4A' },
  yuva: { skin: '#94603F', hair: 'short', shirt: '#5E8F4E', shirtCheck: '#2E5A2A', lower: 'lungi', lowerCol: '#E8E2D4', lowerCol2: '#8A2E2E', check: true },
  w1: { skin: '#9A6444', hair: 'net', coat: '#F4F6F8', gloves: '#3E7FD0', lower: 'pants', lowerCol: '#3A4A6A', mask: true },
  w2: { skin: '#8A5A3C', hair: 'net', coat: '#F4F6F8', gloves: '#3E7FD0', lower: 'saree', sareeCol: '#6A4A9A', sareeBorder: '#E2B33C', mask: true },
  yank: { skin: '#E8C2A0', hair: 'cap', capCol: '#1F3F7A', shirt: '#B8322E', lower: 'pants', lowerCol: '#2E4466' },
};
const TINT = { dawn: '#FFE6D0', noon: '#FFFFFF', storm: '#8D97A8', night: '#7D8CB0', sunset: '#FFD2B4', inside: '#F4F8FF', diner: '#FFE2C4', under: '#9FD0D8' };

export function buildShots(E) {
  const S = [], CUES = [], BEATS = new Set();
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 1500);
  const add = (id, at, note, draw, trans) => S.push({ id, at, note, draw, trans });
  const beat = (...ts) => ts.forEach((x) => BEATS.add(+x.toFixed(2)));
  const shoot = (scene, people, from, to, at, at2, k, look = {}) => {
    if (cam.fov !== (look.fov || 40)) { cam.fov = look.fov || 40; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tg = at2 ? mix(at, at2, k) : at; cam.lookAt(tg);
    if (look.roll) { cam.rotateZ(look.roll); }
    if (look.shake) { cam.position.x += Math.sin(look.t * 53) * look.shake; cam.position.y += Math.sin(look.t * 71) * look.shake; }
    people.forEach((p) => p.face(cam)); window.__last = { scene, cam };
    E.render(scene, cam, { bloom: 0.3, aperture: 0.0012, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(look.focusAt || tg) });
  };
  const W = (w, l) => Wd(w, l);
  const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], eio((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };

  // ═════════════════════════ SET 1 · THE GODAVARI DELTA ═════════════════════════
  const DL = WD.outdoor(E, { shadowBox: 34 }), dl = DL.scene; WD.textures();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), std({ map: (() => { const t = WD.TEX.paddyFar.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90); return t; })(), roughness: 0.95 }));
  ground.position.y = -0.06; ground.receiveShadow = true; dl.add(ground);
  const P0 = { x: 0, z: -4, w: 14, d: 10 };
  const inP0 = (x, z) => Math.abs(x - P0.x) < P0.w / 2 + 0.9 && Math.abs(z - P0.z) < P0.d / 2 + 0.9;
  const yard = (x, z) => (x > 8 && z > -6 && z < 11) || (z > 5.2 && z < 8.4) || (Math.abs(x + 15) < 4.2 && Math.abs(z + 9) < 3.6);
  const pad = WD.paddy({ x0: -18, x1: 18, z0: -16, z1: 15 }); dl.add(pad);
  { const mudM = std({ map: (() => { const t = WD.TEX.mud.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 2); return t; })(), roughness: 1 });
    [[0, 6.8, 36, 3.2], [13.5, 2.5, 11, 17], [-15, -9, 8.4, 7.2], [0, 15.6, 60, 1.6]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mudM); m.position.set(x, -0.045, z); m.receiveShadow = true; dl.add(m); }); }
  // the first pond (converted paddy)
  const p0w = new THREE.Mesh(new THREE.PlaneGeometry(P0.w, P0.d).rotateX(-Math.PI / 2), WD.waterMat('#3D6B5C')); p0w.position.set(P0.x, -0.1, P0.z); p0w.receiveShadow = true; dl.add(p0w);
  const p0pit = new THREE.Mesh(new THREE.PlaneGeometry(P0.w, P0.d).rotateX(-Math.PI / 2), std({ color: '#5E4A34', roughness: 1 })); p0pit.position.set(P0.x, -0.75, P0.z); dl.add(p0pit);
  const bundM = std({ map: (() => { const t = WD.TEX.mud.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 1); return t; })(), roughness: 0.95 });
  const p0b = []; [[0, P0.d / 2 + 0.6, P0.w + 2.4, 1.2], [0, -P0.d / 2 - 0.6, P0.w + 2.4, 1.2], [P0.w / 2 + 0.6, 0, 1.2, P0.d], [-P0.w / 2 - 0.6, 0, 1.2, P0.d]].forEach(([x, z, w, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, d), bundM); b.position.set(P0.x + x, 0.15, P0.z + z); b.castShadow = b.receiveShadow = true; dl.add(b); p0b.push(b); });
  const PF = WD.pondField({ nx: 14, nz: 12, x0: -141, z0: -24 }); dl.add(PF.group);
  // palms, huts, road, milestone
  const palms = [];
  [[-21, -2], [-23, 6], [-20, 12], [21, -9], [24, 2], [19, 9], [16, -15], [-30, -12], [30, -14], [26, 13], [-27, 16]].forEach(([x, z], i) => { const p = WD.palm(i, 8 + rnd(i) * 4); p.position.set(x, 0, z); dl.add(p); palms.push(p); });
  for (let i = 0; i < 26; i++) { const p = WD.palm(40 + i, 9 + rnd(i) * 3); const a = PF.ponds[Math.floor(rnd(i * 9) * PF.ponds.length)]; if (Math.abs(a.x + 10) < 16) continue; p.position.set(a.x + 10, 0, a.z + 7); dl.add(p); palms.push(p); }
  const hutA = WD.hut(); hutA.position.set(14, 0, -2); hutA.rotation.y = -0.5; dl.add(hutA);
  const hutB = WD.hut(); hutB.position.set(-15, 0, -9); hutB.rotation.y = 0.6; hutB.scale.setScalar(0.9); dl.add(hutB);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 6).rotateX(-Math.PI / 2), std({ color: '#3A3A3C', roughness: 0.85 })); road.position.set(0, -0.03, 19); road.receiveShadow = true; dl.add(road);
  const dash = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.15).rotateX(-Math.PI / 2), std({ color: '#E8E4D0' })); dash.position.set(0, -0.02, 19); dl.add(dash);
  const mile = WD.milestone('BHIMAVARAM', '2 km'); mile.position.set(-4.5, 0, 15.6); mile.rotation.y = 0.25; dl.add(mile);
  const canal = new THREE.Mesh(new THREE.PlaneGeometry(6, 400).rotateX(-Math.PI / 2), WD.waterMat('#3A5E6A')); canal.position.set(-25.5, -0.12, 0); dl.add(canal);
  // villagers + farmer
  const raju = new Person(LOOKS.raju), old = new Person(LOOKS.old, { height: 1.62 }), amma = new Person(LOOKS.amma, { height: 1.55 }), yuva = new Person(LOOKS.yuva, { height: 1.72 });
  const hw1 = new Person(LOOKS.yuva, { height: 1.7 }), hw2 = new Person(LOOKS.amma, { height: 1.55 });
  const dlPeople = [raju, old, amma, yuva, hw1, hw2]; dlPeople.forEach((p) => dl.add(p.group));
  const tintDL = (k) => dlPeople.forEach((p) => p.mat.color.set(TINT[k]));
  // aerators + lights (night)
  const aer = []; const aerAt = [[-3.5, -1.5, 0.3], [3.5, -6.5, -2.8]]; PF.ponds.filter((p) => p.iz < 2 && Math.abs(p.x) < 45).forEach((p, i) => aerAt.push([p.x - 4, p.z + 2, 0.4 + i], [p.x + 4, p.z - 2, -2.6 + i]));
  aerAt.forEach(([x, z, r]) => { const a = WD.aerator(); a.position.set(x, x === -3.5 || x === 3.5 ? -0.1 : -0.06, z); a.rotation.y = r; dl.add(a); aer.push(a); });
  const bulbs = [], bulbM = new THREE.MeshBasicMaterial({ color: '#FFD9A0', toneMapped: false });
  [[-8, 2], [8, 2], [-8, -10], [8, -10], [-20, -24], [0, -24], [20, -24], [-20, -38], [20, -38]].forEach(([x, z]) => { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 6), std({ color: '#5A4A3A' })); pole.position.y = 1.7; g.add(pole);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), bulbM); b.position.y = 3.4; g.add(b); g.position.set(x, 0, z); dl.add(g); bulbs.push(g); });
  const ptl = [[-6, 3.2, 1], [6, 3.2, -9], [0, 3.2, -26]].map(([x, y, z]) => { const l = new THREE.PointLight('#FFC98A', 0, 22, 1.8); l.position.set(x, y, z); dl.add(l); return l; });
  // torch spot
  const torch = new THREE.SpotLight('#FFF2C8', 0, 30, 0.32, 0.5, 1.2); dl.add(torch, torch.target);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 24, 1, true).translate(0, -4.5, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#FFF0C0', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); dl.add(beam);
  // rain
  const RN = 5000, rpos = new Float32Array(RN * 6), rgeo = new THREE.BufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
  const rain = new THREE.LineSegments(rgeo, new THREE.LineBasicMaterial({ color: '#AFC4DA', transparent: true, opacity: 0.45 })); rain.frustumCulled = false; dl.add(rain);
  const setRain = (t, c, on) => { rain.visible = on; if (!on) return; for (let i = 0; i < RN; i++) { const x = c.x + (rnd(i) - 0.5) * 40, z = c.z + (rnd(i + 1) - 0.5) * 40, y = 18 - ((t * 16 + rnd(i + 2) * 18) % 18); rpos.set([x, y, z, x - 0.12, y - 0.7, z], i * 6); } rgeo.attributes.position.needsUpdate = true; };
  // props on the delta
  const hero = { tiger: WD.shrimpMesh('tiger', 1), white: WD.shrimpMesh('white', 1) }; Object.values(hero).forEach((m) => dl.add(m));
  const dead = WD.shrimpSwarm('dead', 70, 0.16); dl.add(dead);
  const coinM = new THREE.MeshPhysicalMaterial({ color: '#E8B83A', metalness: 1, roughness: 0.25, clearcoat: 0.5 });
  const coinG = new THREE.CylinderGeometry(0.3, 0.3, 0.08, 28), coins = [];
  for (let i = 0; i < 60; i++) { const c = new THREE.Mesh(coinG, coinM); c.castShadow = true; dl.add(c); coins.push(c); }
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12).scale(1, 1.25, 0.9), std({ color: '#D8C9A0', roughness: 1 })); sack.castShadow = true; dl.add(sack);
  const basket = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.42, 20, 1, true), std({ color: '#B07A3E', roughness: 0.9, side: THREE.DoubleSide })); b.position.y = 0.21; basket.add(b); const sw = WD.shrimpSwarm('white', 22, 0.22); sw.userData.update((i) => ({ x: (rnd(i) - 0.5) * 0.6, y: 0.36 + rnd(i + 4) * 0.12, z: (rnd(i + 8) - 0.5) * 0.6, ry: rnd(i + 2) * 6.3, rz: 0.3 })); basket.add(sw); } dl.add(basket);
  const baskets = []; for (let i = 0; i < 5; i++) { const b = basket.clone(); dl.add(b); baskets.push(b); }
  const iceM = new THREE.MeshPhysicalMaterial({ color: '#DDEEF8', roughness: 0.15, transmission: 0.0, clearcoat: 1, transparent: true, opacity: 0.92 });
  const crates = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 0.8), std({ color: i % 2 ? '#2F64B0' : '#D04A2E', roughness: 0.6 })); box.position.y = 0.3; box.castShadow = true; g.add(box);
    const ice = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.7), iceM); ice.position.y = 0.62; g.add(ice); for (let k = 0; k < 10; k++) { const cube = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), iceM); cube.position.set((rnd(k + i * 9) - 0.5) * 0.85, 0.7, (rnd(k + 5 + i) - 0.5) * 0.55); cube.rotation.set(rnd(k), rnd(k + 1), rnd(k + 2)); g.add(cube); }
    dl.add(g); crates.push(g); }
  const truck = WD.truck(); truck.position.set(-40, 0, 19); dl.add(truck);
  const viruses = []; for (let i = 0; i < 6; i++) { const v = WD.virus(0.35 + rnd(i) * 0.25); dl.add(v); viruses.push(v); }
  const qBoard = WD.board('?', { w: 0.6, h: 0.6, bg: '#FFD43B', fg: '#2A1A10', lit: true, radius: 140 }); dl.add(qBoard);
  const bubble = WD.board(['"Polam lo royyala?', 'Pichhi pani!"'], { w: 3.6, h: 1.4, bg: '#FFFFFF', fg: '#2A1A10', lit: true, radius: 60 }); dl.add(bubble);
  const lblVari = WD.board('VARI', { w: 0.8, h: 0.28, bg: '#F4EEDF', fg: '#3A5A1E', lit: true }), lblRoy = WD.board('ROYYALU', { w: 1.0, h: 0.28, bg: '#F4EEDF', fg: '#C2502A', lit: true }); dl.add(lblVari, lblRoy);
  const lblTiger = WD.board(['BLACK TIGER', 'Penaeus monodon'], { w: 3.2, h: 1.0, bg: '#141A16', fg: '#F2D25A', lit: true, sizes: [96, 52] }); dl.add(lblTiger);
  const lblVirus = WD.board(['WHITE SPOT', 'VIRUS'], { w: 1.9, h: 0.7, bg: '#2A0E0C', fg: '#FF5A48', lit: true, sizes: [96, 70] }); dl.add(lblVirus);
  const gate = WD.board(['AQUA FARM', 'PANI UNDHI · WORK HERE'], { w: 4, h: 1.3, bg: '#1F5F8A', fg: '#FFFFFF', post: 1.6, sizes: [120, 60] }); gate.position.set(9.6, 0, 4.0); gate.rotation.y = 0.5; dl.add(gate);
  const fin = WD.board(['GODAVARI', 'TO THE WORLD'], { w: 5, h: 1.9, bg: 'rgba(12,22,30,0.62)', fg: '#FFFFFF', lit: true, sizes: [230, 120] }); dl.add(fin);
  const feed = WD.shrimpSwarm('white', 1, 0.01); // placeholder (keeps counts stable)
  const FPN = 120, fpos = new Float32Array(FPN * 3), fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  const pellets = new THREE.Points(fgeo, new THREE.PointsMaterial({ color: '#8A5A2A', size: 0.06 })); pellets.frustumCulled = false; dl.add(pellets);

  const showDL = (o = {}) => {
    const conv = o.conv ?? 1;
    pad.userData.set((x, z) => (yard(x, z) ? 0.001 : inP0(x, z) ? clamp(1 - conv * 1.6) : 1));
    p0w.position.y = -0.12 + 0.2 * clamp(conv * 1.4 - 0.25); p0w.visible = conv > 0.2; p0pit.visible = conv > 0.05;
    p0b.forEach((b) => { b.scale.y = Math.max(0.001, clamp(conv * 2)); b.position.y = -0.1 + 0.25 * clamp(conv * 2); });
    p0w.material.color.set(o.p0col || '#3D6B5C');
    PF.update(o.ponds || (() => ({ level: 0, bund: 0 })));
    aer.forEach((a, i) => { a.visible = !!o.aer; if (o.aer) a.userData.update(o.t + i * 0.13, o.aer); });
    bulbs.forEach((b) => (b.visible = !!o.bulbs)); ptl.forEach((l) => (l.intensity = o.bulbs ? 9 * o.bulbs : 0)); bulbM.color.set(o.bulbs ? '#FFD9A0' : '#666');
    hutA.userData.win.material.emissive.set(o.bulbs ? '#FFB060' : '#000'); hutB.userData.win.material.emissive.set(o.bulbs ? '#FFB060' : '#000');
    torch.intensity = 0; beam.visible = false; setRain(o.t || 0, o.rainAt || V3(0, 0, 0), !!o.rain);
    hero.tiger.visible = hero.white.visible = false; dead.visible = false; coins.forEach((c) => (c.visible = false)); sack.visible = basket.visible = false; baskets.forEach((b) => (b.visible = false));
    crates.forEach((c) => (c.visible = false)); truck.visible = false; viruses.forEach((v) => (v.visible = false)); [qBoard, bubble, lblVari, lblRoy, lblTiger, lblVirus, fin].forEach((b) => (b.visible = false));
    gate.visible = !!o.gate; pellets.visible = false; if (typeof crackBubble !== 'undefined') crackBubble.visible = false;
    dlPeople.forEach((p) => p.show(false));
    palms.forEach((p) => p.userData.sway(o.t || 0)); WD.WIND.value = (o.t || 0) * (o.wind || 1); WD.animWater(o.t || 0);
    DL.focusAt.copy(o.sunAt || V3(0, 0, -4)); DL.setTOD(o.tod || 'dawn', o.tod2, o.k || 0, { stars: o.stars || 0, flash: o.flash || 0 }); tintDL(o.tint || o.tod || 'dawn'); if (o.fogD != null) dl.fog.density = o.fogD;
  };
  const pop = (obj, k, base = 1) => { obj.visible = k > 0.001; obj.scale.setScalar(Math.max(0.001, k * base)); };
  const look = (o = {}) => ({ exposure: DL.look.exposure, bloom: 0.25, ...o });

  // ── S01 · establishing: dawn over paddy, crane down to the milestone + farmer ──
  add('S01', 0, 'dawn paddy crane-down, BHIMAVARAM milestone', (lt, d, t, blit) => {
    showDL({ t, conv: 0 }); raju.show(true).at(1.2, 0, 3.2).set({ mood: 'neutral', blink: blink(t), armL: [10, 10], armR: [16, 30], look: [-0.3, 0] });
    const k = softBack(lt / d); beat(0.88, 1.63);
    mile.scale.setScalar(Math.max(0.001, popIn(lt, 0.85, 0.7)));
    shoot(dl, dlPeople, V3(-14, 26, 44), V3(-1.6, 1.9, 11.5), V3(0, 0, -10), V3(1.0, 1.1, 3.2), k, look({ aperture: 0.0008 })); blit();
  });
  // ── S02 · the paddy sinks, the pond fills, a shrimp leaps ──
  const s02 = Wd('aapesi', 0) - 0.06;
  add('S02', s02, 'paddy → pond conversion, shrimp leaps on "royyalu"', (lt, d, t, blit) => {
    const conv = spring((t - W('aapesi', 0)) / 1.4) * 0.5 + 0.5 * spring((t - W('polam', 0)) / 1.2); beat(W('aapesi', 0), W('polam', 0), W('royyalu', 0), W('start', 0));
    showDL({ t, conv }); mile.scale.setScalar(1);
    raju.show(true).at(-2.5, -0.1 + 0.5 * clamp(conv * 2), 1.6).set({ mood: t < W('royyalu', 0) ? 'shock' : 'happy', blink: blink(t), armL: [30, 50], armR: t > W('start', 0) ? [150, 10] : [30, 50], look: [0.4, 0.5] });
    const j = clamp((t - W('royyalu', 0)) / 0.9); hero.white.visible = j > 0 && j < 1; hero.white.scale.setScalar(0.55);
    hero.white.position.set(1.5 - j * 3, -0.1 + Math.sin(j * Math.PI) * 1.8, -3 + j); hero.white.rotation.set(0, 0.4, -1.2 + j * 2.4);
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(-6, 6.5, 12), V3(-1.5, 3.2, 8.5), V3(0, -0.3, -4), V3(0, 0.3, -2.5), k, look({ aperture: 0.001 })); blit();
  });
  // ── S03 · "Enduku?" — farmer close, question mark, rice sack ──
  const s03 = W('Enduku', 1) - 0.1;
  add('S03', s03, '"Enduku?" close-up, ? pops, rice sack on "vari"', (lt, d, t, blit) => {
    showDL({ t }); beat(W('Enduku', 1), W('Endukante', 1), W('vari', 1));
    raju.show(true).at(-2.5, 0.38, 1.6).set({ mood: t < W('Endukante', 1) ? 'worried' : 'proud', blink: blink(t, 1), talk: 0, armL: [20, 120], armR: [10, 10], look: [0.5, -0.4] });
    pop(qBoard, popInOut(t, W('Enduku', 1), W('vari', 1) - 0.1)); qBoard.position.set(-1.9, 2.05, 1.6);
    pop(sack, popIn(t, W('vari', 1), 0.6)); sack.position.set(-1.2, 0.9, 1.7);
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(-0.6, 1.9, 6.4), V3(-1.4, 1.75, 5.2), V3(-2.1, 1.4, 2.1), V3(-1.8, 1.5, 2.1), k, look({ aperture: 0.002 })); blit();
  });
  // ── S04 · coin stacks: VARI small vs ROYYALU tall ──
  const s04 = W('royyalaki', 1) - 0.1;
  add('S04', s04, 'coin stacks VARI vs ROYYALU, shrimp stack shoots up on "dabbulu"', (lt, d, t, blit) => {
    showDL({ t }); beat(W('royyalaki', 1), W('ekkuva', 1), W('dabbulu', 1), W('vastayi', 1));
    pop(sack, 0.7); sack.position.set(-1.0, 0.78, 1.5); basket.visible = true; basket.scale.setScalar(Math.max(0.001, popIn(t, W('royyalaki', 1), 0.6))); basket.position.set(1.0, 0.4, 1.5);
    pop(lblVari, popIn(t, W('royyalaki', 1) - 0.2, 0.6), 1); lblVari.position.set(-0.4, 0.95, 1.75); pop(lblRoy, popIn(t, W('royyalaki', 1), 0.6)); lblRoy.position.set(1.5, 3.6 + 2.4 * spring((t - W('dabbulu', 1)) / 0.8) * 0 , 2.05);
    const nv = 4, nr = Math.round(4 + 18 * spring((t - W('dabbulu', 1)) / 0.9) + 4 * popIn(t, W('ekkuva', 1), 0.5));
    coins.forEach((c, i) => { if (i < nv) { c.visible = true; c.position.set(-0.4, 0.44 + i * 0.075, 1.7); c.rotation.y = i; } else if (i - nv < nr && i < 60) { const k = i - nv, drop = clamp((t - W('royyalaki', 1) - k * 0.02) / 0.25); c.visible = drop > 0; c.position.set(0.4 + Math.sin(k) * 0.02, 0.44 + k * 0.075 + (1 - easeOutBack(drop)) * 1.5, 1.7); c.rotation.y = k * 0.7; } });
    lblRoy.position.set(0.4, 0.62 + nr * 0.075 + 0.22, 1.75);
    const k = eio(lt / d), shake = t > W('dabbulu', 1) && t < W('dabbulu', 1) + 0.25 ? 0.03 : 0;
    shoot(dl, dlPeople, V3(0, 1.4, 8.6), V3(0, 1.8, 7.7), V3(0, 1.0, 1.6), V3(0, 1.4, 1.6), k, look({ aperture: 0.0015, shake, t })); blit();
  });
  // ── S05 · the village laughs ──
  const s05 = W('Kaani', 2) - 0.1;
  const laughers = (t, mood) => { old.show(true).at(11.2, 0, 1.6).set({ mood, blink: blink(t), armL: [10, 10], armR: [40, 70], lean: mood === 'laugh' ? Math.sin(t * 9) * 3 : 0, bob: mood === 'laugh' ? Math.abs(Math.sin(t * 9)) * 8 : 0 });
    amma.show(true).at(12.6, 0, 2.3).set({ mood, blink: blink(t, 1), armL: [25, 100], armR: [20, 110], lean: mood === 'laugh' ? Math.sin(t * 8 + 1) * 3 : 0 });
    yuva.show(true).at(13.9, 0, 1.4).set({ mood, blink: blink(t, 2), armL: [10, 10], armR: [20, 130], lean: mood === 'laugh' ? Math.sin(t * 10 + 2) * 4 : 0, bob: mood === 'laugh' ? Math.abs(Math.sin(t * 10)) * 10 : 0 }); };
  add('S05', s05, 'villagers laugh at the hut', (lt, d, t, blit) => {
    showDL({ t }); beat(W('Kaani', 2), W('andaru', 2), W('navvaru', 2));
    laughers(t, t < W('andaru', 2) ? 'neutral' : 'laugh');
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(9.5, 1.5, 8.5), V3(11.4, 1.45, 6.6), V3(12.4, 1.2, 1.8), V3(12.6, 1.25, 1.8), k, look({ aperture: 0.0016 })); blit();
  });
  // ── S06 · "Polam lo royyala? Pichhi pani!" ──
  const s06 = W('Polam', 2) - 0.1;
  add('S06', s06, 'speech bubble, old man points; farmer worried', (lt, d, t, blit) => {
    showDL({ t }); beat(W('Polam', 2), W('Pichhi', 2), W('annaru', 2));
    laughers(t, 'laugh'); old.set({ mood: t > W('Pichhi', 2) ? 'laugh' : 'happy', talk: talk(t, t < W('annaru', 2) + 0.4), armL: [10, 10], armR: [80, 0], blink: blink(t) });
    raju.show(true).at(8.6, 0, 3.4).set({ mood: 'worried', sweat: 1, blink: blink(t, 0.5), armL: [10, 10], armR: [10, 10], look: [0.6, 0] });
    pop(bubble, popIn(t, W('Polam', 2), 0.6)); bubble.position.set(11.6, 2.6, 1.7); bubble.rotation.y = -0.15;
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(6.0, 1.7, 8.2), V3(7.2, 1.8, 7.4), V3(10.2, 1.6, 2.4), V3(10.6, 1.8, 2.2), k, look({ aperture: 0.0012 })); blit();
  });
  // ── S07 · "Aina farmers aapaledu" — farmer throws feed into the pond ──
  const s07 = W('Aina', 3) - 0.1;
  add('S07', s07, 'farmer determined, throws feed', (lt, d, t, blit) => {
    showDL({ t, tod: 'noon' }); beat(W('Aina', 3), W('aapaledu', 3));
    const th = clamp((t - W('aapaledu', 3)) / 0.5);
    raju.show(true).at(-1, 0.38, 1.6).set({ mood: 'proud', blink: blink(t), armL: [14, 10], armR: th > 0 ? [lerp(20, 140, easeOutBack(th)), 10] : [20, 20], look: [0, -0.2] });
    pellets.visible = th > 0; for (let i = 0; i < FPN; i++) { const f = clamp((t - W('aapaledu', 3) - 0.15 - rnd(i) * 0.15) / 0.7); fpos.set([-0.6 + (rnd(i + 1) - 0.5) * 0.3 + f * (rnd(i + 2) * 3), 2.2 + f * 2 - f * f * 4.3, 1.5 - f * (2 + rnd(i + 3) * 3)], i * 3); } fgeo.attributes.position.needsUpdate = true;
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(-3.6, 1.0, 5.2), V3(-2.9, 1.25, 4.4), V3(-1.2, 1.35, 1.6), V3(-0.6, 1.25, -1.0), k, look({ aperture: 0.0015 })); blit();
  });
  // ── S08 · 1990s · BLACK TIGER hero shrimp over the pond ──
  const s08 = W("Ninety's", 3) - 0.09;
  add('S08', s08, '1990s stamp, BLACK TIGER hero, grows on "pedda"', (lt, d, t, blit) => {
    showDL({ t, tod: 'noon' }); beat(W("Ninety's", 3), W('black', 3), W('pedda', 3), W('penchaaru', 3));
    const sc = 0.6 * popIn(t, W("Ninety's", 3) + 0.05, 0.8) + 0.35 * popIn(t, W('pedda', 3), 0.7);
    hero.tiger.visible = true; hero.tiger.scale.setScalar(Math.max(0.001, sc)); hero.tiger.position.set(0, 1.1 + Math.sin(t * 2) * 0.06, -2.5); hero.tiger.rotation.set(0.15, -0.6 + lt * 0.35, Math.sin(t * 3) * 0.05);
    pop(lblTiger, popIn(t, W('black', 3), 0.6)); lblTiger.position.set(0, 1.78, -2.6); lblTiger.scale.multiplyScalar(0.5);
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(2.2, 1.5, 2.6), V3(-1.3, 1.4, 1.9), V3(0, 1.25, -2.5), V3(0, 1.35, -2.5), k, look({ aperture: 0.002 })); blit();
    stamp('1990s', 'BOOM', popIn(t, W("Ninety's", 3), 0.6), '#F2D25A');
  });
  // ── S09 · "Baaga dabbulu vachhayi" — money, happy farmer ──
  const s09 = W('Baaga', 3) - 0.1;
  add('S09', s09, 'happy farmer with money, coins jump', (lt, d, t, blit) => {
    showDL({ t, tod: 'noon' }); beat(W('Baaga', 3), W('dabbulu', 3), W('vachhayi', 3));
    raju.show(true).at(-1, 0.38, 1.6).set({ mood: 'laugh', blink: 0, armL: [130, 20], armR: [150, 10], holdR: HOLD.money, bob: Math.abs(Math.sin(t * 8)) * 10 });
    coins.forEach((c, i) => { if (i > 16) return; const f = clamp((t - W('dabbulu', 3) - rnd(i) * 0.4) / 0.9); c.visible = f > 0 && f < 1; c.position.set(-1 + (rnd(i + 1) - 0.5) * 3.2 * f, 0.5 + f * 4 - f * f * 4.4, 1.3 - rnd(i + 2) * 1.6 * f); c.rotation.set(f * 9 + i, i, f * 6); });
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(-1.2, 1.2, 6.5), V3(-1.0, 1.4, 4.8), V3(-1, 1.3, 1.6), V3(-1, 1.45, 1.6), k, look({ aperture: 0.0018 })); blit();
  });
  // ── S10 · everyone converts: ponds ripple out across the delta ──
  const s10 = W('Aa', 4) - 0.07;
  const pondWave = (t, t0, spread = 1.4) => (i, p) => { const dist = Math.hypot(p.x, p.z + 24) / 120, lv = spring((t - t0 - dist * spread) / 0.8); return { level: lv, bund: lv, col: '#3F6E5E' }; };
  add('S10', s10, 'aerial: ponds fill one after another to the horizon', (lt, d, t, blit) => {
    showDL({ t, tod: 'noon', fogD: 0.0022, ponds: pondWave(t, W('andaru', 4) - 0.2), sunAt: V3(0, 0, -60) }); beat(W('dabbulu', 4), W('andaru', 4), W('polaalni', 4), W('cheruvulu', 4), W('marchesaru', 4));
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(-30, 30, 30), V3(10, 62, 10), V3(0, 0, -30), V3(0, 0, -95), k, look({ aperture: 0, fov: 46 })); blit();
  });
  const allPonds = (fn) => (i, p) => ({ level: 1, bund: 1, ...(fn ? fn(i, p) : {}) });
  // ── S11 · the storm rolls in ──
  const s11 = W('Kaani', 5) - 0.08;
  add('S11', s11, 'noon → storm, lightning on "problem"', (lt, d, t, blit) => {
    const k2 = eio(clamp((t - W('Kaani', 5)) / 1.2)), fl = Math.max(0, 1 - Math.abs(t - W('problem', 5) - 0.05) * 9) + Math.max(0, 1 - Math.abs(t - W('problem', 5) - 0.32) * 12) * 0.6;
    showDL({ t, tod: 'noon', tod2: 'storm', k: k2, flash: fl, ponds: allPonds(), rain: k2 > 0.6, rainAt: V3(0, 0, -6), wind: 2.5 }); beat(W('Kaani', 5), W('pedda', 5), W('problem', 5));
    raju.show(true).at(-1, 0.38, 1.6).set({ mood: t > W('problem', 5) ? 'shock' : 'worried', blink: 0, armL: [10, 10], armR: [10, 10], look: [0, -0.8] });
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(-6, 0.9, 6), V3(-4.2, 1.6, 4.6), V3(0, 0.8, -14), V3(-0.6, 1.0, -8), k, look({ aperture: 0.001, shake: fl * 0.05, t })); blit();
  });
  // ── S12 · WHITE SPOT VIRUS over dark water ──
  const s12 = W('White', 5) - 0.08;
  add('S12', s12, 'virus particles bloom over the pond', (lt, d, t, blit) => {
    showDL({ t, tod: 'storm', ponds: allPonds(), rain: true, rainAt: V3(0, 0, -3), p0col: '#2E4A44', wind: 2.5 }); beat(W('White', 5), W('virus', 5));
    viruses.forEach((v, i) => { const k = popIn(t, W('White', 5) + i * 0.08, 0.6); pop(v, k); v.position.set((rnd(i) - 0.5) * 4, 0.6 + rnd(i + 3) * 1.5, -2.5 - rnd(i + 6) * 2); v.rotation.set(t * 0.6 + i, t * 0.8, 0); });
    pop(lblVirus, popIn(t, W('virus', 5) - 0.2, 0.5)); lblVirus.position.set(0, 2.35, -2.6);
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(0, 1.4, 4.2), V3(0, 1.6, 2.6), V3(0, 1.4, -3), V3(0, 1.6, -3), k, look({ aperture: 0.0015, bloom: 0.6 })); blit();
  });
  // ── S13 · night: torch on the pond, the shrimp are dead ──
  const s13 = W('Okka', 6) - 0.05;
  add('S13', s13, 'night torch reveals dead shrimp, farmer cries', (lt, d, t, blit) => {
    showDL({ t, tod: 'night', ponds: allPonds(() => ({ col: '#2E4038' })), p0col: '#3A463C', rain: true, rainAt: V3(-1, 0, 0), stars: 0, sunAt: V3(0, 0, -2) });
    beat(W('Okka', 6), W('raatri', 6), W('cheruvu', 6), W('royyalu', 6), W('chachhipoyayi', 6));
    const sw = popIn(t, W('cheruvu', 6), 0.8);
    raju.show(true).at(-2.6, 0.38, 1.6).set({ mood: t > W('chachhipoyayi', 6) ? 'sad' : 'worried', tears: t > W('chachhipoyayi', 6) ? t : 0, blink: 0, armL: [10, 10], armR: [70, 20], holdR: HOLD.torch, look: [0.6, 0.6] });
    const tp = V3(-2.15, 1.3, 1.65), aim = V3(lerp(-3, 0.5, eio(clamp((t - W('cheruvu', 6)) / 2))), -0.1, lerp(1, -2.5, sw));
    torch.position.copy(tp); torch.target.position.copy(aim); torch.intensity = 60 * clamp(sw * 1.5); beam.visible = true; beam.position.copy(tp); beam.lookAt(aim); beam.material.opacity = 0.07 * sw;
    dead.visible = true; dead.userData.update((i) => ({ x: (rnd(i) - 0.5) * 12, y: -0.08 + Math.sin(t * 2 + i) * 0.01, z: -4 + (rnd(i + 5) - 0.5) * 8.5, ry: rnd(i + 2) * 6.3, rz: Math.PI, s: i < 70 * clamp((t - W('royyalu', 6) + 0.6) / 1.2) ? 1 : 0.001 }));
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(-5.5, 1.5, 5), V3(-4.2, 1.35, 3.6), V3(-1.8, 0.8, -0.6), V3(-2.2, 1.1, 0.4), k, look({ aperture: 0.0012, bloom: 0.5 })); blit();
  });
  // ── S14 · aerial: one pond dies, then ten, then hundreds ──
  const s14 = W('Okka', 6, 's') ? T.words.filter((w) => w.line === 6 && /^okka/i.test(w.w))[1].s - 0.06 : 0;
  add('S14', s14, 'aerial: ponds turn grey 1 → 10 → hundreds', (lt, d, t, blit) => {
    const t1 = s14 + 0.06, t10 = W('padi', 6), t100 = W('vandalu', 6);
    const order = (p) => Math.hypot(p.x + 1.5, p.z + 31);
    showDL({ t, tod: 'noon', tod2: 'storm', k: 0.6, tint: 'storm', rain: false, fogD: 0.0022, p0col: '#5A5A4A', sunAt: V3(0, 0, -60), ponds: (i, p) => { const r = order(p); let kk = 0; if (r < 3) kk = spring((t - t1) / 0.6); else if (r < 36) kk = spring((t - t10 - r / 120) / 0.6); else kk = spring((t - t100 - r / 220) / 0.7); return { level: 1, bund: 1, col: '#' + new THREE.Color('#3F6E5E').lerp(new THREE.Color('#7A7563'), clamp(kk)).getHexString() }; } });
    beat(t1, t10, t100);
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(-1.5, 22, -12), V3(-1.5, 95, 40), V3(-1.5, 0, -31), V3(-1.5, 0, -80), k, look({ aperture: 0, fov: 44 })); blit();
    counter(t < t10 ? '1' : t < t100 ? '10' : '100s', 'CHERUVULU', popIn(t, t1, 0.5), t < t10 ? 0 : t < t100 ? 1 : 2);
  });
  // ── S15 · next dawn: the farmer sits on the bund, thinking ──
  const s15 = W('Mari', 7) - 0.08;
  add('S15', s15, 'dawn after: farmer sits, ? pops on "nilabadindi"', (lt, d, t, blit) => {
    showDL({ t, tod: 'dawn', ponds: allPonds(() => ({ col: '#5E6152' })), p0col: '#5A5E50', sunAt: V3(0, 0, -4) }); beat(W('Mari', 7), W('Bhimavaram', 7), W('nilabadindi', 7));
    raju.show(true).at(-1.5, 0.05, 1.9).set({ mood: 'worried', blink: blink(t), armL: [30, 120], armR: [10, 30], look: [-0.3, -0.5], lean: 4 });
    pop(qBoard, popIn(t, W('nilabadindi', 7), 0.6)); qBoard.position.set(-0.4, 2.1, 1.8);
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(1.5, 1.0, 8.5), V3(0.2, 1.3, 6.2), V3(-1.4, 1.0, 1.4), V3(-1.2, 1.4, 1.4), k, look({ aperture: 0.0016 })); blit();
  });

  // ═════════════════════════ SET 2 · UNDER THE POND (vannamei) ═════════════════════════
  const UW = new THREE.Scene(); UW.background = new THREE.Color('#0D4652'); UW.fog = new THREE.FogExp2('#0E4F5C', 0.075);
  { const top = new THREE.DirectionalLight('#BFEFFF', 2.6); top.position.set(2, 10, 3); top.castShadow = true; top.shadow.mapSize.set(1024, 1024); Object.assign(top.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); UW.add(top, new THREE.HemisphereLight('#7FD8E8', '#2A3A2A', 1.0)); }
  const caust = WD.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8A7A5A'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,230,0.5)'; g.lineWidth = 3; for (let i = 0; i < 90; i++) { g.beginPath(); const x = rnd(i) * w, y = rnd(i + 50) * h; g.ellipse(x, y, 20 + rnd(i + 3) * 40, 14 + rnd(i + 4) * 30, rnd(i + 5) * 3, 0, 6.3); g.stroke(); } }, { repeat: [6, 6] });
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), std({ map: caust, roughness: 1, emissive: '#1A2A24' })); sand.receiveShadow = true; UW.add(sand);
  const shafts = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + rnd(i) * 1.5, 20), new THREE.MeshBasicMaterial({ map: WD.canvasTex(32, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(220,255,255,0.5)'); gr.addColorStop(1, 'rgba(220,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 256); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.35 })); m.position.set(-6 + i * 2, 8, -4 + rnd(i + 2) * 3); m.rotation.z = 0.25; UW.add(m); shafts.push(m); }
  const uwHero = WD.shrimpMesh('white', 1.4); UW.add(uwHero);
  const swarm = WD.shrimpSwarm('white', 90, 0.5); UW.add(swarm);
  const BN = 300, bpos = new Float32Array(BN * 3), bgeo = new THREE.BufferGeometry(); bgeo.setAttribute('position', new THREE.BufferAttribute(bpos, 3));
  const bubbles = new THREE.Points(bgeo, new THREE.PointsMaterial({ map: WD.canvasTex(64, 64, (g) => { g.strokeStyle = 'rgba(230,255,255,0.95)'; g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 24, 0, 6.3); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(24, 22, 6, 0, 6.3); g.fill(); }), size: 0.22, transparent: true, depthWrite: false })); bubbles.frustumCulled = false; UW.add(bubbles);
  const specks = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => [(rnd(i) - 0.5) * 20, rnd(i + 1) * 8, (rnd(i + 2) - 0.5) * 20]).flat(), 3)), new THREE.PointsMaterial({ color: '#CFEFEF', size: 0.03, transparent: true, opacity: 0.6 })); UW.add(specks);
  const lblVan = WD.board(['VANNAMEI', 'Pacific white shrimp'], { w: 2.2, h: 0.72, bg: '#F4F6F2', fg: '#0E4F5C', lit: true, sizes: [110, 54] }); UW.add(lblVan);
  const lblO2 = WD.board('O₂', { w: 0.8, h: 0.8, bg: 'rgba(0,0,0,0)', fg: '#E8FFFF', lit: true, radius: 0 }); UW.add(lblO2);
  const uwSet = (t, o = {}) => { caust.offset.set(Math.sin(t * 0.4) * 0.05, t * 0.02); shafts.forEach((s, i) => (s.material.opacity = 0.25 + 0.15 * Math.sin(t * 1.3 + i * 1.7))); specks.position.y = Math.sin(t * 0.3) * 0.2;
    const n = o.swarm ?? 0; swarm.userData.update((i) => { if (i >= n) return { x: 0, y: -10, z: 0, s: 0.001 }; const r = 2 + rnd(i) * 5, sp = (0.25 + rnd(i + 1) * 0.3) * (o.fast || 1), a = rnd(i + 2) * 6.3 + t * sp; return { x: Math.cos(a) * r, y: 0.5 + rnd(i + 3) * 2.5 + Math.sin(t * 2 + i) * 0.1, z: Math.sin(a) * r - 2, ry: -a - Math.PI / 2, s: (o.size || 1) * (0.7 + rnd(i + 4) * 0.5) }; });
    bubbles.visible = !!o.bub; if (o.bub) for (let i = 0; i < BN; i++) { const y = ((t * (1 + rnd(i) * 1.5) + rnd(i + 1) * 8) % 8); bpos.set([(rnd(i + 2) - 0.5) * 6 + Math.sin(t * 3 + i) * 0.1, y, -1 + (rnd(i + 3) - 0.5) * 4], i * 3); } bgeo.attributes.position.needsUpdate = true;
    lblVan.visible = false; lblO2.visible = false; };
  const uwShoot = (from, to, at, at2, k, o = {}) => shoot(UW, [], from, to, at, at2, k, { aperture: 0.0018, bloom: 0.35, exposure: 1.1, ...o });

  // ── S16 · 2009: a new shrimp swims in ──
  const s16 = W('Two', 7) - 0.08;
  add('S16', s16, '2009 stamp, vannamei swims into the light', (lt, d, t, blit) => {
    uwSet(t, { swarm: 0 }); beat(W('Two', 7), W('kotha', 7), W('royya', 7));
    const sw = eo(clamp((t - W('Two', 7)) / 2.2)); uwHero.position.set(lerp(-5, 0, sw), 1.6 + Math.sin(t * 2.2) * 0.08, -1); uwHero.rotation.set(0, 0.25 - (1 - sw) * 0.2, Math.sin(t * 6) * 0.04); uwHero.scale.setScalar(1.4);
    const k = softBack(lt / d);
    uwShoot(V3(1.2, 1.9, 5), V3(0.4, 1.7, 3.4), V3(-1, 1.6, -1), V3(0, 1.6, -1), k, { focusAt: uwHero.position }); blit();
    stamp('2009', 'KOTHA ROYYA', popIn(t, W('Two', 7), 0.6), '#9FE8F0');
  });
  // ── S17 · name card ──
  const s17 = W('Daani', 7) - 0.08;
  add('S17', s17, 'VANNAMEI label, hero turns', (lt, d, t, blit) => {
    uwSet(t, { swarm: 0 }); beat(W('Daani', 7), W('Vannamei', 7));
    uwHero.position.set(0, 1.6 + Math.sin(t * 2.2) * 0.08, -1); uwHero.rotation.set(0.1, 0.25 + softBack(lt / d) * 0.9, 0); uwHero.scale.setScalar(1.4 + 0.3 * popIn(t, W('Vannamei', 7), 0.6));
    pop(lblVan, popIn(t, W('Vannamei', 7) - 0.25, 0.6)); lblVan.position.set(0, 2.85, -1);
    const k = eio(lt / d);
    uwShoot(V3(0.8, 2.0, 5.6), V3(-0.4, 2.1, 4.8), V3(0, 2.0, -1), V3(0, 2.2, -1), k); blit();
  });
  // ── S18 · grows fast: DAY 1 → DAY 100 ──
  const s18 = W('Idi', 8) - 0.07;
  add('S18', s18, 'growth counter DAY 1→100, swarm speeds up', (lt, d, t, blit) => {
    const g = eio(clamp((t - W('fast', 8)) / (W('ready', 8) - W('fast', 8)))); beat(W('Idi', 8), W('fast', 8), W('vanda', 8), W('ammadaniki', 8), W('ready', 8));
    uwSet(t, { swarm: Math.round(10 + 80 * g), fast: 1 + g * 2.5, size: 0.4 + g * 0.8 });
    uwHero.position.set(0, 1.4, -0.5); uwHero.rotation.set(0, 0.9 + t * 0.4, 0); uwHero.scale.setScalar(0.45 + g * 1.2 + 0.15 * popIn(t, W('ready', 8), 0.5));
    const k = eio(lt / d);
    uwShoot(V3(0, 2.8, 6.5), V3(0.8, 2.2, 4.6), V3(0, 1.4, -0.5), V3(0, 1.5, -0.5), k, { aperture: 0.0012 }); blit();
    dayCounter(Math.max(1, Math.round(1 + 99 * g)), popIn(t, W('Idi', 8), 0.5), t > W('ready', 8) ? popIn(t, W('ready', 8), 0.5) : 0);
  });
  // ── S19 · oxygen ──
  const s19 = W('Kaani', 9) - 0.12;
  add('S19', s19, 'bubbles + O₂', (lt, d, t, blit) => {
    uwSet(t, { swarm: 60, bub: true, size: 1.1 }); beat(W('Kaani', 9), W('oxygen', 9), W('kavali', 9));
    uwHero.position.set(-0.6, 1.4, 0); uwHero.rotation.set(0, -0.4, 0.15); uwHero.scale.setScalar(1.5);
    pop(lblO2, popIn(t, W('oxygen', 9), 0.6) * (1 + 0.15 * popIn(t, W('kavali', 9), 0.5))); lblO2.position.set(1.1, 2.3 + Math.sin(t * 2) * 0.1, -0.5);
    const k = softBack(lt / d);
    uwShoot(V3(0.5, 1.2, 5.2), V3(0.3, 1.8, 3.6), V3(0, 1.5, -0.5), V3(0, 2.0, -0.5), k); blit();
  });

  // ── S20 · night: aerators churn, bulbs glow (back on the delta) ──
  const s20 = W('Anduke', 9) - 0.07;
  add('S20', s20, 'night beauty: aerators start on "machines", farmer checks feed tray', (lt, d, t, blit) => {
    const on = spring((t - W('machines', 9)) / 0.6) * 0.7 + 0.3;
    showDL({ t, tod: 'night', stars: 1, ponds: allPonds(() => ({ col: '#3F6E5E' })), aer: on, bulbs: popIn(t, W('raatri', 9), 0.5), sunAt: V3(0, 0, -4) });
    beat(W('Anduke', 9), W('raatri', 9), W('machines', 9), W('tirugutune', 9), W('untayi', 9));
    raju.show(true).at(4.5, 0.38, 1.6).set({ mood: 'proud', blink: blink(t), armL: [40, 60], armR: [70, 20], holdR: HOLD.torch, holdL: t > W('untayi', 9) ? HOLD.tray : null, look: [-0.5, 0.4] });
    const tp = V3(4.95, 1.3, 1.65), aim = V3(2.5, -0.1, -1.5); torch.position.copy(tp); torch.target.position.copy(aim); torch.intensity = 40; beam.visible = true; beam.position.copy(tp); beam.lookAt(aim); beam.material.opacity = 0.06;
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(-9, 2.6, 5), V3(-4, 1.8, 6.5), V3(-1, 0.3, -3), V3(2, 0.6, -2), k, look({ aperture: 0.0008, bloom: 0.45, bloomThreshold: 0.85 })); blit();
  });
  // ── S21 · dawn harvest: baskets of shrimp on the bund ──
  const s21 = W('Royyalu', 10) - 0.1;
  add('S21', s21, 'harvest at dawn: baskets pop on the bund', (lt, d, t, blit) => {
    showDL({ t, tod: 'dawn', ponds: allPonds(), sunAt: V3(0, 0, -4) }); beat(W('Royyalu', 10), W('ready', 10), W('ayyaka', 10));
    hw1.show(true).at(-3.8, 0.38, 1.6).set({ mood: 'happy', blink: blink(t), armL: [60, 70], armR: [60, 70], holdR: HOLD.basket });
    hw2.show(true).at(2.6, 0.38, 1.7).set({ mood: 'happy', blink: blink(t, 1), armL: [10, 10], armR: [30, 90] });
    raju.show(true).at(-0.6, 0.38, 1.5).set({ mood: 'laugh', blink: 0, armL: [130, 20], armR: [20, 30] });
    baskets.forEach((b, i) => { pop(b, popIn(t, W('Royyalu', 10) + i * 0.22, 0.6)); b.position.set(-2.6 + i * 1.2, 0.4, 1.95); });
    const k = softBack(lt / d);
    shoot(dl, dlPeople, V3(0.5, 1.4, 7.8), V3(-0.4, 1.3, 5.6), V3(-0.6, 0.9, 1.8), V3(-0.6, 1.1, 1.8), k, look({ aperture: 0.0016 })); blit();
  });
  // ── S22 · ice + truck to the factory ──
  const s22 = W('Ice', 10) - 0.08;
  add('S22', s22, 'ice crates pop, truck rolls in and drives off', (lt, d, t, blit) => {
    showDL({ t, tod: 'dawn', ponds: allPonds(), sunAt: V3(0, 0, 14) }); beat(W('Ice', 10), W('pettesi', 10), W('truck', 10), W('factory', 10));
    crates.forEach((c, i) => { pop(c, popIn(t, W('Ice', 10) + i * 0.12, 0.55)); c.position.set(-3.5 + i * 1.3, 0, 15.2); });
    truck.visible = true; const arr = W('truck', 10), x = t < arr + 0.9 ? lerp(-34, -1.5, softBack(clamp((t - arr + 0.6) / 1.5))) : lerp(-1.5, 30, eio(clamp((t - arr - 1.1) / 1.6)) ** 1.4);
    truck.position.set(x, 0, 19); truck.userData.roll(x);
    hw1.show(true).at(-4.6, 0, 15.7).set({ mood: 'happy', blink: blink(t), armL: [20, 10], armR: [100, 20] });
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(-12, 2.8, 31), V3(4, 3.6, 32.5), V3(-3, 1, 16), V3(4, 1.5, 18), k, look({ aperture: 0.0009 })); blit();
  });

  // ═════════════════════════ SET 3 · PROCESSING PLANT ═════════════════════════
  const PL = new THREE.Scene(); PL.background = new THREE.Color('#8A9CA2'); PL.fog = new THREE.Fog('#8A9CA2', 26, 70);
  { const pm = new THREE.PMREMGenerator(E.renderer); PL.environment = pm.fromScene(new (class extends THREE.Scene { constructor() { super(); this.background = new THREE.Color('#F4F8FA'); const l = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 2), new THREE.MeshBasicMaterial({ color: '#ffffff' })); l.position.y = 6; this.add(l); } })(), 0.04).texture; }
  const tilesT = WD.TEX.tiles.clone(); tilesT.needsUpdate = true; tilesT.wrapS = tilesT.wrapT = THREE.RepeatWrapping; tilesT.repeat.set(20, 3);
  const room = new THREE.Mesh(new THREE.BoxGeometry(48, 6, 18), std({ map: tilesT, color: '#93A8B0', roughness: 0.4, side: THREE.BackSide })); room.position.set(4, 3, -2); room.receiveShadow = true; PL.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 18).rotateX(-Math.PI / 2), std({ color: '#8FA7A0', roughness: 0.18, metalness: 0.1 })); floor.position.set(4, 0.01, -2); floor.receiveShadow = true; PL.add(floor);
  { const k = new THREE.DirectionalLight('#F4FAFF', 1.1); k.position.set(4, 10, 6); k.target.position.set(4, 0, 0); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -20, right: 20, top: 10, bottom: -10 }); PL.add(k, k.target, new THREE.HemisphereLight('#F4F8FF', '#8A9A9A', 0.55)); }
  for (let i = 0; i < 8; i++) { const tube = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.2), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); tube.position.set(-14 + i * 5, 5.9, 0); PL.add(tube); const pl = new THREE.PointLight('#EEF6FF', 6, 14, 1.5); pl.position.set(-14 + i * 5, 5.4, 0); PL.add(pl); }
  const steel = new THREE.MeshPhysicalMaterial({ color: '#C9D0D6', metalness: 0.9, roughness: 0.28 });
  const table = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 1.6), steel); table.position.set(-4, 0.92, 0); table.castShadow = table.receiveShadow = true; PL.add(table);
  for (let i = 0; i < 6; i++) for (const z of [-0.7, 0.7]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), steel); l.position.set(-14 + i * 4, 0.45, z); PL.add(l); }
  const pile = WD.shrimpSwarm('white', 420, 0.2); PL.add(pile);
  pile.userData.update((i) => { const c = Math.floor(i / 60), r = Math.sqrt(rnd(i)) * 0.65, a = rnd(i + 1) * 6.3; return { x: -13 + c * 3.2 + Math.cos(a) * r, y: 0.98 + (0.65 - r) * 0.5 * rnd(i + 2) + 0.02, z: Math.sin(a) * r * 0.7, ry: rnd(i + 3) * 6.3, rz: rnd(i + 4) * 0.8, rx: rnd(i + 5) * 0.6 }; });
  const workers = [[-11.5, 'w1'], [-8.3, 'w2'], [-5.1, 'w1'], [-1.9, 'w2'], [1.3, 'w1']].map(([x, k], i) => { const p = new Person(LOOKS[k], { height: 1.62 + rnd(i) * 0.1 }); p.at(x, 0, -1.25); PL.add(p.group); p.mat.color.set(TINT.inside); return p; });
  const freezer = new THREE.Group(); { const fr = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.2, 0.4), steel); fr.position.y = 2.1; freezer.add(fr); const door = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 0.2), new THREE.MeshPhysicalMaterial({ color: '#E6ECF0', metalness: 0.6, roughness: 0.3 })); door.geometry.translate(1.8, 0, 0); door.position.set(-1.8, 1.9, 0.25); freezer.add(door); freezer.userData.door = door;
    const sign = WD.board(['BLAST FREEZER', '-40°C'], { w: 2.4, h: 1.0, bg: '#1F5FA8', fg: '#FFFFFF', lit: true, sizes: [70, 120] }); sign.position.set(0, 4.3, 0.3); freezer.add(sign); }
  freezer.position.set(13, 0, -6.4); PL.add(freezer);
  const FRN = 400, frpos = new Float32Array(FRN * 3), frgeo = new THREE.BufferGeometry(); frgeo.setAttribute('position', new THREE.BufferAttribute(frpos, 3));
  const frost = new THREE.Points(frgeo, new THREE.PointsMaterial({ map: WD.TEX.dot, size: 0.3, transparent: true, opacity: 0.35, depthWrite: false, color: '#FFFFFF' })); frost.frustumCulled = false; PL.add(frost);
  const conveyor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.15, 1.2), std({ color: '#2E3A40', roughness: 0.5 })); conveyor.position.set(10, 0.85, 2.6); conveyor.receiveShadow = true; PL.add(conveyor);
  const cartT = WD.canvasTex(512, 256, (g) => { g.fillStyle = '#EFE8D8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#1F5FA8'; g.fillRect(0, 70, 512, 110); g.fillStyle = '#fff'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('FROZEN SHRIMP', 256, 140); g.fillStyle = '#C2502A'; g.font = '800 34px Inter'; g.fillText('PRODUCT OF INDIA · ANDHRA PRADESH', 256, 225); g.fillStyle = '#333'; g.font = '800 30px Inter'; g.fillText('VANNAMEI · 2 KG', 256, 45); });
  const cartM = [std({ color: '#E2D9C4' }), std({ color: '#E2D9C4' }), std({ color: '#E2D9C4' }), std({ color: '#E2D9C4' }), std({ map: cartT }), std({ map: cartT })];
  const cartons = []; for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.7), cartM); c.castShadow = true; PL.add(c); cartons.push(c); }
  const lblPL = ['CLEAN', 'FREEZE', 'PACK'].map((s, i) => { const b = WD.board(s, { w: 2.2, h: 0.7, bg: ['#2E8A5A', '#1F5FA8', '#C2502A'][i], fg: '#fff', lit: true }); PL.add(b); return b; });
  const hand = WD.shrimpMesh('white', 0.22); PL.add(hand);
  const s23 = W('Factory', 11) - 0.11;
  add('S23', s23, 'plant dolly: clean → freeze → pack', (lt, d, t, blit) => {
    const tc = W('clean', 11), tf = W('freeze', 11), tp = W('pack', 11); beat(W('Factory', 11), tc, tf, tp, W('chestaru', 11));
    workers.forEach((w, i) => w.set({ mood: i % 2 ? 'happy' : 'neutral', blink: blink(t, i), armL: [40 + Math.sin(t * 7 + i) * 8, 70], armR: [45 + Math.cos(t * 6 + i) * 10, 80], look: [0, 0.8] }));
    const hk = clamp((t - tc) / 0.7); hand.visible = hk > 0 && hk < 1; hand.position.set(-8.3 + 0.3, 1.0 + Math.sin(hk * Math.PI) * 0.8, -0.2 + hk * 0.3); hand.rotation.set(hk * 6, hk * 2, 0);
    const door = freezer.userData.door; door.rotation.y = -1.5 * softBack(clamp((t - tf + 0.2) / 0.8));
    for (let i = 0; i < FRN; i++) { const f = ((t - tf) * 0.8 + rnd(i)) % 1; frpos.set([13 + (rnd(i + 1) - 0.5) * 3.5 + f * (rnd(i + 2) - 0.5) * 4, 0.3 + rnd(i + 3) * 3.5 + f * 0.5, -6 + f * 3], i * 3); } frgeo.attributes.position.needsUpdate = true; frost.material.opacity = 0.18 * clamp((t - tf) * 2);
    cartons.forEach((c, i) => { const k = popIn(t, tp + i * 0.1 - 0.3, 0.5); c.visible = k > 0.01; c.scale.setScalar(Math.max(0.001, k)); c.position.set(14 + i * 1.2 - (t - tp) * 1.2, 1.18, 2.6); });
    lblPL.forEach((b, i) => { pop(b, popInOut(t, [tc, tf, tp][i] - 0.1, [tf, tp, 99][i] - 0.1, 0.5)); });
    lblPL[0].position.set(-8.6, 2.2, -1); lblPL[0].scale.multiplyScalar(0.6); lblPL[1].position.set(13, 5.0, -5.8); lblPL[2].position.set(15.5, 2.6, 2.6);
    const x = keys(t, [[s23, -12.5], [tc + 0.1, -9.0], [tf - 0.3, -7.5], [tf + 0.05, 11.5], [tp - 0.2, 12.5], [tp + 0.25, 15.5], [s23 + d, 16.5]]), kk = eio(lt / d);
    if (cam.fov !== 40) { cam.fov = 40; cam.updateProjectionMatrix(); }
    cam.position.set(x, lerp(2.1, 2.0, kk), t < tf - 0.1 ? 3.4 : 6.6); cam.lookAt(x + (t > tp - 0.2 ? 0.6 : 0.7), 1.4, t < tf - 0.1 ? -1.2 : t < tp - 0.2 ? -5 : 1.5); workers.forEach((w) => w.face(cam));
    E.render(PL, cam, { aperture: 0.001, bloom: 0.15, bloomThreshold: 0.95, exposure: 0.72, focus: 6 }); blit();
  });

  // ═════════════════════════ SET 4 · VIZAG PORT (sunset) ═════════════════════════
  const PT = WD.outdoor(E, { shadowBox: 80, presets: ['sunset'] }), pt = PT.scene;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), WD.waterMat('#1E3A4E', { normal: 0.25 })); sea.position.y = -1.5; pt.add(sea);
  const quay = new THREE.Mesh(new THREE.BoxGeometry(260, 3, 60), std({ map: (() => { const t = WD.TEX.concrete.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(20, 5); return t; })(), roughness: 0.9 })); quay.position.set(0, -0.0 - 1.5, -30); quay.receiveShadow = true; pt.add(quay);
  const stacks = WD.containers(260); pt.add(stacks);
  stacks.userData.update((i) => { if (i >= 240) return null; const col = i % 20, row = Math.floor(i / 20) % 3, lv = Math.floor(i / 60); if (lv > 1 + (col % 3)) return null; return { x: -100 + col * 7.5, y: 1.3 + lv * 2.62, z: -42 - row * 3, ry: 0 }; });
  const cranes = [-20, 10, 40].map((x, i) => { const c = WD.crane(i === 1 ? '#C8452E' : '#D8D4CC'); c.position.set(x, 0, -6); pt.add(c); return c; });
  const shipG = WD.ship(); shipG.position.set(10, 0, 18); pt.add(shipG);
  const onShip = WD.containers(120); shipG.add(onShip); onShip.userData.update((i) => ({ x: -40 + (i % 12) * 6.4, y: 8.3 + Math.floor(i / 36) * 2.62, z: -7.5 + (Math.floor(i / 12) % 3) * 2.6 + 2.5, ry: 0 }));
  const lift = WD.oneContainer('#2F6FA8', 'GODAVARI'); pt.add(lift);
  const portSign = WD.board(['VISAKHAPATNAM PORT', 'VIZAG'], { w: 26, h: 6, bg: '#0E2A44', fg: '#FFFFFF', lit: true, sizes: [190, 130] }); portSign.position.set(10, 20, -54); portSign.rotation.y = Math.PI; pt.add(portSign);
  // route arcs to the world
  const routes = [['USA', V3(-260, 0, 520), '#FF9A4A'], ['CHINA', V3(320, 0, 420), '#FFD43B'], ['EUROPE', V3(-480, 0, 260), '#7FD0FF']].map(([name, end, col]) => {
    const st = V3(10, 6, 30), mid = st.clone().lerp(end, 0.5).add(V3(0, 120, 0)), curve = new THREE.QuadraticBezierCurve3(st, mid, end);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 1.6, 8), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); pt.add(tube);
    const lab = WD.board(name, { w: 120, h: 38, bg: col, fg: '#1A1A1A', lit: true, radius: 60 }); lab.position.copy(curve.getPoint(0.8)).add(V3(0, 40, 0)); lab.rotation.y = Math.PI; pt.add(lab);
    return { tube, lab, n: tube.geometry.index.count };
  });
  // export "bar chart" built from container stacks on the quay
  const bars = WD.containers(40); pt.add(bars);
  const BAR = [['SHRIMP', 10, '#C2502A'], ['FISH', 2, '#2F6FA8'], ['SQUID', 1, '#7A2E3E'], ['OTHERS', 3, '#8A8F96']];
  const barLbl = BAR.map(([n], i) => { const b = WD.board(n, { w: 6.5, h: 2.0, bg: '#FFFFFF', fg: '#14202A', lit: true }); pt.add(b); return b; });
  const chartTitle = WD.board(['INDIA SEAFOOD EXPORTS', 'by value'], { w: 30, h: 5.5, bg: '#0E2A44', fg: '#FFFFFF', lit: true, sizes: [170, 100] }); pt.add(chartTitle);
  const twoThirds = WD.board('~2/3', { w: 12, h: 5, bg: '#FFD43B', fg: '#14202A', lit: true, radius: 80 }); pt.add(twoThirds);
  const apBoard = WD.board(['ANDHRA PRADESH', 'No.1 SHRIMP STATE'], { w: 26, h: 7, bg: '#C2502A', fg: '#FFFFFF', lit: true, sizes: [180, 140] }); pt.add(apBoard);
  const portAt = (t, o = {}) => { WD.animWater(t); PT.focusAt.copy(o.sunAt || V3(0, 0, 0)); PT.setTOD('sunset'); pt.fog.density = 0.0012; routes.forEach((r) => { r.tube.visible = false; r.lab.visible = false; });
    bars.visible = false; barLbl.forEach((b) => (b.visible = false)); chartTitle.visible = twoThirds.visible = apBoard.visible = false; lift.visible = false; shipG.position.x = 10; shipG.visible = !o.noShip; cranes.forEach((c) => (c.visible = !o.noShip)); };
  const plook = (o = {}) => ({ exposure: PT.look.exposure, bloom: 0.35, aperture: 0, ...o });

  // ── S24 · cartons into a container, doors shut ──
  const contDoor = []; { WD.textures(); const cm = std({ color: '#2F6FA8', map: (() => { const t = WD.TEX.corr.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 1); return t; })(), roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide });
    const box = new THREE.Group(); [[0, 2.55, 0, 2.44, 0.05, 6], [0, 0.05, 0, 2.44, 0.1, 6], [-1.2, 1.3, 0, 0.05, 2.6, 6], [1.2, 1.3, 0, 0.05, 2.6, 6], [0, 1.3, -3, 2.44, 2.6, 0.05]].forEach(([x, y, z, w, h, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cm); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; box.add(m); });
    const inLight = new THREE.PointLight('#FFE2B0', 6, 8, 1.5); inLight.position.set(0, 2.2, 1); box.add(inLight);
    const side = WD.board('GODAVARI AQUA', { w: 4.6, h: 0.8, bg: 'rgba(0,0,0,0)', fg: '#FFFFFF' }); side.rotation.y = -Math.PI / 2; side.position.set(-1.24, 1.0, 0); box.add(side);
    box.position.set(70, 0, -30); pt.add(box);
    for (const s of [-1, 1]) { const dr = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.5, 0.06), std({ color: '#2A62A0', metalness: 0.3, roughness: 0.5 })); dr.geometry.translate(s * 0.61, 0, 0); dr.position.set(70 + s * 1.22, 1.3, -27); pt.add(dr); contDoor.push(dr); } }
  const inner = []; for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.6), cartM); c.castShadow = true; pt.add(c); inner.push(c); }
  const dockHand = new Person(LOOKS.yuva, { height: 1.72 }); pt.add(dockHand.group); dockHand.mat.color.set(TINT.sunset);
  add('S24', W('Aa', 12) - 0.1, 'cartons stack into the container, doors swing shut', (lt, d, t, blit) => {
    portAt(t, { sunAt: V3(70, 0, -28) }); beat(W('Aa', 12), W('boxes', 12), W('ekkadiki', 12), W('veltayi', 12));
    inner.forEach((c, i) => { const k = popIn(t, W('Aa', 12) + i * 0.07, 0.45); c.visible = k > 0.01; c.scale.setScalar(Math.max(0.001, k)); c.position.set(70 + ((i % 3) - 1) * 0.82, 0.22 + Math.floor(i / 6) * 0.46, -27.8 - (Math.floor(i / 3) % 2) * 0.62); });
    const dk = softBack(clamp((t - W('veltayi', 12)) / 0.55)); contDoor[0].rotation.y = lerp(-1.9, 0, dk); contDoor[1].rotation.y = lerp(1.9, 0, dk);
    dockHand.at(71.9, 0, -25.6).set({ mood: t > W('veltayi', 12) ? 'proud' : 'happy', blink: blink(t), armL: [20, 10], armR: t > W('ekkadiki', 12) ? [100, 30] : [20, 20] });
    const k = eio(lt / d);
    shoot(pt, [dockHand], V3(66.5, 2.6, -16.5), V3(68.6, 2.0, -19.5), V3(70.4, 1.2, -28), V3(70.4, 1.3, -27.5), k, plook({ aperture: 0.0015 })); blit();
  });
  // ── S25 · crane loads the ship, routes fly to USA + CHINA ──
  add('S25', W('Vizag', 12) - 0.06, 'port aerial, crane drops container, route arcs on USA / CHINA', (lt, d, t, blit) => {
    portAt(t, { sunAt: V3(10, 0, 0) }); beat(W('Vizag', 12), W('ship', 12), W('America', 12), W('China', 12));
    lift.visible = true; const ck = softBack(clamp((t - W('Vizag', 12)) / 1.0)); cranes[1].userData.hook(lerp(-2, 24, ck), lerp(4, 26, ck)); shipG.position.x = 10 + 18 * eio(clamp((t - W('ship', 12)) / 3)) ** 2;
    lift.position.set(ck > 0.999 ? shipG.position.x : 10, 35.5 - lerp(4, 26, ck) - 1.5, -6 + lerp(-2, 24, ck));
    [W('America', 12), W('China', 12), W('China', 12) + 0.3].forEach((ts, i) => { const r = routes[i], k = clamp((t - ts) / 0.8); r.tube.visible = k > 0; r.tube.geometry.setDrawRange(0, Math.floor(eo(k) * r.n / 3) * 3); pop(r.lab, popIn(t, ts + 0.45, 0.6)); });
    const k = eio(lt / d);
    shoot(pt, [], V3(-45, 24, -55), V3(-40, 48, -110), V3(10, 14, 5), V3(-20, 30, 160), k, plook({ fov: 50 })); blit();
  });
  // ── S26 · seafood exports by value: SHRIMP towers over the rest ──
  add('S26', W('Ippudu', 13) - 0.1, 'container bar chart: shrimp ~2/3 of export value', (lt, d, t, blit) => {
    portAt(t, { sunAt: V3(-36, 0, -30), noShip: true }); beat(W('Ippudu', 13), W('seafood', 13), W('ekkuva', 13), W('dabbulu', 13), W('royyale', 13));
    bars.visible = true; let n = 0; const order = [1, 2, 3, 0];
    BAR.forEach(([name, h], bi) => { const t0 = bi === 0 ? W('royyale', 13) - 0.8 : W('seafood', 13) + order.indexOf(bi) * 0.25 - 0.75; for (let lv = 0; lv < h; lv++) { const k = popIn(t, t0 + lv * 0.08, 0.45); const idx = n++; bars.userData.color(idx, BAR[bi][2]); bars.setMatrixAt(idx, new THREE.Matrix4().compose(V3(-48 + bi * 8, 1.3 + lv * 2.62 + (1 - Math.min(1, k)) * 6, -28), new THREE.Quaternion(), V3(1, 1, 1).multiplyScalar(Math.max(0.001, Math.min(k, 1.15))))); }
      pop(barLbl[bi], popIn(t, t0 + 0.2, 0.5)); barLbl[bi].position.set(-48 + bi * 8, 0.3 + h * 2.62 * Math.min(1, clamp((t - t0) / (h * 0.08 + 0.3))) + 2.2, -24.6); });
    for (; n < 40; n++) bars.setMatrixAt(n, new THREE.Matrix4().makeScale(0, 0, 0)); bars.instanceMatrix.needsUpdate = true;
    pop(chartTitle, popIn(t, W('India', 13), 0.6)); chartTitle.position.set(-36, 38, -34);
    pop(twoThirds, popIn(t, W('royyale', 13) + 0.1, 0.5)); twoThirds.position.set(-36, 28, -26);
    const k = eio(lt / d);
    shoot(pt, [], V3(-34, 13, 40), V3(-37, 18, 32), V3(-36, 14, -28), V3(-36, 18, -28), k, plook({ fov: 55 })); blit();
  });
  // ── S27 · most of it from Andhra ──
  add('S27', W('Andulo', 13) - 0.1, 'ANDHRA PRADESH No.1 board rises behind shrimp stack', (lt, d, t, blit) => {
    portAt(t, { sunAt: V3(-36, 0, -30), noShip: true }); beat(W('Andulo', 13), W('Andhra', 13), W('nunchi', 13));
    bars.visible = true; let n = 0; BAR.forEach(([, h, col], bi) => { for (let lv = 0; lv < h; lv++) { const idx = n++; bars.userData.color(idx, col); bars.setMatrixAt(idx, new THREE.Matrix4().compose(V3(-48 + bi * 8, 1.3 + lv * 2.62, -28), new THREE.Quaternion(), V3(1, 1, 1))); } barLbl[bi].visible = true; barLbl[bi].position.set(-48 + bi * 8, h * 2.62 + 2.5, -24.6); barLbl[bi].scale.setScalar(1); });
    for (; n < 40; n++) bars.setMatrixAt(n, new THREE.Matrix4().makeScale(0, 0, 0)); bars.instanceMatrix.needsUpdate = true;
    pop(apBoard, popIn(t, W('Andhra', 13) - 0.1, 0.7)); apBoard.position.set(-38, 37 + 2 * softBack(clamp((t - W('Andhra', 13)) / 0.8)), -34);
    pop(twoThirds, 1); twoThirds.position.set(-36, 28, -26);
    const k = softBack(lt / d);
    shoot(pt, [], V3(-40, 16, 30), V3(-44, 22, 20), V3(-42, 20, -28), V3(-42, 25, -30), k, plook({ fov: 55 })); blit();
  });

  // ── S28 · the people who laughed now come for work ──
  const crackBubble = WD.board(['"Pichhi pani"'], { w: 3.2, h: 1.0, bg: '#FFFFFF', fg: '#2A1A10', lit: true, radius: 60 }); dl.add(crackBubble);
  add('S28', W('Appudu', 14) - 0.1, 'villagers walk to the AQUA FARM gate, farmer proud', (lt, d, t, blit) => {
    showDL({ t, tod: 'noon', ponds: allPonds(), gate: true, sunAt: V3(9, 0, 4) }); beat(W('Appudu', 14), W('pichhi', 14), W('ippudu', 14), W('pani', 14), W('vastunnaru', 14));
    crackBubble.visible = true; const ck = popInOut(t, W('pichhi', 14) - 0.1, W('ippudu', 14), 0.5); crackBubble.scale.setScalar(Math.max(0.001, ck)); crackBubble.rotation.z = t > W('ippudu', 14) ? (t - W('ippudu', 14)) * 4 : 0; crackBubble.position.set(5.5, 2.9, 6.2);
    const wk = clamp((t - W('ippudu', 14) + 0.2) / 2.2), ph = t * 7.5;
    [[old, 0], [amma, 1], [yuva, 2]].forEach(([p, i]) => p.show(true).at(lerp(1.0, 7.6, eio(wk)) - i * 1.4, 0, 6.7 + i * 0.25).set({ mood: t > W('ippudu', 14) ? 'happy' : 'sad', blink: blink(t, i), walk: wk > 0 && wk < 1 ? ph + i : null, armL: [12 + Math.sin(ph + i) * 10, 10], armR: [12 - Math.sin(ph + i) * 10, 10] }));
    raju.show(true).at(9.0, 0, 5.9).set({ mood: 'proud', blink: blink(t), armL: [35, 120], armR: [35, 120], look: [-0.7, 0] });
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(14.2, 1.9, 15.2), V3(13.2, 1.8, 13.8), V3(6.0, 1.2, 6.5), V3(7.4, 1.25, 6.2), k, look({ aperture: 0.0008, fov: 44 })); blit();
  });

  // ═════════════════════════ SET 5 · A DINER IN AMERICA ═════════════════════════
  const DN = new THREE.Scene(); DN.background = new THREE.Color('#1A1012');
  { const pm = new THREE.PMREMGenerator(E.renderer); const rs = new THREE.Scene(); rs.background = new THREE.Color('#3A2A22'); DN.environment = pm.fromScene(rs, 0.02).texture; }
  const dnWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), std({ color: '#7A2E2A', roughness: 0.8 })); dnWall.position.set(0, 4, -3); DN.add(dnWall);
  const city = WD.canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B1430'); gr.addColorStop(1, '#2A2A50'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const bw = 30 + rnd(i) * 60, bh = 120 + rnd(i + 1) * 320, x = rnd(i + 2) * w; g.fillStyle = '#141A2E'; g.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 10; y < h; y += 18) for (let xx = x + 6; xx < x + bw - 6; xx += 12) if (rnd(xx * 3 + y) > 0.55) { g.fillStyle = rnd(xx + y) > 0.5 ? '#FFD890' : '#CFE4FF'; g.fillRect(xx, y, 5, 8); } } });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ map: city, toneMapped: false })); win.position.set(-1.5, 2.6, -2.98); DN.add(win);
  const neon = WD.board('DINER', { w: 2.6, h: 0.8, bg: 'rgba(0,0,0,0)', fg: '#FF4A6A', lit: true }); neon.position.set(-1.5, 3.85, -2.9); DN.add(neon);
  const usa = WD.board('NEW JERSEY · USA', { w: 2.4, h: 0.35, bg: '#F2E6C8', fg: '#7A2E2A', lit: true }); usa.position.set(2.4, 3.0, -2.95); DN.add(usa);
  { const l = new THREE.PointLight('#FFC890', 30, 12, 1.5); l.position.set(0.5, 3.2, 1.5); DN.add(l); const n = new THREE.PointLight('#FF4A6A', 10, 6, 2); n.position.set(-1.5, 3.6, -2.2); DN.add(n); DN.add(new THREE.HemisphereLight('#FFD8B0', '#2A1A14', 0.6));
    const k = new THREE.DirectionalLight('#FFE0C0', 1.2); k.position.set(2, 5, 4); k.castShadow = true; DN.add(k); }
  const dTable = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.4), new THREE.MeshPhysicalMaterial({ color: '#D8D0C0', roughness: 0.3, clearcoat: 0.6 })); dTable.position.set(0, 0.86, 0.3); dTable.castShadow = dTable.receiveShadow = true; DN.add(dTable);
  const dFloor = new THREE.Mesh(new THREE.PlaneGeometry(20, 10).rotateX(-Math.PI / 2), std({ map: WD.canvasTex(256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#F0ECE4' : '#1A1A1A'; g.fillRect(x * 32, y * 32, 32, 32); } }, { repeat: [10, 5] }), roughness: 0.3 })); DN.add(dFloor);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.04, 40), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.15, clearcoat: 1 })); plate.position.set(0.1, 0.92, 0.55); plate.receiveShadow = true; DN.add(plate);
  const cooked = WD.shrimpSwarm('cooked', 9, 0.16); DN.add(cooked); cooked.userData.update((i) => { const a = (i / 9) * 6.3; return { x: 0.1 + Math.cos(a) * 0.17, y: 0.97, z: 0.55 + Math.sin(a) * 0.17, ry: -a, rx: 0 }; });
  const lemon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8, 0, Math.PI), std({ color: '#F2D23A', roughness: 0.5 })); lemon.position.set(0.1, 0.96, 0.55); DN.add(lemon);
  const forkShrimp = WD.shrimpMesh('cooked', 0.16); DN.add(forkShrimp);
  const yank = new Person(LOOKS.yank, { height: 1.75 }); yank.at(0.1, 0, -0.55); DN.add(yank.group); yank.mat.color.set(TINT.diner);
  add('S29', W('So', 15) - 0.1, 'US diner: a customer eats shrimp', (lt, d, t, blit) => {
    beat(W('So', 15), W('America', 15), W('royyalu', 15), W('tinte', 15));
    const bite = clamp((t - W('royyalu', 15)) / 0.5);
    yank.set({ mood: t > W('tinte', 15) + 0.2 ? 'happy' : 'neutral', blink: blink(t), talk: t > W('tinte', 15) + 0.2 ? Math.abs(Math.sin(t * 9)) * 0.6 : 0, armL: [12, 35], armR: [lerp(18, 55, eio(bite)), lerp(40, 110, eio(bite))], holdR: t > W('royyalu', 15) - 0.3 ? HOLD.fork : null, look: [0, 0.6] });
    neon.userData.mat.opacity = 0.85 + 0.15 * Math.sin(t * 20);
    forkShrimp.visible = false;
    const k = softBack(lt / d);
    shoot(DN, [yank], V3(1.6, 1.6, 3.4), V3(0.5, 1.45, 2.4), V3(0, 1.3, 0), V3(0.05, 1.2, 0.3), k, { aperture: 0.0018, bloom: 0.5, exposure: 1.0 }); blit();
  });
  // ── S30 · callback: back to the Godavari field at dawn ──
  add('S30', W('Godavari', 15) - 0.1, 'callback: dawn pond, farmer waves, GODAVARI TO THE WORLD', (lt, d, t, blit) => {
    showDL({ t, tod: 'dawn', ponds: allPonds(), sunAt: V3(0, 0, -4) }); beat(W('Godavari', 15), W('polam', 15), W('vachhinavi', 15), W('kaavachhu', 15));
    raju.show(true).at(-1, 0.38, 1.6).set({ mood: 'happy', blink: blink(t), armL: [10, 10], armR: [150 + Math.sin(t * 9) * 15, 20], look: [0, -0.2] });
    pop(fin, popIn(t, W('polam', 15), 0.8)); fin.position.set(0, 3.7, -6);
    const k = eio(lt / d);
    shoot(dl, dlPeople, V3(-1.2, 1.5, 5.0), V3(-1.0, 3.6, 10.5), V3(-1, 1.4, 1.6), V3(-0.5, 3.0, -4), k, look({ aperture: 0.0008 })); blit();
  }, 'flash');

  // ───────── 2D overlays ─────────
  function stamp(big, small, k, col) {
    if (k <= 0.001) return; ctx.save(); ctx.translate(540, 330); ctx.rotate(-0.06); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(10,14,18,0.78)'; ctx.beginPath(); ctx.roundRect(-250, -110, 500, 220, 30); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = col; ctx.font = '900 140px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(big, 0, -18);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 44px Inter'; ctx.fillText(small, 0, 72); ctx.restore();
  }
  function counter(num, label, k, step) {
    if (k <= 0.001) return; ctx.save(); ctx.translate(540, 340); ctx.scale(k, k); const pulse = 1;
    ctx.fillStyle = 'rgba(20,10,8,0.8)'; ctx.beginPath(); ctx.roundRect(-230, -120, 460, 240, 36); ctx.fill(); ctx.strokeStyle = '#FF5A48'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#FF5A48'; ctx.font = `900 ${150 * pulse}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(num, 0, -20); ctx.fillStyle = '#fff'; ctx.font = '800 46px Inter'; ctx.fillText(label, 0, 78); ctx.restore();
  }
  function dayCounter(n, k, done) {
    if (k <= 0.001) return; ctx.save(); ctx.translate(540, 320); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(6,30,36,0.78)'; ctx.beginPath(); ctx.roundRect(-260, -110, 520, 220, 36); ctx.fill(); ctx.strokeStyle = '#9FE8F0'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#9FE8F0'; ctx.font = '800 50px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAY', 0, -60); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 130px Inter'; ctx.fillText(String(n), 0, 30);
    if (done > 0) { ctx.save(); ctx.translate(200, -90); ctx.scale(done, done); ctx.rotate(0.2); ctx.fillStyle = '#2E9A5A'; ctx.beginPath(); ctx.roundRect(-120, -40, 240, 80, 20); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 50px Inter'; ctx.fillText('READY', 0, 4); ctx.restore(); }
    ctx.restore();
  }

  // beats (every shot start counts as a beat) for the 2-second rule check
  S.forEach((s) => BEATS.add(+s.at.toFixed(2))); window.OP._beats = () => [...BEATS].sort((a, b) => a - b);
  window.OP.ray = () => { const { scene, cam } = window.__last, rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(0, 0), cam); const h = rc.intersectObjects(scene.children, true).filter((x) => x.object.visible)[0];
    return { cam: cam.position.toArray().map((v) => +v.toFixed(2)), hit: h ? { d: +h.distance.toFixed(2), type: h.object.geometry.type, params: h.object.geometry.parameters, inst: h.instanceId, parent: h.object.parent?.type, pos: h.point.toArray().map((v) => +v.toFixed(2)) } : null }; };
  return { shots: S, cues: CUES };
}
