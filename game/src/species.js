// The 24 fish of Golden Hour Angler, grouped by the depth band they live in.
// rarity: 1 common .. 5 legendary. weight in kg, coins paid per kg landed.
// pattern drives render-fish: plain, stripes, spots, glow (legendaries).
export const SPECIES = [
  // Shallows — sunlit, easy, small
  { id: 'sunbleak', name: 'Sunbleak', zone: 0, rarity: 1, minKg: 0.1, maxKg: 0.6, coinsPerKg: 14, body: '#f2c14e', fin: '#d98a2b', pattern: 'plain', fight: 0.5 },
  { id: 'pebble-perch', name: 'Pebble Perch', zone: 0, rarity: 1, minKg: 0.2, maxKg: 0.9, coinsPerKg: 16, body: '#8fb573', fin: '#5d7f45', pattern: 'stripes', fight: 0.6 },
  { id: 'ribbon-minnow', name: 'Ribbon Minnow', zone: 0, rarity: 1, minKg: 0.05, maxKg: 0.3, coinsPerKg: 22, body: '#7fd4c1', fin: '#3f9c86', pattern: 'plain', fight: 0.4 },
  { id: 'amber-dace', name: 'Amber Dace', zone: 0, rarity: 2, minKg: 0.3, maxKg: 1.2, coinsPerKg: 24, body: '#e08a3c', fin: '#b35f1e', pattern: 'spots', fight: 0.7 },
  { id: 'golden-koi', name: 'Golden Koi', zone: 0, rarity: 5, minKg: 2.0, maxKg: 6.5, coinsPerKg: 220, body: '#ffd94d', fin: '#ff9d2e', pattern: 'glow', fight: 1.6, legendary: true },
  // Reedbed — weeds and ambush
  { id: 'reed-pikelet', name: 'Reed Pikelet', zone: 1, rarity: 1, minKg: 0.4, maxKg: 1.8, coinsPerKg: 20, body: '#6a9a4f', fin: '#44652f', pattern: 'stripes', fight: 0.9 },
  { id: 'moss-carp', name: 'Moss Carp', zone: 1, rarity: 1, minKg: 0.8, maxKg: 3.4, coinsPerKg: 15, body: '#7a8b5a', fin: '#55663c', pattern: 'spots', fight: 0.8 },
  { id: 'lantern-frogfish', name: 'Lantern Frogfish', zone: 1, rarity: 2, minKg: 0.3, maxKg: 1.1, coinsPerKg: 46, body: '#c96f4a', fin: '#8f4526', pattern: 'spots', fight: 0.7 },
  { id: 'willow-bream', name: 'Willow Bream', zone: 1, rarity: 2, minKg: 0.5, maxKg: 2.2, coinsPerKg: 28, body: '#b8c98a', fin: '#87995c', pattern: 'plain', fight: 0.8 },
  { id: 'copper-tench', name: 'Copper Tench', zone: 1, rarity: 3, minKg: 0.9, maxKg: 3.8, coinsPerKg: 44, body: '#b87333', fin: '#7e4a1c', pattern: 'plain', fight: 1.0 },
  // Thermocline — the cold seam, strong swimmers
  { id: 'silverfin-trout', name: 'Silverfin Trout', zone: 2, rarity: 2, minKg: 0.6, maxKg: 2.8, coinsPerKg: 38, body: '#c7d6dd', fin: '#7d97a3', pattern: 'spots', fight: 1.1 },
  { id: 'mist-salmon', name: 'Mist Salmon', zone: 2, rarity: 3, minKg: 1.2, maxKg: 5.5, coinsPerKg: 52, body: '#d99a8a', fin: '#a35f4d', pattern: 'plain', fight: 1.3 },
  { id: 'glass-eel', name: 'Glass Eel', zone: 2, rarity: 3, minKg: 0.4, maxKg: 1.6, coinsPerKg: 74, body: '#a8e6e0', fin: '#5fb3ab', pattern: 'plain', fight: 1.0, eel: true },
  { id: 'storm-bass', name: 'Storm Bass', zone: 2, rarity: 2, minKg: 0.8, maxKg: 3.6, coinsPerKg: 40, body: '#5d7d99', fin: '#3a5468', pattern: 'stripes', fight: 1.2 },
  { id: 'violet-char', name: 'Violet Char', zone: 2, rarity: 4, minKg: 0.7, maxKg: 3.0, coinsPerKg: 96, body: '#8a6fc9', fin: '#5a4391', pattern: 'spots', fight: 1.4 },
  // Deep — dark, heavy, patient
  { id: 'indigo-catfish', name: 'Indigo Catfish', zone: 3, rarity: 2, minKg: 1.5, maxKg: 7.0, coinsPerKg: 36, body: '#46548c', fin: '#2c3560', pattern: 'plain', fight: 1.3, whiskers: true },
  { id: 'velvet-sturgeon', name: 'Velvet Sturgeon', zone: 3, rarity: 3, minKg: 2.5, maxKg: 11.0, coinsPerKg: 48, body: '#6b6f7d', fin: '#434653', pattern: 'stripes', fight: 1.5 },
  { id: 'ember-carp', name: 'Ember Phoenix Carp', zone: 3, rarity: 5, minKg: 3.0, maxKg: 9.0, coinsPerKg: 260, body: '#ff7a3c', fin: '#c93a1e', pattern: 'glow', fight: 1.9, legendary: true },
  { id: 'pale-wels', name: 'Pale Wels', zone: 3, rarity: 3, minKg: 2.0, maxKg: 9.5, coinsPerKg: 42, body: '#b9b3a4', fin: '#7d7666', pattern: 'spots', fight: 1.4, whiskers: true },
  { id: 'obsidian-perch', name: 'Obsidian Perch', zone: 3, rarity: 4, minKg: 1.0, maxKg: 4.2, coinsPerKg: 110, body: '#2e2a3d', fin: '#17141f', pattern: 'stripes', fight: 1.5 },
  // Abyss — lantern light only
  { id: 'abyss-lanternfish', name: 'Abyss Lanternfish', zone: 4, rarity: 3, minKg: 0.5, maxKg: 2.0, coinsPerKg: 120, body: '#3d5a80', fin: '#243a56', pattern: 'glow', fight: 1.2 },
  { id: 'void-koi', name: 'Void Koi', zone: 4, rarity: 4, minKg: 1.8, maxKg: 6.0, coinsPerKg: 170, body: '#4a3a6b', fin: '#2c2145', pattern: 'spots', fight: 1.7 },
  { id: 'crystal-coelacanth', name: 'Crystal Coelacanth', zone: 4, rarity: 4, minKg: 4.0, maxKg: 14.0, coinsPerKg: 150, body: '#7fb8c9', fin: '#4d7f8f', pattern: 'spots', fight: 1.8 },
  { id: 'moonlit-leviathan', name: 'Moonlit Leviathan', zone: 4, rarity: 5, minKg: 8.0, maxKg: 24.0, coinsPerKg: 340, body: '#dfe9f5', fin: '#8fb0cc', pattern: 'glow', fight: 2.3, legendary: true },
];

export const RARITY_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['', '#c9d4d8', '#8fd48a', '#6fc3e7', '#c39af0', '#ffd94d'];

export function speciesInZone(zone) {
  return SPECIES.filter((s) => s.zone === zone);
}

// Weighted pick: rarer species bite less; lure level and night shift odds up.
export function pickSpecies(zone, rand, rareBoost = 0) {
  const pool = speciesInZone(zone);
  const weights = pool.map((s) => {
    const base = [0, 100, 55, 26, 10, 2.2][s.rarity];
    return base * (1 + rareBoost * (s.rarity - 1) * 0.45);
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = rand() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}

// Weight skews small; a 3-star fish is a genuine trophy.
export function rollWeight(species, rand) {
  const t = Math.pow(rand(), 1.6);
  return species.minKg + (species.maxKg - species.minKg) * t;
}

export function starsFor(species, kg) {
  const t = (kg - species.minKg) / (species.maxKg - species.minKg);
  return t > 0.82 ? 3 : t > 0.45 ? 2 : 1;
}

export function coinsFor(species, kg) {
  return Math.max(2, Math.round(kg * species.coinsPerKg * (species.legendary ? 1.5 : 1)));
}
