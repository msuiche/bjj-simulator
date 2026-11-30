import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Fighter, Rig } from './fighter.js';
import { TECHS } from './techniques.js';
import { Contacts } from './contacts.js';
import { POSES, POSITION_IDS, VIA_IDS, rigFor } from './poses.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { buildStage } from './stage.js';
import { createPost } from './post.js';
import { sound as sfx } from './audio.js';
import { softDot } from './textures.js';
import { loadFaceAsset } from './faceAsset.js';
import { MotionFx } from './fx.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio, 1.5);
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0907);

const HOME = { pos: new THREE.Vector3(3.45, 1.3, 1.35), target: new THREE.Vector3(0, 0.75, 0), fov: 36 };
const camera = new THREE.PerspectiveCamera(HOME.fov, 1, 0.1, 40);
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 1.5;
controls.maxDistance = 6;
controls.maxPolarAngle = Math.PI * 0.485;

// ----- stage and image-based lighting -----
const stage = buildStage();
scene.add(stage.group);
{
  // Capture the empty hall from chest height as the environment map, so
  // reflections and ambient light come from the room itself.
  const pmrem = new THREE.PMREMGenerator(renderer);
  stage.group.position.y = -1.3;
  stage.group.updateMatrixWorld(true);
  scene.environment = pmrem.fromScene(scene, 0.02, 0.1, 40).texture;
  scene.environmentIntensity = 0.55;
  stage.group.position.y = 0;
  stage.group.updateMatrixWorld(true);
  pmrem.dispose();
}

// ----- fighters -----
// The face is a CC0 asset; if it cannot be loaded the fighters fall back to a drawn face.
const faceAsset = await loadFaceAsset().catch((err) => {
  console.warn('Face asset unavailable, using the drawn face.', err);
  return null;
});
const fighters = [
  // The protagonist: spiky dark hair, amber eyes, red headband
  new Fighter({
    gi: 0xf4f1ea, belt: 'blue', skin: 0xf0c4a0, hair: 0x23222f, hairStyle: 'spiky', headband: 0xc22a2a, accent: 0xc22a2a,
    face: faceAsset, tint: 0xfff6ee,
    eyes: { iris: '#c9742a', irisDark: '#5a2408', irisLight: '#ffc46a' },
  }),
  // The rival: swept silver hair, sharp ice-blue eyes
  new Fighter({
    gi: 0x2350c4, belt: 'white', skin: 0xc98f66, hair: 0xd9deea, hairStyle: 'swept', accent: 0xe2a11c,
    face: faceAsset, tint: 0xd6a888,
    eyes: { iris: '#3f8fd6', irisDark: '#12305e', irisLight: '#a8e0ff', eyeH: 0.03, slant: 0.14, browW: 0.0056 },
  }),
];
for (const f of fighters) scene.add(f.group);
const contacts = new Contacts(fighters);

// One simulation step for both fighters: pose, resolve contacts, rebuild meshes.
function stepFighters(dt, time, instant = false) {
  for (const f of fighters) f.update(dt, time);
  contacts.resolve(dt, instant);
  for (const f of fighters) f.commit(dt);
}

// ----- dust kicked up off the mat -----
const puffTex = softDot();
const puffs = [];
const noAO = [...stage.noAO];
for (const f of fighters) noAO.push(...f.body.outlines);
for (let i = 0; i < 36; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xe6d6b0, transparent: true, opacity: 0, depthWrite: false }));
  s.visible = false;
  scene.add(s);
  noAO.push(s);
  puffs.push({ s, vel: new THREE.Vector3(), life: 0, max: 1 });
}
const motion = new MotionFx(scene, fighters, [0xfff0d0, 0x9cc0ff]);
noAO.push(...motion.meshes);

// Coloured floor rings and screen-space name tags, so it is always clear who is who
const rings = [0xfff0c8, 0x4f7fe8].map((color) => {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.56, 56),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, depthWrite: false, fog: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.006;
  m.visible = false;
  scene.add(m);
  noAO.push(m);
  return m;
});
const tagPos = [new THREE.Vector3(), new THREE.Vector3()];
function updateMarkers() {
  const playing = game.mode !== 'demo';
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  for (let i = 0; i < 2; i++) {
    const P = fighters[i].j.P;
    rings[i].visible = playing && ui.view.rings;
    rings[i].position.set(P.x, 0.006 + i * 0.001, P.z);
    const v = tagPos[i].copy(fighters[i].j.head);
    v.y += 0.27;
    v.project(camera);
    v.set((v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z);
  }
  // keep the two tags from sitting on top of each other
  const [a, b] = tagPos;
  if (Math.abs(a.x - b.x) < 96 && Math.abs(a.y - b.y) < 40) {
    const upper = a.y <= b.y ? a : b;
    const lower = upper === a ? b : a;
    upper.y = lower.y - 40;
  }
  for (let i = 0; i < 2; i++) ui.setTag(i, tagPos[i].x, tagPos[i].y, playing && ui.view.tags && tagPos[i].z < 1);
}

function burst(x, z, n, power) {
  let made = 0;
  for (const p of puffs) {
    if (p.life > 0) continue;
    const a = Math.random() * Math.PI * 2;
    const sp = power * (0.5 + Math.random());
    p.s.position.set(x + Math.cos(a) * 0.25, 0.04 + Math.random() * 0.05, z + Math.sin(a) * 0.25);
    p.vel.set(Math.cos(a) * sp, 0.12 + Math.random() * 0.25, Math.sin(a) * sp);
    p.max = p.life = 0.7 + Math.random() * 0.6;
    p.s.visible = true;
    if (++made >= n) break;
  }
}
function updatePuffs(dt) {
  for (const p of puffs) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.s.visible = false;
      continue;
    }
    const k = 1 - p.life / p.max;
    p.s.position.addScaledVector(p.vel, dt);
    p.vel.multiplyScalar(Math.exp(-3.2 * dt));
    p.s.scale.setScalar(0.12 + k * 0.55);
    p.s.material.opacity = 0.2 * (1 - k) * Math.min(1, k * 8);
  }
}

// ----- game, UI, sound -----
const game = new Game(fighters);
export const ui = new UI(game);

const post = params.has('nofx') ? null : createPost(renderer, scene, camera, noAO);

function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Keep both fighters in frame on a narrow mat.
  camera.zoom = Math.min(1, camera.aspect / 0.92);
  camera.updateProjectionMatrix();
  if (post) post.setSize(w, h, pixelRatio);
}
new ResizeObserver(resize).observe(canvas);
resize();

// Step quality down if the machine cannot hold a smooth frame rate.
const perf = { acc: 0, frames: 0, level: 0, settle: 3 };
function watchPerf(realDt) {
  if (!post || document.hidden) return;
  if (perf.settle > 0) {
    perf.settle -= realDt;
    return;
  }
  perf.acc += realDt;
  perf.frames++;
  if (perf.acc < 2.5) return;
  const fps = perf.frames / perf.acc;
  perf.acc = 0;
  perf.frames = 0;
  if (fps > 42 || perf.level >= 2) return;
  perf.level++;
  perf.settle = 2;
  if (perf.level === 1 && pixelRatio > 1) {
    pixelRatio = 1;
    renderer.setPixelRatio(1);
    resize();
  } else {
    perf.level = 2;
    post.gtao.enabled = false;
  }
}

// ----- camera direction -----
const director = { shake: 0, slow: 0, hitstop: 0, lastInput: -100, fov: HOME.fov, off: new THREE.Vector3() };
// Camera presets from the View menu: jump to a framing, then orbit freely from there.
const CAMERAS = { side: [3.6, 1.15, 0.2], corner: [2.7, 1.5, 2.7], top: [0.5, 4.4, 0.9] };
ui.onCamera = (name) => {
  const o = CAMERAS[name];
  if (!o) return;
  camera.position.copy(controls.target).add(new THREE.Vector3(o[0], o[1], o[2]));
  director.lastInput = performance.now() / 1000;
};
controls.addEventListener('start', () => {
  director.lastInput = performance.now() / 1000;
});
ui.onReview = () => contacts.reset();
ui.onStart = () => {
  sfx.unlock();
  controls.target.copy(HOME.target);
  camera.position.copy(HOME.pos);
  director.off.set(0, 0, 0);
  director.lastInput = performance.now() / 1000;
  director.slow = 0;
  director.fov = HOME.fov;
};

function handleFx() {
  for (const e of game.fx) {
    switch (e.type) {
      case 'attempt':
        sfx.whoosh();
        break;
      case 'fail':
        sfx.knock();
        director.shake = Math.max(director.shake, 0.15);
        break;
      case 'land': {
        if (e.standing) break;
        const p = fighters[e.bottom].j.P;
        if (e.big) {
          burst(p.x, p.z, 14, 1.3);
          motion.shock(p.x, p.z, game.mode === 'demo' ? 0.6 : 1);
          if (game.mode !== 'demo') director.hitstop = 0.07;
          sfx.thud(1);
          director.shake = Math.max(director.shake, game.mode === 'demo' ? 0.2 : 0.55);
        } else {
          burst(p.x, p.z, 4, 0.6);
          sfx.thud(0.35);
        }
        break;
      }
      case 'points':
        sfx.bell();
        break;
      case 'press':
        sfx.tick();
        break;
      case 'tap':
        sfx.slap();
        setTimeout(() => sfx.slap(), 130);
        setTimeout(() => sfx.slap(), 260);
        if (e.spar) {
          director.slow = 1.6;
          director.fov = 27;
        }
        break;
      case 'end':
        sfx.buzzer();
        break;
      default:
        break;
    }
  }
  game.fx.length = 0;
}

// ----- debug sheets -----
// ?sheet=<azimuth>&el=<elevation>&dist=<m>&only=a,b&cols=n&swap=1   static poses
// ?story=<technique ids>&sheet=<azimuth>...                          one row per technique: start,
//   then each key pose it passes through with the halfway point before it, ending on the
//   destination. The white fighter is always the one performing the technique.
const sheetCam = new THREE.PerspectiveCamera(34, 1, 0.05, 60);
function storyCells(ids) {
  const rows = [];
  for (const id of ids) {
    const tech = TECHS.find((t) => t.id === id);
    if (!tech) continue;
    game.mode = 'drill';
    game.pos = { id: tech.from, topId: tech.role === 'bottom' ? 1 : 0, sign: 1 };
    game.snapPose();
    const newTop = tech.ends === 'top' ? 0 : 1;
    const keys = game.buildKeys(0, tech, newTop, tech.keepFacing ? 1 : game.pickSign(tech.to, newTop));
    let prev = [0, 1].map((i) => fighters[i].cur.clone());
    const cells = [{ rigs: prev, label: `${tech.name} — ${POSES[tech.from].label}` }];
    keys.forEach((k, n) => {
      const from = prev;
      cells.push({ rigs: [0, 1].map((i) => Rig.lerp(from[i], k.rigs[i], 0.5, new Rig())), label: 'halfway' });
      cells.push({ rigs: k.rigs, label: n === keys.length - 1 ? `ends: ${POSES[tech.to].label}` : tech.say[k.say] });
      prev = k.rigs;
    });
    rows.push(cells);
  }
  return rows;
}
function setupSheet() {
  const el = document.getElementById('sheet');
  el.classList.remove('hidden');
  let cells;
  let cols;
  if (params.has('story')) {
    const rows = storyCells(params.get('story').split(','));
    cols = Math.max(1, ...rows.map((r) => r.length));
    cells = rows.flatMap((r) => [...r, ...Array(cols - r.length).fill(null)]);
  } else {
    const only = params.get('only');
    const ids = only ? only.split(',') : params.has('vias') ? VIA_IDS : POSITION_IDS;
    const topId = params.get('swap') ? 1 : 0;
    cols = Math.min(ids.length, Number(params.get('cols')) || 5);
    cells = ids.filter((id) => POSES[id]).map((id) => ({ rigs: [0, 1].map((k) => rigFor(id, k === topId ? 'top' : 'bottom', 1)), label: POSES[id].label }));
  }
  const rows = Math.ceil(cells.length / cols);
  el.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  el.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  for (const c of cells) {
    const d = document.createElement('div');
    d.textContent = c ? c.label : '';
    el.appendChild(d);
  }
  return { cells, cols, rows };
}
const sheet = params.has('sheet') || params.has('story') ? setupSheet() : null;

function renderSheet(time) {
  const az = (Number(params.get('sheet')) || 0) * (Math.PI / 180);
  const elv = (Number(params.get('el') || 22) * Math.PI) / 180;
  const dist = Number(params.get('dist')) || 3.4;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const cw = W / sheet.cols;
  const ch = H / sheet.rows;
  renderer.setScissorTest(true);
  sheetCam.aspect = cw / ch;
  sheetCam.updateProjectionMatrix();
  sheet.cells.forEach((cell, i) => {
    if (!cell) return;
    for (let k = 0; k < 2; k++) fighters[k].snapTo(cell.rigs[k]);
    stepFighters(0, time, true);
    const cx = (fighters[0].j.C.x + fighters[1].j.C.x) / 2;
    const cy = (fighters[0].j.C.y + fighters[1].j.C.y) / 2;
    const cz = (fighters[0].j.C.z + fighters[1].j.C.z) / 2;
    sheetCam.position.set(cx + dist * Math.cos(elv) * Math.sin(az), cy + dist * Math.sin(elv), cz + dist * Math.cos(elv) * Math.cos(az));
    sheetCam.lookAt(cx, cy, cz);
    const col = i % sheet.cols;
    const row = Math.floor(i / sheet.cols);
    renderer.setViewport(col * cw, H - (row + 1) * ch, cw, ch);
    renderer.setScissor(col * cw, H - (row + 1) * ch, cw, ch);
    renderer.render(scene, sheetCam);
  });
}

// ----- loop -----
const clock = new THREE.Clock();
let time = 0;
const focus = new THREE.Vector3();
const delta = new THREE.Vector3();
const rel = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

function frame() {
  requestAnimationFrame(frame);
  const realDt = Math.min(clock.getDelta(), 0.05);
  if (!sheet && game.mode === 'demo' && !ui.watchingDemo) return;
  stage.update(time + realDt);
  if (sheet) {
    time += realDt;
    renderSheet(time);
    return;
  }

  // Slow motion on a submission finish
  let scale = 1;
  if (director.slow > 0) {
    director.slow -= realDt;
    scale = 0.28 + 0.72 * Math.pow(Math.max(0, 1 - director.slow / 1.6), 3);
    if (director.slow <= 0) director.fov = HOME.fov;
  }
  // "Study speed" halves the pace while a technique is playing out
  const study = ui.view.slow && game.mode !== 'demo' && game.phase === 'move' ? 0.5 : 1;
  // a few frozen frames on a heavy landing
  if (director.hitstop > 0) director.hitstop -= realDt;
  const dt = game.paused || director.hitstop > 0 ? 0 : realDt * scale * study;
  time += dt;

  if (!game.paused) game.update(dt);
  stepFighters(dt, time);
  handleFx();
  updatePuffs(dt);
  motion.update(dt, camera, ui.view.trails && !game.paused);

  // Camera: follow the action, drift when left alone, shake on impact
  camera.position.sub(director.off);
  focus.addVectors(fighters[0].j.C, fighters[1].j.C).multiplyScalar(0.5);
  focus.y = Math.max(0.32, focus.y * 0.85);
  delta.subVectors(focus, controls.target).multiplyScalar(director.freeze ? 0 : 1 - Math.exp(-3 * realDt));
  controls.target.add(delta);
  camera.position.add(delta);

  const demo = game.mode === 'demo';
  const now = performance.now() / 1000;
  if (demo || now - director.lastInput > 6) {
    rel.subVectors(camera.position, controls.target);
    rel.applyAxisAngle(UP, (demo ? 0.085 : 0.02) * realDt);
    if (demo) {
      // Ease toward a low three-quarter framing for the title screen
      const len = rel.length();
      rel.multiplyScalar(1 + ((3.9 - len) * Math.min(1, realDt * 0.8)) / len);
      rel.y += (1.05 - rel.y) * Math.min(1, realDt * 0.8);
    }
    camera.position.copy(controls.target).add(rel);
  }
  controls.update();

  if (Math.abs(camera.fov - director.fov) > 0.01) {
    camera.fov += (director.fov - camera.fov) * (1 - Math.exp(-4 * realDt));
    camera.updateProjectionMatrix();
  }
  director.shake = Math.max(0, director.shake - realDt * 1.8);
  const amp = director.shake * director.shake * 0.09;
  director.off.set((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
  camera.position.add(director.off);

  if (post) post.render(realDt, time);
  else renderer.render(scene, camera);
  watchPerf(realDt);
  updateMarkers();
  ui.render(realDt);
}

frame();

window.__bjj = { game, fighters, ui, camera, controls, POSES, stage, post, sfx, director, renderer, scene, perf, contacts, stepFighters };
