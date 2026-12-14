// The lake, rebuilt from the best-in-category deep dive
// (~/workspace/makefun/fishing-deepdive-best-in-category.md):
// DREDGE material — faceted mountains with lit/shadow faces, palette-knife
// banded sky, angular warm-underlit clouds, glossy water; Dave the Diver
// depth colour-keys + density (caustics, plankton, fog, god rays, value
// drop with depth); Ridiculous Fishing palette commitment. No image assets.
import { ZONES, SURFACE_Y } from './depth-zones.js';

export const W = 1280;
export const H = 800;
export const ROD_BASE = { x: 196, y: 168 };
export const DOCK_Y = 232;

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  return [0, 1, 2].map((i) => Math.round(lerp(c1[i], c2[i], t)));
}
function rgb(c, a = 1) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
function prand(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// Palette keyframes: golden hour -> dusk -> lantern night. Warm-shifted
// Dave keys: cyan shallows, teal mid, indigo deep, violet abyss.
const KEYS = [
  { t: 0, skyTop: [72, 126, 204], skyMid: [246, 162, 98], skyLow: [255, 206, 122], sun: [255, 220, 130], waterTop: [38, 158, 172], waterMid: [18, 96, 140], waterDeep: [10, 36, 84], hillFar: [122, 102, 156], hillFarLit: [168, 138, 178], hillNear: [44, 78, 84], hillNearLit: [74, 116, 108], tree: [22, 54, 46] },
  { t: 0.55, skyTop: [44, 48, 110], skyMid: [206, 92, 92], skyLow: [250, 156, 88], sun: [255, 158, 84], waterTop: [28, 104, 138], waterMid: [16, 66, 110], waterDeep: [8, 26, 66], hillFar: [84, 68, 118], hillFarLit: [122, 94, 138], hillNear: [34, 56, 68], hillNearLit: [56, 84, 88], tree: [16, 40, 38] },
  { t: 1, skyTop: [6, 10, 36], skyMid: [22, 30, 70], skyLow: [50, 56, 102], sun: [230, 238, 250], waterTop: [14, 48, 88], waterMid: [9, 32, 66], waterDeep: [4, 10, 34], hillFar: [32, 36, 68], hillFarLit: [48, 52, 88], hillNear: [16, 26, 42], hillNearLit: [26, 40, 58], tree: [8, 20, 26] },
];

export function palette(sunT) {
  const t = Math.max(0, Math.min(1, sunT));
  const a = t < 0.55 ? KEYS[0] : KEYS[1];
  const b = t < 0.55 ? KEYS[1] : KEYS[2];
  const f = (t - a.t) / (b.t - a.t);
  const out = {};
  for (const k of Object.keys(a)) if (k !== 't') out[k] = mix(a[k], b[k], f);
  out.night = Math.max(0, (t - 0.62) / 0.38);
  out.sunX = lerp(980, 1080, t);
  out.sunY = lerp(96, 210, Math.min(1, t / 0.8));
  return out;
}

export function drawSky(ctx, pal, time) {
  // Banded painterly sky: gradient base + horizontal brush streaks.
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y + 30);
  grad.addColorStop(0, rgb(pal.skyTop));
  grad.addColorStop(0.5, rgb(mix(pal.skyTop, pal.skyMid, 0.72)));
  grad.addColorStop(0.8, rgb(pal.skyMid));
  grad.addColorStop(1, rgb(pal.skyLow));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);
  for (let i = 0; i < 26; i++) {
    const y = 8 + i * 8.6 + prand(i) * 5;
    const t = y / SURFACE_Y;
    const col = t < 0.55 ? mix(pal.skyTop, pal.skyMid, t * 1.4) : mix(pal.skyMid, pal.skyLow, (t - 0.55) * 2);
    ctx.fillStyle = rgb(mix(col, [255, 240, 214], 0.16), 0.09 + prand(i + 50) * 0.09);
    const x0 = prand(i + 90) * 700 - 120;
    ctx.beginPath();
    ctx.ellipse(x0 + 320, y, 300 + prand(i + 130) * 260, 3.2 + prand(i + 170) * 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (pal.night > 0.05) {
    for (let i = 0; i < 150; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 190;
      const tw = 0.5 + 0.5 * Math.sin(time * 2 + i * 1.7);
      ctx.globalAlpha = pal.night * (0.3 + 0.7 * tw);
      ctx.fillStyle = '#ffffff';
      const s = i % 9 === 0 ? 2.6 : 1.5;
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  }

  // Sun with halo rings (DREDGE sunset disc).
  const glow = ctx.createRadialGradient(pal.sunX, pal.sunY, 4, pal.sunX, pal.sunY, 240);
  glow.addColorStop(0, rgb(pal.sun, 0.85));
  glow.addColorStop(0.35, rgb(pal.sun, 0.32));
  glow.addColorStop(1, rgb(pal.sun, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(pal.sunX - 260, pal.sunY - 260, 520, 520);
  ctx.strokeStyle = rgb(pal.sun, 0.35 * (1 - pal.night));
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(pal.sunX, pal.sunY, 56, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = rgb(pal.sun, 0.18 * (1 - pal.night));
  ctx.beginPath(); ctx.arc(pal.sunX, pal.sunY, 74, 0, Math.PI * 2); ctx.stroke();
  const disc = ctx.createRadialGradient(pal.sunX - 10, pal.sunY - 12, 4, pal.sunX, pal.sunY, 40);
  disc.addColorStop(0, rgb(mix(pal.sun, [255, 255, 255], 0.55)));
  disc.addColorStop(1, rgb(pal.sun));
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(pal.sunX, pal.sunY, pal.night > 0.6 ? 26 : 38, 0, Math.PI * 2);
  ctx.fill();
  if (pal.night > 0.6) {
    ctx.fillStyle = rgb(pal.skyTop, 0.92);
    ctx.beginPath();
    ctx.arc(pal.sunX + 13, pal.sunY - 7, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Palette-knife clouds: angular flat-bottom shapes, warm lit underside,
  // cool shadow top (DREDGE).
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + time * (4 + i)) % (W + 340)) - 170;
    const cy = 30 + (i * 37) % 104;
    const s = 0.58 + (i % 3) * 0.26;
    cloud(ctx, cx, cy, s, pal);
  }

  if (pal.night < 0.7) {
    ctx.strokeStyle = 'rgba(28,28,52,0.8)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 190 + time * 16) % (W + 120)) - 60;
      const by = 52 + i * 16 + Math.sin(time * 1.4 + i) * 5;
      const flap = Math.sin(time * 7 + i * 2) * 4.5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by - flap);
      ctx.quadraticCurveTo(bx - 3, by + 3, bx, by);
      ctx.quadraticCurveTo(bx + 3, by + 3, bx + 10, by - flap);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
}

function cloud(ctx, x, y, s, pal) {
  const lit = mix(pal.skyLow, [255, 244, 238], 0.58);
  const shadeC = mix(pal.skyMid, pal.skyTop, 0.45);
  const pts = [[-95, 8], [-70, -12], [-34, -26], [6, -34], [44, -24], [78, -10], [98, 8], [60, 15], [8, 17], [-52, 15]];
  // Shadow body offset up-left, lit body below: two-tone knife work.
  for (const [col, dx, dy, a] of [[shadeC, -5, -7, 0.34], [lit, 0, 0, 0.5]]) {
    ctx.fillStyle = rgb(col, a);
    ctx.beginPath();
    const P = pts.map(([px, py]) => [x + (px + dx) * s, y + (py + dy) * s]);
    ctx.moveTo((P[0][0] + P[P.length - 1][0]) / 2, (P[0][1] + P[P.length - 1][1]) / 2);
    for (let i = 0; i < P.length; i++) {
      const n = P[(i + 1) % P.length];
      ctx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + n[0]) / 2, (P[i][1] + n[1]) / 2);
    }
    ctx.closePath();
    ctx.fill();
  }
  // Warm rim along the flat base.
  ctx.strokeStyle = rgb(pal.sun, 0.55);
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(x - 92 * s, y + 9 * s);
  ctx.lineTo(x - 50 * s, y + 16 * s);
  ctx.lineTo(x + 10 * s, y + 18 * s);
  ctx.lineTo(x + 62 * s, y + 16 * s);
  ctx.lineTo(x + 96 * s, y + 9 * s);
  ctx.stroke();
}

export function drawMountains(ctx, pal) {
  // Far ridge: each peak split into shadow (left) and sun-lit (right) facets.
  const peaks = [[-40, 196], [120, 104], [268, 158], [438, 66], [606, 148], [782, 80], [948, 154], [1112, 92], [1320, 172]];
  for (let i = 1; i < peaks.length - 1; i++) {
    const [px, py] = peaks[i];
    const [lx, ly] = peaks[i - 1];
    const [rx, ry] = peaks[i + 1];
    const valleyL = [(lx + px) / 2, Math.max(ly, py) + 26];
    const valleyR = [(rx + px) / 2, Math.max(ry, py) + 26];
    // Shadow facet.
    ctx.fillStyle = rgb(mix(pal.hillFar, [30, 26, 60], 0.34));
    ctx.beginPath();
    ctx.moveTo(valleyL[0], SURFACE_Y); ctx.lineTo(valleyL[0], valleyL[1]);
    ctx.lineTo(px, py); ctx.lineTo(px - 8, SURFACE_Y);
    ctx.closePath(); ctx.fill();
    // Lit facet with a mid sub-facet.
    ctx.fillStyle = rgb(pal.hillFarLit);
    ctx.beginPath();
    ctx.moveTo(px, py); ctx.lineTo(valleyR[0], valleyR[1]);
    ctx.lineTo(valleyR[0], SURFACE_Y); ctx.lineTo(px - 8, SURFACE_Y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgb(mix(pal.hillFarLit, pal.skyLow, 0.3), 0.75);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + (valleyR[0] - px) * 0.45, py + (valleyR[1] - py) * 0.5);
    ctx.lineTo(px + 14, SURFACE_Y); ctx.lineTo(px - 8, SURFACE_Y);
    ctx.closePath(); ctx.fill();
    // Snow cap with shadow side.
    if (py < 128) {
      ctx.fillStyle = 'rgba(255,246,232,0.96)';
      ctx.beginPath();
      ctx.moveTo(px - 23, py + 27); ctx.lineTo(px, py); ctx.lineTo(px + 24, py + 28);
      ctx.lineTo(px + 9, py + 18); ctx.lineTo(px + 1, py + 25); ctx.lineTo(px - 9, py + 16);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(190,196,226,0.8)';
      ctx.beginPath();
      ctx.moveTo(px - 23, py + 27); ctx.lineTo(px, py); ctx.lineTo(px + 1, py + 25);
      ctx.lineTo(px - 9, py + 16);
      ctx.closePath(); ctx.fill();
    }
  }
  // Atmospheric haze between ridges (Dave value drop).
  const haze = ctx.createLinearGradient(0, 120, 0, SURFACE_Y);
  haze.addColorStop(0, rgb(pal.skyLow, 0));
  haze.addColorStop(1, rgb(pal.skyLow, 0.34 * (1 - pal.night * 0.7)));
  ctx.fillStyle = haze;
  ctx.fillRect(0, 110, W, SURFACE_Y - 110);

  // Near forested ridge, faceted, with a sun rim on the crest.
  const ridge = [[-40, 214], [170, 162], [370, 198], [552, 154], [748, 196], [938, 160], [1122, 200], [1320, 180]];
  ctx.fillStyle = rgb(pal.hillNear);
  ctx.beginPath();
  ctx.moveTo(-40, SURFACE_Y);
  for (const [x, y] of ridge) ctx.lineTo(x, y);
  ctx.lineTo(W + 40, SURFACE_Y);
  ctx.closePath(); ctx.fill();
  for (let i = 1; i < ridge.length - 1; i++) {
    const [px, py] = ridge[i];
    const [rx, ry] = ridge[i + 1];
    ctx.fillStyle = rgb(pal.hillNearLit, 0.8);
    ctx.beginPath();
    ctx.moveTo(px, py); ctx.lineTo(rx, ry); ctx.lineTo(rx, SURFACE_Y); ctx.lineTo(px + 30, SURFACE_Y);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = rgb(pal.sun, 0.5 * (1 - pal.night));
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ridge.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();

  // Pine forest: dense layered triangles, bigger/darker toward the shores.
  for (let i = 0; i < 120; i++) {
    const x = prand(i + 400) * W;
    const shore = Math.min(x, W - x) < 300;
    if (!shore && prand(i + 500) < 0.55) continue;
    const base = SURFACE_Y - 1 - prand(i + 600) * 30;
    const h = 20 + prand(i + 700) * 38 + (shore ? 10 : 0);
    pine(ctx, x, base, h, pal, prand(i + 800));
  }
}

function pine(ctx, x, base, h, pal, seedv) {
  ctx.fillStyle = 'rgba(40,26,16,0.9)';
  ctx.fillRect(x - 1.6, base - h * 0.2, 3.2, h * 0.2);
  for (let i = 0; i < 4; i++) {
    const w = h * (0.36 - i * 0.075);
    const y = base - h * (0.12 + i * 0.22);
    const lit = mix(pal.tree, pal.sun, 0.1 + seedv * 0.12);
    ctx.fillStyle = rgb(pal.tree);
    ctx.beginPath();
    ctx.moveTo(x - w, y); ctx.lineTo(x, y - h * 0.34); ctx.lineTo(x, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgb(lit);
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.34); ctx.lineTo(x + w, y); ctx.lineTo(x, y);
    ctx.closePath(); ctx.fill();
  }
}

export function drawWater(ctx, pal, state, time) {
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  grad.addColorStop(0, rgb(pal.waterTop));
  grad.addColorStop(0.34, rgb(pal.waterMid));
  grad.addColorStop(0.72, rgb(mix(pal.waterMid, pal.waterDeep, 0.72)));
  grad.addColorStop(1, rgb(pal.waterDeep));
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // Band tints in Dave depth colour-keys + separators.
  for (let i = 0; i < ZONES.length; i++) {
    const z = ZONES[i];
    ctx.fillStyle = z.tint;
    ctx.fillRect(0, z.top, W, z.bottom - z.top);
    if (state.zone === i && (state.phase === 'aim' || state.phase === 'charge')) {
      ctx.fillStyle = 'rgba(255,210,31,0.12)';
      ctx.fillRect(0, z.top, W, z.bottom - z.top);
      ctx.strokeStyle = 'rgba(255,210,31,0.9)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([12, 7]);
      ctx.strokeRect(5, z.top + 2, W - 10, z.bottom - z.top - 4);
      ctx.setLineDash([]);
    }
    if (i > 0) {
      ctx.strokeStyle = 'rgba(210,240,255,0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, z.top); ctx.lineTo(W, z.top); ctx.stroke();
    }
  }

  // Caustic web in the shallows: interfering sine strokes, sun-lit.
  if (pal.night < 0.8) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 30; i++) {
      const y = SURFACE_Y + 14 + i * 7.5;
      const fade = (1 - i / 30) * (1 - pal.night);
      ctx.strokeStyle = `rgba(170,240,235,${0.13 * fade})`;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 22) {
        const yy = y + Math.sin(x * 0.021 + time * 1.6 + i * 1.7) * 4 + Math.sin(x * 0.007 - time + i) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // God rays: wide soft shafts from the sun side, layered alpha.
  if (pal.night < 0.85) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const rx = 560 + i * 118 + Math.sin(time * 0.35 + i * 1.9) * 20;
      const wdt = 52 + (i % 3) * 26;
      const ray = ctx.createLinearGradient(rx, SURFACE_Y, rx - 170, 660);
      ray.addColorStop(0, `rgba(255,222,150,${0.13 * (1 - pal.night)})`);
      ray.addColorStop(1, 'rgba(255,222,150,0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(rx, SURFACE_Y); ctx.lineTo(rx + wdt, SURFACE_Y);
      ctx.lineTo(rx + wdt - 170, 660); ctx.lineTo(rx - 170, 660);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // Plankton particulate density (Dave: density is a feature).
  for (let i = 0; i < 170; i++) {
    const x = (prand(i + 900) * W + time * (3 + prand(i + 950) * 6)) % W;
    const y = SURFACE_Y + 16 + prand(i + 1000) * (H - SURFACE_Y - 40) + Math.sin(time * 0.8 + i) * 4;
    const depthFade = 1 - (y - SURFACE_Y) / (H - SURFACE_Y);
    ctx.fillStyle = `rgba(205,240,245,${0.05 + depthFade * 0.13})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + prand(i + 1050) * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mountain reflection smear under the far shore.
  ctx.save();
  ctx.globalAlpha = 0.16 * (1 - pal.night * 0.6);
  ctx.fillStyle = rgb(pal.hillFarLit);
  for (let i = 0; i < 34; i++) {
    const x = prand(i + 1100) * W;
    const y = SURFACE_Y + 4 + prand(i + 1150) * 44;
    ctx.fillRect(x, y, 26 + prand(i + 1200) * 70, 2.4);
  }
  ctx.restore();

  // Sun glitter column on the surface (DREDGE glossy water).
  for (let i = 0; i < 64; i++) {
    const spread = 60 + i * 2.6;
    const gx = pal.sunX + (prand(i + 1300) - 0.5) * spread * 2 + Math.sin(time * 2.2 + i * 1.7) * 14;
    const gy = SURFACE_Y + 4 + prand(i + 1350) * 120;
    const gw = 7 + prand(i + 1400) * 26 * (1 + (gy - SURFACE_Y) / 90);
    ctx.globalAlpha = (0.14 + 0.4 * Math.abs(Math.sin(time * 1.9 + i * 2.3))) * (1 - pal.night * 0.55);
    ctx.fillStyle = rgb(pal.sun);
    ctx.beginPath();
    ctx.ellipse(gx, gy, gw / 2, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Surface: foam crest line + broken highlight dashes.
  ctx.strokeStyle = 'rgba(240,252,255,0.75)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 14) {
    const y = SURFACE_Y + Math.sin(x * 0.03 + time * 2.4) * 2.4 + Math.sin(x * 0.011 - time * 1.3) * 1.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 22; i++) {
    const x = (prand(i + 1500) * W + time * 18) % W;
    const y = SURFACE_Y + 8 + prand(i + 1550) * 26;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 16, y - 2.4, x + 34, y);
    ctx.stroke();
  }

  // Lake bed: faceted rocks, sand patches, kelp clusters.
  ctx.fillStyle = 'rgba(8,18,36,0.92)';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 56) ctx.lineTo(x, H - 14 - Math.abs(Math.sin(x * 0.013)) * 26);
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 16; i++) {
    const x = prand(i + 1600) * W, y = H - 16 - prand(i + 1650) * 22;
    const r = 14 + prand(i + 1700) * 30;
    ctx.fillStyle = 'rgba(52,72,96,0.9)';
    ctx.beginPath();
    ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.4, y - r * 0.62); ctx.lineTo(x + r * 0.3, y - r * 0.5);
    ctx.lineTo(x + r, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(110,140,165,0.55)';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.4, y - r * 0.62); ctx.lineTo(x + r * 0.3, y - r * 0.5);
    ctx.lineTo(x + r * 0.1, y); ctx.lineTo(x - r * 0.2, y);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 34; i++) {
    const x = prand(i + 1800) * W;
    const sway = Math.sin(time * 1.1 + i * 1.6) * 8;
    const h = 56 + prand(i + 1850) * 74;
    ctx.strokeStyle = i % 3 ? 'rgba(24,92,72,0.85)' : 'rgba(38,128,92,0.85)';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, H - 6);
    ctx.quadraticCurveTo(x + sway * 0.4, H - h * 0.55, x + sway, H - h);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 5, H - 6);
    ctx.quadraticCurveTo(x + 5 + sway * 0.5, H - h * 0.4, x + 5 + sway * 1.2, H - h * 0.72);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';

  // Depth fog: abyss falls off to near-black violet.
  const fog = ctx.createLinearGradient(0, H * 0.62, 0, H);
  fog.addColorStop(0, 'rgba(10,8,44,0)');
  fog.addColorStop(1, 'rgba(8,6,40,0.42)');
  ctx.fillStyle = fog;
  ctx.fillRect(0, H * 0.62, W, H * 0.38);
}

export function drawBandLabels(ctx) {
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  for (const z of ZONES) {
    const text = `${z.name}  ${z.depthLabel}`;
    const w = ctx.measureText(text).width + 30;
    ctx.fillStyle = 'rgba(2,10,24,0.55)';
    ctx.beginPath(); ctx.roundRect(13, z.top + 9, w, 27, 7); ctx.fill();
    ctx.fillStyle = 'rgba(8,24,44,0.78)';
    ctx.beginPath(); ctx.roundRect(10, z.top + 6, w, 27, 7); ctx.fill();
    ctx.fillStyle = z.label;
    ctx.fillRect(10, z.top + 6, 5, 27);
    ctx.fillText(text, 24, z.top + 25);
  }
}

export function drawDockAndAngler(ctx, pal, time, rodBend, lanternLevel) {
  // Post reflections + algae waterline first (under the dock).
  for (const px of [26, 118, 226]) {
    ctx.fillStyle = 'rgba(30,20,12,0.35)';
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(px + Math.sin(time * 2 + i + px) * 2.4, DOCK_Y + 8 + i * 13, 13, 5);
    }
  }
  // Dock: individual planks with grain, gaps, nails, warm top light.
  for (let x = 0; x < 268; x += 34) {
    const w = Math.min(32, 268 - x);
    const g = ctx.createLinearGradient(0, DOCK_Y - 14, 0, DOCK_Y + 2);
    g.addColorStop(0, '#8a6242');
    g.addColorStop(0.45, '#6f4c30');
    g.addColorStop(1, '#4c3420');
    ctx.fillStyle = g;
    ctx.fillRect(x, DOCK_Y - 14, w, 15);
    ctx.strokeStyle = 'rgba(46,28,14,0.55)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 3; i++) {
      const gy = DOCK_Y - 10 + i * 4.4 + prand(x + i) * 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 2, gy);
      ctx.quadraticCurveTo(x + w / 2, gy + prand(x + i + 9) * 2 - 1, x + w - 2, gy);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(30,20,12,0.8)';
    ctx.beginPath(); ctx.arc(x + 5, DOCK_Y - 7, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 5, DOCK_Y - 7, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = rgb(pal.sun, 0.35 * (1 - pal.night));
  ctx.fillRect(0, DOCK_Y - 14, 268, 2.4);
  // Posts with shading + algae band.
  for (const px of [26, 118, 226]) {
    const g = ctx.createLinearGradient(px, 0, px + 14, 0);
    g.addColorStop(0, '#54391f'); g.addColorStop(0.5, '#6f4c2c'); g.addColorStop(1, '#3c2814');
    ctx.fillStyle = g;
    ctx.fillRect(px, DOCK_Y, 14, 98);
    ctx.fillStyle = 'rgba(52,140,96,0.55)';
    ctx.fillRect(px, DOCK_Y + 16, 14, 12);
    ctx.fillStyle = 'rgba(240,252,255,0.5)';
    ctx.fillRect(px - 3, DOCK_Y + 2, 20, 2);
  }
  // Tackle box with latch + handle, bucket with fish tail, rope coil.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(76, DOCK_Y - 11, 30, 5, 0, 0, Math.PI * 2); ctx.fill();
  const boxG = ctx.createLinearGradient(0, DOCK_Y - 42, 0, DOCK_Y - 12);
  boxG.addColorStop(0, '#c4503a'); boxG.addColorStop(1, '#8c3222');
  ctx.fillStyle = boxG;
  ctx.beginPath(); ctx.roundRect(50, DOCK_Y - 40, 50, 28, 4); ctx.fill();
  ctx.fillStyle = '#a63d2a';
  ctx.beginPath(); ctx.roundRect(50, DOCK_Y - 46, 50, 10, 4); ctx.fill();
  ctx.strokeStyle = '#5d2418'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(75, DOCK_Y - 46, 11, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8c87a'; ctx.fillRect(70, DOCK_Y - 38, 10, 8);
  const bk = ctx.createLinearGradient(110, 0, 144, 0);
  bk.addColorStop(0, '#7d8b97'); bk.addColorStop(0.5, '#aebac4'); bk.addColorStop(1, '#6a7885');
  ctx.fillStyle = bk;
  ctx.beginPath();
  ctx.moveTo(112, DOCK_Y - 32); ctx.lineTo(142, DOCK_Y - 32); ctx.lineTo(138, DOCK_Y - 12); ctx.lineTo(116, DOCK_Y - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d6e8c';
  ctx.beginPath(); ctx.ellipse(127, DOCK_Y - 32, 15, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e08a3c';
  ctx.beginPath();
  ctx.moveTo(127, DOCK_Y - 32); ctx.lineTo(136, DOCK_Y - 46); ctx.lineTo(140, DOCK_Y - 32);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3.2;
  for (const [rx, ry] of [[228, -13], [228, -17], [228, -21]]) {
    ctx.beginPath(); ctx.ellipse(rx, DOCK_Y + ry, 17 - (ry + 13) * -0.5, 4.6, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Lantern post: crossarm, hanging lantern, warm pool of light.
  ctx.fillStyle = '#43301f';
  ctx.fillRect(250, DOCK_Y - 100, 7, 100);
  ctx.fillRect(228, DOCK_Y - 104, 36, 6);
  const flicker = 0.9 + Math.sin(time * 11) * 0.05 + Math.sin(time * 23) * 0.05;
  const lanternGlow = 0.25 + pal.night * 0.75;
  const lg = ctx.createRadialGradient(240, DOCK_Y - 80, 2, 240, DOCK_Y - 80, 160 + lanternLevel * 28);
  lg.addColorStop(0, `rgba(255,198,98,${0.55 * lanternGlow * flicker})`);
  lg.addColorStop(1, 'rgba(255,198,98,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(40, DOCK_Y - 260, 420, 340);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(240, DOCK_Y - 98); ctx.lineTo(240, DOCK_Y - 92); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.roundRect(229, DOCK_Y - 92, 22, 28, 3); ctx.fill();
  const glass = ctx.createRadialGradient(240, DOCK_Y - 78, 1, 240, DOCK_Y - 78, 12);
  glass.addColorStop(0, `rgba(255,246,200,${0.95 * flicker})`);
  glass.addColorStop(1, `rgba(255,170,60,${0.75 * lanternGlow * flicker})`);
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.roundRect(233, DOCK_Y - 88, 14, 20, 2); ctx.fill();
  ctx.fillStyle = '#1c140c';
  ctx.fillRect(227, DOCK_Y - 95, 26, 4);

  // Angler: shaded coat + vest + scarf, beard, hat with band, boots.
  // Leans back against the pull as the rod loads up.
  const ax = 168 - rodBend * 13, ay = DOCK_Y - 14;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(ax + 2, ay + 2, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Legs + boots.
  ctx.fillStyle = '#33304a';
  ctx.fillRect(ax - 10, ay - 46, 9, 42);
  ctx.fillStyle = '#262338';
  ctx.fillRect(ax + 3, ay - 46, 9, 42);
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.roundRect(ax - 13, ay - 7, 15, 7, 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(ax + 2, ay - 7, 16, 7, 2); ctx.fill();
  // Coat with shaded side + warm rim.
  const coat = ctx.createLinearGradient(ax - 16, 0, ax + 18, 0);
  coat.addColorStop(0, '#9c3f1e'); coat.addColorStop(0.55, '#c9562e'); coat.addColorStop(1, '#e0703c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(ax - 15, ay - 42);
  ctx.quadraticCurveTo(ax - 17, ay - 84, ax - 5, ay - 94);
  ctx.lineTo(ax + 13, ay - 94);
  ctx.quadraticCurveTo(ax + 19, ay - 70, ax + 15, ay - 42);
  ctx.closePath(); ctx.fill();
  // Fishing vest panels + pockets.
  ctx.fillStyle = '#5d6e46';
  ctx.beginPath(); ctx.roundRect(ax - 13, ay - 88, 12, 42, 3); ctx.fill();
  ctx.fillStyle = '#4c5c38';
  ctx.beginPath(); ctx.roundRect(ax + 3, ay - 88, 12, 42, 3); ctx.fill();
  ctx.fillStyle = '#71855a';
  ctx.fillRect(ax - 11, ay - 70, 8, 9); ctx.fillRect(ax + 5, ay - 70, 8, 9);
  ctx.fillRect(ax - 11, ay - 56, 8, 9); ctx.fillRect(ax + 5, ay - 56, 8, 9);
  // Scarf.
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath(); ctx.ellipse(ax + 3, ay - 93, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ax - 6, ay - 92); ctx.lineTo(ax - 12, ay - 66); ctx.lineTo(ax - 3, ay - 64); ctx.lineTo(ax + 1, ay - 90);
  ctx.closePath(); ctx.fill();
  // Head, beard, nose, hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(ax + 4, ay - 104, 11.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d69c72';
  ctx.beginPath(); ctx.arc(ax + 13, ay - 101, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2e';
  ctx.beginPath();
  ctx.moveTo(ax - 4, ay - 98);
  ctx.quadraticCurveTo(ax + 4, ay - 84, ax + 12, ay - 97);
  ctx.quadraticCurveTo(ax + 4, ay - 93, ax - 4, ay - 98);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(ax + 9, ay - 106, 1.7, 0, Math.PI * 2); ctx.fill();
  const hat = ctx.createLinearGradient(ax - 18, 0, ax + 26, 0);
  hat.addColorStop(0, '#5d4426'); hat.addColorStop(1, '#8a6a3c');
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(ax + 4, ay - 112, 22, 5.6, -0.07, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 3, ay - 117, 11.5, 7.5, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a63d2a';
  ctx.fillRect(ax - 8, ay - 117, 22, 3.6);
  // Arms to the rod grip, sleeves shaded, hands.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#b34a26'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(ax + 11, ay - 86); ctx.lineTo(ROD_BASE.x - 4, ROD_BASE.y + 16); ctx.stroke();
  ctx.strokeStyle = '#9c3f1e';
  ctx.beginPath(); ctx.moveTo(ax + 9, ay - 77); ctx.lineTo(ROD_BASE.x + 9, ROD_BASE.y + 31); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(ROD_BASE.x - 3, ROD_BASE.y + 17, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ROD_BASE.x + 10, ROD_BASE.y + 32, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = 'butt';

  return rodTip(ctx, rodBend);
}

export function rodTip(ctx, bend) {
  const tipX = 372 - bend * 86;
  const tipY = 92 + bend * 90;
  // Cork handle + blank with guide rings.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#8a6242'; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x - 18, ROD_BASE.y + 40);
  ctx.lineTo(ROD_BASE.x + 26, ROD_BASE.y - 6);
  ctx.stroke();
  ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x + 10, ROD_BASE.y + 8);
  ctx.quadraticCurveTo(ROD_BASE.x + 100, ROD_BASE.y - 64 + bend * 40, tipX, tipY);
  ctx.stroke();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#a37c4c';
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x + 64, ROD_BASE.y - 32 + bend * 22);
  ctx.quadraticCurveTo(ROD_BASE.x + 122, ROD_BASE.y - 64 + bend * 44, tipX, tipY);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // Guides along the blank.
  ctx.strokeStyle = '#c8d2da'; ctx.lineWidth = 1.8;
  for (const t of [0.34, 0.55, 0.74, 0.9]) {
    const gx = (1 - t) * (1 - t) * (ROD_BASE.x + 10) + 2 * (1 - t) * t * (ROD_BASE.x + 100) + t * t * tipX;
    const gy = (1 - t) * (1 - t) * (ROD_BASE.y + 8) + 2 * (1 - t) * t * (ROD_BASE.y - 64 + bend * 40) + t * t * tipY;
    ctx.beginPath(); ctx.arc(gx, gy + 4, 3.4 - t * 1.4, 0, Math.PI * 2); ctx.stroke();
  }
  // Reel with spool + handle.
  ctx.fillStyle = '#39434e';
  ctx.beginPath(); ctx.arc(ROD_BASE.x + 15, ROD_BASE.y + 27, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#aebac4';
  ctx.beginPath(); ctx.arc(ROD_BASE.x + 15, ROD_BASE.y + 27, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath(); ctx.arc(ROD_BASE.x + 15, ROD_BASE.y + 27, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#39434e'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x + 15, ROD_BASE.y + 27); ctx.lineTo(ROD_BASE.x + 26, ROD_BASE.y + 38); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(ROD_BASE.x + 27, ROD_BASE.y + 39, 3.4, 0, Math.PI * 2); ctx.fill();
  return { x: tipX, y: tipY };
}

export function drawLine(ctx, tip, end, sag, tension) {
  const mx = (tip.x + end.x) / 2;
  const my = (tip.y + end.y) / 2 + sag;
  if (tension > 0.55) {
    ctx.save();
    ctx.shadowColor = tension > 0.8 ? 'rgba(255,90,70,0.9)' : 'rgba(255,220,150,0.85)';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = tension > 0.8 ? 'rgba(255,160,140,0.98)' : 'rgba(255,242,214,0.98)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(mx, my, end.x, end.y);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.strokeStyle = 'rgba(242,250,255,0.92)';
  ctx.lineWidth = tension > 0.05 ? 2.3 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(mx, my, end.x, end.y);
  ctx.stroke();
}

export function drawSplashCrown(ctx, x, y, scale, time, intensity = 1) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const r = (46 + i * 34) * scale;
    ctx.strokeStyle = `rgba(238,252,255,${(0.8 - i * 0.13) * intensity})`;
    ctx.lineWidth = 5.4 - i * 0.7;
    ctx.beginPath();
    ctx.ellipse(0, 4 + i * 3, r, r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(228,248,255,${0.55 * intensity})`;
  ctx.beginPath();
  ctx.ellipse(0, 2, 96 * scale, 21 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Foam blobs on the churn.
  for (let i = 0; i < 26; i++) {
    const fx = (prand(i + 2000) - 0.5) * 210 * scale;
    const fy = (prand(i + 2050) - 0.5) * 26 * scale;
    ctx.fillStyle = `rgba(250,254,255,${0.75 * intensity})`;
    ctx.beginPath();
    ctx.ellipse(fx, fy, (4 + prand(i + 2100) * 9) * scale, (2 + prand(i + 2150) * 3.4) * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 19; i++) {
    const f = i / 18 - 0.5;
    const bx = f * 200 * scale;
    const hgt = (98 - Math.abs(f) * 100 + prand(i) * 42) * scale * intensity;
    const lean = f * 96 * scale;
    const wdt = (14 - Math.abs(f) * 6) * scale;
    const grad = ctx.createLinearGradient(bx, 0, bx + lean, -hgt);
    grad.addColorStop(0, `rgba(196,236,255,${0.94 * intensity})`);
    grad.addColorStop(0.6, `rgba(232,250,255,${0.7 * intensity})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx - wdt, 4);
    ctx.quadraticCurveTo(bx + lean * 0.4, -hgt * 0.62, bx + lean, -hgt);
    ctx.quadraticCurveTo(bx + lean * 0.55 + wdt * 0.4, -hgt * 0.5, bx + wdt, 4);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 150; i++) {
    const phase = (time * (0.55 + prand(i + 40) * 0.5) + prand(i + 80)) % 1;
    const ang = -Math.PI / 2 + (prand(i + 120) - 0.5) * 1.9;
    const speed = (155 + prand(i + 160) * 240) * scale * intensity;
    const dx = Math.cos(ang) * speed * phase;
    const dy = Math.sin(ang) * speed * phase + 335 * scale * phase * phase;
    if (dy > 14) continue;
    const r = (1.6 + prand(i + 200) * 3.8) * scale;
    ctx.fillStyle = prand(i + 240) > 0.7
      ? `rgba(255,222,152,${0.95 * (1 - phase) * intensity})`
      : `rgba(232,250,255,${0.95 * (1 - phase * 0.7) * intensity})`;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const mx = (prand(i + 300) - 0.5) * 250 * scale;
    const my = -(28 + prand(i + 340) * 78) * scale;
    const mr = (32 + prand(i + 380) * 44) * scale;
    const mist = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
    mist.addColorStop(0, `rgba(242,252,255,${0.34 * intensity})`);
    mist.addColorStop(1, 'rgba(242,252,255,0)');
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBodySpray(ctx, x, y, size, dir, angle, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(dir, 1);
  for (let i = 0; i < 54; i++) {
    const phase = (time * (0.8 + prand(i + 500) * 0.7) + prand(i + 540)) % 1;
    const along = (0.42 - prand(i + 580) * 1.05) * size;
    const drop = phase * phase * size * 0.64;
    const drift = -phase * size * 0.24;
    ctx.fillStyle = i % 5 === 0
      ? `rgba(255,224,160,${0.9 * (1 - phase)})`
      : `rgba(234,250,255,${0.92 * (1 - phase)})`;
    ctx.beginPath();
    ctx.arc(along + drift, size * 0.16 + drop, 1.5 + prand(i + 620) * 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sheet of water peeling off the belly.
  ctx.strokeStyle = 'rgba(230,250,255,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size * 0.34, size * 0.18);
  ctx.quadraticCurveTo(0, size * 0.34, -size * 0.4, size * 0.2);
  ctx.stroke();
  ctx.restore();
}

export function drawGrade(ctx, pal) {
  const warm = ctx.createRadialGradient(pal.sunX, pal.sunY, 60, pal.sunX, pal.sunY, 920);
  warm.addColorStop(0, `rgba(255,178,86,${0.2 * (1 - pal.night)})`);
  warm.addColorStop(1, 'rgba(255,178,86,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, W, H);
  const deep = ctx.createLinearGradient(0, H * 0.55, 0, H);
  deep.addColorStop(0, 'rgba(6,26,52,0)');
  deep.addColorStop(1, 'rgba(4,16,40,0.34)');
  ctx.fillStyle = deep;
  ctx.fillRect(0, 0, W, H);
  const vig = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.42, W / 2, H * 0.5, H * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,6,18,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

export function drawForeground(ctx, pal, time) {
  // Layered reed blades framing both edges, back layer darker.
  for (const side of [0, 1]) {
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < 16; i++) {
        const x = side === 0 ? 4 + i * 7 + layer * 3.4 : W - 4 - i * 7 - layer * 3.4;
        const h = (86 + ((i * 47 + layer * 23) % 80)) * (layer ? 1 : 0.78);
        const sway = Math.sin(time * 1.3 + i * 1.1 + side * 3 + layer) * 5;
        const lean = (side === 0 ? 1 : -1) * (4 + (i % 4) * 3);
        ctx.strokeStyle = layer
          ? (i % 3 ? 'rgba(30,92,60,0.97)' : 'rgba(48,124,74,0.97)')
          : 'rgba(16,54,40,0.9)';
        ctx.lineWidth = layer ? 4 : 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.quadraticCurveTo(x + sway * 0.4 + lean * 0.4, H - h * 0.6, x + sway + lean, H - h);
        ctx.stroke();
        // Warm rim on the sun side of front blades.
        if (layer && i % 2 === 0) {
          ctx.strokeStyle = `rgba(255,196,110,${0.4 * (1 - pal.night)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x + 2, H - h * 0.3);
          ctx.quadraticCurveTo(x + sway * 0.5 + lean * 0.6 + 2, H - h * 0.65, x + sway + lean + 1.6, H - h);
          ctx.stroke();
        }
        if (layer && i % 4 === 1) {
          ctx.fillStyle = '#6b4423';
          ctx.beginPath();
          ctx.ellipse(x + sway + lean, H - h + 13, 4.8, 16, sway * 0.02, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#8a5f30';
          ctx.beginPath();
          ctx.ellipse(x + sway + lean - 1.4, H - h + 13, 2, 15, sway * 0.02, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  ctx.lineCap = 'butt';
  // Lily pads: shadow, two-tone leaf, veins, one pink bloom.
  const pads = [[330, 252, 32], [394, 263, 23], [1090, 256, 36], [1162, 269, 25], [1008, 267, 19]];
  for (const [x, y, r] of pads) {
    const bob = Math.sin(time * 1.6 + x) * 1.6;
    ctx.fillStyle = 'rgba(6,30,36,0.4)';
    ctx.beginPath(); ctx.ellipse(x + 4, y + bob + 5, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    const leaf = ctx.createRadialGradient(x - r * 0.3, y + bob - 3, 2, x, y + bob, r);
    leaf.addColorStop(0, 'rgba(84,168,102,0.97)');
    leaf.addColorStop(1, 'rgba(36,102,64,0.97)');
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(x, y + bob, r, r * 0.32, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,225,170,0.55)';
    ctx.lineWidth = 1.3;
    for (let v = 0; v < 5; v++) {
      const a = 0.6 + v * 1.05;
      ctx.beginPath();
      ctx.moveTo(x, y + bob);
      ctx.lineTo(x + Math.cos(a) * r * 0.88, y + bob + Math.sin(a) * r * 0.27);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = 1090 + Math.cos(a) * 8, py = 245 + Math.sin(a) * 3.8;
    const petal = ctx.createRadialGradient(px, py, 1, px, py, 8);
    petal.addColorStop(0, '#ffd3e4'); petal.addColorStop(1, '#e87fa8');
    ctx.fillStyle = petal;
    ctx.beginPath();
    ctx.ellipse(px, py, 7.6, 4.6, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd21f';
  ctx.beginPath(); ctx.arc(1090, 245, 4.4, 0, Math.PI * 2); ctx.fill();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    if (p.kind === 'bubble') {
      ctx.strokeStyle = `rgba(205,242,255,${p.alpha})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${p.alpha * 0.85})`;
      ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.28, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'pollen') {
      ctx.fillStyle = `rgba(255,228,152,${p.alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'splash') {
      ctx.fillStyle = `rgba(224,248,255,${p.alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'ring') {
      ctx.strokeStyle = `rgba(255,255,255,${p.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255,210,31,${p.alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }
}
