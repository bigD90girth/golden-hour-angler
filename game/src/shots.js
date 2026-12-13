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
    // Golden hour, mid-fight with the Golden Koi, day already worth showing.
    seedCollection(state, 13, rand);
    state.coins = 1240;
    state.dayValue = 1865;
    state.caughtToday = 14;
    state.sunT = 0.22;
    state.zone = 1;
    state.phase = 'fight';
    const koi = SPECIES.find((s) => s.id === 'golden-koi');
    const fight = startFightFn(koi, 4.8, 820, 402, state.upgrades);
    fight.tension = 0.66;
    fight.stamina = 0.58;
    fight.distance = 512;
    fight.x = 812;
    fight.y = 402;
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
    const fight = startFightFn(lev, 16.4, 860, 706, state.upgrades);
    fight.tension = 0.81;
    fight.stamina = 0.34;
    fight.distance = 552;
    fight.x = 852;
    fight.y = 684;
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
