// Heads-up display: day counters, the depth dial, tension meter, the day
// log strip and contextual prompts. Big type on purpose — the whole game
// must read from a single screenshot.
import { ZONES } from './depth-zones.js';
import { speciesFound } from './state.js';

export const BUTTONS = [
  { id: 'journal', label: '📖 Journal', x: 936, y: 748, w: 150, h: 40 },
  { id: 'shop', label: '🛒 Shop', x: 1096, y: 748, w: 150, h: 40 },
];

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, alpha = 0.72) {
  ctx.fillStyle = `rgba(10,20,36,${alpha})`;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,140,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function sunLabel(sunT) {
  if (sunT < 0.3) return 'Golden hour';
  if (sunT < 0.62) return 'Dusk';
  return 'Lantern night';
}

export function drawTopBar(ctx, state) {
  panel(ctx, 12, 10, 1256, 56, 0.66);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.fillText('🎣 Golden Hour Angler', 26, 47);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  const stats = [
    `🐟 Caught ${state.caughtTotal}`,
    `📖 Species ${speciesFound(state)}/24`,
    `🪙 ${state.coins.toLocaleString()}`,
    `🏆 Best ${state.bestKg ? state.bestKg.toFixed(1) + ' kg' : '—'}`,
    `Day ${state.day} · ${sunLabel(state.sunT)}`,
  ];
  let x = 392;
  for (const s of stats) {
    ctx.fillText(s, x, 46);
    x += ctx.measureText(s).width + 26;
  }
  // Sun progress arc.
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(1232, 38, 15, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(1232, 38, 15, Math.PI, Math.PI + Math.PI * state.sunT); ctx.stroke();
}

export const DIAL = { x: 1150, y: 96, w: 118, rowH: 62 };

export function drawDepthDial(ctx, state, time) {
  const { x, y, w, rowH } = DIAL;
  panel(ctx, x - 8, y - 34, w + 16, rowH * 5 + 46, 0.66);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DEPTH DIAL', x + w / 2, y - 12);
  for (let i = 0; i < ZONES.length; i++) {
    const ry = y + i * rowH;
    const selected = state.zone === i;
    const pulse = selected ? 0.5 + 0.5 * Math.sin(time * 4) : 0;
    ctx.fillStyle = selected ? `rgba(255,183,71,${0.82 + pulse * 0.18})` : 'rgba(255,255,255,0.10)';
    roundRect(ctx, x, ry, w, rowH - 8, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.fillStyle = selected ? '#3a2408' : '#eaf4ff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(ZONES[i].name, x + w / 2, ry + 24);
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = selected ? '#6b4a12' : '#a9c4de';
    ctx.fillText(ZONES[i].depthLabel, x + w / 2, ry + 45);
  }
  ctx.fillStyle = '#cfe3f5';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('W / S or wheel', x + w / 2, y + rowH * 5 + 6);
}

export function dialZoneAt(px, py) {
  const { x, y, w, rowH } = DIAL;
  if (px < x || px > x + w) return -1;
  const i = Math.floor((py - y) / rowH);
  return i >= 0 && i < ZONES.length ? i : -1;
}

export function drawTension(ctx, fight, time, valueCoins = 0) {
  // Bottom-centre fight panel: species, weight, tension and what the
  // catch is worth, all big enough to read from a thumbnail.
  const x = 236, y = 626, w = 808, h = 106;
  const danger = fight.tension > fight.snapAt - 0.12;
  panel(ctx, x, y, w, h, 0.84);
  if (danger) {
    ctx.strokeStyle = Math.sin(time * 14) > 0 ? '#ff4747' : '#ffb347';
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 14);
    ctx.stroke();
  }
  const pct = Math.round(fight.tension * 100);
  ctx.textAlign = 'left';
  ctx.fillStyle = fight.species.legendary ? '#ffd94d' : '#ffffff';
  const name = fight.species.legendary ? `⭐ ${fight.species.name.toUpperCase()} ⭐` : fight.species.name.toUpperCase();
  let nameSize = 32;
  ctx.font = `900 ${nameSize}px system-ui, sans-serif`;
  while (ctx.measureText(name).width > 448 && nameSize > 18) {
    nameSize -= 2;
    ctx.font = `900 ${nameSize}px system-ui, sans-serif`;
  }
  ctx.fillText(name, x + 22, y + 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText(`${fight.kg.toFixed(1)} kg`, x + w - 268, y + 44);
  ctx.fillStyle = danger ? '#ff6b5e' : '#ffffff';
  ctx.fillText(`${pct}%`, x + w - 22, y + 44);
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#a9c4de';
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
  // Tension bar with safe / strain / snap zones.
  const bx = x + 22, by = y + 74, bw = w - 44, bh = 20;
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, '#57d977');
  grad.addColorStop(0.55, '#ffd94d');
  grad.addColorStop(0.82, '#ff8a3c');
  grad.addColorStop(1, '#ff4747');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, bx, by, bw, bh, 8); ctx.fill();
  ctx.save();
  roundRect(ctx, bx, by, bw, bh, 8); ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(bx, by, bw * Math.min(1, fight.tension), bh);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, bx, by, bw, bh, 8); ctx.stroke();
  // Snap marker.
  const snapX = bx + bw * fight.snapAt;
  ctx.fillStyle = '#ff4747';
  ctx.beginPath();
  ctx.moveTo(snapX, by - 3); ctx.lineTo(snapX - 7, by - 13); ctx.lineTo(snapX + 7, by - 13);
  ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillStyle = '#1c1408';
  ctx.fillText(danger ? '⚠️ RELEASE!' : 'HOLD TO REEL', bx + bw / 2, by + 15);
  ctx.textAlign = 'left';
}

export function drawBottomBar(ctx, state, prompt) {
  panel(ctx, 12, 740, 1256, 52, 0.66);
  ctx.textAlign = 'left';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(prompt, 26, 773);
  // Day log: what today was worth, always visible.
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffd98c';
  const logText = state.log.length
    ? `Today: ${state.caughtToday} fish · ${state.dayValue.toLocaleString()} coins — last: ${state.log[0].name} ${state.log[0].kg.toFixed(1)}kg (+${state.log[0].coins})`
    : `Today: 0 fish · 0 coins — the lake is waiting`;
  ctx.fillText(logText, 26, 752 - 4);
  for (const b of BUTTONS) {
    ctx.fillStyle = 'rgba(255,183,71,0.9)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.fillStyle = '#3a2408';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 27);
  }
  ctx.textAlign = 'left';
}

export function drawCastPower(ctx, power) {
  const x = 440, y = 700, w = 400, h = 26;
  panel(ctx, x - 12, y - 34, w + 24, h + 48, 0.75);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAST POWER — release to throw!', x + w / 2, y - 12);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57d977'); grad.addColorStop(0.7, '#ffd94d'); grad.addColorStop(1, '#ff8a3c');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w * power, h, 8); ctx.fill();
}

export function drawMessage(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  ctx.font = '800 26px system-ui, sans-serif';
  const w = ctx.measureText(state.message).width + 48;
  panel(ctx, 640 - w / 2, 150, w, 52, 0.82);
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 640, 185);
}

export function drawBitePrompt(ctx, time) {
  const bounce = Math.abs(Math.sin(time * 9)) * 10;
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(20,10,0,0.85)';
  ctx.strokeText('❗ BITE! CLICK / SPACE ❗', 640, 180 - bounce);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('❗ BITE! CLICK / SPACE ❗', 640, 180 - bounce);
}
