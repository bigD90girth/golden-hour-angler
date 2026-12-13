// Fish drawing: one parametric painter for all 24 species. Silhouette mode
// renders the ambient swimmers you use to read each depth band; full colour
// is for the hooked fish and the journal.
export function drawFish(ctx, species, x, y, size, dir, time, opts = {}) {
  const { silhouette = false, alpha = 1, hooked = false, wagSpeed = 6 } = opts;
  const wag = Math.sin(time * wagSpeed + x * 0.02) * 0.22;
  const len = size;
  const hgt = size * (species.eel ? 0.16 : 0.42);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;

  if (!silhouette && species.pattern === 'glow') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 1.15);
    glow.addColorStop(0, hexA(species.body, 0.55));
    glow.addColorStop(1, hexA(species.body, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, len * 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  const body = silhouette ? 'rgba(10,26,44,0.85)' : species.body;
  const fin = silhouette ? 'rgba(10,26,44,0.85)' : species.fin;

  // Tail fin, wagging.
  ctx.save();
  ctx.translate(-len * 0.42, 0);
  ctx.rotate(wag);
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-len * 0.34, -hgt * 0.85);
  ctx.lineTo(-len * 0.26, 0);
  ctx.lineTo(-len * 0.34, hgt * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Body: teardrop, nose to the right.
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  if (silhouette) {
    grad.addColorStop(0, body); grad.addColorStop(1, body);
  } else {
    grad.addColorStop(0, shade(species.body, 28));
    grad.addColorStop(0.55, species.body);
    grad.addColorStop(1, shade(species.body, -34));
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.28, -hgt * 0.62, -len * 0.18, -hgt * 0.55, -len * 0.46, 0);
  ctx.bezierCurveTo(-len * 0.18, hgt * 0.55, len * 0.28, hgt * 0.62, len * 0.5, 0);
  ctx.fill();

  if (!silhouette) {
    // Belly light.
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(len * 0.08, hgt * 0.2, len * 0.3, hgt * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Patterns, clipped to the body.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(len * 0.5, 0);
    ctx.bezierCurveTo(len * 0.28, -hgt * 0.62, -len * 0.18, -hgt * 0.55, -len * 0.46, 0);
    ctx.bezierCurveTo(-len * 0.18, hgt * 0.55, len * 0.28, hgt * 0.62, len * 0.5, 0);
    ctx.clip();
    if (species.pattern === 'stripes') {
      ctx.fillStyle = hexA(species.fin, 0.75);
      for (let i = 0; i < 4; i++) {
        const sx = len * (0.22 - i * 0.17);
        ctx.beginPath();
        ctx.ellipse(sx, 0, len * 0.045, hgt * 0.62, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'spots') {
      ctx.fillStyle = hexA(species.fin, 0.8);
      const spots = [[0.24, -0.14], [0.05, 0.12], [-0.12, -0.18], [-0.28, 0.08], [0.34, 0.1], [-0.05, -0.05]];
      for (const [px, py] of spots) {
        ctx.beginPath();
        ctx.arc(len * px, hgt * py, len * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'glow') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(len * (0.3 - i * 0.16), Math.sin(i * 2.1) * hgt * 0.16, len * 0.028, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Dorsal + pectoral fins.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -hgt * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -hgt * 0.95, -len * 0.24, -hgt * 0.4);
  ctx.quadraticCurveTo(-len * 0.05, -hgt * 0.3, len * 0.12, -hgt * 0.42);
  ctx.fill();
  ctx.save();
  ctx.translate(len * 0.14, hgt * 0.18);
  ctx.rotate(0.5 + wag * 0.7);
  ctx.beginPath();
  ctx.ellipse(0, hgt * 0.22, len * 0.07, hgt * 0.3, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (species.whiskers && !silhouette) {
    ctx.strokeStyle = hexA(species.fin, 0.9);
    ctx.lineWidth = Math.max(1.2, len * 0.016);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, hgt * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.66, hgt * 0.3 * s, len * 0.6, hgt * 0.62 * s);
      ctx.stroke();
    }
  }

  // Eye + mouth. Hooked fish get a wide, alarmed eye.
  if (!silhouette) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(len * 0.34, -hgt * 0.12, len * (hooked ? 0.062 : 0.05), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14202e';
    ctx.beginPath();
    ctx.arc(len * 0.355, -hgt * 0.12, len * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,32,46,0.55)';
    ctx.lineWidth = Math.max(1, len * 0.014);
    ctx.beginPath();
    if (hooked) ctx.arc(len * 0.46, hgt * 0.1, len * 0.045, 0, Math.PI * 2);
    else { ctx.moveTo(len * 0.5, hgt * 0.04); ctx.quadraticCurveTo(len * 0.42, hgt * 0.12, len * 0.36, hgt * 0.1); }
    ctx.stroke();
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
