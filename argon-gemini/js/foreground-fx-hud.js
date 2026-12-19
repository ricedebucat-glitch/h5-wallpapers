/*
 * PROJECT ARGON // GEMINI — foreground FX + HUD module
 * Plasma arc, foreground blades, title and telemetry HUD.
 * Unpacked from the original standalone wallpaper; rendering code unchanged.
 */

window.Argon = window.Argon || {};
window.Argon.foreground = (() => {
// High-Density Foreground Constructivist Blades, Welding Plasma Arc FX & Swiss Telemetry HUD
// 1920x1080 | Exact mathematical seamless loop for p in [0, 1) | ZERO translucent right-side box!

const W = 1920;
const H = 1080;

function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
function easeOutExpo(t) { t = clamp(t, 0, 1); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

// Deterministic hash on integer steps -> crisp crackling electric jitter that loops seamlessly!
function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function drawFourStar(ctx, x, y, rOut, rIn, rot, fill, stroke = null, lw = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

// 1. WELDING TORCH PLASMA LIGHTNING ARC, TARGETING RETICLE & FLOATING 4-POINT NEON STARS
function drawWeldingArcFX(ctx, torchX, torchY, p, opts = {}) {
  const { inverted = false, surge = 0 } = opts;
  const t2pi = p * Math.PI * 2;
  const ink = inverted ? "#F4F1EC" : "#141729";
  const cyn = inverted ? "#5CE1FF" : "#1FB6F0";
  const mag = inverted ? "#FF74E8" : "#DE4EC8";
  const ind = inverted ? "#8E7EF0" : "#564EB8";

  // Quantized 32-step crackling phase across the 16s loop (wraps cleanly: step 0 == step 320)
  const stepQ = Math.floor(p * 320) % 320;
  const flare = 0.45 + 0.35 * Math.pow(0.5 + 0.5 * Math.sin(t2pi * 6), 2) + surge * 1.15;

  ctx.save();
  ctx.translate(torchX, torchY);

  // Outer snap-in industrial targeting brackets
  const brkR = 64 - surge * 14 + Math.sin(t2pi * 2) * 4;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(i * (Math.PI / 2) + Math.PI / 4 + Math.sin(t2pi) * 0.15);
    ctx.beginPath();
    ctx.moveTo(brkR - 12, -10);
    ctx.lineTo(brkR, -10);
    ctx.lineTo(brkR, 10);
    ctx.lineTo(brkR - 12, 10);
    ctx.stroke();
    ctx.restore();
  }

  // Counter-rotating dashed reticle ring
  ctx.save();
  ctx.rotate(t2pi * 2);
  ctx.strokeStyle = cyn;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([14, 8, 4, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 44 + flare * 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Expanding geometric diamond shockwaves (2 periodic waves)
  for (let k = 0; k < 2; k++) {
    const cyc = (p * 4 + k * 0.5) % 1;
    const rad = 18 + easeOutExpo(cyc) * (105 + surge * 55);
    const a = (1 - cyc) * (0.65 + surge * 0.3);
    if (a > 0.04) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.rotate(Math.PI / 4 + k * 0.35);
      ctx.strokeStyle = k === 0 ? cyn : mag;
      ctx.lineWidth = 2.4 * (1 - cyc) + 0.8;
      ctx.strokeRect(-rad / 2, -rad / 2, rad, rad);
      ctx.restore();
    }
  }

  // PROCEDURAL JAGGED ELECTRIC WELDING LIGHTNING ARCS (5 crackling filaments!)
  const arcCount = surge > 0.15 ? 7 : 5;
  for (let i = 0; i < arcCount; i++) {
    const baseAng = -Math.PI * 0.95 + (i / Math.max(1, arcCount - 1)) * Math.PI * 1.15;
    const hSeed = stepQ * 13 + i * 71;
    const arcLen = (52 + hash1(hSeed) * 68) * (0.85 + surge * 0.75);
    const segs = 5;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let s = 1; s <= segs; s++) {
      const f = s / segs;
      const jitter = (hash1(hSeed + s * 17) - 0.5) * 28 * Math.sin(f * Math.PI);
      const px = Math.cos(baseAng) * arcLen * f - Math.sin(baseAng) * jitter;
      const py = Math.sin(baseAng) * arcLen * f + Math.cos(baseAng) * jitter;
      ctx.lineTo(px, py);
    }
    ctx.strokeStyle = i % 2 === 0 ? cyn : mag;
    ctx.lineWidth = 2.6 + surge * 1.4;
    ctx.stroke();

    // Hot white core filament
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // High-velocity flying vector spark streaks (10 periodic sparks)
  for (let i = 0; i < 10; i++) {
    const cyc = (p * 6 + i * 0.11) % 1;
    const ang = -Math.PI * 1.15 + (i / 10) * Math.PI * 1.45;
    const dist = 22 + easeOutExpo(cyc) * (130 + surge * 65);
    const len = (1 - cyc) * 26;
    if (len > 2) {
      ctx.strokeStyle = i % 3 === 0 ? mag : cyn;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * dist, Math.sin(ang) * dist);
      ctx.lineTo(Math.cos(ang) * (dist + len), Math.sin(ang) * (dist + len));
      ctx.stroke();
    }
  }

  // Intense electric 4-point welding core star
  drawFourStar(ctx, 0, 0, 30 + flare * 16, 7 + flare * 3, Math.sin(t2pi * 2) * 0.2, cyn, ink, 1.8);
  drawFourStar(ctx, 0, 0, 17 + flare * 8, 4, Math.PI / 4, "#FFFFFF");
  ctx.restore();

  // Floating Constructivist 4-point neon stars (homage to her original character sheet!)
  const floatingStars = [
    { x: torchX - 88, y: torchY - 62, r: 34, phase: 0.0, col: cyn, rim: ind },
    { x: torchX - 118, y: torchY + 72, r: 24, phase: 1.8, col: mag, rim: ink },
    { x: 1626, y: 214, r: 32, phase: 3.1, col: cyn, rim: ink },
    { x: 1664, y: 392, r: 18, phase: 4.4, col: mag, rim: ind },
  ];
  for (const st of floatingStars) {
    const sy = st.y + Math.sin(t2pi * 2 + st.phase) * 12;
    const sx = st.x + Math.cos(t2pi + st.phase) * 6;
    const sc = 1 + surge * 0.22;
    // Offset shadow silhouette for bold graphic print depth
    drawFourStar(ctx, sx + 5, sy + 5, st.r * sc, st.r * 0.30 * sc, Math.sin(t2pi + st.phase) * 0.16, ink);
    drawFourStar(ctx, sx, sy, st.r * sc, st.r * 0.30 * sc, Math.sin(t2pi + st.phase) * 0.16, st.col, "#FFFFFF", 2);
    drawFourStar(ctx, sx, sy, st.r * 0.45 * sc, st.r * 0.14 * sc, Math.sin(t2pi + st.phase) * 0.16, "#FFFFFF");
  }
}

// 2. FOREGROUND RAZOR INTERLOCKING BLADES & ARCHITECTURAL RULER FRAMING (ZERO frosted box!)
function drawForegroundBlades(ctx, p, opts = {}) {
  const { inverted = false, impact = 0 } = opts;
  const t2pi = p * Math.PI * 2;
  const bg = inverted ? "#0F1224" : "#F4F1EC";
  const ink = inverted ? "#F4F1EC" : "#141729";
  const ind = inverted ? "#4038A8" : "#564EB8";
  const cyn = inverted ? "#5CE1FF" : "#1FB6F0";
  const mag = inverted ? "#FF6EE6" : "#DE4EC8";

  ctx.save();
  const cutDrift = Math.sin(t2pi) * 18;
  const bladeSlide = Math.sin(t2pi) * 28 + impact * 22;

  // FOREGROUND BOTTOM-LEFT LAUNCHING CONSTRUCTIVIST BARS (interlocking IN FRONT of hair tips for razor depth!)
  const drawFGBLBar = (x0, th, len, col) => {
    const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
    const nx = -uy, ny = ux;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x0, H);
    ctx.lineTo(x0 + ux * len, H + uy * len);
    ctx.lineTo(x0 + ux * len + nx * th, H + uy * len + ny * th);
    ctx.lineTo(x0 + nx * th, H + ny * th);
    ctx.closePath();
    ctx.fill();
  };
  const blFG = Math.sin(t2pi) * 22 + impact * 32;
  // Crisp cyan bar slashing diagonally OVER the pink hair tips from bottom-left!
  drawFGBLBar(376, 18, 340 + blFG * 1.3, cyn);
  // Thin ink spear cutting across lower-left hair
  drawFGBLBar(404, 8, 430 + blFG * 1.6, ink);
  // Sharp neon-magenta accent bar launching from bottom-left corner
  drawFGBLBar(118, 12, 210 + blFG, mag);

  // Paper negative-space vertical bar cleanly biting lower-left hair tips
  ctx.fillStyle = bg;
  ctx.fillRect(618, 870 + cutDrift * 0.6, 52, 210);
  // Thin cyan registration accent inside cut
  ctx.fillStyle = cyn;
  ctx.fillRect(618, 870 + cutDrift * 0.6, 52, 6);

  // Mid-bottom stepped negative-space wedge biting lower jacket/belt edge
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(1005, 766 + cutDrift * 0.4);
  ctx.lineTo(1315, 966 + cutDrift * 0.4);
  ctx.lineTo(1315, 1080);
  ctx.lineTo(1080, 1080);
  ctx.closePath();
  ctx.fill();

  // Sharp ink trim edge along the wedge
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(1005, 766 + cutDrift * 0.4);
  ctx.lineTo(1315, 966 + cutDrift * 0.4);
  ctx.stroke();

  // RAZOR 45° DIAGONAL BLADE ASSEMBLY IN BOTTOM-RIGHT (clean, vivid, zero ugly grey box!)
  const drawDiag = (xBottom, width, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(xBottom, 1080);
    ctx.lineTo(1920, 1080 - (1920 - xBottom));
    ctx.lineTo(1920, 1080 - (1920 - xBottom) + width);
    ctx.lineTo(xBottom + width, 1080);
    ctx.closePath();
    ctx.fill();
  };

  // Thin leading magenta razor
  drawDiag(1264 + bladeSlide * 1.15, 12, mag);
  // Wide electric cyan primary blade
  drawDiag(1292 + bladeSlide, 74, cyn);

  // Scrolling kinetic white chevron dashes embedded inside the cyan blade!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1292 + bladeSlide, 1080);
  ctx.lineTo(1920, 1080 - (1920 - (1292 + bladeSlide)));
  ctx.lineTo(1920, 1080 - (1920 - (1292 + bladeSlide)) + 74);
  ctx.lineTo(1366 + bladeSlide, 1080);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = "rgba(244, 241, 236, 0.72)";
  ctx.lineWidth = 3;
  const chPitch = 56;
  const chShift = ((p * 10) % 1) * chPitch;
  for (let k = -4; k < 22; k++) {
    const sx = 1280 + k * chPitch + chShift;
    const sy = 1080 - k * chPitch - chShift;
    ctx.beginPath();
    ctx.moveTo(sx + 8, sy + 16);
    ctx.lineTo(sx + 34, sy + 16);
    ctx.lineTo(sx + 34, sy + 42);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp paper-white hairline separator
  drawDiag(1372 + bladeSlide, 6, bg);
  // Deep ink counter-blade
  drawDiag(1392 + bladeSlide * 0.75, 58, ink);
  // Indigo accent strip
  drawDiag(1462 + bladeSlide * 0.55, 22, ind);

  // Bottom-right clean paper corner wedge for Swiss index
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(1635, 1080);
  ctx.lineTo(1920, 795);
  ctx.lineTo(1920, 1080);
  ctx.closePath();
  ctx.fill();

  // Crisp index typography in bottom-right wedge
  ctx.fillStyle = ink;
  ctx.font = `700 24px "Consolas", monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("04", 1864, 948);
  ctx.fillStyle = ind;
  ctx.fillRect(1816, 970, 48, 2.5);
  ctx.fillStyle = ink;
  ctx.font = `700 18px "Segoe UI", sans-serif`;
  ctx.fillText("A R G O N · G E M I N I", 1864, 998);
  // Animated thin cyan/magenta progress bar
  ctx.fillStyle = "rgba(20,23,41,0.16)";
  ctx.fillRect(1716, 1020, 148, 4);
  ctx.fillStyle = cyn;
  ctx.fillRect(1716, 1020, 148 * p, 4);
  ctx.fillStyle = mag;
  ctx.fillRect(1716 + 148 * p - 8, 1018, 8, 8);

  // Top & Bottom micro architectural vernier ruler tracks (poster-grade density!)
  ctx.strokeStyle = inverted ? "rgba(244,241,236,0.28)" : "rgba(20,23,41,0.22)";
  ctx.lineWidth = 1.2;
  for (let x = 220; x <= 1620; x += 28) {
    const big = (x - 220) % 140 === 0;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, big ? 16 : 8);
    ctx.moveTo(x, H); ctx.lineTo(x, H - (big ? 16 : 8));
    ctx.stroke();
  }
  // Sliding vernier caret along top & bottom edges
  const vX = 220 + ((p * 2) % 1) * 1400;
  ctx.fillStyle = cyn;
  ctx.beginPath(); ctx.moveTo(vX, 18); ctx.lineTo(vX - 7, 6); ctx.lineTo(vX + 7, 6); ctx.closePath(); ctx.fill();
  const vX2 = 1620 - ((p * 2) % 1) * 1400;
  ctx.fillStyle = mag;
  ctx.beginPath(); ctx.moveTo(vX2, H - 18); ctx.lineTo(vX2 - 7, H - 6); ctx.lineTo(vX2 + 7, H - 6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// 3. CUSTOM GEOMETRIC CONSTRUCTIVIST TITLE "GEMINI" + HIGH-DENSITY SWISS TELEMETRY HUD
function drawConstructivistGeminiTitle(ctx, x, y, p, inverted, surge) {
  const cMain = inverted ? "#F4F1EC" : "#141729";
  const cInd = inverted ? "#5CE1FF" : "#564EB8";
  const cCyn = inverted ? "#FF6EE6" : "#1FB6F0";
  const cMag = inverted ? "#FFE07D" : "#DE4EC8";

  const h = 114;
  const lw = 11.5;
  const gap = 36;
  const t2pi = p * Math.PI * 2;
  const wave = Math.sin(t2pi);

  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "butt";
  ctx.lineJoin = "miter";

  let cx = 0;

  // G
  {
    const w = 88, r = 44;
    const gCx = cx + r, gCy = h / 2;
    ctx.strokeStyle = cInd;
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(gCx, gCy, r, -Math.PI * 0.22, Math.PI * 1.15, true); ctx.stroke();
    ctx.strokeStyle = cMain;
    ctx.beginPath(); ctx.arc(gCx, gCy, r, Math.PI * 0.12, Math.PI * 0.95); ctx.stroke();
    ctx.fillStyle = cCyn;
    const sh = surge * 10;
    ctx.fillRect(gCx - 4 + sh, gCy - 5.5, r + 10 - sh, 11);
    ctx.fillStyle = cMain;
    ctx.fillRect(gCx + r - 5.5, gCy - 5.5, 11, 38);
    cx += w + gap;
  }

  // E
  {
    const w = 68;
    ctx.fillStyle = cMain; ctx.fillRect(cx, 0, lw, h);
    ctx.fillStyle = cInd; ctx.fillRect(cx + lw, 0, w - lw, lw);
    const midOff = Math.sin(t2pi * 2 + 0.6) * 7 + surge * 8;
    ctx.fillStyle = cMag; ctx.fillRect(cx + lw + 6 + midOff, h / 2 - lw / 2, w - lw - 14, lw);
    ctx.fillStyle = cMain; ctx.fillRect(cx + lw, h - lw, w - lw, lw);
    cx += w + gap;
  }

  // M
  {
    const w = 104;
    ctx.fillStyle = cInd; ctx.fillRect(cx, 0, lw, h);
    ctx.fillStyle = cMain; ctx.fillRect(cx + w - lw, 0, lw, h);
    ctx.strokeStyle = cMain; ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(cx + lw * 0.5, 4); ctx.lineTo(cx + w / 2, h * 0.64); ctx.lineTo(cx + w - lw * 0.5, 4);
    ctx.stroke();
    ctx.fillStyle = cCyn;
    const td = surge * 9;
    ctx.beginPath();
    ctx.moveTo(cx + w / 2, h * 0.90 + td);
    ctx.lineTo(cx + w / 2 - 19, h * 0.52 + td);
    ctx.lineTo(cx + w / 2 + 19, h * 0.52 + td);
    ctx.closePath(); ctx.fill();
    cx += w + gap;
  }

  // I
  {
    const w = 18;
    const splitY = h * (0.48 + wave * 0.16);
    ctx.fillStyle = cInd; ctx.fillRect(cx + 3, 0, lw, splitY - 6);
    ctx.fillStyle = cCyn; ctx.fillRect(cx + 3, splitY + 6, lw, h - splitY - 6);
    cx += w + gap;
  }

  // N
  {
    const w = 84;
    ctx.fillStyle = cMain; ctx.fillRect(cx, 0, lw, h);
    ctx.fillStyle = cInd; ctx.fillRect(cx + w - lw, 0, lw, h);
    ctx.strokeStyle = cMain; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(cx + lw * 0.45, 3); ctx.lineTo(cx + w - lw * 0.45, h - 3); ctx.stroke();
    ctx.strokeStyle = cMag; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(cx + lw + 8, 8); ctx.lineTo(cx + w - lw - 8, h - 22); ctx.stroke();
    cx += w + gap;
  }

  // I + split corner badge
  {
    const w = 18;
    ctx.fillStyle = cMain; ctx.fillRect(cx + 3, 0, lw, h);
    const bx = cx + 26, by = -28, bs = 34;
    ctx.save();
    ctx.translate(bx + bs / 2, by + bs / 2);
    ctx.rotate(t2pi + surge * Math.PI * 0.5);
    ctx.fillStyle = cMain;
    ctx.beginPath(); ctx.moveTo(-bs / 2, -bs / 2); ctx.lineTo(bs / 2, -bs / 2); ctx.lineTo(-bs / 2, bs / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = cCyn;
    ctx.beginPath(); ctx.moveTo(bs / 2, -bs / 2); ctx.lineTo(bs / 2, bs / 2); ctx.lineTo(-bs / 2, bs / 2); ctx.closePath(); ctx.fill();
    ctx.restore();
    cx += w;
  }

  ctx.restore();
}

function drawSwissConstructivistHUD(ctx, p, opts = {}) {
  const { inverted = false, surge = 0, slashActive = false } = opts;
  const t2pi = p * Math.PI * 2;
  const ink = inverted ? "#F4F1EC" : "#141729";
  const ind = inverted ? "#8E7EF0" : "#564EB8";
  const cyn = inverted ? "#5CE1FF" : "#1FB6F0";
  const mag = inverted ? "#FF6EE6" : "#DE4EC8";

  ctx.save();
  // Top-left crosshair + 4-color swatch + live phase telemetry + crisp barcode
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(58, 46); ctx.lineTo(58, 60);
  ctx.moveTo(51, 53); ctx.lineTo(65, 53);
  ctx.moveTo(58, 70); ctx.lineTo(58, 128);
  ctx.stroke();

  const swatches = [ind, ink, cyn, mag];
  swatches.forEach((c, idx) => {
    const py = Math.sin(t2pi * 2 - idx * 0.7) * 3.5;
    ctx.fillStyle = c;
    ctx.fillRect(86 + idx * 24, 110 + py, 16, 16);
  });

  // Mini barcode & telemetry readout top-left
  const bars = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2];
  let bx = 86;
  ctx.fillStyle = ink;
  for (let i = 0; i < bars.length; i++) {
    if (i % 2 === 0) ctx.fillRect(bx, 74, bars[i] * 2, 22);
    bx += bars[i] * 2 + 2;
  }
  const deg = String(Math.floor(p * 360)).padStart(3, "0");
  ctx.font = `700 13px "Consolas", monospace`;
  ctx.fillStyle = ind;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(`PHASE ${p.toFixed(2)} // ${deg}° // 60FPS`, 192, 85);

  // Eyebrow tracked label
  ctx.fillStyle = ink;
  ctx.font = `700 26px "Segoe UI", "Arial", sans-serif`;
  ctx.fillText("P  R  O  J  E  C  T     A  R  G  O  N", 66, 260);

  // Monumental Constructivist Title (with snappy micro-glitch split on surge!)
  if (surge > 0.25 && !inverted) {
    ctx.save();
    ctx.globalAlpha = surge * 0.45;
    drawConstructivistGeminiTitle(ctx, 68 - surge * 10, 305 - 3, p, true, surge);
    ctx.restore();
  }
  drawConstructivistGeminiTitle(ctx, 68, 305, p, inverted, surge);

  // Sleek English Constructivist Edition Subhead (zero Japanese, pure architectural English!)
  ctx.fillStyle = ind;
  ctx.font = `800 32px "Segoe UI", "Arial", sans-serif`;
  ctx.fillText("A R G O N   //   M O D E L   0 4", 68, 474);

  // Dual-layer kinetic divider bar with fast-running signal pulse
  ctx.fillStyle = cyn;
  ctx.fillRect(68, 514, 514, 4.5);
  const sigX = 68 + ((p * 4) % 1) * 430;
  ctx.fillStyle = mag;
  ctx.fillRect(sigX, 512.5, 84, 7.5);
  ctx.fillStyle = ink;
  ctx.fillRect(68, 523, 190, 2);

  // Tracked subtitle
  ctx.fillStyle = cyn;
  ctx.font = `700 19px "Segoe UI", "Arial", sans-serif`;
  ctx.fillText("A R C   P L A S M A   ·   1 2 . 0 6   E D I T I O N", 68, 558);

  // LOWER-LEFT HIGH-DENSITY CONSTRUCTIVIST TELEMETRY CLUSTER
  // 1) Rotating 4-star geometric seal
  const sealX = 92, sealY = 656;
  ctx.strokeStyle = ind;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(sealX, sealY, 24, 0, Math.PI * 2); ctx.stroke();
  drawFourStar(ctx, sealX, sealY, 16, 4.5, t2pi, ink);
  drawFourStar(ctx, sealX, sealY, 7, 2.2, -t2pi * 2, cyn);

  // 2) Live-harmonic 14-bar Constructivist energy spectrum visualizer!
  const specX = 142, specY = 678;
  for (let i = 0; i < 14; i++) {
    const hVal = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(t2pi * (2 + (i % 3)) + i * 0.7), 1.6) + surge * 0.35;
    const bh = clamp(hVal, 0.15, 1.15) * 42;
    ctx.fillStyle = i % 4 === 0 ? mag : i % 2 === 0 ? cyn : ind;
    ctx.fillRect(specX + i * 14, specY - bh, 9, bh);
    // Tiny floating peak cap
    ctx.fillStyle = ink;
    ctx.fillRect(specX + i * 14, specY - bh - 5, 9, 2.5);
  }
  ctx.fillStyle = ink;
  ctx.fillRect(specX, specY + 3, 192, 1.5);

  // 3) Technical spec copy with dynamic arc voltage
  const kv = (9.42 + Math.sin(t2pi * 4) * 0.38 + surge * 2.15).toFixed(2);
  ctx.font = `700 13px "Consolas", monospace`;
  ctx.fillStyle = ink;
  ctx.fillText("PROJECT ARGON ARCHIVE // GEMINI UNIT 04", 68, 722);
  ctx.fillText(`ARC OUTPUT: ${kv} kV   //   STATE: ${slashActive ? "OVERDRIVE" : "ACTIVE"}`, 68, 742);
  ctx.fillStyle = ind;
  ctx.fillText("PRECISION · SPARK · GRAPHIC TENSION", 68, 762);

  // 4) 5 slanted kinetic parallelogram stripes
  const stripes = [ind, ink, cyn, mag, ind];
  stripes.forEach((col, i) => {
    const sx = 68 + i * 24 + Math.sin(t2pi * 2 + i * 0.5) * 5;
    const sy = 796;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy); ctx.lineTo(sx + 24, sy);
    ctx.lineTo(sx + 14, sy + 18); ctx.lineTo(sx, sy + 18);
    ctx.closePath(); ctx.fill();
  });

  // 5) Breathing Swiss coordinate dot matrices (bottom-left + mid-right margin)
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const a = 0.22 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t2pi * 2 - (r + c) * 0.5), 2);
      ctx.globalAlpha = a;
      ctx.fillStyle = (r + c) % 3 === 0 ? cyn : ind;
      ctx.beginPath(); ctx.arc(68 + c * 22, 872 + r * 22, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 2; c++) {
      const a = 0.25 + 0.70 * Math.pow(0.5 + 0.5 * Math.sin(t2pi * 2 + r * 0.55), 2);
      ctx.globalAlpha = a;
      ctx.fillStyle = r % 2 === 0 ? mag : ind;
      ctx.beginPath(); ctx.arc(1642 + c * 22, 232 + r * 22, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

return { drawWeldingArcFX, drawForegroundBlades, drawSwissConstructivistHUD };
})();
