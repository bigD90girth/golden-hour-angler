// Golden Hour Angler — main loop, input and phase orchestration.
// Read the silhouettes, set the depth dial, cast, hook, and reel against
// the tension meter. Deeper bands hold rarer fish and harder fights.
import { SPECIES, pickSpecies, rollWeight, starsFor, coinsFor } from './species.js';
import { ZONES, SURFACE_Y, zoneCenterY } from './depth-zones.js';
import { freshState, recordCatch, saveProgress, loadProgress, makeQuests, UPGRADES, upgradeCost } from './state.js';
import { startCast, updateCast, startFight, updateFight } from './fight.js';
import { palette, drawSky, drawMountains, drawWater, drawBandLabels, drawDockAndAngler, drawLine, drawForeground, drawParticles, drawSplashCrown, drawBodySpray, drawGrade, W, H } from './render-lake.js';
import { drawFish } from './render-fish.js';
import { drawTopBar, drawDepthDial, drawTension, drawBottomBar, drawCastPower, drawMessage, drawBitePrompt, dialZoneAt, BUTTONS } from './hud.js';
import { drawJournal, drawShop, drawCatchCard, drawHelp } from './screens.js';
import { applyShot } from './shots.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

// Seeded RNG so ?seed= screenshots are stable; normal play reseeds by time.
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || (Date.now() % 100000);
function rand() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

const state = freshState(rand, ZONES.map((z) => z.name));
const shotName = params.get('shot');
if (!shotName) loadProgress(state);

let cast = null;
let fight = null;
let caught = null;
let power = 0;
let powerDir = 1;
let holding = false;
let biteTimer = 0;
let biteWindow = 0;
let approaching = null;
let shake = 0;
let shopRects = [];
let demo = null;

// Ambient swimmers: three per band so every depth choice is informed.
// The Golden Koi always cruises the Reedbed, glowing, daring you.
const ambient = [];
for (let zone = 0; zone < 5; zone++) {
  for (let i = 0; i < 3; i++) {
    const pool = SPECIES.filter((s) => s.zone === zone && !s.legendary);
    ambient.push({
      species: pool[Math.floor(rand() * pool.length)],
      zone,
      x: 360 + rand() * 720,
      y: zoneCenterY(zone) + (rand() - 0.5) * 44,
      dir: rand() < 0.5 ? -1 : 1,
      speed: 14 + rand() * 26,
      size: 62 + rand() * 54,
      phase: rand() * 10,
    });
  }
}
ambient.push({
  species: SPECIES.find((s) => s.id === 'golden-koi'),
  zone: 1, x: 700, y: zoneCenterY(1) + 18, dir: -1, speed: 17, size: 124, phase: 2,
});

const particles = [];
function spawn(kind, x, y, n, spread = 60) {
  for (let i = 0; i < n; i++) {
    particles.push({
      kind, x: x + (rand() - 0.5) * spread, y: y + (rand() - 0.5) * spread * 0.4,
      vx: (rand() - 0.5) * 46, vy: kind === 'bubble' ? -22 - rand() * 30 : (rand() - 0.7) * 60,
      r: kind === 'ring' ? 8 : 1.6 + rand() * 3.4,
      life: 0, maxLife: kind === 'ring' ? 1.1 : 1.6 + rand() * 1.8,
      alpha: 0.85,
    });
  }
}

function say(message, seconds = 2.6) {
  state.message = message;
  state.messageT = seconds;
  statusEl.textContent = message;
}

demo = applyShot(state, shotName, rand, startFight);
if (demo && demo.fight) {
  fight = demo.fight;
  const koi = ambient[ambient.length - 1];
  koi.x = 470; koi.y = zoneCenterY(1) + 26; koi.dir = 1;
  if (fight.leaping) {
    spawn('splash', fight.splashX, SURFACE_Y, 40, 170);
    spawn('ring', fight.splashX, SURFACE_Y + 4, 3, 10);
    spawn('spark', fight.x, fight.y - 60, 16, 220);
  }
}

function promptFor() {
  if (state.overlay) return 'Esc to return to the lake';
  switch (state.phase) {
    case 'aim': return `Set depth (W/S), hold Space/click to cast into the ${ZONES[state.zone].name}`;
    case 'charge': return 'Release to throw the lure!';
    case 'cast': return 'The lure is flying…';
    case 'sink': return `Sinking to the ${ZONES[state.zone].name}…`;
    case 'wait': return 'Waiting… click to reel in and recast';
    case 'bite': return 'BITE! Click / Space to hook it!';
    case 'fight': return 'HOLD to reel · RELEASE when it breaches or tension runs red';
    case 'caught': return 'Click / Space to cast again';
    default: return '';
  }
}

function beginCharge() {
  if (state.phase !== 'aim' || state.overlay) return;
  state.phase = 'charge';
  power = 0;
  powerDir = 1;
}

function releaseCast() {
  if (state.phase !== 'charge') return;
  cast = startCast(Math.max(0.12, power), state.zone);
  state.phase = 'cast';
  sfx.cast();
}

function hookFish() {
  const nightBoost = state.sunT > 0.62 ? 0.5 : 0;
  const species = pickSpecies(state.zone, rand, state.upgrades.lure * 0.35 + nightBoost);
  const boatBoost = 1 + state.upgrades.boat * 0.07;
  const kg = rollWeight(species, rand) * boatBoost;
  fight = startFight(species, kg, cast.x, cast.y, state.upgrades);
  state.phase = 'fight';
  approaching = null;
  sfx.hook();
  if (species.legendary) {
    shake = 9;
    say(`⭐ A legendary ${species.name} is on the line!`, 3.4);
  } else {
    say(`Hooked a ${species.name}!`, 2);
  }
  spawn('splash', cast.x, SURFACE_Y, 16, 70);
  spawn('ring', cast.x, SURFACE_Y + 4, 2, 6);
}

function landFish() {
  const coins = coinsFor(fight.species, fight.kg);
  const stars = starsFor(fight.species, fight.kg);
  const isNew = recordCatch(state, fight.species, fight.kg, coins);
  state.collection[fight.species.id].stars = Math.max(state.collection[fight.species.id].stars || 0, stars);
  caught = { species: fight.species, kg: fight.kg, coins, stars, isNew };
  fight = null;
  cast = null;
  state.phase = 'caught';
  sfx.land();
  if (caught.species.legendary || isNew) sfx.fanfare(); else sfx.coin();
  spawn('spark', 330, 210, 26, 130);
  spawn('splash', 310, SURFACE_Y, 18, 80);
  saveProgress(state);
}

function snapLine() {
  say(`💥 The line snapped! The ${fight.species.name} got away…`, 3.2);
  sfx.snap();
  shake = 6;
  fight = null;
  cast = null;
  state.phase = 'aim';
}

function reelIn() {
  cast = null;
  approaching = null;
  state.phase = 'aim';
  say('Reeled in. Pick a band with silhouettes and cast again.', 2);
}

function press() {
  ensureAudio();
  if (state.overlay) return;
  if (state.phase === 'aim') beginCharge();
  else if (state.phase === 'bite') hookFish();
  else if (state.phase === 'wait') reelIn();
  else if (state.phase === 'caught') { caught = null; state.phase = 'aim'; }
  holding = true;
}

function release() {
  holding = false;
  if (state.phase === 'charge') releaseCast();
}

function setZone(zone) {
  if (state.phase !== 'aim' && state.phase !== 'charge') return;
  const clamped = Math.max(0, Math.min(4, zone));
  if (clamped !== state.zone) {
    state.zone = clamped;
    sfx.dial();
    say(`${ZONES[clamped].name} ${ZONES[clamped].depthLabel} — ${ZONES[clamped].blurb}`, 2.2);
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const { x, y } = canvasPos(event);
  if (state.overlay === 'shop') {
    for (const r of shopRects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        if (r.action === 'buy') buyUpgrade(r.id);
        if (r.action === 'claim') claimQuest(r.index);
        return;
      }
    }
    state.overlay = null;
    return;
  }
  if (state.overlay) { state.overlay = null; return; }
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      state.overlay = b.id;
      return;
    }
  }
  const dialZone = dialZoneAt(x, y);
  if (dialZone >= 0 && (state.phase === 'aim' || state.phase === 'charge')) {
    setZone(dialZone);
    return;
  }
  press();
});
addEventListener('pointerup', release);
canvas.addEventListener('wheel', (event) => {
  event.preventDefault();
  setZone(state.zone + (event.deltaY > 0 ? 1 : -1));
}, { passive: false });

addEventListener('keydown', (event) => {
  if (event.repeat) return;
  ensureAudio();
  const key = event.key.toLowerCase();
  if (key === 'escape') { state.overlay = null; return; }
  if (key === 'j') { state.overlay = state.overlay === 'journal' ? null : 'journal'; return; }
  if (key === 'b') { state.overlay = state.overlay === 'shop' ? null : 'shop'; return; }
  if (key === 'h') { state.overlay = state.overlay === 'help' ? null : 'help'; return; }
  if (key === 'm') { say(toggleMute() ? '🔇 Muted' : '🔊 Sound on', 1.4); return; }
  if (state.overlay) return;
  if (key === 'w' || key === 'arrowup') setZone(state.zone - 1);
  else if (key === 's' || key === 'arrowdown') setZone(state.zone + 1);
  else if (key === ' ' || key === 'enter') { event.preventDefault(); press(); }
});
addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') release();
});

function buyUpgrade(id) {
  const track = UPGRADES.find((t) => t.id === id);
  const level = state.upgrades[id];
  if (level >= track.max) return;
  const cost = upgradeCost(track, level);
  if (state.coins < cost) {
    sfx.denied();
    say(`Not enough coins for ${track.levels[level + 1]} (${cost} 🪙).`, 2.2);
    return;
  }
  state.coins -= cost;
  state.upgrades[id] += 1;
  sfx.buy();
  say(`${track.icon} ${track.levels[level + 1]} — yours!`, 2.4);
  saveProgress(state);
}

function claimQuest(index) {
  const q = state.quests[index];
  if (!q.done || q.claimed) return;
  q.claimed = true;
  state.coins += q.reward;
  sfx.quest();
  say(`📜 Quest complete: +${q.reward} 🪙`, 2.6);
  saveProgress(state);
}

function update(dt, time) {
  if (state.messageT > 0) state.messageT -= dt;
  shake = Math.max(0, shake - dt * 22);

  // The sun sets over about six minutes; a new day resets the log.
  if (!demo || !demo.freezeSun) {
    state.sunT += dt / 360;
    if (state.sunT >= 1) {
      state.sunT = 0.04;
      state.day += 1;
      state.caughtToday = 0;
      state.dayValue = 0;
      state.quests = makeQuests(rand, ZONES.map((z) => z.name));
      say(`🌅 Day ${state.day} on the lake. Fresh quests on the board.`, 3.4);
      saveProgress(state);
    }
  }

  for (const fish of ambient) {
    if (approaching === fish && cast) {
      const dx = cast.x - fish.x, dy = cast.y - fish.y;
      const dist = Math.hypot(dx, dy) || 1;
      fish.x += (dx / dist) * 95 * dt;
      fish.y += (dy / dist) * 95 * dt;
      fish.dir = dx >= 0 ? 1 : -1;
    } else {
      fish.x += fish.dir * fish.speed * dt;
      fish.y += Math.sin(time * 1.3 + fish.phase) * 9 * dt;
      const center = zoneCenterY(fish.zone);
      fish.y += (center - fish.y) * dt * 0.25;
      if (fish.x < 330) fish.dir = 1;
      if (fish.x > 1120) fish.dir = -1;
    }
  }

  // Ambient bubbles and pollen.
  if (rand() < dt * 7) spawn('bubble', 340 + rand() * 760, 760 - rand() * 420, 1, 4);
  if (rand() < dt * 4) spawn('pollen', rand() * W, 90 + rand() * 130, 1, 4);
  for (const p of particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'ring') p.r += dt * 64;
    if (p.kind === 'splash') p.vy += 330 * dt;
    p.alpha = Math.max(0, 0.85 * (1 - p.life / p.maxLife));
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    if (particles[i].life > particles[i].maxLife) particles.splice(i, 1);
  }

  if (demo && demo.fight) return; // screenshot state: render, don't simulate
  if (state.overlay) return;

  if (state.phase === 'charge') {
    power += powerDir * dt * 1.15;
    if (power >= 1) { power = 1; powerDir = -1; }
    if (power <= 0) { power = 0; powerDir = 1; }
  } else if ((state.phase === 'cast' || state.phase === 'sink') && cast) {
    const event = updateCast(cast, dt);
    if (event === 'splash') {
      state.phase = 'sink';
      sfx.splash();
      spawn('splash', cast.x, SURFACE_Y, 14, 56);
      spawn('ring', cast.x, SURFACE_Y + 4, 2, 4);
    } else if (event === 'settled') {
      state.phase = 'wait';
      const lureBonus = 1 - state.upgrades.lure * 0.11;
      const nightBonus = state.sunT > 0.62 ? 0.75 : 1;
      biteTimer = (2.2 + rand() * 3.6 + state.zone * 0.55) * lureBonus * nightBonus;
      const inZone = ambient.filter((f) => f.zone === state.zone);
      approaching = inZone[Math.floor(rand() * inZone.length)] || null;
      sfx.plip();
    }
  } else if (state.phase === 'wait') {
    biteTimer -= dt;
    if (cast && rand() < dt * 2.2) spawn('ring', cast.x, SURFACE_Y + 4, 1, 2);
    if (biteTimer <= 0) {
      state.phase = 'bite';
      biteWindow = 0.95;
      sfx.bite();
      if (cast) { spawn('splash', cast.x, SURFACE_Y, 12, 60); spawn('ring', cast.x, SURFACE_Y + 4, 2, 4); }
    }
  } else if (state.phase === 'bite') {
    biteWindow -= dt;
    if (biteWindow <= 0) {
      state.phase = 'wait';
      biteTimer = 1.6 + rand() * 2.6;
      say('Too slow — it spat the lure. Wait for the next bite…', 2.2);
    }
  } else if (state.phase === 'fight' && fight) {
    const result = updateFight(fight, dt, holding, time);
    if (holding && rand() < dt * 9) sfx.reelTick();
    if (fight.tension > fight.snapAt - 0.1 && rand() < dt * 3) sfx.strain();
    if (rand() < dt * 5) spawn('bubble', fight.x, fight.y, 1, 30);
    if (fight.justBreached) {
      shake = Math.max(shake, 5);
      sfx.splash();
      spawn('splash', fight.splashX, SURFACE_Y, 34, 150);
      spawn('ring', fight.splashX, SURFACE_Y + 4, 3, 10);
      say(`💦 The ${fight.species.name} is out of the water — ease off!`, 1.8);
    }
    if (fight.justSplashed) {
      sfx.splash();
      spawn('splash', fight.x, SURFACE_Y, 26, 130);
      spawn('ring', fight.x, SURFACE_Y + 4, 3, 10);
    }
    if (result === 'landed') landFish();
    else if (result === 'snapped') snapLine();
  }
}

function drawLure(x, y, time) {
  const bob = Math.sin(time * 5) * 2;
  ctx.fillStyle = '#ff4747';
  ctx.beginPath(); ctx.arc(x, y + bob, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y + bob - 3, 4.4, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x + 3, y + bob + 9, 6, Math.PI * 0.15, Math.PI * 1.25);
  ctx.stroke();
}

// What the fish on the line is worth, popping beside it. It swells
// while the fish breaches — that is the moment it can all get away.
function drawValuePopup(fight, size, time) {
  const value = coinsFor(fight.species, fight.kg);
  const pop = fight.leaping ? 1.22 + Math.sin(time * 10) * 0.05 : 1;
  const px = Math.max(180, Math.min(1010, fight.x - size * 0.98));
  const py = Math.max(122, Math.min(596, fight.y + size * 0.4));
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.09);
  ctx.scale(pop, pop);
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = `+${value.toLocaleString()} coins`;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(24,14,2,0.92)';
  ctx.strokeText(label, 0, 0);
  ctx.fillStyle = '#0e6e8c';
  ctx.fillText(label, 3, 3);
  ctx.fillStyle = '#ffd21f';
  ctx.fillText(label, 0, 0);
  ctx.restore();
}

function render(time) {
  const pal = palette(state.sunT);
  ctx.save();
  if (shake > 0) ctx.translate((rand() - 0.5) * shake, (rand() - 0.5) * shake);
  drawSky(ctx, pal, time);
  drawMountains(ctx, pal);
  drawWater(ctx, pal, state, time);

  // Ambient silhouettes, golden koi in colour. The legendary on the
  // line is not also cruising the band, so it sits this out.
  for (const fish of ambient) {
    if (fight && fish.species.legendary && fish.species.id === fight.species.id) continue;
    const isKoi = fish.species.legendary;
    drawFish(ctx, fish.species, fish.x, fish.y, fish.size, fish.dir, time + fish.phase, {
      silhouette: !isKoi,
      alpha: isKoi ? 0.98 : 0.62,
      wagSpeed: 4.5,
      rim: isKoi,
    });
  }

  const bend = fight ? Math.min(1.05, 0.28 + fight.tension * 0.78) : state.phase === 'charge' ? 0.3 + power * 0.3 : 0.12;
  const tip = drawDockAndAngler(ctx, pal, time, bend, state.upgrades.boat);

  if (cast && (state.phase === 'cast' || state.phase === 'sink' || state.phase === 'wait' || state.phase === 'bite')) {
    drawLine(ctx, tip, cast, state.phase === 'cast' ? 26 : 58, 0);
    drawLure(cast.x, cast.y, time);
    if (state.phase === 'wait' || state.phase === 'bite') {
      ctx.strokeStyle = 'rgba(255,217,77,0.5)';
      ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.arc(cast.x, cast.y, 30 + Math.sin(time * 4) * 5, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  if (fight) {
    // Hooked fish are drawn big: weight is the trophy, so it shows.
    const size = 104 + Math.min(224, fight.kg * 34);
    if (fight.leaping) {
      drawSplashCrown(ctx, fight.splashX, SURFACE_Y + 6, 0.62 + Math.min(0.72, fight.kg * 0.1), time, 1);
    }
    drawFish(ctx, fight.species, fight.x, fight.y, size, fight.dir, time, {
      hooked: true,
      wagSpeed: fight.leaping ? 15 : fight.running > 0 ? 13 : 8,
      angle: fight.angle || 0,
      rim: true,
    });
    if (fight.leaping) drawBodySpray(ctx, fight.x, fight.y, size, fight.dir, fight.angle || 0, time);
    const mouth = {
      x: fight.x + Math.cos(fight.angle || 0) * fight.dir * size * 0.48,
      y: fight.y + Math.sin(fight.angle || 0) * fight.dir * size * 0.48 - 4,
    };
    const sag = fight.leaping ? 2 : fight.tension > 0.6 ? 5 : 16;
    drawLine(ctx, tip, mouth, sag, fight.tension);
    if (rand() < 0.3) spawn('bubble', fight.x, fight.y - 12, 1, 26);
    drawValuePopup(fight, size, time);
  }

  drawParticles(ctx, particles);
  drawForeground(ctx, pal, time);
  drawGrade(ctx, pal);
  if (!state.overlay) drawBandLabels(ctx);
  ctx.restore();

  if (!state.overlay) {
    drawTopBar(ctx, state);
    drawDepthDial(ctx, state, time);
    if (fight) drawTension(ctx, fight, time, coinsFor(fight.species, fight.kg));
    if (state.phase === 'charge') drawCastPower(ctx, power);
    if (state.phase === 'bite') drawBitePrompt(ctx, time);
    drawMessage(ctx, state);
    drawBottomBar(ctx, state, promptFor());
  }

  if (state.phase === 'caught' && caught) drawCatchCard(ctx, state, caught, time);
  if (state.overlay === 'journal') drawJournal(ctx, state, time);
  if (state.overlay === 'shop') shopRects = drawShop(ctx, state, time);
  if (state.overlay === 'help') drawHelp(ctx);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  update(dt, time);
  render(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (!shotName) {
  say('🎣 Set the depth dial, then hold Space to cast. J journal · B shop · H help', 4.5);
}
