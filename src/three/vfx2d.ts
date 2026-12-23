// @ts-nocheck
// 2D Comic-Book Action Overlay: Radial Speed Lines, Starburst Onomatopoeia, Hit Rings
export const VFX2D = (() => {
  let canvas, ctx, w = 390, h = 844, dpr = 2;
  const popups = [];
  const rings = [];
  let speedLineAlpha = 0;
  let speedLineColor = '#ffffff';
  let flashAlpha = 0;
  let flashColor = '#ffffff';

  function init(el) {
    canvas = el;
    ctx = el.getContext('2d');
    resize();
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function triggerSpeedLines(durationAlpha = 1.0, color = '#ffffff') {
    speedLineAlpha = Math.max(speedLineAlpha, durationAlpha);
    speedLineColor = color;
  }

  function triggerFlash(alpha = 0.45, color = '#ffffff') {
    flashAlpha = Math.max(flashAlpha, alpha);
    flashColor = color;
  }

  function popWord(text, x, y, opts = {}) {
    popups.push({
      text,
      x: x != null ? x : w * 0.5,
      y: y != null ? y : h * 0.36,
      vx: (Math.random() - 0.5) * 40,
      vy: opts.vy != null ? opts.vy : -55,
      rot: opts.rot != null ? opts.rot : (Math.random() - 0.5) * 0.32,
      size: opts.size || 34,
      color: opts.color || '#ffe135',
      bg: opts.bg || null,
      life: 0,
      maxLife: opts.life || 0.78
    });
  }

  function popRing(x, y, color = '#ffe135', maxR = 72) {
    rings.push({ x, y, color, maxR, life: 0, maxLife: 0.36 });
  }

  function drawStarburst(cx, cy, outerR, innerR, spikes, fill) {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#141026';
    ctx.stroke();
  }

  function tick(dt) {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    // 1. Comic Speed Lines radiating from screen center
    if (speedLineAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, speedLineAlpha);
      const cx = w * 0.5, cy = h * 0.45;
      const maxD = Math.hypot(w, h) * 0.72;
      const count = 42;
      const jitter = performance.now() * 0.015;
      ctx.fillStyle = speedLineColor;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.sin(i * 7 + jitter) * 0.025;
        const inner = Math.min(w, h) * (0.28 + (i % 3) * 0.055);
        const halfW = 0.012 + (i % 4) * 0.006;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a - halfW) * maxD, cy + Math.sin(a - halfW) * maxD);
        ctx.lineTo(cx + Math.cos(a + halfW) * maxD, cy + Math.sin(a + halfW) * maxD);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      speedLineAlpha = Math.max(0, speedLineAlpha - dt * 1.45);
    }

    // 2. Impact Flash
    if (flashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      flashAlpha = Math.max(0, flashAlpha - dt * 3.2);
    }

    // 3. Impact Rings + Comic Hit Stars
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      const t = r.life / r.maxLife;
      if (t >= 1) { rings.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(2, 9 * (1 - t));
      ctx.beginPath();
      ctx.arc(r.x, r.y, 14 + r.maxR * t, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Comic Onomatopoeia Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life += dt;
      const t = p.life / p.maxLife;
      if (t >= 1) { popups.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy *= 0.94;
      // Elastic pop scale
      const sc = t < 0.16 ? 0.35 + (t / 0.16) * 0.85 : t < 0.3 ? 1.2 - ((t - 0.16) / 0.14) * 0.2 : 1.0;
      const alpha = t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(sc, sc);
      ctx.globalAlpha = Math.max(0, alpha);

      if (p.bg) {
        drawStarburst(0, 0, p.size * 1.45, p.size * 0.92, 10, p.bg);
      }

      ctx.font = '900 ' + p.size + 'px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Hard comic drop shadow
      ctx.fillStyle = '#141026';
      ctx.fillText(p.text, 4, 5);
      // Thick ink stroke
      ctx.lineWidth = Math.max(6, p.size * 0.22);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#141026';
      ctx.strokeText(p.text, 0, 0);
      // Vivid fill
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }
  }

  function clear() { popups.length = 0; rings.length = 0; speedLineAlpha = 0; flashAlpha = 0; if (ctx) ctx.clearRect(0, 0, w, h); }
  return { init, resize, triggerSpeedLines, triggerFlash, popWord, popRing, clear, tick };
})();
