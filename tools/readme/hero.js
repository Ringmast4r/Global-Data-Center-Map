// The README's moving picture: a globe of dark glass with a light at every place in the dataset, turning once, and the
// Ringmast4r top hat sitting on its north pole. The lights are data/points.json, written by facts.py from datacenters.json:
// 3,701 places, larger where more data centers share one. The thin spikes stand on the forty busiest places, and rings
// spread from the twelve busiest. The continents are a grid of dots cut from data/land-2048.png (Natural Earth, public domain).
// The hat is the one from the Ringmast4r profile page (same proportions, measured from the brand photo of the hat).
//
// Everything repeats after exactly one loop, so the last frame meets the first: the globe and the hat turn once, every
// ring spreads twice, every packet on the two orbits moves on to the place of the next, every spark is born and gone.
//
// The canvas is TRANSPARENT; render_hero.py adds the ground, the reflection, the glow and the type.
// window.renderFrame(phase, layer): 'solid' = globe, hat and orbits; 'mirror' = the same, upside down under the floor; 'fx' = rings on
// the floor and sparks (hidden where something solid is in front of them).

import * as THREE from 'three';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1200), H = +(q.get('h') || 630);
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const ACCENT = 0x3B526D, LIGHT = 0x8FB6E6;                    // the colour of this repository, and the same blue with the lamp on
const FLOOR = -1.42, R = 1.12, TILT = 0.27;                   // the floor, the globe's radius, how far its axis leans
const HAT_SITS = R - 0.078;                                   // the hat's brim line, measured up the axis from the globe's centre
const FACING = -38;                                           // the longitude that faces us in the first frame: the North Atlantic
const canvas = document.getElementById('hero');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 100);
camera.position.set(0, 2.05, 10.3);
camera.lookAt(0, -0.20, 0);
camera.updateMatrixWorld();
const world = new THREE.Group(); scene.add(world);            // everything solid; mirrored for the reflection

// ---------- light: a dark room, a warm box above, slate-blue strips left and right, a cold light from behind ----------
function stageEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.011, 0.014, 0.019), side: THREE.BackSide })));
  const card = (w, h, x, y, z, rgb, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  card(7, 7, 0, 11, 1, [1, 0.96, 0.90], 3.4);
  card(9, 2.2, 0, 3.2, 12, [1, 0.94, 0.86], 1.6);
  card(3, 6, -8, 2, 7, [0.94, 0.97, 1], 1.7);
  card(1.4, 12, 9, 1, 2, [0.36, 0.58, 0.92], 4.2);
  card(1.4, 12, -9, 1, -2, [0.30, 0.50, 0.86], 3.4);
  card(4, 8, 3, 3, -10, [0.75, 0.86, 1], 2.0);
  card(20, 6, 0, -9, 0, [0.02, 0.05, 0.10], 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}
scene.environment = stageEnv();
const key = new THREE.SpotLight(0xfff1dc, 80, 30, 0.5, 0.6, 1.2); key.position.set(0.5, 9, 3.5); key.target.position.set(0, 0, 0);
const rimB = new THREE.DirectionalLight(0x6f9fd8, 1.8); rimB.position.set(5, 2, -4);
const rimW = new THREE.DirectionalLight(0xdfe9ff, 1.4); rimW.position.set(-4, 4, -5);
scene.add(key, key.target, rimB, rimW);

const M = o => new THREE.MeshPhysicalMaterial(o);
const gold = M({ color: 0xd9a64e, metalness: 1, roughness: 0.28, envMapIntensity: 1.25 });
const glow = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }); m.toneMapped = false; return m; };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the hat (from the Ringmast4r profile page; crown base radius 1, brim at y = 0) ----------
const HAT_SCALE = 0.43;
const CH = 1.62, TOP = 1.245, BRIM = 1.5;
const rc = y => 1 + (TOP - 1) * Math.pow(Math.max(0, y) / CH, 1.35);
const tilt = new THREE.Group(); tilt.rotation.z = -TILT; world.add(tilt);                    // the axis leans to the right
const spin = new THREE.Group(); tilt.add(spin);                                                // the globe and the hat turn in it
const hat = new THREE.Group(); hat.scale.setScalar(HAT_SCALE); hat.position.y = HAT_SITS; spin.add(hat);
const feltTop = M({ color: 0x070709, roughness: 0.85, sheen: 0.5, sheenColor: 0x24222a, sheenRoughness: 0.6, envMapIntensity: 0.6, side: THREE.DoubleSide });
const felt = M({ color: 0x0b0b0e, roughness: 0.78, sheen: 1, sheenColor: 0x4a4650, sheenRoughness: 0.45, envMapIntensity: 0.9, side: THREE.DoubleSide });
const satin = M({ color: 0xa00c14, roughness: 0.32, sheen: 0.5, sheenColor: 0xd83a3a, sheenRoughness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3,
  anisotropy: 0.75, anisotropyRotation: Math.PI / 2, envMapIntensity: 0.75 });
const goldCord = M({ color: 0xc89a4c, metalness: 0.85, roughness: 0.45, envMapIntensity: 1.1 });
const socket = M({ color: 0x050403, roughness: 0.6 });

function crown() {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const y = -0.02 + (CH - 0.05 + 0.02) * i / 60; pts.push(new THREE.Vector2(rc(y), y)); }
  const f = 0.05, cx = rc(CH) - f, cy = CH - f;
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(cx + f * Math.cos(a), cy + f * Math.sin(a))); }
  const lid = [new THREE.Vector2(cx, CH)];
  for (let i = 1; i <= 12; i++) { const r = cx * (1 - i / 12); lid.push(new THREE.Vector2(r, CH + 0.012 * Math.sin(i / 12 * Math.PI / 2))); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt), new THREE.Mesh(new THREE.LatheGeometry(lid, 192), feltTop));
  return g;
}
const brimTop = r => 0.16 * Math.pow((r - 0.96) / (BRIM - 0.96), 2.6);
function brim() {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const r = 0.96 + (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r))); }
  const lip = 0.024, ly = brimTop(BRIM) - lip;
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - i / 12 * Math.PI; pts.push(new THREE.Vector2(BRIM + lip * Math.cos(a), ly + lip * Math.sin(a))); }
  for (let i = 0; i <= 40; i++) { const r = BRIM - (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r) - 2 * lip)); }
  pts.push(pts[0].clone());
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt);
}
const PHI = 60 * Math.PI / 180;
function bandShape(y0, y1) {
  const rr = rc((y0 + y1) / 2), Sx = PHI * rr, rcorner = Math.min(0.11, (y1 - y0) / 2);
  const clip = s => {
    const e = Math.abs(s) - (Sx - rcorner);
    if (e <= 0) return [y0, y1];
    const dy = rcorner - Math.sqrt(Math.max(0, rcorner * rcorner - e * e));
    return [y0 + dy, y1 - dy];
  };
  return { rr, Sx, rcorner, clip };
}
function band(y0, y1) {
  const { rr, Sx, clip } = bandShape(y0, y1);
  const NU = 160, NV = 20, P = [], UV = [], I = [];
  for (let i = 0; i <= NU; i++) {
    const s = -Sx + 2 * Sx * i / NU, phi = s / rr;
    const [a, b] = clip(s * 0.999);
    const end = Math.min(1, (Sx - Math.abs(s)) / 0.12);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, y = a + (b - a) * v;
      const r = rc(y) + 0.008 + 0.022 * Math.sin(Math.PI * v) * Math.sqrt(end);
      P.push(r * Math.sin(phi), y, r * Math.cos(phi)); UV.push(i / NU, v);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(I); g.computeVertexNormals();
  return new THREE.Mesh(g, satin);
}
function rope(y0, y1) {
  const { rr, Sx, rcorner } = bandShape(y0, y1);
  const pad = 0.02, outline = [];
  const X = Sx + pad, Y0 = y0 - pad, Y1 = y1 + pad, R = rcorner + pad;
  const seg = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) outline.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const arc = (cx, cy, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI / 2; outline.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
  seg(-X + R, Y0, X - R, Y0, 300); arc(X - R, Y0 + R, -Math.PI / 2, 30);
  seg(X, Y0 + R, X, Y1 - R, 30); arc(X - R, Y1 - R, 0, 30);
  seg(X - R, Y1, -X + R, Y1, 300); arc(-X + R, Y1 - R, Math.PI / 2, 30);
  seg(-X, Y1 - R, -X, Y0 + R, 30); arc(-X + R, Y0 + R, Math.PI, 30);
  const rho = 0.013, lift = 0.02;
  const pos = outline.map(([s, y]) => { const phi = s / rr, r = rc(y) + lift; return V(r * Math.sin(phi), y, r * Math.cos(phi)); });
  const n = pos.length, group = new THREE.Group();
  let len = 0; for (let i = 0; i < n; i++) len += pos[i].distanceTo(pos[(i + 1) % n]);
  const twists = Math.round(len / 0.055);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = pos[i], t = pos[(i + 1) % n].clone().sub(pos[(i - 1 + n) % n]).normalize();
      const out = V(p.x, 0, p.z).normalize();
      const nrm = out.clone().sub(t.clone().multiplyScalar(out.dot(t))).normalize();
      const bin = V().crossVectors(t, nrm);
      const th = i / n * twists * TAU + k * TAU / 3;
      pts.push(p.clone().addScaledVector(nrm, rho * Math.cos(th)).addScaledVector(bin, rho * Math.sin(th)));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.round(n * 1.6), rho * 0.95, 6, true), gold));
  }
  return group;
}
function skull() {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); };
  const ball = new THREE.SphereGeometry(1, 24, 16), box = new THREE.BoxGeometry(1, 1, 1);
  add(ball, gold, 0, 0.012, 0, 0.05, 0.054, 0.028);
  add(ball, gold, -0.024, -0.012, 0.01, 0.02, 0.018, 0.018); add(ball, gold, 0.024, -0.012, 0.01, 0.02, 0.018, 0.018);
  add(box, gold, 0, -0.034, 0.006, 0.034, 0.02, 0.022);
  add(ball, socket, -0.019, 0.002, 0.024, 0.017, 0.019, 0.01); add(ball, socket, 0.019, 0.002, 0.024, 0.017, 0.019, 0.01);
  add(ball, socket, 0, -0.018, 0.026, 0.007, 0.01, 0.006);
  add(box, socket, 0, -0.033, 0.0175, 0.03, 0.0028, 0.002);
  for (let i = -2; i <= 2; i++) add(box, socket, i * 0.0066, -0.033, 0.0175, 0.0016, 0.015, 0.002);
  return g;
}
function fringe() {
  const rng = mulberry32(5), P = [], N = [], I = [];
  for (let k = 0; k < 300; k++) {
    const phi = rng() * TAU, r = 0.99 + rng() * 0.02, L = 0.2 + rng() * 0.34, dphi = (rng() - 0.5) * 0.6, pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, rr = r + L * t, ph = phi + dphi * t * t + (rng() - 0.5) * 0.03;
      pts.push(V(rr * Math.sin(ph), brimTop(Math.min(rr, BRIM)) + 0.012 + 0.03 * Math.sin(t * Math.PI) * rng() + (i === 0 ? 0.03 : 0), rr * Math.cos(ph)));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0055 + rng() * 0.003, 5, false);
    const base = P.length / 3;
    P.push(...geo.attributes.position.array); N.push(...geo.attributes.normal.array);
    for (const x of geo.index.array) I.push(base + x);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return new THREE.Mesh(g, goldCord);
}
function buildHat() {
  hat.add(crown(), brim());
  for (const [y0, y1] of [[1.14, 1.4], [0.7, 0.96], [0.26, 0.52]]) {
    hat.add(band(y0, y1), rope(y0, y1));
    const { rr, Sx } = bandShape(y0, y1), ym = (y0 + y1) / 2;
    for (const side of [-1, 1]) {
      const phi = side * (Sx - 0.15) / rr, r = rc(ym) + 0.055;
      const s = skull(); s.position.set(r * Math.sin(phi), ym, r * Math.cos(phi)); s.rotation.y = phi * 0.35; s.scale.setScalar(2.0);
      hat.add(s);
    }
  }
  hat.add(fringe());
}

// ---------- the globe: dark glass, the continents as a grid of dots, a line every 15 degrees ----------
// A place on the globe. The sphere's own picture runs from 180 W on its left edge to 180 E on its right, north at the top.
const at = (lat, lon, r = R) => {
  const th = (90 - lat) * RAD, ph = (lon + 180) * RAD;
  return V(-r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph));
};
async function landPicture() {
  const TW = 4096, TH = 2048;
  const mask = await createImageBitmap(await (await fetch('data/land-2048.png')).blob());
  const m = document.createElement('canvas'); m.width = mask.width; m.height = mask.height;
  const mx = m.getContext('2d', { willReadFrequently: true }); mx.drawImage(mask, 0, 0);
  const px = mx.getImageData(0, 0, m.width, m.height).data;
  const land = (lat, lon) => px[4 * (Math.min(m.height - 1, Math.floor((90 - lat) / 180 * m.height)) * m.width + Math.min(m.width - 1, Math.floor((lon + 180) / 360 * m.width)))] > 127;
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const x = c.getContext('2d');
  x.fillStyle = '#04070c'; x.fillRect(0, 0, TW, TH);                                   // the sea
  x.filter = 'blur(3px)'; x.drawImage(mask, 0, 0, TW, TH); x.filter = 'none';          // the land, as a faint shape under its dots:
  const shade = x.getImageData(0, 0, TW, TH), s = shade.data;                          // the mask is white, the land a dark slate
  for (let i = 0; i < s.length; i += 4) { const k = (s[i] - 4) / 251; s[i] = 4 + 13 * k; s[i + 1] = 7 + 20 * k; s[i + 2] = 12 + 32 * k; }
  x.putImageData(shade, 0, 0);
  x.strokeStyle = 'rgba(143,182,230,.20)'; x.lineWidth = 1.6;                           // a line every 15 degrees
  for (let lon = -180; lon <= 180; lon += 15) { const u = (lon + 180) / 360 * TW; x.beginPath(); x.moveTo(u, TH * 0.06); x.lineTo(u, TH * 0.94); x.stroke(); }
  for (let lat = -75; lat <= 75; lat += 15) { const v = (90 - lat) / 180 * TH; x.beginPath(); x.moveTo(0, v); x.lineTo(TW, v); x.stroke(); }
  const STEP = 0.92, DOT = 3.1;                                                        // one dot every 0.92 degrees, evenly spaced on the ball
  for (let lat = -84; lat <= 84; lat += STEP) {
    const wide = 1 / Math.cos(lat * RAD), n = Math.round(360 / STEP / wide);
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i + 0.5) * 360 / n;
      if (!land(lat, lon)) continue;
      x.fillStyle = 'rgba(126,164,212,.95)';
      x.beginPath(); x.ellipse((lon + 180) / 360 * TW, (90 - lat) / 180 * TH, DOT * wide, DOT, 0, 0, TAU); x.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.wrapS = THREE.RepeatWrapping;
  return t;
}
const rimShader = (side, body) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side, toneMapped: false, uniforms: { tint: { value: new THREE.Color(LIGHT) } },
  vertexShader: 'varying vec3 n; varying vec3 e; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 tint; varying vec3 n; varying vec3 e; void main() { float d = dot(normalize(n), normalize(e)); ${body} }`,
});
const places = [];                                              // the twelve busiest, for the rings
async function buildGlobe() {
  const picture = await landPicture();
  spin.add(new THREE.Mesh(new THREE.SphereGeometry(R, 192, 96), M({
    map: picture, emissive: 0xffffff, emissiveMap: picture, emissiveIntensity: 0.55,
    roughness: 0.52, metalness: 0.25, clearcoat: 0.55, clearcoatRoughness: 0.42, envMapIntensity: 0.85 })));
  // the air: a thin bright edge on the ball, and a soft glow outside it
  spin.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 128, 64), rimShader(THREE.FrontSide,
    'float a = pow(1.0 - clamp(d, 0.0, 1.0), 3.4); gl_FragColor = vec4(tint * 1.25, a * 0.95);')));
  spin.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.20, 128, 64), rimShader(THREE.BackSide,
    'float a = pow(clamp(-d / 0.553, 0.0, 1.0), 3.2); gl_FragColor = vec4(tint, a * 0.42);')));

  // a light at every place in the dataset
  const pts = await (await fetch('data/points.json')).json();
  const most = Math.max(...pts.map(p => p[2]));
  const lamps = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), glow(0xffffff, 1), pts.length); lamps.frustumCulled = false;
  const few = new THREE.Color(0xf0a23c), many = new THREE.Color(0xfff3d6), tintOf = new THREE.Color(), put = new THREE.Matrix4(), size = V();
  pts.forEach(([lat, lon, n], i) => {
    const k = Math.sqrt(n / most), r = 0.0062 + 0.021 * k;
    put.makeScale(r, r, r).setPosition(at(lat, lon, R + r * 0.35));
    lamps.setMatrixAt(i, put);
    lamps.setColorAt(i, tintOf.copy(few).lerp(many, Math.min(1, 0.15 + k * 1.3)).multiplyScalar(1.5));
  });
  spin.add(lamps);

  // a spike on each of the forty busiest places, taller where there are more
  const busiest = [...pts].sort((a, b) => b[2] - a[2]);
  const up = V(0, 1, 0), spikeGeo = new THREE.CylinderGeometry(0.0014, 0.0068, 1, 8).translate(0, 0.5, 0);
  const spikes = new THREE.InstancedMesh(spikeGeo, glow(0xffe2ad, 1.25), 40); spikes.frustumCulled = false;
  const turn = new THREE.Quaternion();
  busiest.slice(0, 40).forEach(([lat, lon, n], i) => {
    const p = at(lat, lon), tall = 0.07 + 0.30 * Math.pow(n / most, 0.75);
    put.compose(p, turn.setFromUnitVectors(up, p.clone().normalize()), size.set(1, tall, 1));
    spikes.setMatrixAt(i, put);
  });
  spin.add(spikes);

  // rings that spread from the twelve busiest
  busiest.slice(0, 12).forEach(([lat, lon], i) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); mat.toneMapped = false;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.90, 1, 64), mat), p = at(lat, lon, R * 1.004);
    ring.position.copy(p); ring.quaternion.setFromUnitVectors(V(0, 0, 1), p.clone().normalize());
    spin.add(ring); places.push({ ring, off: (i * 0.381966) % 1 });
  });
}

// ---------- two orbits around the globe: a thin wire each, and packets running along it ----------
// They are there for the eye, not for the data: the dataset says where the buildings are, not what travels between them.
const orbits = [];
function buildOrbits() {
  const wire = M({ color: 0x3a4654, metalness: 0.95, roughness: 0.30, envMapIntensity: 1.7 });
  for (const [radius, lean, back, colour, dir, count] of [[1.86, 0.50, 0.16, LIGHT, 1, 9], [2.34, -0.36, -0.10, 0xfff0d2, -1, 11]]) {
    const g = new THREE.Group(); g.rotation.set(back, 0, lean); world.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.0052, 6, 320), wire); ring.rotation.x = Math.PI / 2; g.add(ring);
    const packets = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.019, 0.085, 4, 10).rotateX(Math.PI / 2), glow(colour, 1.4), count); packets.frustumCulled = false; g.add(packets);
    orbits.push({ radius, packets, count, dir });
  }
}
const place = new THREE.Matrix4();
function setOrbits(p) {
  for (const o of orbits) {
    for (let j = 0; j < o.count; j++) { const a = (j + o.dir * p) / o.count * TAU; o.packets.setMatrixAt(j, place.makeRotationY(-a).setPosition(o.radius * Math.cos(a), 0, o.radius * Math.sin(a))); }
    o.packets.instanceMatrix.needsUpdate = true;
  }
}

// ---------- fx: rings on the floor, sparks rising from it ----------
const fx = new THREE.Group(); scene.add(fx);
const ringMat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); m.toneMapped = false; return m; };
const flat = (r0, r1, mat, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 200), mat); m.rotation.x = -Math.PI / 2; m.position.y = FLOOR + y; fx.add(m); return m; };
flat(2.96, 3.005, ringMat(LIGHT, 0.85), 0.002); flat(3.12, 3.133, ringMat(0xffffff, 0.22), 0.002);
const rings = [0, 1 / 3, 2 / 3].map(off => ({ m: flat(0.986, 1, ringMat(LIGHT, 0), 0.003), off }));
function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.30, 'rgba(255,255,255,.85)'); r.addColorStop(0.6, 'rgba(255,255,255,.20)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const SPARKS = 300, hot = new THREE.Color(0xfff1d8), mid = new THREE.Color(LIGHT), cold = new THREE.Color(ACCENT), tint = new THREE.Color();
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPARKS * 4), 4));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.16, map: sprite(), transparent: true, depthWrite: false, toneMapped: false, vertexColors: true }));   // three.js counts point sizes as if the lens were 90 degrees wide
sparks.frustumCulled = false; fx.add(sparks);
const rnd = mulberry32(41), seeds = Array.from({ length: SPARKS }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
function setSparks(p) {
  const v = V();
  seeds.forEach((s, i) => {                                      // born and gone within the loop, once or twice
    const t = (p * (1 + Math.floor(s[4] * 2)) + s[0]) % 1, a = s[1] * TAU, r = 1.5 + 2.2 * s[2];
    v.set(Math.sin(a) * r + 0.10 * Math.sin(TAU * (t * 2 + s[0])), FLOOR + t * (0.7 + 2.2 * s[3]), Math.cos(a) * r * 0.8);
    const age = 0.2 + 0.8 * t, alpha = 0.85 * Math.min(1, t * 8) * (1 - t) ** 1.1;
    tint.copy(hot).lerp(mid, Math.min(1, age * 2.2)).lerp(cold, Math.max(0, age * 1.6 - 0.6));
    sparkGeo.attributes.position.setXYZ(i, v.x, v.y, v.z); sparkGeo.attributes.color.setXYZW(i, tint.r, tint.g, tint.b, alpha);
  });
  sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
}

function setPhase(p) {
  tilt.position.set(0, 0.018 * Math.sin(p * TAU * 2), 0);          // the globe floats
  spin.rotation.set(0, TAU * p + (-90 - FACING) * RAD, 0);         // one turn, west to east
  for (const s of places) { const t = (p * 2 + s.off) % 1; s.ring.scale.setScalar(0.022 + t * 0.085); s.ring.material.opacity = Math.pow(1 - t, 1.6) * 0.85 * Math.min(1, t * 10); }
  for (const r of rings) { const t = (p + r.off) % 1; r.m.scale.setScalar(1.9 + t * 1.6); r.m.material.opacity = Math.pow(1 - t, 1.5) * 0.7 * Math.min(1, t * 8); }
  setOrbits(p);
  setSparks(p);
}

const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
window.renderFrame = (p, layer = 'solid') => {
  setPhase(p); renderer.clear();
  if (layer === 'fx') {
    fx.visible = false; world.visible = true; scene.overrideMaterial = depthOnly; renderer.render(scene, camera); scene.overrideMaterial = null;
    fx.visible = true; world.visible = false; renderer.render(scene, camera); world.visible = true;
  } else {
    const upside = layer === 'mirror'; fx.visible = false;
    world.scale.y = upside ? -1 : 1; world.position.y = upside ? 2 * FLOOR : 0; world.updateMatrixWorld(true);
    renderer.render(scene, camera);
    world.scale.y = 1; world.position.y = 0; world.updateMatrixWorld(true);
  }
  return canvas.toDataURL('image/png');
};
window.floorY = () => { const v = V(0, FLOOR, 0).project(camera); return (1 - v.y) / 2 * H; };
window.glInfo = () => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); };

try { buildHat(); await buildGlobe(); buildOrbits(); setPhase(0); document.body.dataset.ready = '1'; }
catch (e) { document.body.dataset.error = String(e && e.stack || e); }
