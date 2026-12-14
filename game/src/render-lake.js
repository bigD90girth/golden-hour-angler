// The lake itself: sky and sun, layered mountains and pines, water with
// five readable depth bands, dock and angler, reeds, lily pads, god rays,
// bubbles and pollen. Everything is drawn; there are no image assets.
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

// Palette keyframes: golden hour -> dusk -> lantern night.
const KEYS = [
  { t: 0, skyTop: [86, 130, 196], skyMid: [240, 166, 92], skyLow: [255, 205, 120], sun: [255, 214, 110], waterTop: [46, 140, 158], waterDeep: [16, 44, 92], hillFar: [110, 96, 140], hillNear: [52, 74, 84], tree: [30, 58, 52] },
  { t: 0.55, skyTop: [52, 56, 116], skyMid: [196, 96, 96], skyLow: [248, 150, 84], sun: [255, 150, 80], waterTop: [34, 92, 122], waterDeep: [12, 30, 72], hillFar: [74, 62, 108], hillNear: [38, 52, 66], tree: [22, 42, 42] },
  { t: 1, skyTop: [8, 12, 38], skyMid: [24, 32, 72], skyLow: [52, 58, 104], sun: [226, 234, 248], waterTop: [16, 44, 80], waterDeep: [5, 12, 38], hillFar: [30, 34, 66], hillNear: [18, 28, 44], tree: [10, 22, 28] },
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
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y + 30);
  grad.addColorStop(0, rgb(pal.skyTop));
  grad.addColorStop(0.62, rgb(pal.skyMid));
  grad.addColorStop(1, rgb(pal.skyLow));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);

  // Stars fade in with night.
  if (pal.night > 0.05) {
    ctx.fillStyle = `rgba(255,255,255,${0.85 * pal.night})`;
    for (let i = 0; i < 140; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 190;
      const tw = 0.5 + 0.5 * Math.sin(time * 2 + i * 1.7);
      ctx.globalAlpha = pal.night * (0.35 + 0.65 * tw);
      ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.4, i % 7 === 0 ? 2.4 : 1.4);
    }
    ctx.globalAlpha = 1;
  }

  // Sun (becomes the moon after dusk).
  const glow = ctx.createRadialGradient(pal.sunX, pal.sunY, 4, pal.sunX, pal.sunY, 190);
  glow.addColorStop(0, rgb(pal.sun, 0.75));
  glow.addColorStop(1, rgb(pal.sun, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(pal.sunX - 200, pal.sunY - 200, 400, 400);
  ctx.fillStyle = rgb(pal.sun);
  ctx.beginPath();
  ctx.arc(pal.sunX, pal.sunY, pal.night > 0.6 ? 26 : 38, 0, Math.PI * 2);
  ctx.fill();
  if (pal.night > 0.6) {
    ctx.fillStyle = rgb(pal.skyTop, 0.9);
    ctx.beginPath();
    ctx.arc(pal.sunX + 13, pal.sunY - 7, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drifting clouds, warm-lit.
  ctx.fillStyle = rgb(mix(pal.skyLow, [255, 255, 255], 0.35), 0.5);
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + time * (4 + i)) % (W + 260)) - 130;
    const cy = 34 + (i * 37) % 110;
    cloud(ctx, cx, cy, 46 + (i % 3) * 22);
  }

  // Birds heading home.
  if (pal.night < 0.7) {
    ctx.strokeStyle = 'rgba(30,30,50,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 190 + time * 16) % (W + 120)) - 60;
      const by = 58 + i * 17 + Math.sin(time * 1.4 + i) * 5;
      const flap = Math.sin(time * 7 + i * 2) * 4;
      ctx.beginPath();
      ctx.moveTo(bx - 9, by - flap);
      ctx.quadraticCurveTo(bx, by + 3, bx, by);
      ctx.quadraticCurveTo(bx, by + 3, bx + 9, by - flap);
      ctx.stroke();
    }
  }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.5, r * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.7, y + r * 0.12, r * 0.9, r * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.75, y + r * 0.1, r * 0.95, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawMountains(ctx, pal) {
  // Far snow ridge.
  ctx.fillStyle = rgb(pal.hillFar);
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  const peaks = [[0, 168], [150, 92], [300, 150], [470, 70], [640, 142], [810, 84], [980, 150], [1140, 96], [1280, 158]];
  for (const [x, y] of peaks) ctx.lineTo(x, y);
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,244,230,0.85)';
  for (const [x, y] of peaks.slice(1, -1)) {
    if (y > 120) continue;
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 22); ctx.lineTo(x, y); ctx.lineTo(x + 20, y + 22);
    ctx.lineTo(x + 7, y + 15); ctx.lineTo(x, y + 21); ctx.lineTo(x - 8, y + 14);
    ctx.closePath(); ctx.fill();
  }
  // Near forested ridge.
  ctx.fillStyle = rgb(pal.hillNear);
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  const ridge = [[0, 196], [190, 158], [380, 192], [560, 150], [760, 190], [950, 156], [1130, 194], [1280, 172]];
  for (const [x, y] of ridge) ctx.lineTo(x, y);
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  // Pine silhouettes along both shores.
  ctx.fillStyle = rgb(pal.tree);
  for (let i = 0; i < 46; i++) {
    const x = (i * 61.7) % W;
    if (x > 240 && x < 1060 && i % 3 !== 0) continue;
    const base = SURFACE_Y - 2 - ((i * 29) % 26);
    const h = 30 + ((i * 41) % 34);
    pine(ctx, x, base, h);
  }
}

function pine(ctx, x, base, h) {
  ctx.fillRect(x - 1.6, base - h * 0.22, 3.2, h * 0.22);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.34 - i * 0.08);
    const y = base - h * (0.16 + i * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - w, y); ctx.lineTo(x, y - h * 0.36); ctx.lineTo(x + w, y);
    ctx.closePath(); ctx.fill();
  }
}

export function drawWater(ctx, pal, state, time) {
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  grad.addColorStop(0, rgb(pal.waterTop));
  grad.addColorStop(0.45, rgb(mix(pal.waterTop, pal.waterDeep, 0.55)));
  grad.addColorStop(1, rgb(pal.waterDeep));
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // Band tints + separators + labels: the depth choice must read at a glance.
  for (let i = 0; i < ZONES.length; i++) {
    const z = ZONES[i];
    ctx.fillStyle = z.tint;
    ctx.fillRect(0, z.top, W, z.bottom - z.top);
    if (state.zone === i && (state.phase === 'aim' || state.phase === 'charge')) {
      ctx.fillStyle = 'rgba(255,217,77,0.13)';
      ctx.fillRect(0, z.top, W, z.bottom - z.top);
      ctx.strokeStyle = 'rgba(255,217,77,0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 7]);
      ctx.strokeRect(4, z.top + 2, W - 8, z.bottom - z.top - 4);
      ctx.setLineDash([]);
    }
    if (i > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, z.top); ctx.lineTo(W, z.top); ctx.stroke();
    }
  }

  // God rays slanting from the sun side.
  if (pal.night < 0.85) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const rx = 620 + i * 92 + Math.sin(time * 0.4 + i * 1.9) * 16;
      const ray = ctx.createLinearGradient(rx, SURFACE_Y, rx - 130, 640);
      ray.addColorStop(0, `rgba(255,214,140,${0.09 * (1 - pal.night)})`);
      ray.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(rx, SURFACE_Y); ctx.lineTo(rx + 34, SURFACE_Y);
      ctx.lineTo(rx - 96, 640); ctx.lineTo(rx - 140, 640);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // Sun glitter path on the surface.
  ctx.fillStyle = rgb(pal.sun, 0.5);
  for (let i = 0; i < 42; i++) {
    const gx = pal.sunX - 90 + ((i * 53.7 + Math.sin(time * 2.2 + i) * 22) % 190);
    const gy = SURFACE_Y + 5 + (i * 29.3) % 66;
    const gw = 8 + (i % 5) * 6;
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(time * 1.8 + i * 2.3));
    ctx.fillRect(gx - gw / 2, gy, gw, 2.2);
  }
  ctx.globalAlpha = 1;

  // Surface wave line.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.03 + time * 2.4) * 2.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Lake bed: rocks and weed silhouettes.
  ctx.fillStyle = 'rgba(6,14,30,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, H - 12 - Math.abs(Math.sin(x * 0.013)) * 22);
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,70,60,0.8)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const x = (i * 97.3) % W;
    const sway = Math.sin(time * 1.1 + i * 1.6) * 7;
    ctx.beginPath();
    ctx.moveTo(x, H - 8);
    ctx.quadraticCurveTo(x + sway, H - 52, x + sway * 1.7, H - 84 - (i % 4) * 13);
    ctx.stroke();
  }
}

// Band labels drawn last (over reeds/dock) on dark pills so every band
// name stays readable in a screenshot.
export function drawBandLabels(ctx) {
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  for (const z of ZONES) {
    const text = `${z.name}  ${z.depthLabel}`;
    const w = ctx.measureText(text).width + 20;
    ctx.fillStyle = 'rgba(8,18,34,0.62)';
    ctx.beginPath();
    ctx.roundRect(10, z.top + 6, w, 27, 8);
    ctx.fill();
    ctx.fillStyle = z.label;
    ctx.fillText(text, 20, z.top + 25);
  }
}

export function drawDockAndAngler(ctx, pal, time, rodBend, lanternLevel) {
  // Dock planks + posts.
  ctx.fillStyle = '#5d4230';
  ctx.fillRect(0, DOCK_Y - 12, 268, 13);
  ctx.fillStyle = '#6f5040';
  for (let x = 4; x < 264; x += 34) ctx.fillRect(x, DOCK_Y - 12, 30, 4);
  ctx.fillStyle = '#43301f';
  for (const px of [26, 118, 226]) ctx.fillRect(px, DOCK_Y, 13, 96);
  // Tackle box, bucket, coiled rope.
  ctx.fillStyle = '#a63d2e'; ctx.fillRect(52, DOCK_Y - 34, 46, 22);
  ctx.fillStyle = '#7e2c20'; ctx.fillRect(52, DOCK_Y - 38, 46, 6);
  ctx.fillStyle = '#8a97a3';
  ctx.beginPath();
  ctx.moveTo(112, DOCK_Y - 30); ctx.lineTo(140, DOCK_Y - 30); ctx.lineTo(136, DOCK_Y - 12); ctx.lineTo(116, DOCK_Y - 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(226, DOCK_Y - 14, 17, 5, 0, 0, Math.PI * 2); ctx.stroke();

  // Lantern post: the night light source.
  ctx.fillStyle = '#43301f';
  ctx.fillRect(250, DOCK_Y - 96, 7, 96);
  ctx.fillRect(232, DOCK_Y - 100, 32, 6);
  const flicker = 0.9 + Math.sin(time * 11) * 0.05 + Math.sin(time * 23) * 0.05;
  const lanternGlow = 0.25 + pal.night * 0.75;
  const lg = ctx.createRadialGradient(240, DOCK_Y - 82, 2, 240, DOCK_Y - 82, 150 + lanternLevel * 26);
  lg.addColorStop(0, `rgba(255,196,96,${0.55 * lanternGlow * flicker})`);
  lg.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(60, DOCK_Y - 240, 380, 320);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(231, DOCK_Y - 94, 18, 24);
  ctx.fillStyle = `rgba(255,214,120,${0.55 + 0.45 * lanternGlow * flicker})`;
  ctx.fillRect(235, DOCK_Y - 90, 10, 16);

  // Angler: hat, coat, boots — a warm silhouette against the sky.
  // Leans back against the pull as the rod loads up.
  const ax = 168 - rodBend * 13, ay = DOCK_Y - 12;
  ctx.fillStyle = '#2e2a3d';
  ctx.fillRect(ax - 9, ay - 44, 8, 44);            // legs
  ctx.fillRect(ax + 3, ay - 44, 8, 44);
  ctx.fillRect(ax - 12, ay - 5, 13, 6);            // boots
  ctx.fillRect(ax + 2, ay - 5, 13, 6);
  ctx.fillStyle = '#c9562e';                        // rust-orange coat
  ctx.beginPath();
  ctx.moveTo(ax - 14, ay - 42);
  ctx.quadraticCurveTo(ax - 16, ay - 84, ax - 4, ay - 92);
  ctx.lineTo(ax + 12, ay - 92);
  ctx.quadraticCurveTo(ax + 18, ay - 70, ax + 14, ay - 42);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b48c';                        // head
  ctx.beginPath(); ctx.arc(ax + 4, ay - 102, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a34';                        // wide hat
  ctx.beginPath(); ctx.ellipse(ax + 4, ay - 110, 21, 5.5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 3, ay - 115, 11, 7, 0, Math.PI, Math.PI * 2); ctx.fill();
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#b34a26';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 10, ay - 84); ctx.lineTo(ROD_BASE.x - 4, ROD_BASE.y + 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 76); ctx.lineTo(ROD_BASE.x + 8, ROD_BASE.y + 30); ctx.stroke();
  ctx.lineCap = 'butt';

  return rodTip(ctx, rodBend);
}

// The rod is a quadratic curve; bend 0 = relaxed, 1 = doubled over.
export function rodTip(ctx, bend) {
  const tipX = 372 - bend * 86;
  const tipY = 92 + bend * 90;
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x - 16, ROD_BASE.y + 38);
  ctx.quadraticCurveTo(ROD_BASE.x + 96, ROD_BASE.y - 66 + bend * 40, tipX, tipY);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = '#8a6a42';
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x + 60, ROD_BASE.y - 34 + bend * 22);
  ctx.quadraticCurveTo(ROD_BASE.x + 120, ROD_BASE.y - 66 + bend * 44, tipX, tipY);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // Reel.
  ctx.fillStyle = '#8a97a3';
  ctx.beginPath(); ctx.arc(ROD_BASE.x + 14, ROD_BASE.y + 26, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d6a75';
  ctx.beginPath(); ctx.arc(ROD_BASE.x + 14, ROD_BASE.y + 26, 4.5, 0, Math.PI * 2); ctx.fill();
  return { x: tipX, y: tipY };
}

export function drawLine(ctx, tip, end, sag, tension) {
  const mx = (tip.x + end.x) / 2;
  const my = (tip.y + end.y) / 2 + sag;
  // A loaded line glows and straightens; a slack one sags and fades.
  if (tension > 0.55) {
    ctx.save();
    ctx.shadowColor = tension > 0.8 ? 'rgba(255,90,70,0.9)' : 'rgba(255,220,150,0.8)';
    ctx.shadowBlur = 7;
    ctx.strokeStyle = tension > 0.8 ? 'rgba(255,150,130,0.98)' : 'rgba(255,240,210,0.98)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(mx, my, end.x, end.y);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.strokeStyle = 'rgba(240,248,255,0.9)';
  ctx.lineWidth = tension > 0.05 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(mx, my, end.x, end.y);
  ctx.stroke();
}

// Deterministic pseudo-random in [0,1) from an index, for spray that
// holds still between frames instead of boiling.
function prand(i) {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// The crown of water a breaching fish throws up: foam ring, upward
// spikes, arcing droplets and mist, all lit from the sun side.
export function drawSplashCrown(ctx, x, y, scale, time, intensity = 1) {
  ctx.save();
  ctx.translate(x, y);
  // Foam patch churned white on the surface.
  for (let i = 0; i < 5; i++) {
    const r = (46 + i * 34) * scale;
    ctx.strokeStyle = `rgba(235,250,255,${(0.75 - i * 0.13) * intensity})`;
    ctx.lineWidth = 5 - i * 0.7;
    ctx.beginPath();
    ctx.ellipse(0, 4 + i * 3, r, r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(225,246,255,${0.5 * intensity})`;
  ctx.beginPath();
  ctx.ellipse(0, 2, 92 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Crown spikes leaning outward.
  for (let i = 0; i < 17; i++) {
    const f = i / 16 - 0.5;
    const bx = f * 190 * scale;
    const hgt = (92 - Math.abs(f) * 96 + prand(i) * 38) * scale * intensity;
    const lean = f * 90 * scale;
    const wdt = (13 - Math.abs(f) * 6) * scale;
    const grad = ctx.createLinearGradient(bx, 0, bx + lean, -hgt);
    grad.addColorStop(0, `rgba(210,240,255,${0.92 * intensity})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx - wdt, 4);
    ctx.quadraticCurveTo(bx + lean * 0.4, -hgt * 0.62, bx + lean, -hgt);
    ctx.quadraticCurveTo(bx + lean * 0.55 + wdt * 0.4, -hgt * 0.5, bx + wdt, 4);
    ctx.closePath();
    ctx.fill();
  }
  // Droplets on ballistic arcs, looping.
  for (let i = 0; i < 140; i++) {
    const phase = (time * (0.55 + prand(i + 40) * 0.5) + prand(i + 80)) % 1;
    const ang = -Math.PI / 2 + (prand(i + 120) - 0.5) * 1.9;
    const speed = (150 + prand(i + 160) * 230) * scale * intensity;
    const dx = Math.cos(ang) * speed * phase;
    const dy = Math.sin(ang) * speed * phase + 330 * scale * phase * phase;
    if (dy > 14) continue;
    const r = (1.6 + prand(i + 200) * 3.6) * scale;
    ctx.fillStyle = prand(i + 240) > 0.72
      ? `rgba(255,220,150,${0.95 * (1 - phase) * intensity})`
      : `rgba(230,248,255,${0.95 * (1 - phase * 0.7) * intensity})`;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Mist hanging over the churn.
  for (let i = 0; i < 7; i++) {
    const mx = (prand(i + 300) - 0.5) * 240 * scale;
    const my = -(26 + prand(i + 340) * 74) * scale;
    const mr = (30 + prand(i + 380) * 42) * scale;
    const mist = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
    mist.addColorStop(0, `rgba(240,250,255,${0.34 * intensity})`);
    mist.addColorStop(1, 'rgba(240,250,255,0)');
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Water streaming off a leaping fish's body and tail.
export function drawBodySpray(ctx, x, y, size, dir, angle, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(dir, 1);
  for (let i = 0; i < 46; i++) {
    const phase = (time * (0.8 + prand(i + 500) * 0.7) + prand(i + 540)) % 1;
    const along = (0.42 - prand(i + 580) * 1.05) * size;
    const drop = phase * phase * size * 0.62;
    const drift = -phase * size * 0.22;
    ctx.fillStyle = `rgba(232,248,255,${0.9 * (1 - phase)})`;
    ctx.beginPath();
    ctx.arc(along + drift, size * 0.16 + drop, 1.5 + prand(i + 620) * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Warm-over-teal grade and vignette, applied to the scene only.
export function drawGrade(ctx, pal) {
  const warm = ctx.createRadialGradient(pal.sunX, pal.sunY, 60, pal.sunX, pal.sunY, 900);
  warm.addColorStop(0, `rgba(255,176,84,${0.20 * (1 - pal.night)})`);
  warm.addColorStop(1, 'rgba(255,176,84,0)');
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
  // Reeds framing both edges.
  for (const side of [0, 1]) {
    for (let i = 0; i < 15; i++) {
      const x = side === 0 ? 6 + i * 7.5 : W - 6 - i * 7.5;
      const h = 92 + ((i * 47) % 74);
      const sway = Math.sin(time * 1.3 + i * 1.1 + side * 3) * 5;
      ctx.strokeStyle = i % 3 ? 'rgba(34,84,58,0.95)' : 'rgba(52,110,66,0.95)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x, H);
      ctx.quadraticCurveTo(x + sway * 0.4, H - h * 0.6, x + sway, H - h);
      ctx.stroke();
      if (i % 4 === 1) { // cattail head
        ctx.fillStyle = '#6b4423';
        ctx.beginPath();
        ctx.ellipse(x + sway, H - h + 12, 4.5, 15, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Lily pads with one pink bloom.
  const pads = [[330, 252, 30], [392, 262, 22], [1090, 256, 34], [1160, 268, 24], [1010, 266, 18]];
  for (const [x, y, r] of pads) {
    const bob = Math.sin(time * 1.6 + x) * 1.6;
    ctx.fillStyle = 'rgba(46,116,72,0.95)';
    ctx.beginPath();
    ctx.ellipse(x, y + bob, r, r * 0.32, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,200,140,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(x, y + bob, r * 0.7, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#f2a7c3';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(1090 + Math.cos(a) * 7, 246 + Math.sin(a) * 3.4, 7, 4.4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(1090, 246, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    if (p.kind === 'bubble') {
      ctx.strokeStyle = `rgba(200,240,255,${p.alpha})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${p.alpha * 0.8})`;
      ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.28, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'pollen') {
      ctx.fillStyle = `rgba(255,226,150,${p.alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'splash') {
      ctx.fillStyle = `rgba(220,245,255,${p.alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'ring') {
      ctx.strokeStyle = `rgba(255,255,255,${p.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255,217,77,${p.alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }
}
