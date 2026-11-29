import * as THREE from 'three';

// Hand-drawn anime faces. Each expression is painted on a canvas and mapped
// onto a patch of the head, so eyes, brows and mouth stay crisp at any zoom.
// The patch spans x in [-FACE_W/2, FACE_W/2] and y in [-FACE_H/2, FACE_H/2]
// of the head's local space (metres, before the head is scaled).

export const FACE_W = 0.17;
export const FACE_H = 0.23;
const SIZE = 512;

const X = (m) => (m / FACE_W + 0.5) * SIZE;
const Y = (m) => (0.5 - m / FACE_H) * SIZE;
const SX = SIZE / FACE_W;
const SY = SIZE / FACE_H;

function ellipse(g, cx, cy, rx, ry) {
  g.beginPath();
  g.ellipse(X(cx), Y(cy), rx * SX, ry * SY, 0, 0, Math.PI * 2);
}

function stroke(g, pts, width, color) {
  g.strokeStyle = color;
  g.lineWidth = width * SX;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  g.stroke();
}

// Tapered brush stroke (thick at the first point).
function brush(g, a, b, w0, w1, color) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(X(a[0] + (nx * w0) / 2), Y(a[1] + (ny * w0) / 2));
  g.lineTo(X(b[0] + (nx * w1) / 2), Y(b[1] + (ny * w1) / 2));
  g.lineTo(X(b[0] - (nx * w1) / 2), Y(b[1] - (ny * w1) / 2));
  g.lineTo(X(a[0] - (nx * w0) / 2), Y(a[1] - (ny * w0) / 2));
  g.closePath();
  g.fill();
}

function drawEye(g, sg, look, P) {
  const cx = sg * P.eyeX;
  const cy = P.eyeY;
  const rx = P.eyeW / 2;
  const ry = (P.eyeH / 2) * (look === 'focus' ? 0.86 : 1);
  const ink = P.ink;

  if (look === 'blink') {
    stroke(g, [[cx - sg * rx, cy + 0.001], [cx, cy - 0.004], [cx + sg * rx * 1.05, cy + 0.003]], 0.0042, ink);
    return;
  }
  if (look === 'strain') {
    // screwed shut: > <
    stroke(g, [[cx + sg * rx, cy + ry * 0.9], [cx - sg * rx * 0.7, cy], [cx + sg * rx, cy - ry * 0.9]], 0.0046, ink);
    return;
  }

  // The lid line slopes down toward the nose; more so when focused.
  const slope = (look === 'focus' ? 0.5 : 0.16) + P.slant;
  const lidIn = cy + ry * (1 - slope * 0.9);
  const lidOut = cy + ry * (1 + slope * 0.25);
  g.save();
  // eye opening = ellipse cut by the lid line
  g.beginPath();
  g.moveTo(X(cx - sg * rx * 1.3), Y(lidIn));
  g.lineTo(X(cx + sg * rx * 1.3), Y(lidOut));
  g.lineTo(X(cx + sg * rx * 1.3), Y(cy - ry * 2));
  g.lineTo(X(cx - sg * rx * 1.3), Y(cy - ry * 2));
  g.closePath();
  g.clip();
  ellipse(g, cx, cy, rx, ry);
  g.clip();

  // white, with the lid's shadow across the top
  const wg = g.createLinearGradient(0, Y(cy + ry), 0, Y(cy - ry));
  wg.addColorStop(0, '#b9c0d6');
  wg.addColorStop(0.35, '#fbfaf7');
  wg.addColorStop(1, '#ffffff');
  g.fillStyle = wg;
  g.fillRect(X(cx - rx * 1.4), Y(cy + ry * 1.4), rx * 2.8 * SX, ry * 2.8 * SY);

  // iris
  const ix = cx - sg * 0.0012;
  const iy = cy - 0.0008;
  const irx = P.irisR;
  const iry = P.irisR * 1.28;
  const ig = g.createLinearGradient(0, Y(iy + iry), 0, Y(iy - iry));
  ig.addColorStop(0, P.irisDark);
  ig.addColorStop(0.45, P.iris);
  ig.addColorStop(1, P.irisLight);
  g.fillStyle = ig;
  ellipse(g, ix, iy, irx, iry);
  g.fill();
  g.strokeStyle = P.irisDark;
  g.lineWidth = 0.0016 * SX;
  ellipse(g, ix, iy, irx, iry);
  g.stroke();
  g.fillStyle = '#0d0a12';
  ellipse(g, ix, iy + 0.0012, irx * 0.46, iry * 0.5);
  g.fill();
  // catchlights
  g.fillStyle = '#ffffff';
  ellipse(g, ix - 0.0038, iy + iry * 0.48, 0.0032, 0.0036);
  g.fill();
  ellipse(g, ix + 0.0036, iy - iry * 0.5, 0.0015, 0.0017);
  g.fill();
  g.restore();

  // lashes: heavy upper line with a flick at the outer corner, light lower line
  stroke(g, [[cx - sg * rx * 1.02, lidIn - ry * 0.12], [cx - sg * rx * 0.2, cy + ry * (1 - slope * 0.25) + 0.0006], [cx + sg * rx * 1.06, lidOut - ry * 0.34]], 0.0048, ink);
  stroke(g, [[cx + sg * rx * 1.02, lidOut - ry * 0.36], [cx + sg * rx * 1.28, lidOut + ry * 0.12]], 0.003, ink);
  stroke(g, [[cx + sg * rx * 0.25, cy - ry * 0.98], [cx + sg * rx * 0.9, cy - ry * 0.55]], 0.0018, ink);
}

function drawBrow(g, sg, look, P) {
  const inner = look === 'calm' || look === 'blink' ? P.browY - 0.002 : P.browY - 0.011;
  const outer = look === 'calm' || look === 'blink' ? P.browY + 0.002 : P.browY + 0.006;
  const lift = look === 'strain' ? 0.004 : 0;
  brush(g, [sg * (P.eyeX - 0.02), inner + lift], [sg * (P.eyeX + 0.02), outer], P.browW, P.browW * 0.35, P.brow);
}

function drawMouth(g, look, P) {
  const y = P.mouthY;
  if (look === 'strain') {
    // gritted teeth
    g.fillStyle = '#fdfbf6';
    g.strokeStyle = P.ink;
    g.lineWidth = 0.0026 * SX;
    g.beginPath();
    g.roundRect(X(-0.016), Y(y + 0.0065), 0.032 * SX, 0.013 * SY, 0.004 * SX);
    g.fill();
    g.stroke();
    for (const x of [-0.008, 0, 0.008]) stroke(g, [[x, y + 0.0065], [x, y - 0.0065]], 0.0014, P.ink);
    stroke(g, [[-0.016, y], [0.016, y]], 0.0014, P.ink);
  } else if (look === 'focus') {
    stroke(g, [[-0.011, y - 0.0025], [0, y + 0.0008], [0.011, y - 0.0025]], 0.0028, P.ink);
  } else {
    stroke(g, [[-0.0085, y - 0.0008], [0.0085, y - 0.0008]], 0.0026, P.ink);
  }
}

function drawFace(look, P) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d');
  for (const sg of [1, -1]) {
    drawBrow(g, sg, look, P);
    drawEye(g, sg, look, P);
  }
  // nose: a short shadow tick
  stroke(g, [[0.0025, P.noseY + 0.006], [-0.002, P.noseY]], 0.0022, P.shade);
  drawMouth(g, look, P);
  if (look === 'strain') {
    // sweat drop at the temple
    g.fillStyle = 'rgba(190,225,255,0.95)';
    g.strokeStyle = 'rgba(70,110,170,0.9)';
    g.lineWidth = 0.0014 * SX;
    g.beginPath();
    g.moveTo(X(0.06), Y(0.05));
    g.quadraticCurveTo(X(0.069), Y(0.03), X(0.06), Y(0.027));
    g.quadraticCurveTo(X(0.051), Y(0.03), X(0.06), Y(0.05));
    g.fill();
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const DEFAULTS = {
  eyeX: 0.035, eyeY: -0.01, eyeW: 0.042, eyeH: 0.037, irisR: 0.0122, slant: 0,
  browY: 0.028, browW: 0.0064, mouthY: -0.068, noseY: -0.042,
  ink: '#17121a', brow: '#17121a', shade: 'rgba(150,80,60,0.75)',
  iris: '#b0622a', irisDark: '#4a2010', irisLight: '#f0b060',
};

export function faceTextures(opts = {}) {
  const P = { ...DEFAULTS, ...opts };
  return {
    calm: drawFace('calm', P),
    focus: drawFace('focus', P),
    strain: drawFace('strain', P),
    blink: drawFace('blink', P),
  };
}
