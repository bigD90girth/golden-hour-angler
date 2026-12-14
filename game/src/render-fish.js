// Fish painter, rebuilt from the best-in-category deep dive
// (~/workspace/makefun/fishing-deepdive-best-in-category.md):
// Dave the Diver sprite material — countershaded body (dark saturated back,
// cream belly), overlapping scallop scale rows, gill plate + lateral line,
// translucent rayed fins, iris eye; Ridiculous Fishing thumbnail readability —
// warm dark outline, iconic silhouette per species; legendaries glow bigger.
// One parametric painter for all 24 species. Silhouette mode is the Dave
// background-fish treatment: same detailed shape, muted blue-grey value drop.
export function drawFish(ctx, species, x, y, size, dir, time, opts = {}) {
  const { silhouette = false, alpha = 1, hooked = false, wagSpeed = 6, angle = 0, rim = false } = opts;
  const wag = Math.sin(time * wagSpeed + x * 0.02) * 0.22;
  const len = size;
  const eel = !!species.eel;
  const hgt = size * (eel ? 0.17 : species.id === 'golden-koi' || species.id === 'void-koi' ? 0.4 : 0.42);
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;

  // Legendary aura: layered warm glow, strongest at the flank.
  if (!silhouette && species.pattern === 'glow') {
    for (const [r, a] of [[1.25, 0.16], [0.85, 0.24], [0.5, 0.3]]) {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, len * r);
      glow.addColorStop(0, hexA(species.body, a));
      glow.addColorStop(1, hexA(species.body, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, len * r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(len * 0.5, -hgt * 0.02);
    ctx.bezierCurveTo(len * 0.44, -hgt * 0.34, len * 0.24, -hgt * 0.58, -len * 0.02, -hgt * 0.56);
    ctx.bezierCurveTo(-len * 0.26, -hgt * 0.53, -len * 0.42, -hgt * 0.3, -len * 0.47, 0);
    ctx.bezierCurveTo(-len * 0.42, hgt * 0.32, -len * 0.24, hgt * 0.56, len * 0.02, hgt * 0.58);
    ctx.bezierCurveTo(len * 0.26, hgt * 0.58, len * 0.45, hgt * 0.3, len * 0.5, -hgt * 0.02);
    ctx.closePath();
  };

  // --- Fins behind the body: forked tail, dorsal, anal. Translucent
  // gradient membrane + ray lines fanning from the base. ---
  const finFill = (x0, y0, x1, y1) => {
    if (silhouette) return 'rgba(34,66,98,0.85)';
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, hexA(species.fin, 0.95));
    g.addColorStop(0.6, hexA(species.fin, 0.72));
    g.addColorStop(1, hexA(species.body, 0.34));
    return g;
  };
  const finRays = (bx, by, tips, n) => {
    if (silhouette) return;
    ctx.strokeStyle = hexA(species.fin, 0.55);
    ctx.lineWidth = Math.max(0.8, len * 0.007);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const tx = tips[0][0] + (tips[1][0] - tips[0][0]) * t;
      const ty = tips[0][1] + (tips[1][1] - tips[0][1]) * t;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + tx) / 2, (by + ty) / 2, tx, ty);
      ctx.stroke();
    }
  };

  // Tail: two forked lobes, wagging from the peduncle.
  ctx.save();
  ctx.translate(-len * 0.44, 0);
  ctx.rotate(wag);
  const tailL = eel ? 0.2 : 0.28, tailH = eel ? 0.5 : 0.72;
  ctx.fillStyle = finFill(0, 0, -len * tailL, 0);
  ctx.beginPath();
  ctx.moveTo(len * 0.03, -hgt * 0.14);
  ctx.bezierCurveTo(-len * tailL * 0.5, -hgt * tailH * 0.62, -len * tailL * 0.92, -hgt * tailH, -len * tailL, -hgt * tailH * 0.94);
  ctx.bezierCurveTo(-len * tailL * 0.66, -hgt * 0.3, -len * tailL * 0.44, -hgt * 0.08, -len * tailL * 0.4, 0);
  ctx.bezierCurveTo(-len * tailL * 0.44, hgt * 0.08, -len * tailL * 0.66, hgt * 0.3, -len * tailL, hgt * tailH * 0.94);
  ctx.bezierCurveTo(-len * tailL * 0.92, hgt * tailH, -len * tailL * 0.5, hgt * tailH * 0.62, len * 0.03, hgt * 0.14);
  ctx.closePath();
  ctx.fill();
  finRays(0, 0, [[-len * tailL * 0.96, -hgt * tailH * 0.9], [-len * tailL * 0.96, hgt * tailH * 0.9]], 7);
  ctx.restore();

  // Dorsal fin with a spiny leading edge.
  ctx.fillStyle = finFill(len * 0.1, -hgt * 0.4, -len * 0.2, -hgt * 0.95);
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -hgt * 0.44);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.8, -len * 0.16, -hgt * 0.76);
  ctx.quadraticCurveTo(-len * 0.3, -hgt * 0.7, -len * 0.3, -hgt * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -hgt * 0.3, len * 0.16, -hgt * 0.44);
  ctx.closePath();
  ctx.fill();
  finRays(-len * 0.04, -hgt * 0.42, [[len * 0.06, -hgt * 0.74], [-len * 0.27, -hgt * 0.58]], 6);
  // Anal fin.
  ctx.fillStyle = finFill(-len * 0.1, hgt * 0.4, -len * 0.3, hgt * 0.85);
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, hgt * 0.46);
  ctx.quadraticCurveTo(-len * 0.24, hgt * 0.86, -len * 0.34, hgt * 0.8);
  ctx.quadraticCurveTo(-len * 0.36, hgt * 0.55, -len * 0.3, hgt * 0.4);
  ctx.quadraticCurveTo(-len * 0.18, hgt * 0.36, -len * 0.08, hgt * 0.46);
  ctx.closePath();
  ctx.fill();
  finRays(-len * 0.2, hgt * 0.42, [[-len * 0.14, hgt * 0.72], [-len * 0.33, hgt * 0.74]], 4);

  // --- Body: countershaded gradient, dark back → flank → cream belly. ---
  const grad = ctx.createLinearGradient(0, -hgt * 0.6, 0, hgt * 0.62);
  if (silhouette) {
    grad.addColorStop(0, 'rgba(44,80,112,0.92)');
    grad.addColorStop(0.55, 'rgba(30,62,94,0.92)');
    grad.addColorStop(1, 'rgba(18,42,72,0.92)');
  } else {
    grad.addColorStop(0, mixHex(species.fin, '#5a2c08', 0.34));
    grad.addColorStop(0.3, shade(species.body, -30));
    grad.addColorStop(0.56, species.body);
    grad.addColorStop(0.84, mixHex(species.body, '#ffe9b8', 0.42));
    grad.addColorStop(1, mixHex(species.body, '#fff3d6', 0.6));
  }
  bodyPath();
  ctx.fillStyle = grad;
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    bodyPath();
    ctx.clip();

    // Pattern layer under the scales.
    if (species.pattern === 'stripes') {
      for (let i = 0; i < 5; i++) {
        const sx = len * (0.26 - i * 0.16);
        const g = ctx.createLinearGradient(sx - len * 0.05, 0, sx + len * 0.05, 0);
        g.addColorStop(0, hexA(species.fin, 0));
        g.addColorStop(0.5, hexA(species.fin, 0.72));
        g.addColorStop(1, hexA(species.fin, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(sx, 0, len * 0.052, hgt * 0.66, 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'spots') {
      const spots = [[0.26, -0.2, 0.05], [0.08, 0.14, 0.062], [-0.1, -0.24, 0.045], [-0.28, 0.06, 0.055], [0.36, 0.12, 0.04], [-0.02, -0.04, 0.038], [-0.36, -0.14, 0.04], [0.16, -0.34, 0.036]];
      for (const [px, py, pr] of spots) {
        const g = ctx.createRadialGradient(len * px, hgt * py, 1, len * px, hgt * py, len * pr);
        g.addColorStop(0, hexA(species.fin, 0.85));
        g.addColorStop(1, hexA(species.fin, 0.15));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(len * px, hgt * py, len * pr, len * pr * 0.78, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'glow') {
      // Koi/legendary patches: soft white-gold and deep-orange blotches.
      const patches = [[0.18, -0.26, 0.17, '#fff6da', 0.5], [-0.14, 0.1, 0.2, '#ffffff', 0.34], [-0.34, -0.18, 0.13, species.fin, 0.5], [0.34, 0.22, 0.12, species.fin, 0.38]];
      for (const [px, py, pr, col, a] of patches) {
        const g = ctx.createRadialGradient(len * px, hgt * py, 1, len * px, hgt * py, len * pr);
        g.addColorStop(0, hexA(col.startsWith('#') ? col : species.fin, a));
        g.addColorStop(1, hexA(col.startsWith('#') ? col : species.fin, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(len * px, hgt * py, len * pr, len * pr * 0.62, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bioluminescent dots along the lateral line.
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(len * (0.32 - i * 0.14), Math.sin(i * 1.4) * hgt * 0.07, Math.max(1.4, len * 0.016), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Scale rows: overlapping scallops, alternating tint, top-edge highlight.
    // Density scales with size so journal fish stay clean, hero fish rich.
    const scaleR = Math.max(5.5, len * 0.066);
    const rows = Math.ceil((hgt * 1.15) / (scaleR * 0.72));
    ctx.lineWidth = Math.max(0.9, len * 0.008);
    for (let r = 0; r < rows; r++) {
      const sy = -hgt * 0.52 + r * scaleR * 0.72;
      const fade = 1 - Math.abs(sy) / (hgt * 0.85);
      for (let c = 0; c < 11; c++) {
        const sx = len * 0.34 - c * scaleR * 1.28 + (r % 2) * scaleR * 0.64;
        if (sx < -len * 0.48) continue;
        ctx.strokeStyle = `rgba(90,44,4,${0.13 * fade})`;
        ctx.beginPath();
        ctx.arc(sx, sy, scaleR, Math.PI * 0.08, Math.PI * 0.92);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,250,224,${0.3 * fade})`;
        ctx.beginPath();
        ctx.arc(sx, sy - scaleR * 0.16, scaleR * 0.92, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
      }
    }

    // Lateral line.
    ctx.strokeStyle = 'rgba(40,24,6,0.28)';
    ctx.lineWidth = Math.max(1, len * 0.009);
    ctx.setLineDash([len * 0.02, len * 0.016]);
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -hgt * 0.02);
    ctx.quadraticCurveTo(-len * 0.05, hgt * 0.05, -len * 0.44, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Gill plate: shaded crescent + rim.
    const gill = ctx.createLinearGradient(len * 0.3, 0, len * 0.12, 0);
    gill.addColorStop(0, 'rgba(0,0,0,0)');
    gill.addColorStop(1, 'rgba(40,20,4,0.22)');
    ctx.fillStyle = gill;
    ctx.beginPath();
    ctx.ellipse(len * 0.2, 0, len * 0.11, hgt * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,28,6,0.4)';
    ctx.lineWidth = Math.max(1.2, len * 0.012);
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, hgt * 0.46, Math.PI * 0.62, Math.PI * 1.38);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.35)';
    ctx.beginPath();
    ctx.arc(len * 0.315, 0, hgt * 0.46, Math.PI * 0.66, Math.PI * 1.34);
    ctx.stroke();

    // Foil sheen sweeping a hooked fish.
    if (hooked) {
      const sweep = ((time * 0.55) % 1.6) - 0.8;
      const sheen = ctx.createLinearGradient(len * sweep, 0, len * (sweep + 0.36), 0);
      sheen.addColorStop(0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.5, 'rgba(255,244,200,0.22)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(-len * 0.55, -hgt * 0.7, len * 1.1, hgt * 1.4);
    }
    ctx.restore();
  }

  // Warm dark outline — thumbnail readability (Ridiculous Fishing).
  bodyPath();
  ctx.strokeStyle = silhouette ? 'rgba(8,22,40,0.9)' : 'rgba(46,26,8,0.55)';
  ctx.lineWidth = Math.max(1.4, len * 0.013);
  ctx.stroke();

  // Golden-hour rim light along the back.
  if (rim && !silhouette) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,190,80,0.95)';
    ctx.shadowBlur = len * 0.06;
    ctx.strokeStyle = 'rgba(255,230,160,0.98)';
    ctx.lineWidth = Math.max(2.4, len * 0.02);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(len * 0.48, -hgt * 0.1);
    ctx.bezierCurveTo(len * 0.4, -hgt * 0.38, len * 0.2, -hgt * 0.58, -len * 0.05, -hgt * 0.55);
    ctx.bezierCurveTo(-len * 0.26, -hgt * 0.52, -len * 0.4, -hgt * 0.3, -len * 0.46, -hgt * 0.04);
    ctx.stroke();
    ctx.restore();
  }

  // Pectoral fin over the flank, rayed and translucent.
  ctx.save();
  ctx.translate(len * 0.16, hgt * 0.16);
  ctx.rotate(0.55 + wag * 0.8);
  ctx.fillStyle = finFill(0, 0, -len * 0.05, hgt * 0.42);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.05, hgt * 0.2, len * 0.01, hgt * 0.4, -len * 0.06, hgt * 0.46);
  ctx.bezierCurveTo(-len * 0.11, hgt * 0.3, -len * 0.09, hgt * 0.1, 0, 0);
  ctx.closePath();
  ctx.fill();
  finRays(0, 0, [[len * 0.005, hgt * 0.4], [-len * 0.07, hgt * 0.42]], 4);
  ctx.restore();

  // Barbels: koi and catfish carry whiskers — the iconic feature.
  if ((species.whiskers || species.id === 'golden-koi' || species.id === 'void-koi') && !silhouette) {
    ctx.strokeStyle = hexA(species.fin, 0.9);
    ctx.lineWidth = Math.max(1.3, len * 0.014);
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.47, hgt * 0.1 * s);
      ctx.quadraticCurveTo(len * 0.64, hgt * 0.3 * s, len * 0.58, hgt * 0.6 * s);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }

  // Eye: iris ring, pupil, double highlight, lid arc. Hooked = alarmed.
  if (!silhouette) {
    const ex = len * 0.35, ey = -hgt * 0.14;
    const er = Math.min(14, len * (hooked ? 0.058 : 0.052));
    ctx.fillStyle = 'rgba(46,26,8,0.35)';
    ctx.beginPath(); ctx.arc(ex, ey - er * 0.18, er * 1.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffdf4';
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    const iris = ctx.createRadialGradient(ex, ey, 1, ex, ey, er * 0.72);
    iris.addColorStop(0, '#7a4a16');
    iris.addColorStop(0.7, '#4a2c0c');
    iris.addColorStop(1, '#241404');
    ctx.fillStyle = iris;
    ctx.beginPath(); ctx.arc(ex + er * 0.1, ey, er * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0c0c10';
    ctx.beginPath(); ctx.arc(ex + er * 0.14, ey, er * 0.44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex + er * 0.34, ey - er * 0.34, er * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex - er * 0.2, ey + er * 0.3, er * 0.12, 0, Math.PI * 2); ctx.fill();
    // Nostril + lips.
    ctx.fillStyle = 'rgba(46,26,8,0.6)';
    ctx.beginPath(); ctx.arc(len * 0.44, -hgt * 0.1, Math.max(1, len * 0.011), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(70,36,10,0.75)';
    ctx.lineWidth = Math.max(1.4, len * 0.016);
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (hooked) {
      ctx.arc(len * 0.465, hgt * 0.09, len * 0.03, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(120,40,30,0.55)';
      ctx.beginPath(); ctx.arc(len * 0.465, hgt * 0.09, len * 0.023, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.moveTo(len * 0.5, hgt * 0.02);
      ctx.quadraticCurveTo(len * 0.43, hgt * 0.13, len * 0.37, hgt * 0.11);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  } else {
    // Faint eye so silhouettes still read as fish, not blobs.
    ctx.fillStyle = 'rgba(190,225,245,0.5)';
    ctx.beginPath();
    ctx.arc(len * 0.35, -hgt * 0.14, Math.max(1.6, len * 0.026), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

export function mixHex(a, b, t) {
  const na = parseInt(a.slice(1), 16), nb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((na >> s) & 255) + (((nb >> s) & 255) - ((na >> s) & 255)) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
