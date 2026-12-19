/*
 * PROJECT ARGON // GEMINI — kinetic transitions module
 * Beat timing, character FX buffers, chromatic echoes, slices and overlays.
 * Unpacked from the original standalone wallpaper; rendering code unchanged.
 */

window.Argon = window.Argon || {};
window.Argon.transitions = (() => {
// High-Tension Constructivist Transitions & Kinetic FX Module — NEON GEMINI
// 1920x1080 | 16.0s exact mathematical seamless loop (p in [0, 1))
// Zero external dependencies; pure Canvas 2D deterministic kinetic choreography.

const W = 1920;
const H = 1080;

const COL = {
  paper: "#F4F1EC",
  paperWhite: "#F2EFF6",
  ink: "#141729",
  midnight: "#151930",
  indigo: "#564EB8",
  indigoDeep: "#383284",
  cyan: "#1FB6F0",
  cyanBright: "#5CE1FF",
  cyanContour: "#A8F4FF",
  cyanMid: "#2CC2F8",
  magenta: "#DE4EC8",
  magentaBright: "#E552D0",
};

function wrapPhase(p) {
  return ((p % 1) + 1) % 1;
}

function clamp(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutExpo(t) {
  t = clamp(t, 0, 1);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeInOutExpo(t) {
  t = clamp(t, 0, 1);
  if (t === 0 || t === 1) return t;
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2;
}

function easeInOutQuint(t) {
  t = clamp(t, 0, 1);
  return t < 0.5
    ? 16 * t * t * t * t * t
    : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

function easeOutQuart(t) {
  t = clamp(t, 0, 1);
  return 1 - Math.pow(1 - t, 4);
}

// Smooth C1-ish bell envelope that is strictly 0 at t0 and t1, peaking cleanly at 1 at peak
function beatPulse(p, t0, peak, t1) {
  if (p <= t0 || p >= t1) return 0;
  if (p < peak) {
    const u = (p - t0) / (peak - t0);
    return Math.sin(easeOutQuart(u) * (Math.PI * 0.5));
  }
  const u = (p - peak) / (t1 - peak);
  return 1 - easeInOutQuint(u);
}

// Sharp attack / crisp decay envelope (strictly 0 outside (t0, t1))
function sharpPulse(p, t0, peak, t1) {
  if (p <= t0 || p >= t1) return 0;
  if (p < peak) {
    const u = (p - t0) / (peak - t0);
    return easeOutExpo(u) * Math.sin(u * Math.PI * 0.5);
  }
  const u = (p - peak) / (t1 - peak);
  return (1 - easeInOutQuint(u)) * Math.cos(u * Math.PI * 0.5);
}

/**
 * Computes deterministic kinetic state across the 4 choreographed beats in [0, 1).
 * Strictly zeroed at p = 0 and p = 1 (and cleanly settled by p = 0.96).
 *
 * Beat 1 (0.13 - 0.26): Welding Ignition Surge
 * Beat 2 (0.35 - 0.55): Triple-Blade 45° X-Ray Slash
 * Beat 3 (0.62 - 0.73): Chromatic Split-Slice Flash
 * Beat 4 (0.80 - 0.93): High-Velocity Counter-Slash
 */
function computeKineticState(pRaw) {
  const p = wrapPhase(pRaw);

  // Beat envelopes (strictly 0 outside their intervals, so 0 at p=0, >=0.96, and p=1)
  const surge = sharpPulse(p, 0.13, 0.172, 0.26);
  const slashIntensity = beatPulse(p, 0.35, 0.445, 0.55);
  const splitIntensity = sharpPulse(p, 0.62, 0.658, 0.73);
  const counterIntensity = beatPulse(p, 0.80, 0.855, 0.93);

  // Deterministic high-frequency crisp camera micro-kicks weighted strictly by beat envelopes
  let shakeX = 0;
  let shakeY = 0;
  let zoomKick = 0;

  if (surge > 0) {
    const u = (p - 0.13) / (0.26 - 0.13);
    const osc = Math.sin(u * Math.PI * 6);
    const osc2 = Math.cos(u * Math.PI * 9);
    shakeX += surge * (5.5 * osc + 2.5 * osc2);
    shakeY += surge * (-4.0 * osc2 + 2.0 * Math.sin(u * Math.PI * 11));
    zoomKick += surge * 0.016;
  }

  if (slashIntensity > 0) {
    const u = (p - 0.35) / (0.55 - 0.35);
    // Directional 45° whip kick along slash vector (top-left -> bottom-right)
    const whip = Math.sin(u * Math.PI * 2);
    const crisp = Math.sin(u * Math.PI * 8);
    shakeX += slashIntensity * (9.5 * whip + 3.2 * crisp);
    shakeY += slashIntensity * (7.0 * whip - 2.6 * Math.cos(u * Math.PI * 7));
    zoomKick += slashIntensity * 0.028;
  }

  if (splitIntensity > 0) {
    const u = (p - 0.62) / (0.73 - 0.62);
    // Razor horizontal Constructivist shutter snap
    const snap = Math.sin(u * Math.PI * 5);
    shakeX += splitIntensity * (8.5 * snap);
    shakeY += splitIntensity * (-2.2 * Math.sin(u * Math.PI * 8));
    zoomKick += splitIntensity * 0.014;
  }

  if (counterIntensity > 0) {
    const u = (p - 0.80) / (0.93 - 0.80);
    // Reverse 45° whip kick (bottom-right -> top-left)
    const whip = -Math.sin(u * Math.PI * 2);
    const crisp = Math.sin(u * Math.PI * 7);
    shakeX += counterIntensity * (7.5 * whip + 2.4 * crisp);
    shakeY += counterIntensity * (5.8 * whip + 2.0 * Math.cos(u * Math.PI * 6));
    zoomKick += counterIntensity * 0.020;
  }

  return {
    surge,
    slashIntensity,
    splitIntensity,
    counterIntensity,
    shakeX,
    shakeY,
    zoomKick,
  };
}

function createOffscreenCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Pre-bakes 3 crisp offscreen FX buffers from loaded RGBA charImg:
 * - invertCanvas: high-contrast Cyber-Blueprint X-Ray Negative with Sobel edge contours
 * - cyanGhost:    crisp pure electric-cyan (#1FB6F0) silhouette
 * - magentaGhost: crisp pure neon-magenta (#DE4EC8) silhouette
 */
function buildCharacterFXBuffersFromPixels(charImg) {
  const iw = charImg.naturalWidth || charImg.width;
  const ih = charImg.naturalHeight || charImg.height;

  // 1. Cyber-Blueprint X-Ray Negative
  const invertCanvas = createOffscreenCanvas(iw, ih);
  const ictx = invertCanvas.getContext("2d");
  ictx.drawImage(charImg, 0, 0, iw, ih);

  const imgData = ictx.getImageData(0, 0, iw, ih);
  const dst = imgData.data;
  const src = new Uint8ClampedArray(dst);

  // Precompute normalized luminance map for fast 3x3 Sobel gradient
  const totalPx = iw * ih;
  const lumMap = new Float32Array(totalPx);
  const alphaMap = new Uint8Array(totalPx);
  for (let i = 0, p4 = 0; i < totalPx; i++, p4 += 4) {
    alphaMap[i] = src[p4 + 3];
    lumMap[i] = (0.299 * src[p4] + 0.587 * src[p4 + 1] + 0.114 * src[p4 + 2]) / 255;
  }

  for (let y = 0; y < ih; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < ih - 1 ? y + 1 : ih - 1;
    const row = y * iw;
    const rowUp = ym1 * iw;
    const rowDn = yp1 * iw;

    for (let x = 0; x < iw; x++) {
      const i = row + x;
      const a = alphaMap[i];
      const p4 = i * 4;
      if (a < 10) {
        dst[p4 + 3] = 0;
        continue;
      }

      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < iw - 1 ? x + 1 : iw - 1;

      // 3x3 Sobel luminance gradient + alpha boundary detection for razor-sharp contour wireframe
      const tl = lumMap[rowUp + xm1];
      const tc = lumMap[rowUp + x];
      const tr = lumMap[rowUp + xp1];
      const ml = lumMap[row + xm1];
      const mr = lumMap[row + xp1];
      const bl = lumMap[rowDn + xm1];
      const bc = lumMap[rowDn + x];
      const br = lumMap[rowDn + xp1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const lumEdge = Math.hypot(gx, gy);

      // Silhouette rim crispness check
      const aMin = Math.min(
        alphaMap[rowUp + x],
        alphaMap[rowDn + x],
        alphaMap[row + xm1],
        alphaMap[row + xp1]
      );
      const rimEdge = (a - aMin) / 255;

      const lum = lumMap[i];

      if (lumEdge > 0.42 || rimEdge > 0.35) {
        // Glowing cyan-white #A8F4FF contour wireframe
        dst[p4] = 168;
        dst[p4 + 1] = 244;
        dst[p4 + 2] = 255;
        dst[p4 + 3] = a;
      } else if (lum > 0.72) {
        // Bright skin / highlights -> dark midnight #151930
        dst[p4] = 21;
        dst[p4 + 1] = 25;
        dst[p4 + 2] = 48;
        dst[p4 + 3] = a;
      } else if (lum > 0.44) {
        // Midtone hair / lavender -> vivid cyan #2CC2F8
        dst[p4] = 44;
        dst[p4 + 1] = 194;
        dst[p4 + 2] = 248;
        dst[p4 + 3] = a;
      } else if (lum > 0.19) {
        // Dark shadows -> neon magenta #E552D0
        dst[p4] = 229;
        dst[p4 + 1] = 82;
        dst[p4 + 2] = 208;
        dst[p4 + 3] = a;
      } else {
        // Black jacket / deepest ink -> stark paper-white #F2EFF6
        dst[p4] = 242;
        dst[p4 + 1] = 239;
        dst[p4 + 2] = 246;
        dst[p4 + 3] = a;
      }
    }
  }
  ictx.putImageData(imgData, 0, 0);

  // 2. Electric Cyan Ghost Silhouette (#1FB6F0)
  const cyanGhost = createOffscreenCanvas(iw, ih);
  const cctx = cyanGhost.getContext("2d");
  cctx.drawImage(charImg, 0, 0, iw, ih);
  cctx.globalCompositeOperation = "source-in";
  cctx.fillStyle = COL.cyan;
  cctx.fillRect(0, 0, iw, ih);
  cctx.globalCompositeOperation = "source-over";

  // 3. Neon Magenta Ghost Silhouette (#DE4EC8)
  const magentaGhost = createOffscreenCanvas(iw, ih);
  const mctx = magentaGhost.getContext("2d");
  mctx.drawImage(charImg, 0, 0, iw, ih);
  mctx.globalCompositeOperation = "source-in";
  mctx.fillStyle = COL.magenta;
  mctx.fillRect(0, 0, iw, ih);
  mctx.globalCompositeOperation = "source-over";

  return { invertCanvas, cyanGhost, magentaGhost };
}


/**
 * SVG-filter version of the X-Ray buffer, used when the PNG is loaded from
 * file:// and the browser therefore forbids getImageData().
 *
 * It is a pure graphics-pipeline colour map (no pixel readback):
 * luminance is converted to grayscale, then thresholded per channel into the
 * same navy / cyan / magenta / paper palette as the pixel path.
 */
function ensureArgonXrayFilter(id) {
  if (document.getElementById(id)) return;
  const NS = "http://www.w3.org/2000/svg";
  const bins = 64;
  const rgbAt = (lum) => {
    if (lum > 0.72) return [21, 25, 48];
    if (lum > 0.44) return [44, 194, 248];
    if (lum > 0.19) return [229, 82, 208];
    return [242, 239, 246];
  };
  const tables = [0, 1, 2].map(() => []);
  for (let k = 0; k < bins; k++) {
    const rgb = rgbAt((k + 0.5) / bins);
    for (let c = 0; c < 3; c++) tables[c].push((rgb[c] / 255).toFixed(5));
  }

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
  const defs = document.createElementNS(NS, "defs");
  const filter = document.createElementNS(NS, "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("x", "0");
  filter.setAttribute("y", "0");
  filter.setAttribute("width", "100%");
  filter.setAttribute("height", "100%");
  filter.setAttribute("color-interpolation-filters", "sRGB");

  const matrix = document.createElementNS(NS, "feColorMatrix");
  matrix.setAttribute("type", "matrix");
  matrix.setAttribute("values", "0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0");
  const transfer = document.createElementNS(NS, "feComponentTransfer");
  ["feFuncR", "feFuncG", "feFuncB"].forEach((tag, c) => {
    const fn = document.createElementNS(NS, tag);
    fn.setAttribute("type", "discrete");
    fn.setAttribute("tableValues", tables[c].join(" "));
    transfer.appendChild(fn);
  });
  filter.appendChild(matrix);
  filter.appendChild(transfer);
  defs.appendChild(filter);
  svg.appendChild(defs);
  document.body.appendChild(svg);
}

function buildCharacterFXBuffersFromFilter(charImg) {
  const iw = charImg.naturalWidth || charImg.width;
  const ih = charImg.naturalHeight || charImg.height;

  // 1. Taint-safe X-Ray Negative (file:// friendly; no getImageData call)
  const invertCanvas = createOffscreenCanvas(iw, ih);
  const ictx = invertCanvas.getContext("2d");
  const filterId = "argon-xray-negative-filter";
  ensureArgonXrayFilter(filterId);
  ictx.save();
  ictx.filter = "url(#" + filterId + ")";
  ictx.drawImage(charImg, 0, 0, iw, ih);
  ictx.restore();

  // 2. Electric Cyan Ghost Silhouette (#1FB6F0)
  const cyanGhost = createOffscreenCanvas(iw, ih);
  const cctx = cyanGhost.getContext("2d");
  cctx.drawImage(charImg, 0, 0, iw, ih);
  cctx.globalCompositeOperation = "source-in";
  cctx.fillStyle = COL.cyan;
  cctx.fillRect(0, 0, iw, ih);
  cctx.globalCompositeOperation = "source-over";

  // 3. Neon Magenta Ghost Silhouette (#DE4EC8)
  const magentaGhost = createOffscreenCanvas(iw, ih);
  const mctx = magentaGhost.getContext("2d");
  mctx.drawImage(charImg, 0, 0, iw, ih);
  mctx.globalCompositeOperation = "source-in";
  mctx.fillStyle = COL.magenta;
  mctx.fillRect(0, 0, iw, ih);
  mctx.globalCompositeOperation = "source-over";

  return { invertCanvas, cyanGhost, magentaGhost };
}

/**
 * Build the three pre-baked character FX buffers.
 * - http(s) / origin-clean PNG: original pixel path with Sobel contour map
 * - file:// PNG: browser disallows pixel readback, so use the SVG-filter map
 * Both paths keep the original cyan/magenta silhouette buffers unchanged.
 */
function buildCharacterFXBuffers(charImg) {
  if (location.protocol === "file:") {
    return buildCharacterFXBuffersFromFilter(charImg);
  }
  try {
    return buildCharacterFXBuffersFromPixels(charImg);
  } catch (error) {
    if (error && error.name === "SecurityError") {
      return buildCharacterFXBuffersFromFilter(charImg);
    }
    throw error;
  }
}

// Deterministic Constructivist horizontal slice specs (normalized vertical position & height)
const SLICE_BANDS = [
  { yFrac: 0.11, hFrac: 0.055, dir: 1, weight: 1.0, phaseMul: 1.0 },
  { yFrac: 0.27, hFrac: 0.042, dir: -1, weight: 0.85, phaseMul: 1.3 },
  { yFrac: 0.44, hFrac: 0.068, dir: 1, weight: 1.12, phaseMul: 0.9 },
  { yFrac: 0.63, hFrac: 0.048, dir: -1, weight: 0.95, phaseMul: 1.45 },
  { yFrac: 0.79, hFrac: 0.052, dir: 1, weight: 0.78, phaseMul: 1.15 },
];

/**
 * Draws the character at charRect = { x, y, w, h } with chromatic echoes & geometric slice shifts
 * during Beat 1 (surge) and Beat 3 (splitIntensity) when not inverted.
 */
function drawCharacterWithKineticFX(
  ctx,
  charImg,
  fxBuffers,
  charRect,
  pRaw,
  kineticState,
  inverted = false
) {
  if (!charImg || !charRect) return;
  const p = wrapPhase(pRaw);
  const { x, y, w, h } = charRect;
  const surge = kineticState ? kineticState.surge : 0;
  const splitIntensity = kineticState ? kineticState.splitIntensity : 0;
  const fxPower = Math.max(surge, splitIntensity);
  const mainSource = inverted && fxBuffers && fxBuffers.invertCanvas
    ? fxBuffers.invertCanvas
    : charImg;

  // 1. Chromatic Constructivist offset echoes behind main character (non-inverted peak impact)
  if (!inverted && fxPower > 0.05 && fxBuffers) {
    const active = clamp((fxPower - 0.05) / 0.95, 0, 1);
    // Offset scales smoothly between 8px and 22px across the impact burst
    const shiftMag = lerp(8, 22, easeOutQuart(active));
    const microShift = Math.sin(p * Math.PI * 24) * 2.5 * active;
    const dx = shiftMag + microShift;
    const dy = shiftMag * 0.42;

    ctx.save();
    // Electric cyan echo shifted left-up
    ctx.globalAlpha = 0.56 * active;
    ctx.drawImage(fxBuffers.cyanGhost, x - dx, y - dy, w, h);

    // Neon magenta echo shifted right-down
    ctx.globalAlpha = 0.52 * active;
    ctx.drawImage(fxBuffers.magentaGhost, x + dx, y + dy * 0.85, w, h);
    ctx.restore();
  }

  // 2. Main crisp character — either solid or with 3-5 razor horizontal geometric slice shifts on peak frames
  const sliceActive = !inverted && fxPower > 0.12;
  if (!sliceActive) {
    ctx.drawImage(mainSource, x, y, w, h);
    return;
  }

  const sliceStrength = clamp((fxPower - 0.12) / 0.88, 0, 1);
  // Pick 3 slices at moderate intensity, 5 slices at peak impact
  const bandCount = sliceStrength > 0.48 ? 5 : 3;
  const activeBands = SLICE_BANDS.slice(0, bandCount)
    .map((b, idx) => {
      const sy = Math.round(y + b.yFrac * h);
      const sh = Math.max(10, Math.round(b.hFrac * h));
      // Shift amplitude 14..32px scaled crisply by sliceStrength and rhythmic snap
      const pulseSign = Math.sin(p * Math.PI * 18 * b.phaseMul + idx * 1.7) >= -0.25 ? 1 : -1;
      const basePx = lerp(14, 32, sliceStrength) * b.weight;
      const shiftX = Math.round(b.dir * pulseSign * basePx * (0.45 + 0.55 * sliceStrength));
      return { sy, sh, shiftX, idx };
    })
    .sort((a, b) => a.sy - b.sy);

  // Draw unshifted horizontal segments cleanly (avoids double-drawing underneath shifted strips)
  ctx.save();
  ctx.beginPath();
  let curY = y - 2;
  for (let i = 0; i < activeBands.length; i++) {
    const b = activeBands[i];
    if (b.sy > curY) {
      ctx.rect(x - 4, curY, w + 8, b.sy - curY);
    }
    curY = b.sy + b.sh;
  }
  if (curY < y + h + 2) {
    ctx.rect(x - 4, curY, w + 8, y + h + 2 - curY);
  }
  ctx.clip();
  ctx.drawImage(mainSource, x, y, w, h);
  ctx.restore();

  // Draw each razor-sharp shifted horizontal strip with thin cyan/magenta edge accents
  for (let i = 0; i < activeBands.length; i++) {
    const b = activeBands[i];
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 48, b.sy, w + 96, b.sh);
    ctx.clip();

    // Subtle chromatic ghost fringe inside the displaced slice
    if (fxBuffers) {
      const ghost = i % 2 === 0 ? fxBuffers.cyanGhost : fxBuffers.magentaGhost;
      ctx.globalAlpha = 0.5 * sliceStrength;
      ctx.drawImage(ghost, x + b.shiftX * 1.38, y, w, h);
      ctx.globalAlpha = 1;
    }

    // Crisp displaced character strip
    ctx.drawImage(mainSource, x + b.shiftX, y, w, h);

    // Hairline Constructivist cut rule along top edge of slice
    ctx.fillStyle = i % 2 === 0 ? COL.cyanBright : COL.magentaBright;
    ctx.globalAlpha = 0.78 * sliceStrength;
    ctx.fillRect(x + b.shiftX + w * 0.12, b.sy, w * 0.76, 2);
    ctx.restore();
  }
}

// Helper: define a 45° diagonal corridor path (top-left -> bottom-right slope: x shifts by -H from y=0 to y=H)
function traceDiagonalStrip(ctx, topX, width) {
  ctx.beginPath();
  ctx.moveTo(topX, 0);
  ctx.lineTo(topX + width, 0);
  ctx.lineTo(topX + width - H, H);
  ctx.lineTo(topX - H, H);
  ctx.closePath();
}

function drawDiagonalBlade(ctx, topX, width, color, alpha = 1) {
  if (width <= 0.5 || alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  traceDiagonalStrip(ctx, topX, width);
  ctx.fill();
  ctx.restore();
}

// Helper: angled diamond shockwave centered at (cx, cy)
function drawDiamondShockwave(ctx, cx, cy, rx, ry, rot, lineWidth, color, alpha) {
  if (alpha <= 0.005 || rx <= 1) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = "miter";
  ctx.beginPath();
  ctx.moveTo(0, -ry);
  ctx.lineTo(rx, 0);
  ctx.lineTo(0, ry);
  ctx.lineTo(-rx, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders the 4 choreographed screen-wide Constructivist impact overlays on top of the normal world.
 * All beats strictly terminate cleanly inside [0, 1) with zero residual pixels at p=0 or p=1.
 */
function drawChoreographedOverlays(
  ctx,
  pRaw,
  kineticState,
  drawInvertedWorldFn,
  torchPos
) {
  const p = wrapPhase(pRaw);
  const tx = torchPos && typeof torchPos.x === "number" ? torchPos.x : 1120;
  const ty = torchPos && typeof torchPos.y === "number" ? torchPos.y : 420;

  // =========================================================================
  // BEAT 1 (0.13 - 0.26): Welding Ignition Surge
  // Radial Constructivist speed-lines, 2 expanding angled geometric diamond
  // shockwaves from torchPos, and crisp margin cyan/magenta flash bars.
  // =========================================================================
  if (p > 0.13 && p < 0.26) {
    const u = (p - 0.13) / (0.26 - 0.13);
    const surge = kineticState ? kineticState.surge : sharpPulse(p, 0.13, 0.172, 0.26);
    const expand = easeOutExpo(u);
    const fadeOut = 1 - easeInOutQuint(clamp((u - 0.35) / 0.65, 0, 1));

    ctx.save();

    // 1a. Radial Constructivist speed-lines radiating from torchPos
    const rayCount = 24;
    for (let i = 0; i < rayCount; i++) {
      const baseAngle = (i / rayCount) * Math.PI * 2 + 0.18;
      // Vary ray lengths & start radii deterministically for graphic rhythm
      const tier = i % 3;
      const rInner = lerp(34, 240 + tier * 55, expand);
      const len = (180 + tier * 170) * (0.35 + 0.85 * surge);
      const rOuter = rInner + len;
      const lw = tier === 0 ? 4.5 : tier === 1 ? 2.4 : 1.5;

      ctx.strokeStyle =
        tier === 0 ? COL.cyanBright : tier === 1 ? COL.magenta : COL.indigo;
      ctx.globalAlpha = (tier === 0 ? 0.92 : 0.72) * fadeOut * clamp(surge * 1.4, 0, 1);
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(tx + Math.cos(baseAngle) * rInner, ty + Math.sin(baseAngle) * rInner);
      ctx.lineTo(tx + Math.cos(baseAngle) * rOuter, ty + Math.sin(baseAngle) * rOuter);
      ctx.stroke();
    }

    // 1b. Two expanding angled geometric diamond shockwaves from torchPos
    const r1 = lerp(24, 620, expand);
    const lw1 = lerp(10, 2, u);
    drawDiamondShockwave(
      ctx,
      tx,
      ty,
      r1 * 1.18,
      r1 * 0.86,
      Math.PI / 9,
      lw1,
      COL.cyan,
      0.92 * fadeOut
    );

    const u2 = clamp((u - 0.12) / 0.88, 0, 1);
    if (u2 > 0) {
      const expand2 = easeOutExpo(u2);
      const r2 = lerp(18, 490, expand2);
      const fade2 = 1 - easeInOutQuint(clamp((u2 - 0.3) / 0.7, 0, 1));
      drawDiamondShockwave(
        ctx,
        tx,
        ty,
        r2 * 0.92,
        r2 * 1.15,
        -Math.PI / 7,
        lerp(7, 1.5, u2),
        COL.magenta,
        0.88 * fade2
      );
    }

    // 1c. Thin electric cyan/magenta horizontal flash bars snapping across left & right margins
    const barReach = easeOutExpo(clamp(u * 2.1, 0, 1)) * (1 - easeInOutQuint(clamp((u - 0.42) / 0.58, 0, 1)));
    const marginBars = [
      { y: 124, h: 6, maxW: 360, side: "left", col: COL.cyan },
      { y: 142, h: 2.5, maxW: 240, side: "left", col: COL.magenta },
      { y: 894, h: 5, maxW: 410, side: "left", col: COL.magenta },
      { y: 196, h: 5, maxW: 380, side: "right", col: COL.cyanBright },
      { y: 214, h: 2.5, maxW: 260, side: "right", col: COL.indigo },
      { y: 928, h: 6, maxW: 340, side: "right", col: COL.cyan },
    ];
    for (let i = 0; i < marginBars.length; i++) {
      const b = marginBars[i];
      const bw = b.maxW * barReach;
      if (bw < 1) continue;
      ctx.fillStyle = b.col;
      ctx.globalAlpha = 0.92 * fadeOut;
      const bx = b.side === "left" ? 0 : W - bw;
      ctx.fillRect(bx, b.y, bw, b.h);
    }

    ctx.restore();
  }

  // =========================================================================
  // BEAT 2 (0.35 - 0.55): Triple-Stage 45° Diagonal X-Ray Blade Sweep
  // - Main wide 45° diagonal clip corridor (top-left -> bottom-right)
  // - Second narrower staggered trailing X-Ray slice corridor offset behind it
  // - Flanked by 5 razor-sharp solid 45° blades with strong easeInOutExpo whip
  // =========================================================================
  if (p > 0.35 && p < 0.55) {
    const u = (p - 0.35) / (0.55 - 0.35);
    const e = easeInOutExpo(u);
    const env = Math.sin(u * Math.PI);

    // Sweeps fully off-screen left (-920) to fully off-screen right (+3880)
    // Note: at y=H, left edge is topX - H; at topX = 3880, 3880 - 1080 = 2800 > 1920 -> guaranteed clear exit!
    const pos = lerp(-780, W + H + 920, e);
    const mainHalfW = 290 * env + 70 * Math.pow(env, 0.45);

    // 2a. Main wide 45° X-Ray inverted world corridor
    if (drawInvertedWorldFn && mainHalfW > 2) {
      ctx.save();
      traceDiagonalStrip(ctx, pos - mainHalfW, mainHalfW * 2);
      ctx.clip();
      drawInvertedWorldFn(ctx);
      ctx.restore();
    }

    // 2b. Second narrower staggered trailing X-Ray slice corridor behind main ribbon
    const uTrail = clamp((u - 0.055) / 0.945, 0, 1);
    if (drawInvertedWorldFn && uTrail > 0 && uTrail < 1) {
      const eTrail = easeInOutExpo(uTrail);
      const trailPos = lerp(-960, W + H + 760, eTrail);
      const trailW = 116 * Math.sin(uTrail * Math.PI);
      if (trailW > 3) {
        ctx.save();
        traceDiagonalStrip(ctx, trailPos - trailW * 0.5, trailW);
        ctx.clip();
        drawInvertedWorldFn(ctx);
        ctx.restore();

        // Crisp cyan hairline rim on trailing X-Ray slice
        drawDiagonalBlade(ctx, trailPos + trailW * 0.5, 5, COL.cyanBright, 0.9);
      }
    }

    // 2c. 5 razor-sharp solid 45° Constructivist flanking blades
    //     (electric cyan, neon magenta, indigo, deep ink, paper-white hairline)
    const bladeScale = 0.35 + 0.65 * env;
    drawDiagonalBlade(ctx, pos + mainHalfW + 10, 62 * bladeScale, COL.cyan, 0.97);
    drawDiagonalBlade(ctx, pos + mainHalfW + 84, 18 * bladeScale, COL.magenta, 0.96);
    drawDiagonalBlade(ctx, pos + mainHalfW - 4, 4.5, COL.paperWhite, 0.98);
    drawDiagonalBlade(ctx, pos - mainHalfW - 46 * bladeScale - 10, 42 * bladeScale, COL.indigo, 0.94);
    drawDiagonalBlade(ctx, pos - mainHalfW - 96 * bladeScale - 18, 13 * bladeScale, COL.ink, 0.90);
  }

  // =========================================================================
  // BEAT 3 (0.62 - 0.73): Constructivist Split-Window Aperture
  // Two crisp horizontal/diagonal sliding shutter windows (upper-right &
  // lower-left) snap open briefly revealing drawInvertedWorldFn(ctx) with
  // neon cyan/magenta trim bars, then slam shut cleanly.
  // =========================================================================
  if (p > 0.62 && p < 0.73) {
    const u = (p - 0.62) / (0.73 - 0.62);
    // Crisp mechanical shutter open -> hold -> snap shut (strictly 0 at u=0 and u=1)
    let openAmt = 0;
    if (u < 0.28) {
      openAmt = easeOutExpo(u / 0.28);
    } else if (u < 0.68) {
      openAmt = 1;
    } else {
      openAmt = 1 - easeInOutExpo((u - 0.68) / 0.32);
    }

    if (openAmt > 0.005) {
      const skew = 76;

      // Upper-right sliding shutter window
      const urMaxW = 790;
      const urW = urMaxW * openAmt;
      const urX = W - urW;
      const urY = 128;
      const urH = 228;

      if (drawInvertedWorldFn && urW > 4) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(urX + skew, urY);
        ctx.lineTo(W + 4, urY);
        ctx.lineTo(W + 4, urY + urH);
        ctx.lineTo(urX, urY + urH);
        ctx.closePath();
        ctx.clip();
        drawInvertedWorldFn(ctx);
        ctx.restore();
      }

      // Upper-right neon cyan & magenta Constructivist trim bars
      ctx.save();
      ctx.fillStyle = COL.cyan;
      ctx.fillRect(urX + skew - 18, urY - 8, urW - skew + 22, 8);
      ctx.fillStyle = COL.magenta;
      ctx.fillRect(urX - 10, urY + urH, urW + 14, 6);
      // Angled leading shutter blade
      ctx.fillStyle = COL.paperWhite;
      ctx.beginPath();
      ctx.moveTo(urX + skew - 6, urY);
      ctx.lineTo(urX + skew + 4, urY);
      ctx.lineTo(urX + 4, urY + urH);
      ctx.lineTo(urX - 6, urY + urH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Lower-left sliding shutter window
      const llMaxW = 820;
      const llW = llMaxW * openAmt;
      const llY = 696;
      const llH = 224;

      if (drawInvertedWorldFn && llW > 4) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-4, llY);
        ctx.lineTo(llW, llY);
        ctx.lineTo(llW - skew, llY + llH);
        ctx.lineTo(-4, llY + llH);
        ctx.closePath();
        ctx.clip();
        drawInvertedWorldFn(ctx);
        ctx.restore();
      }

      // Lower-left neon magenta & cyan Constructivist trim bars
      ctx.save();
      ctx.fillStyle = COL.magenta;
      ctx.fillRect(0, llY - 7, llW + 12, 7);
      ctx.fillStyle = COL.cyan;
      ctx.fillRect(0, llY + llH, Math.max(0, llW - skew + 18), 8);
      // Angled leading shutter blade
      ctx.fillStyle = COL.cyanBright;
      ctx.beginPath();
      ctx.moveTo(llW - 4, llY);
      ctx.lineTo(llW + 6, llY);
      ctx.lineTo(llW - skew + 6, llY + llH);
      ctx.lineTo(llW - skew - 4, llY + llH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // BEAT 4 (0.80 - 0.93): High-Speed Reverse Counter-Slash
  // Fast reverse 45° blade sweep (bottom-right -> top-left) with inverted
  // X-Ray sliver + electric cyan/magenta speed blades, cleanly exiting
  // canvas before p = 0.94.
  // =========================================================================
  if (p > 0.80 && p < 0.93) {
    const u = (p - 0.80) / (0.93 - 0.80);
    const e = easeInOutExpo(u);
    const env = Math.sin(u * Math.PI);

    // Sweeps right-to-left: starts past W + H + 320, exits completely past -420 before u=1 (p=0.93 < 0.94)
    const pos = lerp(W + H + 320, -420, e);
    const sliverW = 165 * env;

    if (drawInvertedWorldFn && sliverW > 3) {
      ctx.save();
      traceDiagonalStrip(ctx, pos - sliverW * 0.5, sliverW);
      ctx.clip();
      drawInvertedWorldFn(ctx);
      ctx.restore();
    }

    // Electric cyan/magenta/paper-white high-velocity reverse speed blades
    const s = 0.4 + 0.6 * env;
    drawDiagonalBlade(ctx, pos - sliverW * 0.5 - 30 * s, 26 * s, COL.cyan, 0.96);
    drawDiagonalBlade(ctx, pos - sliverW * 0.5 - 52 * s, 7 * s, COL.cyanBright, 0.92);
    drawDiagonalBlade(ctx, pos + sliverW * 0.5 + 8, 16 * s, COL.magenta, 0.95);
    drawDiagonalBlade(ctx, pos + sliverW * 0.5 + 32, 4, COL.paperWhite, 0.92);
  }
}

return { computeKineticState, buildCharacterFXBuffers, drawCharacterWithKineticFX, drawChoreographedOverlays };
})();
