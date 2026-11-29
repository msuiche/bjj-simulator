import * as THREE from 'three';

// Procedural textures. Everything is generated on canvases at load so the
// project ships with no image assets.

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function colorTex(c, { repeat = [1, 1], aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  return t;
}

// Tileable height field -> tangent-space normal map.
function normalFromHeight(size, heightFn, strength, repeat = [1, 1]) {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = heightFn(x / size, y / size);
  const c = canvas(size, size);
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = h[y * size + ((x + size - 1) % size)];
      const r = h[y * size + ((x + 1) % size)];
      const u = h[((y + size - 1) % size) * size + x];
      const b = h[((y + 1) % size) * size + x];
      let nx = (l - r) * strength;
      let ny = (b - u) * strength;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      nx *= inv;
      ny *= inv;
      const i = (y * size + x) * 4;
      d[i] = (nx * 0.5 + 0.5) * 255;
      d[i + 1] = (ny * 0.5 + 0.5) * 255;
      d[i + 2] = inv * 0.5 * 255 + 127.5;
      d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  return t;
}

export function softDot(size = 64) {
  const c = canvas(size, size);
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Wooden planks running along V. `tone` is the base colour.
export function woodPlanks({ tone = [150, 104, 62], planks = 8, seed = 1, size = 1024, contrast = 1 } = {}) {
  const c = canvas(size, size);
  const g = c.getContext('2d');
  const r = rng(seed);
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const shade = 1 + (r() - 0.5) * 0.28 * contrast;
    const warm = (r() - 0.5) * 14;
    g.fillStyle = `rgb(${tone[0] * shade + warm},${tone[1] * shade},${tone[2] * shade - warm * 0.5})`;
    g.fillRect(p * pw, 0, pw + 1, size);
    // grain streaks
    for (let k = 0; k < 46; k++) {
      const x = p * pw + r() * pw;
      const y0 = r() * size;
      const len = size * (0.15 + r() * 0.6);
      g.strokeStyle = `rgba(${r() < 0.5 ? '20,10,4' : '255,225,180'},${0.03 + r() * 0.06})`;
      g.lineWidth = 0.6 + r() * 1.6;
      g.beginPath();
      g.moveTo(x, y0);
      g.bezierCurveTo(x + (r() - 0.5) * 6, y0 + len * 0.3, x + (r() - 0.5) * 6, y0 + len * 0.7, x + (r() - 0.5) * 4, y0 + len);
      g.stroke();
    }
    // board ends
    let y = r() * size * 0.6;
    while (y < size) {
      g.fillStyle = 'rgba(15,8,3,0.5)';
      g.fillRect(p * pw, y, pw, 1.5);
      y += size * (0.45 + r() * 0.5);
    }
    g.fillStyle = 'rgba(12,6,2,0.55)';
    g.fillRect(p * pw, 0, 1.6, size);
  }
  return c;
}

export function woodTexture(opts = {}, repeat = [1, 1]) {
  return colorTex(woodPlanks(opts), { repeat });
}

export function plasterTexture(repeat = [1, 1]) {
  const size = 512;
  const c = canvas(size, size);
  const g = c.getContext('2d');
  g.fillStyle = '#d8cdb8';
  g.fillRect(0, 0, size, size);
  const r = rng(7);
  for (let i = 0; i < 2600; i++) {
    const x = r() * size;
    const y = r() * size;
    const s = 6 + r() * 40;
    g.fillStyle = `rgba(${r() < 0.5 ? '120,100,70' : '255,250,235'},${0.012 + r() * 0.02})`;
    g.beginPath();
    g.ellipse(x, y, s, s * (0.4 + r() * 0.6), r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  return colorTex(c, { repeat });
}

// One 1 m x 2 m tatami mat: straw weave with cloth borders on the long edges.
export function tatamiTextures() {
  const w = 512;
  const h = 1024;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  const r = rng(11);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  // straw: fine lines across the short axis
  for (let y = 0; y < h; y += 2) {
    const v = 232 + r() * 23;
    g.fillStyle = `rgb(${v},${v},${v - 4})`;
    g.fillRect(0, y, w, 1.4);
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(90,70,30,${0.03 + r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 30 + r() * 120, 1);
  }
  // warp threads along the long axis
  for (let x = 12; x < w; x += 16) {
    g.fillStyle = 'rgba(70,55,25,0.07)';
    g.fillRect(x, 0, 1.5, h);
  }
  // cloth borders (heri)
  const bw = 26;
  for (const x of [0, w - bw]) {
    g.fillStyle = '#2b2a26';
    g.fillRect(x, 0, bw, h);
    for (let y = 0; y < h; y += 4) {
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.fillRect(x, y, bw, 1);
    }
  }
  // seam shading
  const edge = g.createLinearGradient(0, 0, 0, h);
  edge.addColorStop(0, 'rgba(0,0,0,0.28)');
  edge.addColorStop(0.008, 'rgba(0,0,0,0)');
  edge.addColorStop(0.992, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(0,0,0,0.28)');
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);
  const map = colorTex(c, { aniso: 16 });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  const normal = normalFromHeight(256, (u, v) => 0.5 + 0.5 * Math.sin(v * Math.PI * 2 * 64) * (0.8 + 0.2 * Math.sin(u * Math.PI * 2 * 16)), 1.1, [1, 4]);
  return { map, normal };
}

// Shoji screen: backlit paper behind a wooden lattice.
export function shojiTexture({ cols = 4, rows = 6, glow = 1 } = {}) {
  const w = 512;
  const h = 1024;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, `rgba(255,${236 * glow},${196 * glow},1)`);
  grd.addColorStop(0.55, `rgba(${250 * glow},${222 * glow},${176 * glow},1)`);
  grd.addColorStop(1, `rgba(${196 * glow},${160 * glow},${112 * glow},1)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  const r = rng(3);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 2 + r() * 50, 1);
  }
  g.fillStyle = '#1d130b';
  const frame = 22;
  g.fillRect(0, 0, w, frame);
  g.fillRect(0, h - frame * 2.2, w, frame * 2.2);
  g.fillRect(0, 0, frame, h);
  g.fillRect(w - frame, 0, frame, h);
  for (let i = 1; i < cols; i++) g.fillRect((i * w) / cols - 4, 0, 8, h);
  for (let i = 1; i < rows; i++) g.fillRect(0, (i * (h - frame * 2.2)) / rows - 4, w, 8);
  return colorTex(c);
}

export function scrollTexture() {
  const w = 384;
  const h = 1024;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = '#3b2a1c';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#7d2f23';
  g.fillRect(18, 18, w - 36, h - 36);
  g.fillStyle = '#efe6d2';
  g.fillRect(48, 110, w - 96, h - 220);
  const r = rng(5);
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(120,100,60,${r() * 0.04})`;
    g.fillRect(48 + r() * (w - 96), 110 + r() * (h - 220), 1 + r() * 40, 1);
  }
  g.fillStyle = '#16120e';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '600 220px "Hiragino Mincho ProN", "Yu Mincho", "Songti SC", "Noto Serif CJK JP", serif';
  g.fillText('柔', w / 2, 330);
  g.fillText('術', w / 2, 610);
  g.fillStyle = '#b3261e';
  g.fillRect(w / 2 + 62, 770, 46, 46);
  g.fillStyle = '#efe6d2';
  g.font = '600 30px "Hiragino Mincho ProN", serif';
  g.fillText('道', w / 2 + 85, 794);
  return colorTex(c);
}

// Sheet of light for the window beams. U runs up the window (broken into
// `bands` panes), V runs along the beam from the glass to the floor.
export function beamTexture(bands = 5) {
  const w = 128;
  const h = 256;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      const v = y / (h - 1);
      const pane = Math.pow(Math.max(0, Math.sin(Math.PI * ((u * bands) % 1))), 0.45);
      const edge = Math.min(1, u * 10) * Math.min(1, (1 - u) * 10);
      const along = Math.pow(1 - v, 0.7) * Math.min(1, v * 9) * Math.min(1, (1 - v) * 6);
      const i = (y * w + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 232;
      img.data[i + 2] = 190;
      img.data[i + 3] = pane * edge * along * 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Bright sky seen through a window, slightly hotter toward the top.
export function skyTexture() {
  const c = canvas(8, 128);
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 128);
  grd.addColorStop(0, '#fff3dc');
  grd.addColorStop(0.6, '#ffe2b4');
  grd.addColorStop(1, '#f4c78e');
  g.fillStyle = grd;
  g.fillRect(0, 0, 8, 128);
  return colorTex(c);
}

// Light cookie: what the sun "sees" through the window openings. `inWindow`
// receives a world-space point on the wall plane and returns 0..1.
export function cookieTexture(light, target, angle, wallZ, inWindow, size = 512) {
  const cam = new THREE.PerspectiveCamera((angle * 2 * 180) / Math.PI, 1, 0.5, 100);
  cam.position.copy(light);
  cam.lookAt(target);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const raw = canvas(size, size);
  const g = raw.getContext('2d');
  const img = g.createImageData(size, size);
  const p = new THREE.Vector3();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      p.set((x / (size - 1)) * 2 - 1, 1 - (y / (size - 1)) * 2, 0.5).unproject(cam).sub(light);
      let v = 0;
      if (Math.abs(p.z) > 1e-6) {
        const t = (wallZ - light.z) / p.z;
        if (t > 0) v = inWindow(light.x + p.x * t, light.y + p.y * t);
      }
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const out = canvas(size, size);
  const o = out.getContext('2d');
  o.fillStyle = '#000';
  o.fillRect(0, 0, size, size);
  o.filter = 'blur(1.6px)';
  o.drawImage(raw, 0, 0);
  const t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
