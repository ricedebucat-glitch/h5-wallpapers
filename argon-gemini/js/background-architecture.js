/*
 * PROJECT ARGON // GEMINI — background architecture module
 * Paper grid, constructivist architecture, rotating astrolabe and halo.
 * Unpacked from the original standalone wallpaper; rendering code unchanged.
 */

window.Argon = window.Argon || {};
window.Argon.background = (() => {
// High-Density Constructivist Background Architecture & Multi-Ring Cyber Halo
// 1920x1080 | Exact mathematical seamless loop for p in [0, 1)

const W = 1920;
const H = 1080;

function drawStar(ctx, x, y, rOut, rIn, rot, fill, stroke = null, lw = 0) {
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

function drawBackgroundArchitecture(ctx, p, opts = {}) {
  const { inverted = false, mx = 0, my = 0, impact = 0, charCenter = { x: 1220, y: 540 } } = opts;
  const t2pi = p * Math.PI * 2;

  const bg = inverted ? "#0F1224" : "#F4F1EC";
  const ink = inverted ? "#F4F1EC" : "#141729";
  const ind = inverted ? "#2A2566" : "#564EB8";
  const indDeep = inverted ? "#1D194A" : "#342E7A";
  const cyn = inverted ? "#5CE1FF" : "#1FB6F0";
  const mag = inverted ? "#FF6EE6" : "#DE4EC8";
  const gridCol = inverted ? "rgba(92,225,255,0.11)" : "rgba(20,23,41,0.065)";

  // 0. Base paper / cyber-ink ground
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 1. Precision architectural blueprint grid + intersection crosshairs
  ctx.save();
  ctx.strokeStyle = gridCol;
  ctx.lineWidth = 1;
  const step = 120;
  for (let x = 60; x < W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 60; y < H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.strokeStyle = inverted ? "rgba(92,225,255,0.28)" : "rgba(86,78,184,0.22)";
  for (let x = 180; x < W - 120; x += step * 2) {
    for (let y = 180; y < H - 100; y += step * 2) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 2. Oversized hollow architectural stroked background typography (parallax drift)
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = inverted ? "rgba(92,225,255,0.13)" : "rgba(20,23,41,0.075)";
  ctx.font = `900 290px "Arial Black", "Segoe UI", sans-serif`;
  ctx.textBaseline = "middle";
  const wmX = Math.sin(t2pi) * 26 - mx * 12;
  ctx.strokeText("ARGON//04", 90 + wmX, 210);
  ctx.strokeText("GEMINI", 540 - wmX, 920);
  ctx.restore();

  // 3. Kinetic 45° diagonal industrial conveyor ribbons (scrolling seamlessly in integer period!)
  ctx.save();
  ctx.translate(980 - mx * 8, 520 - my * 6);
  ctx.rotate(-Math.PI / 4);

  // Ribbon A: scrolling bold chevron arrows (>>>)
  const ribW = 2400;
  const pitch = 72;
  const scrollA = (p * 8 % 1) * pitch;
  ctx.fillStyle = inverted ? "rgba(31,182,240,0.08)" : "rgba(86,78,184,0.065)";
  ctx.fillRect(-ribW / 2, -260, ribW, 56);
  ctx.strokeStyle = inverted ? "rgba(92,225,255,0.45)" : "rgba(86,78,184,0.28)";
  ctx.lineWidth = 3;
  for (let x = -ribW / 2 - pitch; x < ribW / 2 + pitch; x += pitch) {
    const cx = x + scrollA;
    ctx.beginPath();
    ctx.moveTo(cx - 14, -244);
    ctx.lineTo(cx + 4, -232);
    ctx.lineTo(cx - 14, -220);
    ctx.stroke();
  }

  // Ribbon B: scrolling Constructivist telemetry ticker strip
  const tickStr = "ARC-04 // PROJECT ARGON // GEMINI // 12.06 // CONSTRUCTIVIST GRAPHIC MATRIX //   ";
  ctx.fillStyle = inverted ? "rgba(222,78,200,0.12)" : "rgba(20,23,41,0.055)";
  ctx.fillRect(-ribW / 2, 238, ribW, 34);
  ctx.fillStyle = inverted ? "rgba(255,110,230,0.55)" : "rgba(20,23,41,0.34)";
  ctx.font = `700 15px "Consolas", monospace`;
  ctx.textBaseline = "middle";
  const unitW = ctx.measureText(tickStr).width;
  const scrollB = ((p * 2) % 1) * unitW;
  for (let x = -ribW / 2 - unitW; x < ribW / 2 + unitW; x += unitW) {
    ctx.fillText(tickStr, x - scrollB, 255);
  }

  // Ribbon C: diagonal hazard-stripe bar pulsing subtly
  const hazPitch = 36;
  const scrollC = ((p * 12) % 1) * hazPitch;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-ribW / 2, -204, ribW, 12);
  ctx.clip();
  ctx.fillStyle = inverted ? "rgba(92,225,255,0.28)" : "rgba(31,182,240,0.24)";
  for (let x = -ribW / 2 - hazPitch; x < ribW / 2 + hazPitch; x += hazPitch) {
    const hx = x + scrollC;
    ctx.beginPath();
    ctx.moveTo(hx, -204);
    ctx.lineTo(hx + 16, -204);
    ctx.lineTo(hx + 4, -192);
    ctx.lineTo(hx - 12, -192);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();

  // 4. MONUMENTAL NESTED MECHANICAL ASTROLABE / PROTRACTOR behind Neon Gemini!
  const ax = charCenter.x - mx * 14;
  const ay = charCenter.y - my * 10;
  const kickR = impact * 22;

  ctx.save();
  ctx.translate(ax, ay);

  // Outer giant degree protractor ring (rotates +1 full turn per loop)
  ctx.save();
  ctx.rotate(t2pi);
  const rOuter = 438 + kickR;
  ctx.strokeStyle = inverted ? "rgba(92,225,255,0.32)" : "rgba(20,23,41,0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, rOuter, 0, Math.PI * 2); ctx.stroke();

  // 72 crisp radial protractor ticks
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const len = isMajor ? 22 : 9;
    ctx.strokeStyle = isMajor ? (i % 12 === 0 ? cyn : ind) : (inverted ? "rgba(244,241,236,0.25)" : "rgba(20,23,41,0.22)");
    ctx.lineWidth = isMajor ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (rOuter - len), Math.sin(a) * (rOuter - len));
    ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    ctx.stroke();
  }

  // Bold segmented cyan & magenta outer arcs
  ctx.strokeStyle = cyn;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, rOuter + 14, -0.5, 0.75); ctx.stroke();
  ctx.strokeStyle = mag;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, rOuter + 14, 2.3, 3.25); ctx.stroke();
  ctx.restore();

  // Middle counter-rotating mechanical sector ring (-2 turns per loop)
  ctx.save();
  ctx.rotate(-t2pi * 2);
  const rMid = 345 + kickR * 0.7;
  ctx.strokeStyle = ind;
  ctx.lineWidth = 14;
  ctx.setLineDash([78, 42, 24, 38]);
  ctx.beginPath(); ctx.arc(0, 0, rMid, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  // Radial vernier needles
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2) + 0.4;
    ctx.strokeStyle = k % 2 === 0 ? cyn : mag;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (rMid - 48), Math.sin(a) * (rMid - 48));
    ctx.lineTo(Math.cos(a) * (rMid + 34), Math.sin(a) * (rMid + 34));
    ctx.stroke();
    drawStar(ctx, Math.cos(a) * (rMid + 46), Math.sin(a) * (rMid + 46), 10, 3, a, k % 2 === 0 ? cyn : mag);
  }
  ctx.restore();

  // Inner sharp geometric triangle/hexagon core (+1 turn per loop)
  ctx.save();
  ctx.rotate(t2pi);
  const rIn = 235 + kickR * 0.4;
  ctx.strokeStyle = inverted ? "rgba(255,110,230,0.45)" : "rgba(222,78,200,0.30)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
    else ctx.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // 5. Classic Constructivist Bold Geometric Composition Blocks (behind character)
  const drift1 = Math.sin(t2pi) * 14;
  const drift2 = Math.cos(t2pi) * 12;

  // Bold solid indigo disk behind lower-left hair flow
  ctx.save();
  const cxD = 788 + drift1 * 0.7 - mx * 10;
  const cyD = 626 - drift2 * 0.5 - my * 8;
  ctx.fillStyle = ind;
  ctx.beginPath(); ctx.arc(cxD, cyD, 178 + impact * 10, 0, Math.PI * 2); ctx.fill();

  // Concentric hollow cyan cutout ring intersecting the indigo disk
  ctx.strokeStyle = cyn;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cxD - 18, cyD - 12, 196, Math.PI * 0.72 + Math.sin(t2pi) * 0.25, Math.PI * 1.48 + Math.sin(t2pi) * 0.25);
  ctx.stroke();

  // Sharp Constructivist split-triangle wedge upper-center
  const sx = 808, sy = 196 + drift2 * 0.9;
  ctx.fillStyle = ind;
  ctx.beginPath();
  ctx.moveTo(sx, sy); ctx.lineTo(sx + 142, sy); ctx.lineTo(sx, sy + 142);
  ctx.closePath(); ctx.fill();

  // Parallel magenta/cyan accent bars beside triangle
  ctx.fillStyle = cyn;
  ctx.fillRect(sx + 154, sy, 10, 62 + impact * 18);
  ctx.fillStyle = mag;
  ctx.fillRect(sx + 172, sy + 18, 6, 44);

  // Orbiting geometric hollow diamonds & floating micro-crosses in open paper space
  const floaters = [
    [652, 174, 16, 1, cyn],
    [1040, 128, 12, -2, mag],
    [712, 376, 10, 2, ink],
    [1510, 148, 15, -1, ind],
  ];
  for (const [fx, fy, sz, dir, col] of floaters) {
    ctx.save();
    ctx.translate(fx + Math.sin(t2pi * Math.abs(dir) + fx) * 12, fy + Math.cos(t2pi * Math.abs(dir)) * 10);
    ctx.rotate(t2pi * dir + Math.PI / 4);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
    ctx.restore();
  }
  ctx.restore();

  // 6. Bold Constructivist Diagonal Structural Bars launching from BOTTOM-LEFT into the composition!
  // (Direct homage to reference's dynamic bottom-left launching beams, slicing behind hair & framing the left-lower margin)
  ctx.save();
  const blPush = Math.sin(t2pi) * 26 + impact * 34;

  // Helper: 45° beam launching upward-right from bottom-left origin (x0, 1080) with length L and thickness th
  const drawBLBeam = (x0, th, len, col, alpha = 1) => {
    const ux = Math.SQRT1_2;
    const uy = -Math.SQRT1_2;
    const nx = -uy; // perpendicular right-down
    const ny = ux;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x0, H);
    ctx.lineTo(x0 + ux * len, H + uy * len);
    ctx.lineTo(x0 + ux * len + nx * th, H + uy * len + ny * th);
    ctx.lineTo(x0 + nx * th, H + ny * th);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Main dramatic charcoal-ink architectural beam launching from bottom-left behind hair flow
  drawBLBeam(455, 68, 760 + blPush * 1.4, ink, 0.96);
  // Vivid electric-cyan companion blade right beside it
  drawBLBeam(534, 24, 610 + blPush * 1.8, cyn, 0.95);
  // Indigo structural bar thrusting from lower-left corner edge (leaves dot-matrix legible!)
  drawBLBeam(215, 42, 410 + blPush * 1.2, ind, 0.92);
  // Razor neon-magenta spear shooting far across the canvas
  drawBLBeam(268, 10, 690 + blPush * 2.1, mag, 0.95);
  // Secondary dark short anchor wedge tucked in far bottom-left corner
  drawBLBeam(0, 52, 235 + blPush * 0.8, ink, 0.90);
  drawBLBeam(60, 14, 290 + blPush * 1.1, cyn, 0.92);

  // Sharp 45° Architectural Structural Vectors
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(1460, 350); ctx.lineTo(1820, -10);
  ctx.moveTo(520, 1080); ctx.lineTo(1600, 0);
  ctx.stroke();

  ctx.strokeStyle = cyn;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(552, 1080); ctx.lineTo(1632, 0);
  ctx.stroke();
  ctx.restore();

  // 7. RIGHT-SIDE ARCHITECTURAL SPINE (Clean sleek vertical indigo/ink tower — NO frosted white box!)
  ctx.save();
  // Upper slanted indigo tower
  ctx.fillStyle = ind;
  ctx.beginPath();
  ctx.moveTo(1715, 118);
  ctx.lineTo(1833, 0);
  ctx.lineTo(1920, 0);
  ctx.lineTo(1920, 560);
  ctx.lineTo(1715, 560);
  ctx.closePath();
  ctx.fill();

  // Crisp deep-indigo inner stripe
  ctx.fillStyle = indDeep;
  ctx.fillRect(1715, 420, 205, 140);

  // Kinetic vertical telemetry gauge left of spine
  const barH = 150 + Math.sin(t2pi * 2) * 38 + impact * 45;
  ctx.fillStyle = ind;
  ctx.fillRect(1676, 0, 20, barH);
  ctx.fillStyle = cyn;
  ctx.fillRect(1676, barH + 8, 20, 14);
  ctx.fillStyle = mag;
  ctx.fillRect(1676, barH + 28, 20, 6);

  // Top-right Neon Gemini dual-layer 4-point emblem
  drawStar(ctx, 1820, 126, 36, 10, t2pi * 0.5, "#F4F1EC");
  drawStar(ctx, 1820, 126, 17, 4.8, -t2pi, cyn);

  // Vertical tracked label & dynamic coordinate numbers
  ctx.save();
  ctx.translate(1820, 315);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = "rgba(244, 241, 236, 0.90)";
  ctx.font = `700 15px "Consolas", "Segoe UI", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("—  A R G O N   U N I T   //   0 4  —", 0, 0);
  ctx.restore();

  // Animated right-spine segmented LED indicator bars
  for (let i = 0; i < 6; i++) {
    const active = ((Math.floor(p * 18) + i) % 6) < 2;
    ctx.fillStyle = active ? (i % 2 === 0 ? cyn : mag) : "rgba(244,241,236,0.22)";
    ctx.fillRect(1752 + i * 24, 466, 16, 6);
  }
  ctx.fillStyle = "rgba(244,241,236,0.55)";
  ctx.fillRect(1752, 488, 136, 1.5);

  // Lower-right solid dark structural wedge (background behind foreground blades)
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(1715, 560);
  ctx.lineTo(1920, 560);
  ctx.lineTo(1920, 1080);
  ctx.lineTo(1360, 1080);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTiltedHaloArc(ctx, cx, cy, rx, ry, tilt, p, isFront, inverted = false) {
  const t2pi = p * Math.PI * 2;
  const ink = inverted ? "#F4F1EC" : "#141729";
  const cyn = inverted ? "#5CE1FF" : "#1FB6F0";
  const mag = inverted ? "#FF6EE6" : "#DE4EC8";
  const ind = inverted ? "#7D74FF" : "#564EB8";

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);

  const a0 = isFront ? 0 : Math.PI;
  const a1 = isFront ? Math.PI : Math.PI * 2;

  // Outer fine technical dashed satellite ring
  ctx.strokeStyle = inverted ? "rgba(92,225,255,0.55)" : "rgba(86,78,184,0.45)";
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx + 22, ry + 10, 0, a0, a1);
  ctx.stroke();
  ctx.setLineDash([]);

  // Primary bold dark halo chassis
  ctx.strokeStyle = ink;
  ctx.lineWidth = 17;
  ctx.lineCap = "butt";
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, a0, a1);
  ctx.stroke();

  // Inner vivid neon core band
  const g = ctx.createLinearGradient(-rx, 0, rx, 0);
  g.addColorStop(0, ind);
  g.addColorStop(0.5, cyn);
  g.addColorStop(1, mag);
  ctx.strokeStyle = g;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, a0, a1);
  ctx.stroke();

  // 3 orbiting diamond/4-star satellites (exact integer revolutions per loop!)
  for (let k = 0; k < 3; k++) {
    const theta = (t2pi * 2 + (k * Math.PI * 2) / 3) % (Math.PI * 2);
    const inFront = theta >= 0 && theta <= Math.PI;
    if (inFront === isFront) {
      const sx = Math.cos(theta) * (rx + 22);
      const sy = Math.sin(theta) * (ry + 10);
      drawStar(ctx, sx, sy, k === 0 ? 15 : 10, k === 0 ? 4.2 : 3, theta, k % 2 === 0 ? cyn : mag, ink, 1.4);
    }
  }
  ctx.restore();
}

return { drawBackgroundArchitecture, drawTiltedHaloArc };
})();
