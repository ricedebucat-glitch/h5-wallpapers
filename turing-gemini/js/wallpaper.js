(() => {
"use strict";
// =============================================================================
// Shared Core Utilities & Constants for ANTIGRAVITY // TURING MUSIC BOX GALLERY
// Strict 1920x1080 logical coordinates | 16.000s (8 bars @ 120 BPM = 64 steps)
// =============================================================================
const W = 1920;
const H = 1080;
const LOOP_SEC = 16.0;
const BPM = 120;
const NUM_STEPS = 64;
const NUM_TINES = 24;

// Hard shared layout invariants (agreed across all 3 specialists in Round 2!)
const SANCTUARY = { x0: 56, y0: 96, x1: 960, y1: 630 };
const HERO_DEFAULT = {
  anchorX: 1.038,
  anchorY: 1.02,
  heightRatio: 0.935,
  parallaxPx: 18,
};

// Shared 24-tine Celestial D-Lydian / F#m steel comb tuning (D4 -> F#7)
const TINE_FREQS = [
  293.66, 329.63, 369.99, 415.30, 440.00, 493.88, 554.37, 587.33,
  659.25, 739.99, 830.61, 880.00, 987.77, 1108.73, 1174.66, 1318.51,
  1479.98, 1661.22, 1760.00, 1975.53, 2217.46, 2349.32, 2637.02, 2959.96,
];
const TINE_NAMES = [
  "D4","E4","F#4","G#4","A4","B4","C#5","D5","E5","F#5","G#5","A5",
  "B5","C#6","D6","E6","F#6","G#6","A6","B6","C#7","D7","E7","F#7",
];
function easeInOutExpo(x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
}
function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}
function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}
function formatClockHMS(dateObj) {
  const d = dateObj || new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}
function createGrainPattern(ctx, alpha = 0.02, seedInit = 70192026) {
  let seed = seedInit >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const tile = document.createElement("canvas");
  tile.width = 160;
  tile.height = 160;
  const tctx = tile.getContext("2d");
  const td = tctx.createImageData(160, 160);
  const aMax = Math.round(alpha * 255);
  for (let i = 0; i < td.data.length; i += 4) {
    const v = rand() > 0.5 ? 255 : 0;
    td.data[i] = v;
    td.data[i + 1] = v;
    td.data[i + 2] = v;
    td.data[i + 3] = Math.round(rand() * aMax);
  }
  tctx.putImageData(td, 0, 0);
  return ctx.createPattern(tile, "repeat");
}

// Pure-Code Web Audio Music Box Steel-Comb Synthesizer (per-style timbre supported!)
class MusicBoxSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = false;
    this.volume = 0.28;
    this.timbre = { decayScale: 1.0, shimmerGain: 1.0 };
  }

  setTimbre(t) {
    this.timbre = {
      decayScale: (t && t.decayScale) || 1.0,
      shimmerGain: (t && t.shimmerGain) || 1.0,
    };
  }

  setEnabled(on, volume = 0.28) {
    this.enabled = Boolean(on);
    this.volume = clamp(volume, 0, 1);
    if (this.enabled) {
      this._ensureCtx();
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      if (this.master) {
        this.master.gain.setTargetAtTime(this.volume * 0.22, this.ctx.currentTime, 0.04);
      }
    } else if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
  }

  _ensureCtx() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume * 0.22;
    this.master.connect(this.ctx.destination);
  }

  pluck(tineIdx, velocity = 0.78) {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx || this.ctx.state !== "running") return;

    const idx = clamp(Math.round(tineIdx), 0, TINE_FREQS.length - 1);
    const f0 = TINE_FREQS[idx];
    const now = this.ctx.currentTime;
    const dur = Math.max(0.65, (2.1 - (idx / 23) * 1.1) * this.timbre.decayScale);
    const v = clamp(velocity, 0.05, 1.0);

    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(f0, now);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.44 * v, now + 0.0035);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc1.connect(g1);
    g1.connect(this.master);
    osc1.start(now);
    osc1.stop(now + dur + 0.04);

    if (f0 * 2.756 < 14500) {
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(f0 * 2.756, now);
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(0.11 * v * this.timbre.shimmerGain, now + 0.002);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.34);
      osc2.connect(g2);
      g2.connect(this.master);
      osc2.start(now);
      osc2.stop(now + dur * 0.38);
    }
  }
}

const StyleSuprematism = (() => {
// =============================================================================
// STYLE 01 — 至上主义 (SUPREMATISM: Malevich / El Lissitzky Proun × Turing Music Box)
// Conceptual Unity: Abolishes gravity, horizon & drafting grids. Punched tape,
// 24 acoustic comb bars, and 4 Turing states reduce to pure weightless geometric
// equilibrium floating in an unobstructed Harness Terminal void.
// Strict 1920x1080 | Seamless 16.0s loop (64 steps @ 120 BPM) | Zero canvas clip paths
// =============================================================================

const SUP_TAU = Math.PI * 2;
const SUP_STEP_PX = 36; // 64 * 36 = 2304px (> 1920px) exact periodic tape
const SUP_TAPE_H = 96;
const SUP_HEAD_X = 276; // Asymmetric Malevich offset (breaks twin-column symmetry & clears G-01 tail)
const SUP_HEAD_Y = 772; // At -5.4 deg: y_top(960) = 659.4 (>=29px below Sanctuary y=630), y_center(1400) = 666 (G-01 music box!)
const SUP_MONO_FONT = '"Consolas", "Cascadia Mono", "SFMono-Regular", ui-monospace, monospace';
const SUP_SANS_FONT = '"Segoe UI Light", "Helvetica Neue", "Inter", system-ui, sans-serif';
const STYLE_META = {
  id: "suprematism",
  code: "01",
  nameZh: "至上主义 · 非客观图灵",
  nameEn: "SUPREMATISM // PROUN TAPE",
  taglineZh: "马列维奇无重力平面与剪影穿孔",
  taglineEn: "Malevich Zero-G Planes & Cut-Void Tape",
  thesisZh:
    "废除地平线与制图网格，将穿孔纸带、24齿音梳与四态图灵机化约为漂浮于虚空中的绝对几何均衡。",
  timbre: { decayScale: 0.85, shimmerGain: 0.92 },
  heroPlacement: {
    anchorX: HERO_DEFAULT.anchorX,
    anchorY: HERO_DEFAULT.anchorY,
    heightRatio: HERO_DEFAULT.heightRatio,
    parallaxPx: HERO_DEFAULT.parallaxPx,
  },
  defaultTapeAngleDeg: -5.4,
};
const PALETTES = {
  light: {
    // Warm Archival Russian Linen-Chalk (distinct in Light Temperature Triad!)
    bg: "#EFECE2",
    bgEdge: "#E5E0D3",
    lensBg: "#121826",
    lensAccent: "#E0A94E",
    tapePlane: "#E5DFD0",
    tapeShadow: "rgba(21, 27, 43, 0.045)",
    monolith: "#151B2B",
    monolithMid: "#232D47",
    monolithGhost: "rgba(21, 27, 43, 0.052)",
    prounDisc: "rgba(130, 146, 218, 0.11)",
    prounSquare: "rgba(21, 27, 43, 0.072)",
    slate: "#5D6B85",
    slateLight: "#8B97AF",
    ochre: "#B8842E",
    ochreSoft: "rgba(184, 132, 46, 0.16)",
    carmine: "#B63E36",
    carmineSoft: "rgba(182, 62, 54, 0.16)",
    ink: "#151B2B",
    inkMuted: "rgba(21, 27, 43, 0.50)",
    hairline: "rgba(21, 27, 43, 0.14)",
    headFill: "#151B2B",
    headStroke: "#151B2B",
    headVoidCut: "#EFECE2",
    grainAlpha: 0.024,
  },
  dark: {
    // Matte Pitch Ink-Obsidian Void (8-hour coding ergonomics, zero-glare read head)
    bg: "#0D1017",
    bgEdge: "#080A0F",
    lensBg: "#ECE8DD",
    lensAccent: "#B63E36",
    tapePlane: "#141A28",
    tapeShadow: "rgba(0, 0, 0, 0.28)",
    monolith: "#EAE6DC",
    monolithMid: "#25304A",
    monolithGhost: "rgba(234, 230, 220, 0.045)",
    prounDisc: "rgba(138, 152, 232, 0.095)",
    prounSquare: "rgba(234, 230, 220, 0.055)",
    slate: "#7A8AA6",
    slateLight: "#B2C0D8",
    ochre: "#D6A24C",
    ochreSoft: "rgba(214, 162, 76, 0.18)",
    carmine: "#CC564D",
    carmineSoft: "rgba(204, 86, 77, 0.18)",
    ink: "#ECE8DE",
    inkMuted: "rgba(236, 232, 222, 0.50)",
    hairline: "rgba(236, 232, 222, 0.13)",
    headFill: "#1E2538",
    headStroke: "#EAE6DC",
    headVoidCut: "#ECE8DE",
    grainAlpha: 0.017,
  },
};

// Austere F# Aeolian / B-Dorian geometric pointillism (Webern x Satie) on shared 24-tine D4..F#7 scale
// 26 sparse active columns with a literal visual/audible palindromic X-cross in q1 (steps 16..28)
const SCORE_64 = [
  // q0 (0..15): STASIS / BLACK SQUARE — stark architectural anchor pillars & wide breaths
  [2, 9], [], [], [13], [], [], [5, 11], [],
  [], [16], [13], [], [4, 12], [], [], [],
  // q1 (16..31): CROSS / AXIAL MIRROR — exact palindromic contrary-motion X-cross on tape!
  [2, 18], [], [6, 15], [], [], [9, 13], [], [12],
  [], [9, 13], [], [], [6, 15], [], [5], [],
  // q2 (32..47): ZERO_G / VOID FLOAT — weightless high-register crystalline bell points
  [5, 16], [], [], [20], [], [], [18], [19],
  [], [], [14, 21], [], [], [16], [], [],
  // q3 (48..63): INVERT / WHITE ON WHITE — retrograde pitch-inversion resolving gently to step 0
  [6, 13], [], [], [9], [], [15], [12], [],
  [1, 11], [], [], [13], [], [], [9], [],
];
const TURING_STATES = [
  { id: "q0", name: "STASIS", short: "BLACK SQUARE", metric: "0.00°", sym: "■" },
  { id: "q1", name: "CROSS",  short: "AXIAL MIRROR", metric: "45.0°", sym: "✚" },
  { id: "q2", name: "ZERO_G", short: "VOID FLOAT",   metric: "0.00 G", sym: "◆" },
  { id: "q3", name: "INVERT", short: "WHITE/WHITE",  metric: "−1.00", sym: "○" },
];

// Resolves effective palette for normal or optional negative-polarity sweep mode
function SUP_resolvePal(pal, theme, invertMode) {
  if (!invertMode) return pal;
  if (theme === "dark") {
    // Dark theme inverted -> crisp gallery chalk print negative
    return {
      bg: "#ECE8DD",
      bgEdge: "#E2DDD0",
      tapePlane: "#E0DACB",
      tapeShadow: "rgba(18, 24, 38, 0.08)",
      monolith: "#151B2B",
      monolithMid: "#2A3654",
      monolithGhost: "rgba(21, 27, 43, 0.06)",
      prounDisc: "rgba(86, 102, 178, 0.13)",
      prounSquare: "rgba(21, 27, 43, 0.08)",
      slate: "#54627A",
      slateLight: "#7F8DA6",
      ochre: "#B67E26",
      ochreSoft: "rgba(182, 126, 38, 0.18)",
      carmine: "#B63E36",
      carmineSoft: "rgba(182, 62, 54, 0.18)",
      ink: "#151B2B",
      inkMuted: "rgba(21, 27, 43, 0.54)",
      hairline: "rgba(21, 27, 43, 0.16)",
      headFill: "#151B2B",
      headStroke: "#151B2B",
      headVoidCut: "#ECE8DD",
      grainAlpha: 0.018,
    };
  }
  // Light theme inverted -> deep Prussian blueprint negative
  return {
    bg: "#121826",
    bgEdge: "#0C101B",
    tapePlane: "#1A2336",
    tapeShadow: "rgba(0, 0, 0, 0.30)",
    monolith: "#EFECE2",
    monolithMid: "#2C3B5C",
    monolithGhost: "rgba(239, 236, 226, 0.06)",
    prounDisc: "rgba(146, 164, 240, 0.12)",
    prounSquare: "rgba(239, 236, 226, 0.065)",
    slate: "#8FA0BC",
    slateLight: "#C2D0E6",
    ochre: "#E0A94E",
    ochreSoft: "rgba(224, 169, 78, 0.20)",
    carmine: "#D85E55",
    carmineSoft: "rgba(216, 94, 85, 0.20)",
    ink: "#EFECE2",
    inkMuted: "rgba(239, 236, 226, 0.54)",
    hairline: "rgba(239, 236, 226, 0.16)",
    headFill: "#202A40",
    headStroke: "#EFECE2",
    headVoidCut: "#EFECE2",
    grainAlpha: 0.016,
  };
}

// Smooth periodic 0..1 bump centered on a given quadrant phase [0..1)
function SUP_quadrantWeight(phase, centerP) {
  let d = Math.abs(phase - centerP);
  if (d > 0.5) d = 1.0 - d;
  const u = clamp(1.0 - d / 0.18, 0, 1);
  return u * u * (3 - 2 * u);
}

// Crisp geometric Suprematist state glyphs drawn via exact vector paths (zero fuzzy font glyphs)
function SUP_drawStateGlyph(ctx, idx, cx, cy, r, fillCol, strokeCol, active) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fillCol;
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = active ? 1.6 : 1.15;

  if (idx === 0) {
    // q0: Malevich Black Square
    if (active) {
      ctx.fillRect(-r, -r, r * 2, r * 2);
    } else {
      ctx.strokeRect(-r + 0.5, -r + 0.5, r * 2 - 1, r * 2 - 1);
    }
  } else if (idx === 1) {
    // q1: Suprematist Cross
    const bar = Math.max(2, r * 0.52);
    if (active) {
      ctx.fillRect(-r, -bar * 0.5, r * 2, bar);
      ctx.fillRect(-bar * 0.5, -r, bar, r * 2);
    } else {
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.stroke();
    }
  } else if (idx === 2) {
    // q2: Floating Zero-G Diamond
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15);
    ctx.lineTo(r * 1.15, 0);
    ctx.lineTo(0, r * 1.15);
    ctx.lineTo(-r * 1.15, 0);
    ctx.closePath();
    if (active) ctx.fill();
    else ctx.stroke();
  } else {
    // q3: White-on-White Hollow Ring + inner dot when active
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, SUP_TAU);
    ctx.stroke();
    if (active) {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.38, 0, SUP_TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
function createStyleRenderer() {
  let bgCacheKey = "";
  let bgCacheCanvas = null;

  // Calm geometric micro-shards confined strictly to the lower Read Head corridor (y >= 656)
  const shards = [];
  // Short-lived horizontal harmonic echo ticks above plucked comb bars
  const combEchoes = [];

  function ensureBgCache(rawPal, theme, invertMode) {
    const key = `${theme}_${invertMode ? "inv" : "norm"}`;
    if (bgCacheKey === key && bgCacheCanvas) return bgCacheCanvas;

    const p = SUP_resolvePal(rawPal, theme, invertMode);
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d");

    // 1) Pure unobstructed gallery linen-chalk or obsidian void (ΔL < 3% across Sanctuary)
    const grad = ctx.createRadialGradient(W * 0.36, H * 0.38, 160, W * 0.5, H * 0.5, W * 0.78);
    grad.addColorStop(0, p.bg);
    grad.addColorStop(1, p.bgEdge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 2) Permanent whisper-soft "White-on-White" architectural tension bar strictly behind G-01 (x >= 1090)
    ctx.save();
    ctx.translate(1455, 520);
    ctx.rotate((-5.4 * Math.PI) / 180);
    ctx.fillStyle = p.monolithGhost;
    ctx.fillRect(-355, -290, 710, 580);
    // Crisp razor edge on left face only (El Lissitzky asymmetrical structural boundary)
    ctx.fillStyle = p.hairline;
    ctx.fillRect(-355, -290, 1.5, 580);
    ctx.restore();

    // 3) Top masthead baseline datum (y = 66.5) + minimal Suprematist left bar weight
    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(56, 66.5);
    ctx.lineTo(W - 56, 66.5);
    ctx.stroke();

    ctx.fillStyle = p.monolith;
    ctx.fillRect(56, 65, 64, 3);

    // 4) Harness Terminal Sanctuary quiet registration marks (ONLY outer diagonal corners, zero clutter!)
    const { x0, y0, x1, y1 } = SANCTUARY;
    ctx.fillStyle = p.monolith;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(x0, y0, 5, 5);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    // Top-left faint L-hair
    ctx.moveTo(x0 + 10, y0 + 0.5);
    ctx.lineTo(x0 + 26, y0 + 0.5);
    ctx.moveTo(x0 + 0.5, y0 + 10);
    ctx.lineTo(x0 + 0.5, y0 + 26);
    // Bottom-right faint L-hair
    ctx.moveTo(x1 - 18, y1 + 0.5);
    ctx.lineTo(x1 + 0.5, y1 + 0.5);
    ctx.lineTo(x1 + 0.5, y1 - 18);
    ctx.stroke();

    // 5) Subtle uncoated cotton linen micro-grain (baked once, zero per-frame cost!)
    const grain = createGrainPattern(ctx, p.grainAlpha, 19151923);
    if (grain) {
      ctx.fillStyle = grain;
      ctx.fillRect(0, 0, W, H);
    }

    bgCacheKey = key;
    bgCacheCanvas = cv;
    return cv;
  }

  function drawBehindHeroProun(ctx, p, state) {
    const theta = state.phase * SUP_TAU;
    const quietMul = state.cfg.quietMode ? 0.25 : 1.0;
    const pmx = clamp(state.mouseX || 0, -1, 1) * (state.cfg.mouseParallax ?? 0.55);
    const pmy = clamp(state.mouseY || 0, -1, 1) * (state.cfg.mouseParallax ?? 0.55);

    // Smooth periodic compositional weights across q0..q3 (100% seamless loop!)
    const wCross = SUP_quadrantWeight(state.phase, 0.375);
    const wFloat = SUP_quadrantWeight(state.phase, 0.625);
    const wInvert = SUP_quadrantWeight(state.phase, 0.875);

    ctx.save();

    // Plane 1: Calm Periwinkle Suprematist Disc (min X >= 1200, safely clear of x=990 gutter!)
    const discX = 1488 + Math.cos(theta) * 14 * quietMul - pmx * 5;
    const discY = 442 + Math.sin(theta) * 12 * quietMul - pmy * 4;
    const discR = 248 + wFloat * 10;
    ctx.fillStyle = p.prounDisc;
    ctx.beginPath();
    ctx.arc(discX, discY, discR, 0, SUP_TAU);
    ctx.fill();

    // Slowly rotating thin partial meridian arc (exact 1x rotation per 16s loop)
    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(discX, discY, discR + 28, -Math.PI * 0.72 + theta, Math.PI * 0.38 + theta);
    ctx.stroke();

    // Tiny solid ochre equilibrium dot tracking the outer arc
    const dotAng = -Math.PI * 0.72 + theta;
    ctx.fillStyle = p.ochre;
    ctx.fillRect(
      discX + Math.cos(dotAng) * (discR + 28) - 2.5,
      discY + Math.sin(dotAng) * (discR + 28) - 2.5,
      5,
      5
    );

    // Plane 2: Floating Malevich "Black Square" Ghost Monolith (strictly clamped x >= 1110!)
    const sqX = Math.max(1250, 1272 + Math.sin(theta) * 14 * quietMul - pmx * 4);
    const sqY = 338 - Math.cos(theta) * 12 * quietMul - wFloat * 10 - pmy * 3;
    const sqRot = ((-5.4 + Math.sin(theta) * 2.2 * quietMul) * Math.PI) / 180;
    const sqSize = 204;

    ctx.save();
    ctx.translate(sqX, sqY);
    ctx.rotate(sqRot);
    ctx.fillStyle = p.prounSquare;
    ctx.fillRect(-sqSize * 0.5, -sqSize * 0.5, sqSize, sqSize);

    // In q3 (WHITE ON WHITE), a subtle nested square emerges serenely inside the monolith
    if (wInvert > 0.01) {
      const inner = sqSize * 0.58;
      ctx.strokeStyle = p.monolith;
      ctx.globalAlpha = wInvert * 0.24;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(-inner * 0.5, -inner * 0.5, inner, inner);
      ctx.globalAlpha = 1;
    }

    // In q1 (CROSS), delicate cruciform extension lines expand quietly across the square
    if (wCross > 0.01) {
      const ext = 28 * wCross;
      ctx.strokeStyle = p.ochre;
      ctx.globalAlpha = wCross * 0.38;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-sqSize * 0.5 - ext, 0);
      ctx.lineTo(sqSize * 0.5 + ext, 0);
      ctx.moveTo(0, -sqSize * 0.5 - ext);
      ctx.lineTo(0, sqSize * 0.5 + ext);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Plane 3: El Lissitzky Proun Oxidized-Brass Diagonal Crossbar (min X >= 1125!)
    ctx.save();
    const barDrift = Math.cos(theta) * 10 * quietMul;
    ctx.translate(1312 + barDrift - pmx * 3, 448 - barDrift * 0.45 - pmy * 2);
    ctx.rotate((-26 * Math.PI) / 180);
    ctx.fillStyle = p.ochre;
    ctx.globalAlpha = 0.52;
    ctx.fillRect(-165, -2.25, 330, 4.5);
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 4: Surgical Malevich Mineral Carmine Counterweight Bar (upper-right sky poise, <0.4% canvas area!)
    const carmX = 1756 - pmx * 4;
    const carmY = 212 + Math.sin(theta) * 12 * quietMul - pmy * 3;
    ctx.fillStyle = p.carmine;
    ctx.globalAlpha = 0.86;
    ctx.fillRect(carmX - 5.5, carmY - 37, 11, 74);
    ctx.globalAlpha = 1;

    // Small companion monolith square counterbalancing the carmine bar
    ctx.fillStyle = p.monolith;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(carmX - 24, carmY + 26 + Math.cos(theta) * 5 * quietMul, 7, 7);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function drawSuprematistTapeAndHead(ctx, p, state) {
    const rawAngle =
      typeof state.cfg.tapeAngleDeg === "number"
        ? state.cfg.tapeAngleDeg
        : STYLE_META.defaultTapeAngleDeg;
    // Clamp upward tilt gently so tape NEVER breaches Sanctuary floor y=630 even if customized
    const angleDeg = clamp(rawAngle, -6.2, 3.0);
    const ang = (angleDeg * Math.PI) / 180;

    const halfH = SUP_TAPE_H * 0.5;
    const pitchTop = -halfH + 17;
    const pitchH = SUP_TAPE_H - 34;

    ctx.save();
    ctx.translate(SUP_HEAD_X, SUP_HEAD_Y);
    ctx.rotate(ang);

    // 1) Whisper architectural drop-plane
    ctx.fillStyle = p.tapeShadow;
    ctx.fillRect(-520, -halfH + 4, 2400, SUP_TAPE_H);

    // 2) Matte Suprematist paper plane
    ctx.fillStyle = p.tapePlane;
    ctx.fillRect(-520, -halfH, 2400, SUP_TAPE_H);

    // 3) Asymmetric Suprematist edge grammar: strong 3.5px monolith top beam + razor hairline bottom
    ctx.fillStyle = p.monolith;
    ctx.fillRect(-520, -halfH, 2400, 3.5);

    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-520, halfH + 0.5);
    ctx.lineTo(1880, halfH + 0.5);
    // Just 3 ultra-clean tonal register rules dividing Bass / Mid / Treble (zero cluttered musical staff!)
    for (const frac of [0.25, 0.5, 0.75]) {
      const yy = Math.round(pitchTop + frac * pitchH) + 0.5;
      ctx.moveTo(-520, yy);
      ctx.lineTo(1880, yy);
    }
    ctx.stroke();

    // 4) Scrolling Proun bar divisions, linear sprocket slits & orthogonal square/bar punch geometry
    const fracStep = state.stepF - Math.floor(state.stepF);
    const slitW = 40;
    const slitH = SUP_TAPE_H + 28;
    const headHalfInner = slitW * 0.5 - 2;

    ctx.font = `500 8px ${SUP_MONO_FONT}`;
    ctx.textAlign = "left";

    for (let dc = -14; dc <= 50; dc++) {
      const colX = (dc - fracStep) * SUP_STEP_PX;
      if (colX < -460 || colX > 1840) continue;

      const sIdx = (((state.stepIdx + dc) % NUM_STEPS) + NUM_STEPS) % NUM_STEPS;
      const isBar = sIdx % 8 === 0;
      const isQuad = sIdx % 16 === 0;

      // Measure division hairline every 8 steps + bold square address stamp on quadrant boundaries
      if (isBar) {
        ctx.strokeStyle = isQuad ? p.ochre : p.hairline;
        ctx.globalAlpha = isQuad ? 0.55 : 0.85;
        ctx.lineWidth = isQuad ? 1.2 : 0.85;
        ctx.beginPath();
        ctx.moveTo(colX, -halfH + 6);
        ctx.lineTo(colX, halfH - 10);
        ctx.stroke();
        ctx.globalAlpha = 1;

        if (isQuad) {
          ctx.fillStyle = p.carmine;
          ctx.fillRect(colX - 2, -halfH + 4, 4, 4);
        }
        ctx.fillStyle = p.inkMuted;
        ctx.fillText(`+${String(sIdx).padStart(2, "0")}`, colX + 5, -halfH + 12.5);
      }

      // Minimal El Lissitzky sprocket tick-bars along bottom margin (every 2 steps, zero dots!)
      if (sIdx % 2 === 0) {
        ctx.fillStyle = p.hairline;
        ctx.fillRect(colX - 1, halfH - 7, 2, 4.5);
      }

      // Skip drawing normal dark punches directly inside the solid monolith aperture (drawn inverted below)
      if (Math.abs(colX) <= headHalfInner) continue;

      const notes =
        state.liveAudioActive && dc <= 0
          ? state.liveTape[sIdx] || []
          : SCORE_64[sIdx] || [];
      if (notes.length === 0) continue;

      const isPast = dc < 0;
      const fillCol = state.liveAudioActive && isPast ? p.ochre : p.monolith;
      const alpha = isPast ? 0.44 : 0.88;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fillCol;

      let minY = Infinity;
      let maxY = -Infinity;
      const sq = 7.0;

      for (let ni = 0; ni < notes.length; ni++) {
        const ti = clamp(notes[ni], 0, NUM_TINES - 1);
        const yNorm = 1.0 - ti / (NUM_TINES - 1);
        const hy = pitchTop + 4 + yNorm * (pitchH - 8);
        if (hy < minY) minY = hy;
        if (hy > maxY) maxY = hy;
        // Sharp-cornered Suprematist square punch (zero circular dots!)
        ctx.fillRect(colX - sq * 0.5, hy - sq * 0.5, sq, sq);
      }

      // Dyads / chords unite into a single vertical Suprematist structural bar!
      if (notes.length >= 2 && maxY > minY) {
        ctx.fillRect(colX - 0.85, minY, 1.7, maxY - minY);
      }
      ctx.restore();
    }

    // 5) ASYMMETRIC MALEVICH READ HEAD MONOLITH (Solid Black Square on Light, Zero-Glare Slate+Chalk Frame on Dark)
    ctx.fillStyle = p.headFill;
    ctx.fillRect(-slitW * 0.5, -slitH * 0.5, slitW, slitH);

    // Crisp outer frame (essential on Dark Obsidian Void for zero-glare polarity contrast)
    ctx.strokeStyle = p.headStroke;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-slitW * 0.5 + 0.75, -slitH * 0.5 + 0.75, slitW - 1.5, slitH - 1.5);

    // Re-draw any active punched columns inside the monolith in INVERTED cutout polarity!
    for (let dc = -1; dc <= 1; dc++) {
      const colX = (dc - fracStep) * SUP_STEP_PX;
      if (Math.abs(colX) > headHalfInner) continue;

      const sIdx = (((state.stepIdx + dc) % NUM_STEPS) + NUM_STEPS) % NUM_STEPS;
      const notes =
        state.liveAudioActive && dc <= 0
          ? state.liveTape[sIdx] || []
          : SCORE_64[sIdx] || [];
      if (notes.length === 0) continue;

      let minY = Infinity;
      let maxY = -Infinity;
      const prox = clamp(1.0 - Math.abs(colX) / headHalfInner, 0, 1);
      const sq = 7.2 + prox * 1.6;

      for (let ni = 0; ni < notes.length; ni++) {
        const ti = clamp(notes[ni], 0, NUM_TINES - 1);
        const yNorm = 1.0 - ti / (NUM_TINES - 1);
        const hy = pitchTop + 4 + yNorm * (pitchH - 8);
        if (hy < minY) minY = hy;
        if (hy > maxY) maxY = hy;

        // Luminous ochre cutout core + razor chalk framing tick
        ctx.fillStyle = prox > 0.35 ? p.ochre : p.headVoidCut;
        ctx.fillRect(colX - sq * 0.5, hy - sq * 0.5, sq, sq);
        if (prox > 0.5) {
          ctx.strokeStyle = p.headVoidCut;
          ctx.lineWidth = 1;
          ctx.strokeRect(colX - sq * 0.5 - 2.5, hy - sq * 0.5 - 2.5, sq + 5, sq + 5);
        }
      }
      if (notes.length >= 2 && maxY > minY) {
        ctx.fillStyle = p.headVoidCut;
        ctx.globalAlpha = 0.65;
        ctx.fillRect(colX - 0.75, minY, 1.5, maxY - minY);
        ctx.globalAlpha = 1;
      }
    }

    // Surgical mineral carmine optical datum hairline bisecting the monolith
    ctx.strokeStyle = p.carmine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -slitH * 0.5 - 9);
    ctx.lineTo(0, slitH * 0.5 + 9);
    ctx.stroke();

    // Small solid carmine Suprematist anchor square crowning the optical axis
    ctx.fillStyle = p.carmine;
    ctx.fillRect(-3.5, -slitH * 0.5 - 15, 7, 7);

    // Compact Suprematist read telemetry stamp beside monolith top-right
    ctx.fillStyle = p.inkMuted;
    ctx.font = `600 9.5px ${SUP_MONO_FONT}`;
    ctx.textAlign = "left";
    const modeTag = state.liveAudioActive ? "PUNCH" : "READ";
    ctx.fillText(
      `01 ${modeTag} // +${String(state.stepIdx).padStart(2, "0")} [${state.sym}]`,
      slitW * 0.5 + 10,
      -slitH * 0.5 + 8
    );

    ctx.restore();
  }

  function drawShards(ctx, p, state) {
    if (state.cfg.quietMode || shards.length === 0) return;
    ctx.save();
    for (let i = 0; i < shards.length; i++) {
      const s = shards[i];
      // Hard Sanctuary safety clamp: never draw above y = 656!
      if (s.y < 656) continue;
      const u = clamp(s.age / s.life, 0, 1);
      const alpha = Math.sin(u * Math.PI) * 0.52;
      if (alpha <= 0.01) continue;

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      const col = s.kind === 2 ? p.carmine : s.kind === 1 ? p.ochre : p.monolith;
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      if (s.bar) {
        ctx.fillRect(-s.size * 1.4, -0.8, s.size * 2.8, 1.6);
      } else if (s.hollow) {
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size);
      } else {
        ctx.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawProunCombAndStateSpine(ctx, p, state) {
    ctx.save();

    // =========================================================================
    // A. ASYMMETRIC COUPLING HAIRLINE (Exact bottom of rotated carmine axis -> Proun Comb)
    // =========================================================================
    const rawAngle =
      typeof state.cfg.tapeAngleDeg === "number"
        ? state.cfg.tapeAngleDeg
        : STYLE_META.defaultTapeAngleDeg;
    const ang = (clamp(rawAngle, -6.2, 3.0) * Math.PI) / 180;
    const axisBottomLocal = (SUP_TAPE_H + 28) * 0.5 + 9;
    const coupleX = Math.round(SUP_HEAD_X - axisBottomLocal * Math.sin(ang)) + 0.5;
    const coupleY0 = SUP_HEAD_Y + axisBottomLocal * Math.cos(ang);

    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(coupleX, coupleY0);
    ctx.lineTo(coupleX, 898);
    ctx.stroke();

    // Crisp ochre pivot square where coupling hairline meets treble datum beam
    ctx.fillStyle = p.ochre;
    ctx.fillRect(coupleX - 2.5, 895.5, 5, 5);

    // =========================================================================
    // B. UNFRAMED 24-BAR PROUN ACOUSTIC COMB (x = 56..420, y = 878..1028)
    // Zero box border, zero screws — stepped El Lissitzky cantilevered datum!
    // =========================================================================
    const combX0 = 56;
    const combX1 = 420;
    const bassDatumY = 906;
    const trebDatumY = 898; // Stepped +8px upward for unmistakable Proun asymmetry!
    const splitX = 238;

    // Minimal header labels above datum (unframed)
    ctx.font = `600 9.5px ${SUP_MONO_FONT}`;
    ctx.textAlign = "left";
    ctx.fillStyle = p.inkMuted;
    ctx.fillText("24-BAR ACOUSTIC PLANE", combX0, 888);

    ctx.textAlign = "right";
    ctx.fillStyle = state.liveAudioActive ? p.ochre : p.inkMuted;
    ctx.fillText(state.liveAudioActive ? "LIVE FFT" : "F#m · 120 BPM", combX1, 888);

    // Stepped Proun horizontal datum beams (no enclosing rectangle!)
    ctx.fillStyle = p.monolith;
    ctx.fillRect(combX0, bassDatumY, splitX - combX0 - 4, 3);
    ctx.fillStyle = p.slate;
    ctx.fillRect(splitX + 4, trebDatumY, combX1 - splitX - 4, 2);

    // Tiny vertical step riser connecting the two datum heights
    ctx.fillStyle = p.hairline;
    ctx.fillRect(splitX, trebDatumY, 1, bassDatumY - trebDatumY + 3);

    // 24 Graduated floating vertical Suprematist bars
    const barStartX = combX0 + 8;
    const barSpan = combX1 - combX0 - 16;
    const peaks = state.peakHold24;
    const live = Boolean(state.liveAudioActive);
    for (let i = 0; i < NUM_TINES; i++) {
      const frac = i / (NUM_TINES - 1);
      const bx = barStartX + frac * barSpan;
      const isBass = i < 12;
      const datumY = isBass ? bassDatumY : trebDatumY;
      const baseLen = 84 - frac * 42;
      const barW = 5.0 - frac * 2.1;
      const e = clamp(state.tineEnergy[i] || 0, 0, 1);
      const pk = peaks ? clamp(peaks[i] || 0, 0, 1) : e;

      // Dynamic Suprematist levitation + responsive bar body
      const lift = live ? e * 13.0 : e * 8.0;
      const len = live ? baseLen * (0.72 + e * 0.44) : baseLen;
      const topY = datumY + 7 - lift;

      // Whisper-thin vertical alignment track down to pitch label row
      ctx.fillStyle = p.hairline;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(bx - 0.4, topY + len + 4, 0.8, Math.max(0, 1008 - (topY + len + 4)));
      ctx.globalAlpha = 1;

      // Floating vertical monolith bar
      if (e > 0.68 && (i % 3 === 0 || e > 0.86)) {
        ctx.fillStyle = p.carmine;
      } else if (e > 0.10) {
        ctx.fillStyle = p.ochre;
      } else {
        ctx.fillStyle = isBass ? p.monolith : p.slate;
      }
      ctx.globalAlpha = e > 0.10 ? 0.96 : isBass ? 0.82 : 0.72;
      ctx.fillRect(bx - barW * 0.5, topY, barW, len);
      ctx.globalAlpha = 1;

      // Crisp geometric counter-bar rising above datum (high-dynamic FFT response!)
      const echoMax = live ? 44.0 : 12.0;
      if (e > 0.03) {
        const echoH = 2.5 + Math.pow(e, 0.82) * echoMax;
        ctx.fillStyle = e > 0.62 ? p.carmine : p.ochre;
        ctx.globalAlpha = clamp(0.28 + e * 0.85, 0, 0.98);
        ctx.fillRect(bx - barW * 0.5, datumY - 3 - echoH, barW, echoH);
        ctx.globalAlpha = 1;
      }

      // Precision Peak-Hold floating hairline cap above the counter-bar
      if (live && pk > 0.06) {
        const pkH = 2.5 + Math.pow(pk, 0.82) * echoMax;
        ctx.fillStyle = pk > 0.62 ? p.carmine : p.ochre;
        ctx.globalAlpha = clamp(pk * 1.15, 0, 0.95);
        ctx.fillRect(bx - barW * 0.5, datumY - 5.5 - pkH, barW, 1.8);
        ctx.globalAlpha = 1;
      }

      // Sparse pitch ticks every 4th tine + final tine
      if (i % 4 === 0 || i === NUM_TINES - 1) {
        ctx.fillStyle = p.inkMuted;
        ctx.font = `500 8px ${SUP_MONO_FONT}`;
        ctx.textAlign = "center";
        ctx.fillText(TINE_NAMES[i], bx, 1022);
      }
    }

    // Quiet horizontal geometric echo hairlines expanding from freshly struck comb bars
    if (!state.cfg.quietMode && combEchoes.length > 0) {
      for (let i = 0; i < combEchoes.length; i++) {
        const ec = combEchoes[i];
        const u = clamp(ec.age / ec.life, 0, 1);
        const halfW = 3 + u * 16;
        ctx.strokeStyle = ec.carmine ? p.carmine : p.ochre;
        ctx.globalAlpha = (1 - u) * 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ec.x - halfW, ec.y);
        ctx.lineTo(ec.x + halfW, ec.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // =========================================================================
    // C. STEPPED SUPREMATIST 4-GLYPH STATE SPINE (x = 468..738, y = 878..1028)
    // Hard bounds: x <= 738 (>=22px clear of G-01 cape x>=760), y >= 878 (clears tail y<=872!)
    // =========================================================================
    const sx0 = 468;
    const sx1 = 738;
    const sw = sx1 - sx0;

    // Unframed top header + step counter
    ctx.font = `600 9.5px ${SUP_MONO_FONT}`;
    ctx.textAlign = "left";
    ctx.fillStyle = p.inkMuted;
    ctx.fillText("STATE AXIS // δ(q,s)", sx0, 888);
    ctx.textAlign = "right";
    ctx.fillStyle = p.monolith;
    ctx.fillText(`+${String(state.stepIdx).padStart(2, "0")}/64`, sx1, 888);

    // Subtle top divider hairline
    ctx.fillStyle = p.hairline;
    ctx.fillRect(sx0, 896, sw, 1);

    // Diagonal stepped Proun spine linking the 4 geometric states
    const rowY0 = 916;
    const rowStepY = 25;
    const staggerX = 14;

    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx0 + 10, rowY0);
    ctx.lineTo(sx0 + 10 + staggerX * 3, rowY0 + rowStepY * 3);
    ctx.stroke();

    ctx.font = `500 10px ${SUP_MONO_FONT}`;
    for (let i = 0; i < TURING_STATES.length; i++) {
      const st = TURING_STATES[i];
      const active = i === state.stateIdx;
      const gx = sx0 + 10 + i * staggerX;
      const gy = rowY0 + i * rowStepY;

      // Active state lead bar + ultra-subtle tonal strip (strictly within sx0..sx1!)
      if (active) {
        ctx.fillStyle = p.ochreSoft;
        ctx.fillRect(gx + 12, gy - 9.5, sx1 - (gx + 12), 19);
        ctx.fillStyle = p.carmine;
        ctx.fillRect(sx0, gy - 1.25, Math.max(4, gx - sx0 - 9), 2.5);
      }

      // Pure vector Suprematist glyph
      SUP_drawStateGlyph(
        ctx,
        i,
        gx,
        gy,
        active ? 5.0 : 4.2,
        active ? p.carmine : p.monolith,
        active ? p.carmine : p.slate,
        active
      );

      // Terse state ID & name
      ctx.textAlign = "left";
      ctx.fillStyle = active ? p.ink : p.inkMuted;
      ctx.font = active ? `600 10px ${SUP_MONO_FONT}` : `500 10px ${SUP_MONO_FONT}`;
      ctx.fillText(`${st.id} ${st.name}`, gx + 18, gy + 3.5);

      // Right-aligned terse geometric metric (never crowds or wraps!)
      ctx.textAlign = "right";
      ctx.fillStyle = active ? p.ochre : p.inkMuted;
      ctx.font = `500 9.5px ${SUP_MONO_FONT}`;
      ctx.fillText(st.metric, sx1 - 4, gy + 3.5);
    }

    // Minimalist 4-quadrant linear phase bar along bottom (y = 1018, x = 468..738)
    const barY = 1018;
    const segGap = 4;
    const segW = (sw - segGap * 3) / 4;
    for (let q = 0; q < 4; q++) {
      const qx = sx0 + q * (segW + segGap);
      ctx.fillStyle = q === state.stateIdx ? p.ochre : p.hairline;
      ctx.fillRect(qx, barY, segW, q === state.stateIdx ? 2.5 : 1.5);
    }

    // Sliding Suprematist phase cursor block (100% seamless wrap 0..64)
    const curX = sx0 + clamp(state.stepF / NUM_STEPS, 0, 1) * (sw - 4);
    ctx.fillStyle = p.carmine;
    ctx.fillRect(curX, barY - 3, 4, 8.5);

    ctx.restore();
  }

  function drawMastheadAndClock(ctx, p, state) {
    ctx.save();

    // Left masthead geometric mark (x = 38) + Suprematist typography (x = 56)
    ctx.fillStyle = p.monolith;
    ctx.fillRect(38, 25, 7, 7);
    ctx.fillStyle = p.carmine;
    ctx.fillRect(38, 36, 7, 2.5);

    ctx.textAlign = "left";
    ctx.fillStyle = p.ink;
    ctx.font = `600 11.5px ${SUP_MONO_FONT}`;
    ctx.fillText(state.cfg.mastheadLeft || "ANTIGRAVITY // SUPREMATISM 01", 56, 34);

    const stObj = state.stateObj || TURING_STATES[state.stateIdx || 0] || TURING_STATES[0];
    ctx.fillStyle = p.inkMuted;
    ctx.font = `500 9.5px ${SUP_MONO_FONT}`;
    ctx.fillText(
      `FIG. 01 — ${STYLE_META.nameEn} · ${stObj.short}`,
      56,
      50
    );

    // Frameless Centered-Top Suprematist Clock (x = 960, cross-platform icon-safe!)
    if (state.cfg.showClock !== false) {
      const hms = formatClockHMS(state.nowDate);
      ctx.textAlign = "center";
      ctx.fillStyle = p.ink;
      ctx.font = `300 30px ${SUP_SANS_FONT}`;
      ctx.fillText(hms, W * 0.5, 40);

      // Symmetrical Suprematist flanking hairlines + tiny square stops
      ctx.fillStyle = p.hairline;
      ctx.fillRect(W * 0.5 - 108, 30, 22, 1);
      ctx.fillRect(W * 0.5 + 86, 30, 22, 1);
      ctx.fillStyle = p.ochre;
      ctx.fillRect(W * 0.5 - 114, 28.5, 3.5, 3.5);
      ctx.fillRect(W * 0.5 + 110.5, 28.5, 3.5, 3.5);

      // Whisper telemetry under clock
      ctx.fillStyle = p.inkMuted;
      ctx.font = `500 9.5px ${SUP_MONO_FONT}`;
      ctx.fillText(
        `${stObj.id} · ${stObj.name} // ${state.gravityVal.toFixed(2)} m/s²`,
        W * 0.5,
        56
      );
    }

    // Right masthead label + geometric square mode indicator (zero round LEDs!)
    ctx.textAlign = "right";
    ctx.fillStyle = p.ink;
    ctx.font = `600 11.5px ${SUP_MONO_FONT}`;
    ctx.fillText(state.cfg.mastheadRight || "G-01 · 0.00 G · PAPER TAPE", W - 56, 34);

    ctx.fillStyle = state.liveAudioActive ? p.ochre : p.inkMuted;
    ctx.font = `500 9.5px ${SUP_MONO_FONT}`;
    ctx.fillText(
      state.liveAudioActive ? "AUDIO // LIVE TAPE PUNCH" : "AUDIO // AUTONOMOUS LOOP",
      W - 70,
      50
    );

    if (state.liveAudioActive) {
      ctx.fillStyle = p.carmine;
      ctx.fillRect(W - 63, 43.5, 6.5, 6.5);
    } else {
      ctx.strokeStyle = p.monolith;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(W - 62.5, 44, 5.5, 5.5);
    }

    ctx.restore();
  }

  return {
    drawBackLayer(ctx, state) {
      const bg = ensureBgCache(state.pal, state.theme, state.invertMode);
      ctx.drawImage(bg, 0, 0);

      const p = SUP_resolvePal(state.pal, state.theme, state.invertMode);
      drawBehindHeroProun(ctx, p, state);
      drawSuprematistTapeAndHead(ctx, p, state);
    },

    drawFrontLayer(ctx, state) {
      const p = SUP_resolvePal(state.pal, state.theme, state.invertMode);
      drawShards(ctx, p, state);
      drawProunCombAndStateSpine(ctx, p, state);
      drawMastheadAndClock(ctx, p, state);
    },

    onPluck(tineIdx, amp, state) {
      if (state.cfg.quietMode) return;

      // Spawn a single restrained Suprematist geometric shard strictly inside lower corridor (y >= 656)
      if (shards.length < 12) {
        const ti = clamp(tineIdx, 0, NUM_TINES - 1);
        const frac = ti / (NUM_TINES - 1);
        shards.push({
          x: SUP_HEAD_X - 8 + (Math.random() - 0.5) * 44,
          y: SUP_HEAD_Y - 54 - Math.random() * 14,
          vx: -14 - Math.random() * 16,
          vy: -8 - Math.random() * 8,
          size: 3.0 + (ti % 3) * 1.1,
          angle: ((Math.random() - 0.5) * 0.25) + (ti % 2 === 0 ? 0 : Math.PI * 0.25),
          vAng: (Math.random() - 0.5) * 0.35,
          age: 0,
          life: 2.2 + Math.random() * 0.9,
          kind: ti % 7 === 0 ? 2 : ti % 3 === 0 ? 1 : 0,
          hollow: ti % 2 === 1,
          bar: frac > 0.68 && ti % 4 === 0,
        });
      }

      // Spawn a crisp horizontal harmonic echo above the struck comb bar
      if (combEchoes.length < 10) {
        const ti = clamp(tineIdx, 0, NUM_TINES - 1);
        const frac = ti / (NUM_TINES - 1);
        const bx = 64 + frac * (420 - 56 - 16);
        const datumY = ti < 12 ? 906 : 898;
        combEchoes.push({
          x: bx,
          y: datumY - 12 - amp * 6,
          age: 0,
          life: 0.68,
          carmine: ti % 5 === 0,
        });
      }
    },

    stepParticles(dt, state) {
      if (state.cfg.quietMode) {
        shards.length = 0;
        combEchoes.length = 0;
        return;
      }

      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.age += dt;
        s.x += s.vx * dt;
        // Softly damp vertical motion so shards NEVER cross y = 656 into Terminal Sanctuary!
        s.y = Math.max(658, s.y + s.vy * dt);
        s.vy *= Math.exp(-dt * 1.4);
        s.angle += s.vAng * dt;
        if (s.age >= s.life) shards.splice(i, 1);
      }

      for (let i = combEchoes.length - 1; i >= 0; i--) {
        const ec = combEchoes[i];
        ec.age += dt;
        if (ec.age >= ec.life) combEchoes.splice(i, 1);
      }
    },

    seedDeterministic(state) {
      shards.length = 0;
      combEchoes.length = 0;
      if (state.cfg.quietMode) return;

      // Deterministic serene Suprematist micro-shards hovering calmly in lower Read Head corridor (y >= 662)
      for (let k = 0; k < 5; k++) {
        const u = (state.phase * 4 + k / 5) % 1;
        shards.push({
          x: SUP_HEAD_X + 12 - u * 115 - (k % 2) * 18,
          y: Math.max(662, SUP_HEAD_Y - 58 - u * 44 - (k % 3) * 6),
          vx: -18,
          vy: -6,
          size: 3.4 + (k % 3) * 0.9,
          angle: k % 2 === 0 ? 0 : Math.PI * 0.25,
          vAng: 0,
          age: u * 2.4,
          life: 2.4,
          kind: k === 0 ? 2 : k % 2 === 0 ? 1 : 0,
          hollow: k % 2 === 1,
          bar: k === 3,
        });
      }

      // Deterministic comb echoes for active tines
      for (let i = 0; i < NUM_TINES; i++) {
        const e = state.tineEnergy[i] || 0;
        if (e > 0.35 && combEchoes.length < 6) {
          const frac = i / (NUM_TINES - 1);
          combEchoes.push({
            x: 64 + frac * (420 - 56 - 16),
            y: (i < 12 ? 906 : 898) - 14 - e * 5,
            age: (1 - e) * 0.45,
            life: 0.68,
            carmine: i % 5 === 0,
          });
        }
      }
    },
  };
}

  return { STYLE_META, PALETTES, SCORE_64, TURING_STATES, createStyleRenderer };
})();

// =============================================================================
// Unified 60fps Multi-Style Gallery Engine
// Hosts Style 01 (Suprematism), Style 02 (Foresight), Style 03 (Modernist)
// =============================================================================
class TuringGalleryEngine {
  constructor(canvas, styles, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.styles = styles; // Array of { STYLE_META, PALETTES, SCORE_64, TURING_STATES, createStyleRenderer }
    this.renderers = styles.map((s) => s.createStyleRenderer());
    this.activeIdx = 0;

    if (opts.styleId) {
      const found = styles.findIndex((s) => s.STYLE_META.id === opts.styleId);
      if (found >= 0) this.activeIdx = found;
    }

    this.cfg = {
      theme: opts.theme || "light",          // "light" | "dark"
      showHero: opts.showHero !== false,
      showClock: opts.showClock !== false,
      quietMode: Boolean(opts.quietMode),
      enableFullSweep: Boolean(opts.enableFullSweep),
      sysAudioReact: opts.sysAudioReact !== false,
      demoAudioSim: Boolean(opts.demoAudioSim),
      musicBoxSound: Boolean(opts.musicBoxSound),
      musicBoxVolume: opts.musicBoxVolume ?? 0.30,
      tapeSpeed: opts.tapeSpeed ?? 1.0,
      mouseParallax: opts.mouseParallax ?? 0.55,
      heroSrc: opts.heroSrc || "assets/hero_gemini.png",
      heroInvertSrc: opts.heroInvertSrc || "assets/hero_gemini_invert.png",
    };

    this.synth = new MusicBoxSynth();
    this.heroImg = null;
    this.heroInvImg = null;

    this.invCanvas = document.createElement("canvas");
    this.invCanvas.width = W;
    this.invCanvas.height = H;
    this.invCtx = this.invCanvas.getContext("2d", { alpha: false });

    this.phase = 0;
    this.lastStepIdx = -1;
    this.tineEnergy = new Float32Array(NUM_TINES);
    this.tinePhase = new Float32Array(NUM_TINES);
    this.liveBands24 = new Float32Array(NUM_TINES);
    this.audioCooldown = new Float32Array(NUM_TINES);
    this.liveTape = Array.from({ length: NUM_STEPS }, () => []);
    this.liveAudioActive = false;
    this.extAudioBands24 = new Float32Array(NUM_TINES);
    this.peakHold24 = new Float32Array(NUM_TINES);
    this.audioAgcPeak = 0.22;
    this.audioHoldTimer = 0;

    this.mouseTargetX = 0;
    this.mouseTargetY = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.fixedClockDate = null;
    this.paused = false;
    this._lastTime = performance.now();
    this._rafId = 0;
  }

  get currentStyle() {
    return this.styles[this.activeIdx];
  }

  get currentRenderer() {
    return this.renderers[this.activeIdx];
  }

  async init() {
    const loadOne = (url) =>
      new Promise((resolve) => {
        if (!url) return resolve(null);
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = url;
      });
    const [img, inv] = await Promise.all([
      loadOne(this.cfg.heroSrc),
      loadOne(this.cfg.heroInvertSrc),
    ]);
    this.heroImg = img;
    this.heroInvImg = inv || img;
    this.synth.setTimbre(this.currentStyle.STYLE_META.timbre);
    this.synth.setEnabled(this.cfg.musicBoxSound, this.cfg.musicBoxVolume);
    this.resize();
  }

  setStyleById(id) {
    const idx = this.styles.findIndex((s) => s.STYLE_META.id === id);
    if (idx < 0 || idx === this.activeIdx) return;
    this.activeIdx = idx;
    this.lastStepIdx = -1;
    this.tineEnergy.fill(0);
    this.synth.setTimbre(this.currentStyle.STYLE_META.timbre);
  }

  setStyleIndex(idx) {
    if (idx < 0 || idx >= this.styles.length) return;
    this.setStyleById(this.styles[idx].STYLE_META.id);
  }

  applyProperties(patch) {
    Object.assign(this.cfg, patch);
    if (patch.styleId) this.setStyleById(patch.styleId);
    this.synth.setTimbre(this.currentStyle.STYLE_META.timbre);
    this.synth.setEnabled(this.cfg.musicBoxSound, this.cfg.musicBoxVolume);
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
    if (this.paused) {
      this.synth.setEnabled(false, 0);
    } else {
      this._lastTime = performance.now();
      this.synth.setEnabled(this.cfg.musicBoxSound, this.cfg.musicBoxVolume);
    }
  }

  resize(forceW, forceH) {
    const rawDpr = Math.min(window.devicePixelRatio || 1, 2);
    let cw = forceW || Math.max(1, Math.floor(window.innerWidth * rawDpr));
    let ch = forceH || Math.max(1, Math.floor(window.innerHeight * rawDpr));
    // Cap backing store at 4K to keep 60fps silky smooth on high-DPI displays
    if (!forceW && cw > 3840) {
      const r = 3840 / cw;
      cw = 3840;
      ch = Math.max(1, Math.round(ch * r));
    }
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
  }

  setMouseNorm(nx, ny) {
    this.mouseTargetX = clamp(nx, -1, 1);
    this.mouseTargetY = clamp(ny, -1, 1);
  }

  ingestWallpaperAudio(arr128) {
    if (!arr128 || arr128.length < 32) return;
    const half = Math.min(64, Math.floor(arr128.length / 2));
    // Logarithmic/power frequency mapping across 24 tines + adaptive AGC
    let frameMax = 0;
    const rawBands = new Float32Array(NUM_TINES);
    for (let k = 0; k < NUM_TINES; k++) {
      const f0 = Math.pow(k / NUM_TINES, 1.52);
      const f1 = Math.pow((k + 1) / NUM_TINES, 1.52);
      const i0 = Math.min(half - 1, Math.floor(f0 * (half - 1)));
      const i1 = Math.min(half, Math.max(i0 + 1, Math.ceil(f1 * (half - 1))));
      let peakBin = 0;
      let sum = 0;
      for (let i = i0; i < i1; i++) {
        const l = Number.isFinite(arr128[i]) ? Math.max(0, arr128[i]) : 0;
        const r = Number.isFinite(arr128[i + half]) ? Math.max(0, arr128[i + half]) : l;
        const v = 0.5 * (l + r);
        sum += v;
        if (v > peakBin) peakBin = v;
      }
      // Blend average + peak for punchy transients, with gentle treble tilt
      const avg = sum / Math.max(1, i1 - i0);
      const val = (avg * 0.55 + peakBin * 0.45) * (1.0 + k * 0.055);
      rawBands[k] = val;
      if (val > frameMax) frameMax = val;
    }

    // Fast-attack, slow-release AGC so quiet desktop music still dances crisply
    if (frameMax > this.audioAgcPeak) {
      this.audioAgcPeak = this.audioAgcPeak * 0.72 + frameMax * 0.28;
    } else {
      this.audioAgcPeak = Math.max(0.10, this.audioAgcPeak * 0.992);
    }
    const normDiv = Math.max(0.10, this.audioAgcPeak * 0.92);

    for (let k = 0; k < NUM_TINES; k++) {
      const normed = rawBands[k] / normDiv;
      // Soft knee compression + noise floor gate
      const gated = Math.max(0, normed - 0.035) / 0.965;
      this.extAudioBands24[k] = clamp(Math.pow(gated, 0.78), 0, 1);
    }
  }

  _buildStateObj(p, invertMode, nowDate) {
    const stMod = this.currentStyle;
    const stepF = (((p % 1) + 1) % 1) * NUM_STEPS;
    const stepIdx = Math.floor(stepF) % NUM_STEPS;
    const stateIdx = Math.floor(stepIdx / 16) % 4;
    const stateObj = stMod.TURING_STATES[stateIdx];
    const notes = stMod.SCORE_64[stepIdx] || [];
    const sym = notes.length >= 2 ? "◊" : (notes.length === 1 ? "1" : "0");
    const gCurve = 4.0 + 4.9 * Math.cos(p * Math.PI * 2) - 1.8 * Math.sin(p * Math.PI * 2);
    const pal = stMod.PALETTES[this.cfg.theme] || stMod.PALETTES.light;
    const defaultAng = stMod.STYLE_META.defaultTapeAngleDeg ?? 0;

    return {
      phase: p,
      stepF,
      stepIdx,
      stateIdx,
      stateObj,
      sym,
      gravityVal: clamp(gCurve, -1.62, 9.81),
      tineEnergy: this.tineEnergy,
      tinePhase: this.tinePhase,
      liveAudioActive: this.liveAudioActive,
      liveTape: this.liveTape,
      liveBands24: this.liveBands24,
      peakHold24: this.peakHold24,
      mouseX: this.mouseX,
      mouseY: this.mouseY,
      nowDate,
      theme: this.cfg.theme,
      invertMode,
      pal,
      cfg: {
        ...this.cfg,
        tapeAngleDeg: defaultAng,
        mastheadLeft: `ANTIGRAVITY // ${stMod.STYLE_META.nameEn.toUpperCase()}`,
        mastheadRight: `G-01 · ${stMod.STYLE_META.code} · TURING MUSIC BOX`,
      },
    };
  }

  _updateDynamics(dt) {
    const stMod = this.currentStyle;
    const rend = this.currentRenderer;
    const stepIdx = Math.floor(this.phase * NUM_STEPS) % NUM_STEPS;

    // Optional built-in live-audio simulator for browser exhibition preview ([A] key)
    let maxAud = 0;
    if (this.cfg.demoAudioSim) {
      const t = this.phase * LOOP_SEC;
      for (let i = 0; i < NUM_TINES; i++) {
        const beat = Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 4 - i * 0.28), 3.0);
        const shimmer = Math.pow(0.5 + 0.5 * Math.cos(t * Math.PI * 2 + i * 0.65), 2.0);
        const v = clamp(beat * 0.65 * (1 - i / 36) + shimmer * 0.42 * (i / 23), 0, 0.95);
        this.liveBands24[i] += (v - this.liveBands24[i]) * 0.35;
        if (this.liveBands24[i] > maxAud) maxAud = this.liveBands24[i];
      }
    } else if (this.cfg.sysAudioReact) {
      const atk = 1 - Math.exp(-Math.min(dt, 0.05) * 42.0);
      const rel = 1 - Math.exp(-Math.min(dt, 0.05) * 11.5);
      for (let i = 0; i < NUM_TINES; i++) {
        const v = this.extAudioBands24[i] || 0;
        const rate = v > this.liveBands24[i] ? atk : rel;
        this.liveBands24[i] += (v - this.liveBands24[i]) * rate;
        if (this.liveBands24[i] > maxAud) maxAud = this.liveBands24[i];
      }
    } else {
      for (let i = 0; i < NUM_TINES; i++) this.liveBands24[i] *= 0.85;
    }
    if (maxAud > 0.022) {
      this.audioHoldTimer = 0.65;
    } else if (this.audioHoldTimer > 0) {
      this.audioHoldTimer = Math.max(0, this.audioHoldTimer - dt);
    }
    this.liveAudioActive = this.audioHoldTimer > 0;

    const nowDate = this.fixedClockDate || new Date();
    const state = this._buildStateObj(this.phase, false, nowDate);

    if (stepIdx !== this.lastStepIdx) {
      this.lastStepIdx = stepIdx;
      if (this.liveAudioActive) {
        const picked = [];
        for (let i = 0; i < NUM_TINES; i++) {
          if (this.liveBands24[i] > 0.22 && this.audioCooldown[i] <= 0) {
            picked.push({ idx: i, amp: this.liveBands24[i] });
          }
        }
        picked.sort((a, b) => b.amp - a.amp);
        const top = picked.slice(0, 3).map((x) => x.idx);
        this.liveTape[stepIdx] = top;
        for (const ti of top) {
          const amp = clamp(0.45 + this.liveBands24[ti] * 0.65, 0, 1);
          this.tineEnergy[ti] = Math.max(this.tineEnergy[ti], amp);
          this.audioCooldown[ti] = 0.14;
          if (rend.onPluck) rend.onPluck(ti, amp, state);
        }
      } else {
        const notes = stMod.SCORE_64[stepIdx] || [];
        for (const ti of notes) {
          this.tineEnergy[ti] = Math.max(this.tineEnergy[ti], 0.84);
          this.synth.pluck(ti, 0.80);
          if (rend.onPluck) rend.onPluck(ti, 0.84, state);
        }
      }
    }

    for (let i = 0; i < NUM_TINES; i++) {
      if (this.audioCooldown[i] > 0) this.audioCooldown[i] -= dt;
      if (this.liveAudioActive) {
        // Snappy real-time tracking during live FFT so every beat pops cleanly
        const target = this.liveBands24[i];
        if (target >= this.tineEnergy[i]) {
          this.tineEnergy[i] = target;
        } else {
          this.tineEnergy[i] *= Math.exp(-dt * (7.5 + (i / NUM_TINES) * 3.5));
          if (this.tineEnergy[i] < target) this.tineEnergy[i] = target;
        }
        // Smooth gravity peak-hold cap
        if (this.tineEnergy[i] >= this.peakHold24[i]) {
          this.peakHold24[i] = this.tineEnergy[i];
        } else {
          this.peakHold24[i] = Math.max(0, this.peakHold24[i] - dt * 0.42);
        }
      } else {
        this.tineEnergy[i] *= Math.exp(-dt * (2.6 + (i / NUM_TINES) * 2.1));
        this.peakHold24[i] *= Math.exp(-dt * 4.0);
      }
      if (this.tineEnergy[i] < 0.002) this.tineEnergy[i] = 0;
      this.tinePhase[i] += dt * (28 + i * 2.4);
    }

    if (rend.stepParticles) rend.stepParticles(dt, state);
  }

  _seedDeterministic(p) {
    const stMod = this.currentStyle;
    const rend = this.currentRenderer;
    this.tineEnergy.fill(0);
    const stepIdx = Math.floor(p * NUM_STEPS) % NUM_STEPS;
    for (let back = 0; back < 5; back++) {
      const idx = (stepIdx - back + NUM_STEPS) % NUM_STEPS;
      const dec = Math.exp(-back * 0.55);
      for (const ti of (stMod.SCORE_64[idx] || [])) {
        this.tineEnergy[ti] = Math.max(this.tineEnergy[ti], 0.86 * dec);
        this.tinePhase[ti] = p * 84 + ti * 1.4;
      }
    }
    this.liveAudioActive = false;
    const state = this._buildStateObj(p, false, this.fixedClockDate || new Date());
    if (rend.seedDeterministic) rend.seedDeterministic(state);
  }

  _drawHero(ctx, invertMode) {
    if (!this.cfg.showHero) return;
    const img = invertMode ? this.heroInvImg : this.heroImg;
    if (!img || !img.naturalWidth) return;

    const hp = this.currentStyle.STYLE_META.heroPlacement || HERO_DEFAULT;
    const targetH = H * (hp.heightRatio ?? HERO_DEFAULT.heightRatio);
    const scale = targetH / img.naturalHeight;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;

    const pPx = (hp.parallaxPx ?? HERO_DEFAULT.parallaxPx) * this.cfg.mouseParallax;
    // Sub-pixel floating-point coordinates (NO Math.round!) for buttery-smooth 60/144fps parallax
    const dx = W * (hp.anchorX ?? HERO_DEFAULT.anchorX) - drawW - this.mouseX * pPx;
    const dy = H * (hp.anchorY ?? HERO_DEFAULT.anchorY) - drawH - this.mouseY * pPx * 0.35;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  _renderPass(targetCtx, p, invertMode, nowDate) {
    const rend = this.currentRenderer;
    const state = this._buildStateObj(p, invertMode, nowDate);
    rend.drawBackLayer(targetCtx, state);
    this._drawHero(targetCtx, invertMode);
    rend.drawFrontLayer(targetCtx, state);
  }

  _drawOptionalInvertedSweep(ctx, p, nowDate) {
    if (!this.cfg.enableFullSweep || this.cfg.quietMode) return;
    if (p < 0.70 || p > 0.88) return;

    const uRaw = (p - 0.70) / 0.18;
    const u1 = easeInOutExpo(Math.min(1, uRaw / 0.92));
    const u2 = easeInOutExpo(Math.max(0, (uRaw - 0.068) / 0.932));

    this._renderPass(this.invCtx, p, true, nowDate);
    const invPat = ctx.createPattern(this.invCanvas, "no-repeat");
    if (!invPat) return;

    const pal = this.currentStyle.PALETTES[this.cfg.theme] || this.currentStyle.PALETTES.light;
    const ang = ((this.currentStyle.STYLE_META.defaultTapeAngleDeg || 0) * Math.PI) / 180;
    const sweepDist = W * 1.48;
    const blades = [
      { cx: -320 + u1 * sweepDist, bw: 224 },
      { cx: -320 + u2 * sweepDist, bw: 48 },
    ];

    for (const b of blades) {
      ctx.save();
      ctx.translate(b.cx, H * 0.5);
      ctx.rotate(ang + Math.PI * 0.5);
      invPat.setTransform(ctx.getTransform().inverse());
      ctx.fillStyle = invPat;
      const len = W * 1.24;
      ctx.fillRect(-len * 0.5, -b.bw * 0.5, len, b.bw);
      ctx.strokeStyle = pal.lensAccent || "#C48E34";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-len * 0.5, -b.bw * 0.5); ctx.lineTo(len * 0.5, -b.bw * 0.5);
      ctx.moveTo(-len * 0.5,  b.bw * 0.5); ctx.lineTo(len * 0.5,  b.bw * 0.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  renderFrame(dt, deterministicPhase = null) {
    if (deterministicPhase !== null) {
      this.phase = ((deterministicPhase % 1) + 1) % 1;
      this._seedDeterministic(this.phase);
    } else {
      this.phase = (this.phase + (dt * this.cfg.tapeSpeed) / LOOP_SEC) % 1;
      const mouseLerp = 1 - Math.exp(-Math.min(dt, 0.05) * 9.5);
      this.mouseX += (this.mouseTargetX - this.mouseX) * mouseLerp;
      this.mouseY += (this.mouseTargetY - this.mouseY) * mouseLerp;
      this._updateDynamics(dt);
    }

    const pal = this.currentStyle.PALETTES[this.cfg.theme] || this.currentStyle.PALETTES.light;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const ctx = this.ctx;
    const uScale = Math.max(cw / W, ch / H);
    const ox = (cw - W * uScale) * 0.5;
    const oy = (ch - H * uScale) * 0.5;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, cw, ch);

    ctx.setTransform(uScale, 0, 0, uScale, ox, oy);
    const nowDate = this.fixedClockDate || new Date();
    this._renderPass(ctx, this.phase, false, nowDate);
    this._drawOptionalInvertedSweep(ctx, this.phase, nowDate);
  }

  start() {
    this._lastTime = performance.now();
    const tick = (now) => {
      this._rafId = requestAnimationFrame(tick);
      if (this.paused) return;
      const dt = clamp((now - this._lastTime) * 0.001, 0.001, 0.05);
      this._lastTime = now;
      this.renderFrame(dt, null);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }
}


  const canvas = document.getElementById("stage");
  const q = new URLSearchParams(location.search);
  const engine = new TuringGalleryEngine(canvas, [StyleSuprematism], Object.assign({
    styleId: StyleSuprematism.STYLE_META.id,
    theme: q.get("theme") || "light",
    showHero: q.get("hero") !== "0",
    enableFullSweep: q.get("sweep") === "1",
    quietMode: q.get("quiet") === "1",
    demoAudioSim: q.get("audio") === "1",
    heroSrc: "assets/hero_gemini.png", heroInvertSrc: "assets/hero_gemini_invert.png",
  }, window.USER_ANTIGRAVITY_OVERRIDE || {}));
  window.__GALLERY = engine;

  function syncBg() {
    const pal = engine.currentStyle.PALETTES[engine.cfg.theme] || engine.currentStyle.PALETTES.light;
    document.documentElement.style.background = pal.bg;
    document.body.style.background = pal.bg;
  }

  window.wallpaperPropertyListener = {
    applyUserProperties(props) {
      const patch = {};
      if (props.theme) patch.theme = String(props.theme.value || "light");
      if (props.show_hero) patch.showHero = Boolean(props.show_hero.value);
      if (props.show_clock) patch.showClock = Boolean(props.show_clock.value);
      if (props.sys_audio_react) patch.sysAudioReact = Boolean(props.sys_audio_react.value);
      if (props.musicbox_sound) patch.musicBoxSound = Boolean(props.musicbox_sound.value);
      if (props.musicbox_volume) patch.musicBoxVolume = props.musicbox_volume.value / 100.0;
      if (props.tape_speed) patch.tapeSpeed = props.tape_speed.value / 100.0;
      if (props.mouse_parallax) patch.mouseParallax = props.mouse_parallax.value / 100.0;
      if (props.quiet_mode) patch.quietMode = Boolean(props.quiet_mode.value);
      if (props.enable_full_sweep) patch.enableFullSweep = Boolean(props.enable_full_sweep.value);
      engine.applyProperties(patch);
      syncBg();
    },
    setPaused(isPaused) { engine.setPaused(Boolean(isPaused)); },
  };
  if (window.wallpaperRegisterAudioListener) {
    window.wallpaperRegisterAudioListener((arr) => engine.ingestWallpaperAudio(arr));
  }

  window.addEventListener("resize", () => engine.resize());
  window.addEventListener("mousemove", (e) => {
    engine.setMouseNorm((e.clientX / Math.max(1, innerWidth)) * 2 - 1, (e.clientY / Math.max(1, innerHeight)) * 2 - 1);
  }, { passive: true });
  window.addEventListener("mouseleave", () => engine.setMouseNorm(0, 0), { passive: true });
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "t") { engine.applyProperties({ theme: engine.cfg.theme === "light" ? "dark" : "light" }); syncBg(); }
    else if (k === "h") engine.applyProperties({ showHero: !engine.cfg.showHero });
    else if (k === "m") engine.applyProperties({ musicBoxSound: !engine.cfg.musicBoxSound });
    else if (k === "a") engine.applyProperties({ demoAudioSim: !engine.cfg.demoAudioSim });
    else if (k === "s") engine.applyProperties({ enableFullSweep: !engine.cfg.enableFullSweep });
    else if (k === "q") engine.applyProperties({ quietMode: !engine.cfg.quietMode });
  });
  window.addEventListener("pointerdown", () => {
    if (engine.cfg.musicBoxSound) engine.synth.setEnabled(true, engine.cfg.musicBoxVolume);
  }, { passive: true });

  engine.init().then(() => { syncBg(); engine.start(); window.__BOOT_OK = true; });

})();
