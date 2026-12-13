// Central game state: progress, economy, upgrades, quests, day cycle.
// Kept in memory and mirrored to localStorage when available (no cookies).
import { SPECIES } from './species.js';

export const UPGRADES = [
  { id: 'rod', name: 'Rod', icon: '🎣', max: 5, baseCost: 120, blurb: 'Reels faster, tires fish sooner.', levels: ['Bamboo Cane', 'Cedar Rod', 'Graphite Rod', 'Carbon Pro', 'Goldenrod', 'Sunset Master'] },
  { id: 'line', name: 'Line', icon: '🧵', max: 5, baseCost: 100, blurb: 'Holds more tension before it snaps.', levels: ['Twine', 'Braided 10lb', 'Braided 25lb', 'Fluoro 40lb', 'Titan Thread', 'Dragon Silk'] },
  { id: 'lure', name: 'Lures', icon: '🪱', max: 5, baseCost: 90, blurb: 'Bites come sooner, rare fish notice you.', levels: ['Bread Crust', 'Worms', 'Shiny Spoon', 'Glow Jig', 'Prism Fly', 'Moonpearl Lure'] },
  { id: 'boat', name: 'Boat & Lantern', icon: '⛵', max: 5, baseCost: 160, blurb: 'Better spots: heavier fish, brighter nights.', levels: ['Old Dock', 'Rowboat', 'Sail Dinghy', 'Lantern Skiff', 'Glass-Bottom Boat', 'Golden Barge'] },
];

export function upgradeCost(track, level) {
  return Math.round(track.baseCost * Math.pow(2.1, level));
}

const QUEST_TEMPLATES = [
  { kind: 'zone', text: (q) => `Catch ${q.n} fish in the ${q.zoneName}`, reward: 150 },
  { kind: 'count', text: (q) => `Land ${q.n} fish today`, reward: 120 },
  { kind: 'weight', text: (q) => `Land a fish over ${q.n} kg`, reward: 200 },
  { kind: 'rare', text: (q) => `Catch ${q.n} rare-or-better fish`, reward: 260 },
  { kind: 'coins', text: (q) => `Earn ${q.n} coins from catches`, reward: 180 },
];

export function makeQuests(rand, zoneNames) {
  const quests = [];
  const used = new Set();
  while (quests.length < 3) {
    const t = QUEST_TEMPLATES[Math.floor(rand() * QUEST_TEMPLATES.length)];
    if (used.has(t.kind)) continue;
    used.add(t.kind);
    const q = { kind: t.kind, reward: t.reward, progress: 0, done: false, claimed: false };
    if (t.kind === 'zone') { q.zone = Math.floor(rand() * 5); q.zoneName = zoneNames[q.zone]; q.n = 3; }
    if (t.kind === 'count') q.n = 8;
    if (t.kind === 'weight') q.n = 4;
    if (t.kind === 'rare') q.n = 2;
    if (t.kind === 'coins') q.n = 600;
    q.text = t.text(q);
    quests.push(q);
  }
  return quests;
}

export function freshState(rand, zoneNames) {
  return {
    phase: 'aim',           // aim | charge | cast | sink | wait | bite | fight | caught
    overlay: null,          // null | journal | shop | help
    zone: 1,                // selected depth band (Reedbed)
    coins: 60,
    caughtTotal: 0,
    caughtToday: 0,
    dayValue: 0,            // coins earned from catches today
    day: 1,
    sunT: 0.18,             // 0 golden hour -> 1 deep night
    bestKg: 0,
    bestName: '',
    collection: {},         // speciesId -> {count, bestKg, stars}
    log: [],                // recent catches {name, kg, coins}
    upgrades: { rod: 0, line: 0, lure: 0, boat: 0 },
    quests: makeQuests(rand, zoneNames),
    message: '',
    messageT: 0,
  };
}

export function speciesFound(state) {
  return SPECIES.filter((s) => state.collection[s.id]).length;
}

export function recordCatch(state, species, kg, coins) {
  const entry = state.collection[species.id] || { count: 0, bestKg: 0, stars: 0 };
  const isNew = entry.count === 0;
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, kg);
  state.collection[species.id] = entry;
  state.caughtTotal += 1;
  state.caughtToday += 1;
  state.dayValue += coins;
  state.coins += coins;
  if (kg > state.bestKg) { state.bestKg = kg; state.bestName = species.name; }
  state.log.unshift({ name: species.name, kg, coins, legendary: !!species.legendary });
  state.log = state.log.slice(0, 6);
  for (const q of state.quests) {
    if (q.done) continue;
    if (q.kind === 'zone' && species.zone === q.zone) q.progress += 1;
    if (q.kind === 'count') q.progress += 1;
    if (q.kind === 'weight') q.progress = Math.max(q.progress, kg);
    if (q.kind === 'rare' && species.rarity >= 3) q.progress += 1;
    if (q.kind === 'coins') q.progress += coins;
    if (q.progress >= q.n) q.done = true;
  }
  return isNew;
}

const SAVE_KEY = 'golden-hour-angler-v1';
export function saveProgress(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: state.coins, caughtTotal: state.caughtTotal, bestKg: state.bestKg,
      bestName: state.bestName, collection: state.collection,
      upgrades: state.upgrades, day: state.day,
    }));
  } catch { /* storage unavailable: play session-only */ }
}
export function loadProgress(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    Object.assign(state, {
      coins: data.coins ?? state.coins,
      caughtTotal: data.caughtTotal ?? 0,
      bestKg: data.bestKg ?? 0,
      bestName: data.bestName ?? '',
      collection: data.collection ?? {},
      upgrades: { ...state.upgrades, ...(data.upgrades ?? {}) },
      day: data.day ?? 1,
    });
  } catch { /* corrupted save: start fresh */ }
}
