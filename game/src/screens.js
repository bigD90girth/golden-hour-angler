// Overlay screens: the 24-species collection journal, the tackle shop with
// quest board and day log, the catch card, and help. These are the "what
// the day was worth" surfaces the screenshots must show.
import { SPECIES, RARITY_NAMES, RARITY_COLORS } from './species.js';
import { ZONES } from './depth-zones.js';
import { UPGRADES, upgradeCost, speciesFound } from './state.js';
import { drawFish } from './render-fish.js';
import { panel, roundRect } from './hud.js';

function dim(ctx) {
  ctx.fillStyle = 'rgba(6,12,24,0.62)';
  ctx.fillRect(0, 0, 1280, 800);
}

function closeHint(ctx, text) {
  ctx.fillStyle = '#cfe3f5';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, 726);
}

export function drawJournal(ctx, state, time) {
  dim(ctx);
  panel(ctx, 60, 36, 1160, 700, 0.92);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('📖 Collection Journal', 92, 88);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillText(`${speciesFound(state)} of 24 species found · ${state.caughtTotal} fish landed · best ${state.bestKg ? state.bestKg.toFixed(1) + ' kg ' + state.bestName : '—'}`, 92, 122);

  const cols = 6, cw = 186, ch = 128, ox = 84, oy = 142;
  SPECIES.forEach((s, i) => {
    const x = ox + (i % cols) * cw;
    const y = oy + Math.floor(i / cols) * ch;
    const entry = state.collection[s.id];
    ctx.fillStyle = entry ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, x, y, cw - 12, ch - 12, 12);
    ctx.fill();
    ctx.strokeStyle = entry ? RARITY_COLORS[s.rarity] : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = entry && s.legendary ? 3 : 1.5;
    ctx.stroke();
    drawFish(ctx, s, x + (cw - 12) / 2, y + 34, entry ? 100 : 90, 1, time + i, { silhouette: !entry, alpha: entry ? 1 : 0.75 });
    ctx.textAlign = 'center';
    if (entry) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 16.5px system-ui, sans-serif';
      ctx.fillText(s.name, x + (cw - 12) / 2, y + 76);
      ctx.fillStyle = RARITY_COLORS[s.rarity];
      ctx.font = '600 14px system-ui, sans-serif';
      const stars = '★'.repeat(entry.stars || 1) + '☆'.repeat(3 - (entry.stars || 1));
      ctx.fillText(`${RARITY_NAMES[s.rarity]} ${stars}`, x + (cw - 12) / 2, y + 94);
      ctx.fillStyle = '#a9c4de';
      ctx.fillText(`best ${entry.bestKg.toFixed(1)} kg · ×${entry.count}`, x + (cw - 12) / 2, y + 110);
    } else {
      ctx.fillStyle = '#8fa8bf';
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.fillText('???', x + (cw - 12) / 2, y + 80);
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.fillText(ZONES[s.zone].name, x + (cw - 12) / 2, y + 100);
    }
  });
  closeHint(ctx, 'Press J, Esc or click to go back to the lake');
}

// Returns clickable rects: {action:'buy'|'claim', id/index, x,y,w,h}
export function drawShop(ctx, state, time) {
  dim(ctx);
  panel(ctx, 60, 36, 1160, 700, 0.92);
  const rects = [];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('🛒 Tackle Shop', 92, 88);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins.toLocaleString()} coins`, 1188, 88);
  ctx.textAlign = 'left';
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3f5';
  ctx.fillText(`Today so far: ${state.caughtToday} fish landed, worth ${state.dayValue.toLocaleString()} coins. Spend it before the lanterns go out.`, 92, 120);

  UPGRADES.forEach((track, i) => {
    const x = 92 + (i % 2) * 556;
    const y = 142 + Math.floor(i / 2) * 196;
    const level = state.upgrades[track.id];
    const maxed = level >= track.max;
    const cost = maxed ? 0 : upgradeCost(track, level);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, x, y, 532, 180, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,140,0.3)';
    ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 25px system-ui, sans-serif';
    ctx.fillText(`${track.icon} ${track.name}`, x + 22, y + 40);
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffd98c';
    ctx.fillText(track.levels[level], x + 22, y + 70);
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillStyle = '#a9c4de';
    ctx.fillText(track.blurb, x + 22, y + 97);
    // Level pips.
    for (let p = 0; p < track.max; p++) {
      ctx.fillStyle = p < level ? '#ffb347' : 'rgba(255,255,255,0.18)';
      roundRect(ctx, x + 22 + p * 34, y + 112, 28, 12, 4); ctx.fill();
    }
    ctx.fillStyle = '#8fa8bf';
    ctx.font = '600 15px system-ui, sans-serif';
    if (!maxed) ctx.fillText(`Next: ${track.levels[level + 1]}`, x + 22, y + 150);
    else ctx.fillText('Fully upgraded. The lake fears you.', x + 22, y + 150);
    // Buy button.
    const bx = x + 356, by = y + 104, bw = 154, bh = 54;
    const afford = !maxed && state.coins >= cost;
    ctx.fillStyle = maxed ? 'rgba(255,255,255,0.14)' : afford ? '#57d977' : 'rgba(255,120,110,0.35)';
    roundRect(ctx, bx, by, bw, bh, 10); ctx.fill();
    ctx.fillStyle = maxed ? '#a9c4de' : '#12240f';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(maxed ? 'MAX' : `Buy · ${cost} 🪙`, bx + bw / 2, by + 35);
    ctx.textAlign = 'left';
    if (!maxed) rects.push({ action: 'buy', id: track.id, x: bx, y: by, w: bw, h: bh });
  });

  // Quest board + recent log along the bottom.
  const qy = 548;
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('📜 Quests', 92, qy);
  state.quests.forEach((q, i) => {
    const x = 92 + i * 372;
    ctx.fillStyle = q.done && !q.claimed ? 'rgba(87,217,119,0.20)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, x, qy + 14, 356, 92, 12); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px system-ui, sans-serif';
    wrapText(ctx, q.text, x + 16, qy + 42, 324, 22);
    ctx.fillStyle = '#a9c4de';
    ctx.font = '600 16px system-ui, sans-serif';
    const prog = q.kind === 'weight' ? `${q.progress.toFixed(1)} / ${q.n} kg` : `${Math.min(q.progress, q.n)} / ${q.n}`;
    ctx.fillText(q.claimed ? '✅ Claimed' : q.done ? `Done! Claim ${q.reward} 🪙` : `${prog} · reward ${q.reward} 🪙`, x + 16, qy + 88);
    if (q.done && !q.claimed) rects.push({ action: 'claim', index: i, x, y: qy + 14, w: 356, h: 92 });
  });
  ctx.fillStyle = '#ffd98c';
  ctx.font = '600 17px system-ui, sans-serif';
  const recent = state.log.slice(0, 4).map((l) => `${l.name} ${l.kg.toFixed(1)}kg +${l.coins}`).join('   ·   ');
  ctx.fillText(recent ? `Recent catches:  ${recent}` : 'Recent catches: none yet — cast into a band with silhouettes.', 92, qy + 140);
  closeHint(ctx, 'Press B, Esc or click outside a card to go back');
  return rects;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word; yy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

export function drawCatchCard(ctx, state, caught, time) {
  const { species, kg, coins, stars, isNew } = caught;
  dim(ctx);
  const x = 340, y = 150, w = 600, h = 460;
  panel(ctx, x, y, w, h, 0.94);
  ctx.strokeStyle = RARITY_COLORS[species.rarity];
  ctx.lineWidth = species.legendary ? 4 : 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = species.legendary ? '#ffd94d' : '#ffffff';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(species.legendary ? '⭐ LEGENDARY CATCH! ⭐' : '🎉 Landed!', 640, y + 58);
  if (isNew) {
    ctx.fillStyle = '#57d977';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText('✨ NEW SPECIES for the journal! ✨', 640, y + 92);
  }
  const bob = Math.sin(time * 3) * 5;
  drawFish(ctx, species, 640, y + 190 + bob, 300, 1, time, { wagSpeed: 9 });
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px system-ui, sans-serif';
  ctx.fillText(species.name, 640, y + 300);
  ctx.fillStyle = RARITY_COLORS[species.rarity];
  ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillText(`${RARITY_NAMES[species.rarity]} · ${ZONES[species.zone].name} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, 640, y + 334);
  ctx.fillStyle = '#ffd98c';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(`${kg.toFixed(2)} kg   →   +${coins.toLocaleString()} 🪙`, 640, y + 380);
  ctx.fillStyle = '#cfe3f5';
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillText(`Species ${speciesFound(state)}/24 · today ${state.caughtToday} fish worth ${state.dayValue.toLocaleString()} coins`, 640, y + 414);
  ctx.fillStyle = '#ffb347';
  roundRect(ctx, 520, y + h - 6, 240, 0, 0); // (button drawn below panel edge)
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('Click / Space to cast again', 640, y + h + 34);
}

export function drawHelp(ctx) {
  dim(ctx);
  panel(ctx, 290, 120, 700, 540, 0.94);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('How to fish', 340, 180);
  ctx.fillStyle = '#eaf4ff';
  ctx.font = '600 21px system-ui, sans-serif';
  const lines = [
    '1. Read the silhouettes. Fish swim in five depth',
    '    bands — set the DEPTH DIAL (W/S, wheel, or click)',
    '    to the band holding the fish you want.',
    '2. Hold Space / mouse to charge the cast, release',
    '    to throw. The lure sinks to your chosen depth.',
    '3. When it bites, click fast to hook it.',
    '4. HOLD to reel, RELEASE when tension runs red.',
    '    Fish run and dive — if the line stays past the',
    '    snap marker, it breaks and the fish is gone.',
    '5. Coins buy rod, line, lures and a better boat.',
    '    Fill all 24 journal pages before the season ends.',
    '',
    'Deeper = rarer, heavier, harder fights. At night the',
    'lantern draws the abyss up to meet you. M mutes.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 340, 226 + i * 31));
  closeHint(ctx, 'Press H or Esc to close');
}
