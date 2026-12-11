// The flat map of the dataset, for the film (map.html) and for the first tile (tiles.html).
// It draws data/points.json, which facts.py writes from datacenters.json: every place that has coordinates, with the number of
// data centers there. The land is a grid of dots cut from data/land-2048.png (Natural Earth, public domain).
// Nothing here comes from the network: no map tiles, no fonts, no scripts.

const TAU = Math.PI * 2, RAD = Math.PI / 180;

export async function loadMap() {
  const [pts, facts, mask] = await Promise.all([
    fetch('data/points.json').then(r => r.json()), fetch('data/facts.json').then(r => r.json()),
    fetch('data/land-2048.png').then(r => r.blob()).then(createImageBitmap)]);
  const m = document.createElement('canvas'); m.width = mask.width; m.height = mask.height;
  const mx = m.getContext('2d', { willReadFrequently: true }); mx.drawImage(mask, 0, 0);
  const px = mx.getImageData(0, 0, m.width, m.height).data;
  const isLand = (lat, lon) => px[4 * (Math.min(m.height - 1, Math.floor((90 - lat) / 180 * m.height)) * m.width + Math.min(m.width - 1, Math.floor((lon + 180) / 360 * m.width)))] > 127;
  const grid = step => { const g = []; for (let lat = -60; lat <= 84; lat += step) for (let lon = -180 + step / 2; lon < 180; lon += step) if (isLand(lat, lon)) g.push(lat, lon); return { step, dots: g }; };
  return { pts, facts, far: grid(1), near: grid(0.5), most: Math.max(...pts.map(p => p[2])) };   // a dot every degree from far away, every half degree close up
}

// view = { lon, lat, zoom, lamp }: the middle of the picture and how far in. At zoom 1 the whole world is as wide as the picture.
// lamp makes every light larger or smaller (1 if left out): a small picture wants small lights.
// Returns what is in view: the data centers, the places, and the data centers by country.
export function drawMap(x, W, H, view, map) {
  const s = W / 360 * view.zoom, X = lon => (lon - view.lon) * s + W / 2, Y = lat => (view.lat - lat) * s + H / 2;
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = '#04070c'; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(143,182,230,.11)'; x.lineWidth = 1;         // a line every 15 degrees
  x.beginPath();
  for (let lon = -180; lon <= 180; lon += 15) { x.moveTo(X(lon), Y(90)); x.lineTo(X(lon), Y(-90)); }
  for (let lat = -90; lat <= 90; lat += 15) { x.moveTo(X(-180), Y(lat)); x.lineTo(X(180), Y(lat)); }
  x.stroke();
  const close = Math.min(1, Math.max(0, (view.zoom - 1.5) / 0.9));       // the finer grid fades in on the way down
  for (const [land, alpha] of [[map.far, 1 - close], [map.near, close]]) {
    if (alpha < 0.01) continue;
    const r = Math.max(0.8, land.step * s * 0.30);
    x.fillStyle = `rgba(96,130,174,${0.92 * alpha})`; x.beginPath();
    for (let i = 0; i < land.dots.length; i += 2) {
      const px = X(land.dots[i + 1]), py = Y(land.dots[i]);
      if (px < -r || px > W + r || py < -r || py > H + r) continue;
      x.moveTo(px + r, py); x.arc(px, py, r, 0, TAU);
    }
    x.fill();
  }
  const seen = { facilities: 0, places: 0, by: {} }, grow = (0.72 + 0.28 * Math.sqrt(view.zoom)) * (view.lamp || 1);
  x.globalCompositeOperation = 'lighter';
  for (const [lat, lon, n, land] of map.pts) {
    const px = X(lon), py = Y(lat);
    if (px < 0 || px > W || py < 0 || py > H) continue;
    seen.facilities += n; seen.places++; if (land) seen.by[land] = (seen.by[land] || 0) + n;
    const k = Math.sqrt(n / map.most), core = (1.05 + 3.4 * k) * grow, halo = core * 4.2;
    const g = x.createRadialGradient(px, py, 0, px, py, halo);
    g.addColorStop(0, `rgba(255,${226 + 24 * k},${168 + 60 * k},.95)`); g.addColorStop(core / halo, 'rgba(250,176,74,.62)'); g.addColorStop(1, 'rgba(240,150,40,0)');
    x.fillStyle = g; x.fillRect(px - halo, py - halo, halo * 2, halo * 2);
  }
  x.globalCompositeOperation = 'source-over';
  return seen;
}
