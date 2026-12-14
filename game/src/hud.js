// Heads-up display, rebuilt from the deep dive: Dave the Diver UI language —
// navy panels with HARD offset shadows (second solid colour, no blur),
// yellow square headlines, chunky toy gauges, and depth-band colour keys
// that recur from the water into the dial. Big type on purpose: the whole
// game must read from a single screenshot at 768x480.
import { ZONES } from './depth-zones.js';
import { speciesFound } from './state.js';

export const BUTTONS = [
  { id: 'journal', label: '📖 Journal', x: 936, y: 748, w: 150, h: 40 },
  { id: 'shop', label: '🛒 Shop', x: 1096, y: 748, w: 150, h: 40 },
];

// Dave depth colour-keys, shared by water tints, band labels and the dial.
export const ZONE_KEYS = ['#35c8dc', '#1fae8a', '#2b7fb8', '#2b4a9e', '#6a4ac8'];

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, alpha = 0.78) {
  // Hard offset shadow first — Dave's signature solid second colour.
  ctx.fillStyle = 'rgba(2,10,24,0.55)';
  roundRect(ctx, x + 5, y + 6, w, h, 14);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, `rgba(14,36,64,${alpha})`);
  g.addColorStop(1, `rgba(7,20,40,${alpha})`);
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,235,0.55)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,31,0.28)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, x + 3.5, y + 3.5, w - 7, h - 7, 11);
  ctx.stroke();
}

function sunLabel(sunT) {
  if (sunT < 0.3) return 'Golden hour';
  if (sunT < 0.62) return 'Dusk';
  return 'Lantern night';
}

export function drawTopBar(ctx, state) {
  panel(ctx, 12, 10, 1256, 56, 0.72);
  ctx.textAlign = 'left';
  // Yellow headline with teal hard shadow (Dave wordmark logic).
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillStyle = '#0e6e8c';
  ctx.fillText('Golden Hour Angler', 29, 50);
  ctx.fillStyle = '#ffd21f';
  ctx.fillText('Golden Hour Angler', 26, 47);
  const stats = [
    `🐟 Caught ${state.caughtTotal}`,
    `📖 Species ${speciesFound(state)}/24`,
    `🪙 ${state.coins.toLocaleString()}`,
    `🏆 Best ${state.bestKg ? state.bestKg.toFixed(1) + ' kg' : '—'}`,
    `Day ${state.day} · ${sunLabel(state.sunT)}`,
  ];
  ctx.font = '800 19px system-ui, sans-serif';
  let x = 356;
  for (const s of stats) {
    const w = ctx.measureText(s).width + 24;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    roundRect(ctx, x, 20, w, 36, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,220,235,0.3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(s, x + 12, 45);
    x += w + 10;
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(1232, 38, 15, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(1232, 38, 15, Math.PI, Math.PI + Math.PI * state.sunT); ctx.stroke();
}

export const DIAL = { x: 1150, y: 96, w: 118, rowH: 62 };

export function drawDepthDial(ctx, state, time) {
  const { x, y, w, rowH } = DIAL;
  panel(ctx, x - 8, y - 34, w + 16, rowH * 5 + 46, 0.72);
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0e6e8c';
  ctx.fillText('DEPTH DIAL', x + w / 2 + 2, y - 10);
  ctx.fillStyle = '#ffd21f';
  ctx.fillText('DEPTH DIAL', x + w / 2, y - 12);
  for (let i = 0; i < ZONES.length; i++) {
    const ry = y + i * rowH;
    const selected = state.zone === i;
    const pulse = selected ? 0.5 + 0.5 * Math.sin(time * 4) : 0;
    if (selected) {
      ctx.fillStyle = 'rgba(2,10,24,0.6)';
      roundRect(ctx, x + 4, ry + 5, w, rowH - 8, 10);
      ctx.fill();
      const g = ctx.createLinearGradient(0, ry, 0, ry + rowH);
      g.addColorStop(0, '#ffe14d');
      g.addColorStop(1, '#ffb347');
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.92 + pulse * 0.08;
      roundRect(ctx, x, ry, w, rowH - 8, 10);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fff6da';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else {
      // Unselected rows wear their depth colour-key, darkened.
      ctx.fillStyle = ZONE_KEYS[i] + '3d';
      roundRect(ctx, x, ry, w, rowH - 8, 10);
      ctx.fill();
      ctx.strokeStyle = ZONE_KEYS[i] + '99';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = ZONE_KEYS[i];
      ctx.fillRect(x, ry + 6, 5, rowH - 20);
    }
    ctx.fillStyle = selected ? '#3a2408' : '#eaf6ff';
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText(ZONES[i].name, x + w / 2 + (selected ? 0 : 3), ry + 24);
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillStyle = selected ? '#6b4a12' : '#b8d4ea';
    ctx.fillText(ZONES[i].depthLabel, x + w / 2 + (selected ? 0 : 3), ry + 45);
  }
  ctx.fillStyle = '#cfe9f5';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('W / S or wheel', x + w / 2, y + rowH * 5 + 6);
}

export function dialZoneAt(px, py) {
  const { x, y, w, rowH } = DIAL;
  if (px < x || px > x + w) return -1;
  const i = Math.floor((py - y) / rowH);
  return i >= 0 && i < ZONES.length ? i : -1;
}

export function drawTension(ctx, fight, time, valueCoins = 0) {
  const x = 236, y = 626, w = 808, h = 106;
  const danger = fight.tension > fight.snapAt - 0.12;
  panel(ctx, x, y, w, h, 0.88);
  if (danger) {
    ctx.strokeStyle = Math.sin(time * 14) > 0 ? '#ff4747' : '#ffb347';
    ctx.lineWidth = 3.4;
    roundRect(ctx, x, y, w, h, 14);
    ctx.stroke();
  } else if (fight.species.legendary) {
    ctx.strokeStyle = 'rgba(255,210,31,0.85)';
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 14);
    ctx.stroke();
  }
  const pct = Math.round(fight.tension * 100);
  ctx.textAlign = 'left';
  const name = fight.species.legendary ? `⭐ ${fight.species.name.toUpperCase()} ⭐` : fight.species.name.toUpperCase();
  let nameSize = 33;
  ctx.font = `900 ${nameSize}px system-ui, sans-serif`;
  while (ctx.measureText(name).width > 328 && nameSize > 18) {
    nameSize -= 2;
    ctx.font = `900 ${nameSize}px system-ui, sans-serif`;
  }
  ctx.fillStyle = '#0e6e8c';
  ctx.fillText(name, x + 25, y + 43);
  ctx.fillStyle = fight.species.legendary ? '#ffd21f' : '#ffffff';
  ctx.fillText(name, x + 22, y + 40);
  ctx.textAlign = 'right';
  ctx.font = '900 47px system-ui, sans-serif';
  ctx.fillStyle = '#0e6e8c';
  ctx.fillText(`${fight.kg.toFixed(1)} kg`, x + w - 265, y + 47);
  ctx.fillStyle = '#ffd21f';
  ctx.fillText(`${fight.kg.toFixed(1)} kg`, x + w - 268, y + 44);
  ctx.fillStyle = danger ? '#ff6b5e' : '#ffffff';
  ctx.fillText(`${pct}%`, x + w - 22, y + 44);
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillStyle = '#a9cfe8';
  ctx.fillText('LINE TENSION', x + w - 22, y + 62);
  if (valueCoins > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '800 19px system-ui, sans-serif';
    const tag = fight.leaping
      ? `💦 BREACHING — ease off! · stamina ${Math.round(fight.stamina * 100)}%`
      : `+${valueCoins.toLocaleString()} 🪙 if you land it · stamina ${Math.round(fight.stamina * 100)}%`;
    ctx.fillText(tag, x + 22, y + 64);
  }
  // Segmented chunky gauge (Dave toy-instrument style).
  const bx = x + 22, by = y + 74, bw = w - 44, bh = 20;
  ctx.fillStyle = 'rgba(2,10,24,0.75)';
  roundRect(ctx, bx - 2, by - 2, bw + 4, bh + 4, 9); ctx.fill();
  const segs = 36;
  const segW = bw / segs;
  for (let i = 0; i < segs; i++) {
    const f = i / segs;
    const filled = f < fight.tension;
    const col = f < 0.5 ? '#57d977' : f < 0.72 ? '#ffd21f' : f < 0.86 ? '#ff8a3c' : '#ff4747';
    ctx.fillStyle = filled ? col : 'rgba(255,255,255,0.13)';
    const sx = bx + i * segW + 1;
    if (i === 0) { roundRect(ctx, sx, by, segW - 2, bh, 6); ctx.fill(); }
    else if (i === segs - 1) { roundRect(ctx, sx, by, segW - 2, bh, 6); ctx.fill(); }
    else ctx.fillRect(sx, by, segW - 2, bh);
    if (filled) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(sx, by, segW - 2, 5);
    }
  }
  const snapX = bx + bw * fight.snapAt;
  ctx.fillStyle = '#ff4747';
  ctx.beginPath();
  ctx.moveTo(snapX, by - 3); ctx.lineTo(snapX - 7, by - 13); ctx.lineTo(snapX + 7, by - 13);
  ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(20,12,2,0.75)';
  const label = danger ? '⚠️ RELEASE!' : 'HOLD TO REEL';
  ctx.strokeText(label, bx + bw / 2, by + 15);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, bx + bw / 2, by + 15);
  ctx.textAlign = 'left';
}

export function drawBottomBar(ctx, state, prompt) {
  panel(ctx, 12, 740, 1256, 52, 0.72);
  ctx.textAlign = 'left';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffd98c';
  const logText = state.log.length
    ? `Today: ${state.caughtToday} fish · ${state.dayValue.toLocaleString()} coins — last: ${state.log[0].name} ${state.log[0].kg.toFixed(1)}kg (+${state.log[0].coins})`
    : `Today: 0 fish · 0 coins — the lake is waiting`;
  ctx.fillText(logText, 26, 759);
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(prompt, 26, 784);
  for (const b of BUTTONS) {
    ctx.fillStyle = 'rgba(2,10,24,0.6)';
    roundRect(ctx, b.x + 4, b.y + 5, b.w, b.h, 10); ctx.fill();
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, '#ffe14d'); g.addColorStop(1, '#ffb347');
    ctx.fillStyle = g;
    roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = '#fff6da'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3a2408';
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 27);
  }
  ctx.textAlign = 'left';
}

export function drawCastPower(ctx, power) {
  const x = 440, y = 700, w = 400, h = 26;
  panel(ctx, x - 12, y - 34, w + 24, h + 48, 0.82);
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0e6e8c';
  ctx.fillText('CAST POWER — release to throw!', x + w / 2 + 2, y - 10);
  ctx.fillStyle = '#ffd21f';
  ctx.fillText('CAST POWER — release to throw!', x + w / 2, y - 12);
  ctx.fillStyle = 'rgba(2,10,24,0.75)';
  roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 9); ctx.fill();
  const segs = 24, segW = w / segs;
  for (let i = 0; i < segs; i++) {
    const f = i / segs;
    ctx.fillStyle = f < power ? (f < 0.6 ? '#57d977' : f < 0.85 ? '#ffd21f' : '#ff8a3c') : 'rgba(255,255,255,0.13)';
    ctx.fillRect(x + i * segW + 1, y, segW - 2, h);
  }
}

export function drawMessage(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  ctx.font = '900 26px system-ui, sans-serif';
  const w = ctx.measureText(state.message).width + 48;
  panel(ctx, 640 - w / 2, 150, w, 52, 0.86);
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 640, 185);
}

export function drawBitePrompt(ctx, time) {
  const bounce = Math.abs(Math.sin(time * 9)) * 10;
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(20,10,0,0.9)';
  ctx.strokeText('❗ BITE! CLICK / SPACE ❗', 640, 180 - bounce);
  ctx.fillStyle = '#ffd21f';
  ctx.fillText('❗ BITE! CLICK / SPACE ❗', 640, 180 - bounce);
}
