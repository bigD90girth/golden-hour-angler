// Cast, sink, bite and the reel fight. Pure simulation: main.js feeds it
// input and time, and renders whatever it reports.
import { lureDepthY, SURFACE_Y } from './depth-zones.js';

export function startCast(power, zone) {
  const targetX = 430 + power * 560;
  return {
    phase: 'cast', t: 0, zone,
    x: 372, y: 92,
    fromX: 372, fromY: 92,
    targetX, targetY: SURFACE_Y + 4,
    depthY: lureDepthY(zone),
    vx: 0, vy: 0,
  };
}

// Returns events: 'splash' when the lure lands, 'settled' at depth.
export function updateCast(cast, dt) {
  cast.t += dt;
  if (cast.phase === 'cast') {
    const dur = 0.85;
    const k = Math.min(1, cast.t / dur);
    cast.x = cast.fromX + (cast.targetX - cast.fromX) * k;
    const arc = Math.sin(k * Math.PI) * 150;
    cast.y = cast.fromY + (cast.targetY - cast.fromY) * k - arc;
    if (k >= 1) {
      cast.phase = 'sink';
      cast.t = 0;
      return 'splash';
    }
  } else if (cast.phase === 'sink') {
    cast.y += (cast.depthY - cast.y) * Math.min(1, dt * 1.6);
    cast.x += Math.sin(cast.t * 3.2) * 14 * dt; // lure wobble on the way down
    if (Math.abs(cast.depthY - cast.y) < 3) {
      cast.y = cast.depthY;
      return 'settled';
    }
  }
  return null;
}

export function startFight(species, kg, x, y, upgrades) {
  return {
    species, kg, x, y,
    dir: -1,
    tension: 0.34,
    snapAt: 0.86 + upgrades.line * 0.026,   // better line, later snap
    snapGrace: 0,
    stamina: 1,
    distance: Math.max(180, x - 300),       // px of line still out
    runT: 1.2 + Math.random() * 1.6,        // time until next run/dive
    running: 0,
    vy: 0,
    // Breach: a strong fish periodically bursts clean out of the water.
    // Holding through a breach spikes tension; easing off bleeds it.
    leaping: false,
    breachT: 0,
    breachDur: 0.95,
    breachK: 0,
    breachDir: -1,
    breachCooldown: 1.6 + Math.random() * 1.4,
    splashX: x,
    angle: 0,
    justBreached: false,
    justSplashed: false,
    landed: false,
    snapped: false,
    reelSpeed: 62 + upgrades.rod * 17,
    tireRate: 0.055 + upgrades.rod * 0.012,
  };
}

// holding = player reeling. Returns 'landed' | 'snapped' | null.
export function updateFight(fight, dt, holding, time) {
  const strength = fight.species.fight * (0.65 + fight.kg / 14);
  fight.justBreached = false;
  fight.justSplashed = false;
  fight.breachCooldown -= dt;
  fight.runT -= dt;
  if (fight.runT <= 0 && fight.running <= 0) {
    fight.running = 0.7 + Math.random() * 0.9;
    fight.runT = 1.4 + Math.random() * 2.2;
    fight.vy = (Math.random() - 0.35) * 130; // dive or surge upward
    // A run near the surface often turns into a full breach: the fish
    // throws itself out of the water and hangs on the line.
    if (!fight.leaping && fight.breachCooldown <= 0 && fight.y < 460
        && strength > 0.85 && Math.random() < 0.8) {
      fight.leaping = true;
      fight.breachT = fight.breachDur;
      fight.breachK = 0;
      fight.breachDir = fight.dir;
      fight.splashX = fight.x;
      fight.tension += 0.1;
      fight.stamina = Math.max(0, fight.stamina - 0.045); // the jump costs it
      fight.justBreached = true;
    }
  }
  if (fight.running > 0) fight.running -= dt;
  const running = fight.running > 0;

  if (holding) {
    fight.distance -= fight.reelSpeed * dt * (running ? 0.25 : 1);
    // Reeling against a breaching fish is how lines snap.
    fight.tension += dt * (0.34 + strength * 0.30 + (running ? 0.42 : 0) + (fight.leaping ? 0.55 : 0));
    if (fight.tension < fight.snapAt - 0.18) {
      fight.stamina -= dt * fight.tireRate * (1.6 - strength * 0.35);
    }
  } else {
    fight.tension -= dt * 0.85;
    fight.distance += dt * (running ? 95 * strength : 16);
    fight.stamina += dt * 0.012; // resting lets it recover a little
  }
  if (running && !holding) fight.tension += dt * 0.22;

  fight.tension = Math.max(0.05, Math.min(1.05, fight.tension));
  fight.stamina = Math.max(0, Math.min(1, fight.stamina));
  fight.distance = Math.max(0, Math.min(760, fight.distance));

  // Fish position: distance out from the dock, swimming against the line.
  fight.x = 300 + fight.distance + Math.sin(time * 2.1) * 8;
  if (fight.leaping) {
    fight.breachT -= dt;
    fight.breachK = Math.max(0, Math.min(1, 1 - fight.breachT / fight.breachDur));
    const k = fight.breachK;
    fight.dir = fight.breachDir;
    // Parabolic arc out of the water, nose up then tail-first back in.
    fight.y = SURFACE_Y + 26 - Math.sin(k * Math.PI) * (150 + fight.kg * 9);
    fight.angle = fight.breachDir * (-0.68 + k * 1.5);
    fight.splashX = fight.x + fight.breachDir * 60;
    if (fight.breachT <= 0) {
      fight.leaping = false;
      fight.angle = 0;
      fight.y = SURFACE_Y + 44;
      fight.vy = 60;
      fight.breachCooldown = 2.4 + Math.random() * 2.2;
      fight.justSplashed = true;
    }
  } else {
    fight.angle *= Math.pow(0.001, dt);
    fight.y += fight.vy * dt + Math.sin(time * 3.4) * 26 * dt;
    fight.vy *= Math.pow(0.25, dt);
    const zoneTop = 258, zoneBottom = 772;
    fight.y = Math.max(zoneTop, Math.min(zoneBottom, fight.y));
    fight.dir = running ? 1 : -1;
  }

  if (fight.tension >= fight.snapAt) {
    fight.snapGrace += dt;
    if (fight.snapGrace > 0.55) { fight.snapped = true; return 'snapped'; }
  } else {
    fight.snapGrace = Math.max(0, fight.snapGrace - dt * 2);
  }
  if (fight.distance <= 26 || fight.stamina <= 0) {
    fight.landed = true;
    return 'landed';
  }
  return null;
}
