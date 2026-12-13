// The five depth bands of the lake. The depth dial picks one before each
// cast; silhouettes swim in every band so the choice is always informed.
// y coordinates are in the game's 1280x800 logical space; water surface 232.
export const SURFACE_Y = 232;

export const ZONES = [
  { name: 'Shallows', depthLabel: '0–2 m', top: 248, bottom: 348, tint: 'rgba(64,180,190,0.10)', label: '#bdf3ec', blurb: 'Sunlit and busy. Small fish, quick bites.' },
  { name: 'Reedbed', depthLabel: '2–5 m', top: 348, bottom: 452, tint: 'rgba(46,140,120,0.12)', label: '#a8e6c8', blurb: 'Weeds and ambush. The Golden Koi drifts here.' },
  { name: 'Thermocline', depthLabel: '5–9 m', top: 452, bottom: 560, tint: 'rgba(38,96,150,0.16)', label: '#a5d3f2', blurb: 'The cold seam. Strong, fast swimmers.' },
  { name: 'Deep', depthLabel: '9–15 m', top: 560, bottom: 672, tint: 'rgba(26,52,110,0.22)', label: '#93a8e8', blurb: 'Dark and heavy. Bring a strong line.' },
  { name: 'Abyss', depthLabel: '15 m+', top: 672, bottom: 788, tint: 'rgba(14,20,64,0.34)', label: '#b39af0', blurb: 'Lantern light only. Legends sleep here.' },
];

export function zoneCenterY(zone) {
  const z = ZONES[zone];
  return (z.top + z.bottom) / 2;
}

// Where the lure rests inside a band (slightly above centre, fish rise to it).
export function lureDepthY(zone) {
  const z = ZONES[zone];
  return z.top + (z.bottom - z.top) * 0.42;
}

export function zoneAtY(y) {
  for (let i = 0; i < ZONES.length; i++) {
    if (y >= ZONES[i].top && y < ZONES[i].bottom) return i;
  }
  return y < ZONES[0].top ? 0 : ZONES.length - 1;
}
