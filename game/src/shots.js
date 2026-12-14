// Seeded demo states for screenshots (?shot=cover|journal|abyss|shop).
// These set up real game state and let the normal renderer draw it —
// nothing is composited or faked outside the game's own code.
import { SPECIES } from './species.js';
import { recordCatch } from './state.js';

function seedCollection(state, count, rand) {
  const order = [...SPECIES].sort((a, b) => a.rarity - b.rarity || a.zone - b.zone);
  for (let i = 0; i < count && i < order.length; i++) {
    const s = order[i];
    const kg = s.minKg + (s.maxKg - s.minKg) * (0.35 + rand() * 0.5);
    const coins = Math.round(kg * s.coinsPerKg);
    recordCatch(state, s, kg, coins);
    state.collection[s.id].stars = kg > (s.minKg + s.maxKg) / 2 ? 2 : 1;
    if (i % 4 === 0) recordCatch(state, s, kg * 0.7, Math.round(coins * 0.7));
  }
}

export function applyShot(state, shot, rand, startFightFn) {
  if (!shot) return null;
  if (shot === 'cover') {
    // Golden hour, the Golden Koi mid-breach: out of the water, spray
    // flying, line bar-taut, day already worth showing.
    seedCollection(state, 16, rand);
    state.coins = 2480;
    state.dayValue = 3240;
    state.caughtToday = 19;
    state.bestKg = 6.4;
    state.bestName = 'Golden Koi';
    state.sunT = 0.2;
    state.zone = 1;
    state.phase = 'fight';
    const koi = SPECIES.find((s) => s.id === 'golden-koi');
    const fight = startFightFn(koi, 6.2, 770, 192, state.upgrades);
    fight.tension = 0.82;
    fight.stamina = 0.42;
    fight.distance = 500;
    fight.x = 770;
    fight.y = 192;
    fight.dir = -1;
    fight.leaping = true;
    fight.breachK = 0.42;
    fight.breachDir = -1;
    fight.angle = 0.42;
    fight.splashX = 898;
    fight.running = 0.6;
    return { fight, freezeSun: true, demoHold: true };
  }
  if (shot === 'journal') {
    seedCollection(state, 17, rand);
    state.coins = 2310;
    state.sunT = 0.4;
    state.overlay = 'journal';
    return { freezeSun: true };
  }
  if (shot === 'abyss') {
    seedCollection(state, 19, rand);
    state.coins = 3420;
    state.dayValue = 2980;
    state.caughtToday = 21;
    state.sunT = 0.97;
    state.zone = 4;
    state.phase = 'fight';
    state.upgrades = { rod: 3, line: 3, lure: 2, boat: 3 };
    const lev = SPECIES.find((s) => s.id === 'moonlit-leviathan');
    const fight = startFightFn(lev, 16.4, 840, 520, state.upgrades);
    fight.tension = 0.81;
    fight.stamina = 0.34;
    fight.distance = 540;
    fight.x = 840;
    fight.y = 520;
    return { fight, freezeSun: true, demoHold: true };
  }
  if (shot === 'shop') {
    seedCollection(state, 15, rand);
    state.coins = 2765;
    state.dayValue = 2140;
    state.caughtToday = 16;
    state.sunT = 0.55;
    state.upgrades = { rod: 2, line: 2, lure: 3, boat: 1 };
    state.quests.forEach((q, i) => {
      q.done = i === 0;
      q.claimed = false;
      q.progress = i === 0 ? q.n : Math.floor(q.n * 0.45);
    });
    state.overlay = 'shop';
    return { freezeSun: true };
  }
  return null;
}
