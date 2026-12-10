/* ==========================================================================
   OPUS · Chalk-White Scriptorium — Before the First Word (v2 Static-Plate)
   Untouched 8K-supersampled master plate + overlays & in-place warps:
   passing cloud shadows, volumetric flowing skylight beams, occasional
   falling sheet, foreground bokeh, in-place hanging-paper warp, character-
   alpha occlusion, hair rim breathing, hourly ink bloom, single-line left-
   wall typewriter with terracotta caret, frameless clock, floor audio staff,
   and real time-of-day light.
   Classic IIFE (zero ES modules, zero file:/// CORS traps, Wallpaper Engine).
   ========================================================================== */
(function () {
  "use strict";

  const W = 1920;
  const H = 1080;
  const TAU = Math.PI * 2;
  const MAX_PARALLAX = 6.0; // §2.1 rigid whole-scene micro-parallax <= 6px

  // URL query overrides for QC: ?debug=1&time=17:00
  const params = new URLSearchParams(window.location.search);
  const DEBUG_MODE = params.get("debug") === "1";
  let SIM_HOURS = null;
  if (params.has("time")) {
    const parts = params.get("time").split(":");
    const hh = parseFloat(parts[0]);
    const mm = parts.length > 1 ? parseFloat(parts[1]) : 0;
    if (!isNaN(hh)) SIM_HOURS = ((hh + mm / 60) % 24 + 24) % 24;
  }

  // Calibrated geometry for seed 20261288 (normalized 0..1)
  const GEO = {
    masthead: { x: 0.068, y: 0.112 },
    clock: { x: 0.500, y: 0.068 },
    typewriter: { x: 0.068, y: 0.468, maxWidth: 0.285 },
    eyes: [0.602, 0.340],
    faceBox: [0.545, 0.245, 0.665, 0.435], // protected zone [x0, y0, x1, y1]
    nib: [0.511, 0.633],
    inkDrop: [0.508, 0.646],
    lapPaperQuad: [
      [0.448, 0.588],
      [0.564, 0.648],
      [0.548, 0.716],
      [0.422, 0.604]
    ],
    inkBottle: { x: 0.674, y: 0.830, r: 0.026 },
    shafts: [
      [[0.660, 0.000], [0.785, 0.000], [0.445, 0.695], [0.165, 0.815], [0.165, 0.660], [0.455, 0.305]],
      [[0.735, 0.000], [0.865, 0.000], [0.745, 0.580], [0.585, 0.580]],
      [[0.155, 0.735], [0.895, 0.655], [0.995, 0.995], [0.065, 0.995]]
    ],
    // 3 volumetric beams from skylight slots down-left into room
    beams: [
      { topA: [0.668, 0.000], topB: [0.732, 0.000], botB: [0.390, 0.735], botA: [0.220, 0.735], weight: 1.00 },
      { topA: [0.728, 0.000], topB: [0.790, 0.000], botB: [0.545, 0.670], botA: [0.395, 0.690], weight: 0.88 },
      { topA: [0.775, 0.000], topB: [0.858, 0.000], botB: [0.735, 0.575], botA: [0.595, 0.575], weight: 0.78 }
    ],
    floorStaffQuad: [
      [0.045, 0.855],
      [0.420, 0.725],
      [0.445, 0.955],
      [0.030, 0.985]
    ],
    fallingSheetSpawn: [0.73, 0.05, 0.93, 0.13],
    fallingSheetLand: [0.14, 0.875, 0.45, 0.93],
    ahogePoly: [
      [0.542, 0.246],
      [0.582, 0.246],
      [0.582, 0.312],
      [0.542, 0.312]
    ],
    hairCascadePoly: [
      [0.692, 0.455],
      [0.748, 0.455],
      [0.838, 0.772],
      [0.736, 0.772]
    ],
    pooledHairPoly: [
      [0.745, 0.768],
      [0.880, 0.768],
      [0.895, 0.862],
      [0.745, 0.862]
    ],
    sheets: [
      {
        id: "sheet_mid",
        poly: [[0.474, 0.292], [0.532, 0.228], [0.516, 0.408], [0.468, 0.418]],
        pin: [0.504, 0.260],
        period: 19.0, phase: 1.2, maxPx: 1.9,
        shadow: [0.46, 0.74, 0.07, 0.030]
      },
      {
        id: "sheet_c",
        poly: [[0.898, 0.310], [0.974, 0.246], [0.960, 0.468], [0.894, 0.488]],
        pin: [0.935, 0.278],
        period: 17.0, phase: 4.3, maxPx: 2.2,
        shadow: [0.88, 0.77, 0.09, 0.035]
      },
      {
        id: "sheet_b",
        poly: [[0.790, 0.228], [0.879, 0.112], [0.859, 0.390], [0.770, 0.438]],
        pin: [0.834, 0.170],
        period: 13.0, phase: 2.1, maxPx: 2.5,
        shadow: [0.77, 0.74, 0.10, 0.038]
      },
      {
        id: "sheet_a",
        poly: [[0.366, 0.078], [0.464, 0.176], [0.502, 0.468], [0.400, 0.406]],
        pin: [0.415, 0.130],
        period: 11.0, phase: 0.4, maxPx: 2.8,
        shadow: [0.34, 0.79, 0.11, 0.045]
      }
    ]
  };

  // Single-line quote bank (<= 34 en chars / <= 16 zh chars, zero auto-wrap)
  const DEFAULT_LINES = {
    zh: [
      "落笔之前，纸页已经在听。",
      "白垩光落下来，墨水尚未干透。",
      "安静不是空白，是句子间的留白。",
      "每一张悬着的纸，都在等第一笔。",
      "光斜过天窗，字句还停在笔尖。",
      "风很轻，纸页只晃了半度。"
    ],
    en: [
      "Before the first word, it listens.",
      "Light settles before the ink falls.",
      "Silence is the margin of the page.",
      "Every blank sheet holds a breath.",
      "Still room, waiting for the nib.",
      "Between the question and the ink."
    ]
  };

  // User-configurable properties (synced with Wallpaper Engine project.json)
  const CFG = {
    render_quality: "1080p",
    time_of_day: "auto",
    cloud_shadows: true,
    cloud_frequency: "normal",
    light_beams: 1.0,
    bokeh: true,
    dust_density: 0.8,
    mouse_parallax: true,
    parallax_strength: 0.85,
    typewriter_enabled: true,
    typewriter_lang: "both",
    custom_lines: "",
    clock_24h: true,
    show_date: false, // §2.10 default false; if true sits cleanly under left masthead
    hud_offset_x: 0,
    sys_audio_react: true,
    ink_bloom_hourly: true,
    blink_enabled: true,
    ambient_audio: false,
    bgm_enabled: true,
    bgm_volume: 0.45,
    quiet_mode: false
  };

  // Optional built-in BGM (Ryuichi Sakamoto - Opus, Wallpaper Engine auto-pauses on full-screen apps)
  const bgmEl = document.getElementById("bgm");
  function syncBgm() {
    if (!bgmEl) return;
    bgmEl.volume = clamp(CFG.bgm_volume, 0, 1);
    const shouldPlay = CFG.bgm_enabled && !CFG.quiet_mode && !paused && CFG.bgm_volume > 0.005;
    if (shouldPlay) {
      if (bgmEl.paused) {
        const p = bgmEl.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    } else {
      if (!bgmEl.paused) bgmEl.pause();
    }
  }

  // Exact SIFT-calibrated closed-eye blink patch rect (normalized 0..1)
  const BLINK_RECT = { x: 0.589453125, y: 0.334027778, w: 0.02421875, h: 0.034722222 };

  // #1 Passing Breeze Gust state (right -> left staggered wave across sheets + motes)
  const breeze = {
    active: false,
    t: 0,
    duration: 4.6,
    nextIn: 10.0,
    strength: 1.0,
    curWaveX: 1.4
  };

  // #4 Natural Slow Contemplative Eye Blink (7.5-13.5s; 28% long thoughtful close 1.4-2.2s)
  const blink = {
    active: false,
    t: 0,
    duration: 0.46,
    closeEnd: 0.28,
    holdEnd: 0.65,
    nextIn: 4.5,
    alpha: 0,
    forced: false
  };

  // #5 Mouse pointer in logical 1920x1080 space + velocity for gentle dust swirl
  let mouseLX = -999, mouseLY = -999, mouseVX = 0, mouseVY = 0;

  // #8 Hourly Silent Trio clock breathing glow
  const clockChime = { active: false, t: 0, duration: 4.5 };

  // #7 Procedural Web Audio (soft pink-noise breeze + cotton-paper nib scratch, zero external files)
  let audioCtx = null, windGain = null, windFilter = null, audioReady = false;
  function ensureAmbientAudio() {
    if (!CFG.ambient_audio || audioReady) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const bufLen = audioCtx.sampleRate * 3;
      const buf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2) * 0.6;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      windFilter = audioCtx.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.value = 260;
      windGain = audioCtx.createGain();
      windGain.gain.value = 0.0;
      src.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(audioCtx.destination);
      src.start();
      audioReady = true;
    } catch {}
  }
  function updateAmbientAudio(dt) {
    if (!audioReady || !audioCtx || !windGain) return;
    if (audioCtx.state === "suspended" && CFG.ambient_audio) return;
    const gustEnv = breeze.active ? Math.sin(clamp(breeze.t / breeze.duration, 0, 1) * Math.PI) : 0;
    const targetGain = (CFG.ambient_audio && !CFG.quiet_mode && !paused)
      ? (0.012 + gustEnv * 0.034 + cloud.curDim * 0.012)
      : 0.0;
    const targetFreq = 240 + gustEnv * 240;
    windGain.gain.setTargetAtTime(targetGain, audioCtx.currentTime, 0.25);
    windFilter.frequency.setTargetAtTime(targetFreq, audioCtx.currentTime, 0.25);
  }
  function playNibScratch() {
    if (!CFG.ambient_audio || CFG.quiet_mode || !audioReady || !audioCtx || audioCtx.state !== "running") return;
    try {
      const len = Math.floor(audioCtx.sampleRate * 0.022);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        d[i] = (Math.random() * 2 - 1) * env * 0.35;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2400 + Math.random() * 900;
      bp.Q.value = 1.8;
      const g = audioCtx.createGain();
      g.gain.value = 0.026;
      src.connect(bp);
      bp.connect(g);
      g.connect(audioCtx.destination);
      src.start();
    } catch {}
  }

  function triggerBreeze() {
    breeze.active = true;
    breeze.t = 0;
    breeze.duration = 4.2 + Math.random() * 1.4;
    breeze.strength = 0.85 + Math.random() * 0.35;
  }
  function updateBreeze(dt) {
    if (!breeze.active) {
      breeze.nextIn -= dt;
      if (breeze.nextIn <= 0 && !CFG.quiet_mode) triggerBreeze();
      return;
    }
    breeze.t += dt;
    const u = breeze.t / breeze.duration;
    if (u >= 1.0) {
      breeze.active = false;
      breeze.nextIn = 32 + Math.random() * 24;
      breeze.curWaveX = 1.4;
      return;
    }
    breeze.curWaveX = lerp(1.18, -0.18, u);
  }
  function getSheetBreezeImpulse(pinXNorm) {
    if (!breeze.active) return 0;
    const u = clamp(breeze.t / breeze.duration, 0, 1);
    const env = Math.sin(u * Math.PI);
    const dist = (pinXNorm - breeze.curWaveX) / 0.28;
    return -Math.exp(-dist * dist) * env * breeze.strength;
  }

  function updateBlink(dt) {
    if (blink.forced) return;
    if (!CFG.blink_enabled) { blink.active = false; blink.alpha = 0; return; }
    if (!blink.active) {
      blink.nextIn -= dt;
      blink.alpha = 0;
      if (blink.nextIn <= 0) {
        blink.active = true;
        blink.t = 0;
        // Crisp original 1x natural blink (~0.165 - 0.190s, zero visible crossfade)
        blink.duration = 0.165 + Math.random() * 0.025;
        blink.closeEnd = 0.28;
        blink.holdEnd = 0.55;
      }
      return;
    }
    blink.t += dt;
    const u = blink.t / blink.duration;
    if (u >= 1.0) {
      blink.active = false;
      blink.alpha = 0;
      blink.nextIn = 11.25 + Math.random() * 9.0; // 1.5x interval: 11.25-20.25s
      return;
    }
    if (u < blink.closeEnd) blink.alpha = smoothstep(0, blink.closeEnd, u);
    else if (u < blink.holdEnd) blink.alpha = 1.0;
    else blink.alpha = 1.0 - smoothstep(blink.holdEnd, 1.0, u);
  }

  function drawBlinkPatch(px, py) {
    if (!CFG.blink_enabled || !images.blink_patch || blink.alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = blink.alpha;
    ctx.drawImage(
      images.blink_patch,
      BLINK_RECT.x * W + px,
      BLINK_RECT.y * H + py,
      BLINK_RECT.w * W,
      BLINK_RECT.h * H
    );
    ctx.restore();
  }

  // #2 Ink-Bottle Amber Glass Caustics + Champagne-Gold Pen Nib Specular Glint
  function drawCausticsAndNibGlint(tSec, prof, px, py) {
    const cloudMod = 1.0 - 0.68 * cloud.curDim;
    const dayVis = (1.0 - prof.nightGlow * 0.65) * cloudMod;

    // 2a. Warm amber caustic refraction pool right beside the glass ink bottle on the travertine step
    const cx = 0.696 * W + px;
    const cy = 0.844 * H + py;
    const shimmer = 0.82 + 0.18 * Math.sin(tSec * 1.15) * Math.cos(tSec * 0.73 + 0.8);
    const cAlpha = (0.14 * dayVis + 0.12 * prof.nightGlow) * shimmer;
    if (cAlpha > 0.01) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      ctx.scale(1.85, 0.62);
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      grad.addColorStop(0.0, `rgba(255, 178, 98, ${(cAlpha * 1.25).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(224, 118, 52, ${(cAlpha * 0.65).toFixed(3)})`);
      grad.addColorStop(1.0, "rgba(224, 118, 52, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // 2b. Subtle champagne-gold specular breath on fountain pen nib
    const nx = GEO.nib[0] * W + px;
    const ny = GEO.nib[1] * H + py;
    const nibPulse = Math.pow(0.5 + 0.5 * Math.sin(tSec * 0.65 + 1.2), 3);
    const nibAlpha = (0.28 * dayVis + 0.34 * prof.nightGlow) * (0.35 + 0.65 * nibPulse);
    if (nibAlpha > 0.02) {
      ctx.save();
      const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, 5.5);
      ng.addColorStop(0.0, `rgba(255, 244, 212, ${nibAlpha.toFixed(3)})`);
      ng.addColorStop(0.45, `rgba(246, 212, 152, ${(nibAlpha * 0.45).toFixed(3)})`);
      ng.addColorStop(1.0, "rgba(246, 212, 152, 0)");
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(nx, ny, 5.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // Canvas & context
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d", { alpha: false });

  // Half-res offscreen buffers (§5 Performance)
  const SHADE_W = 960, SHADE_H = 540;
  const shadeCanvas = document.createElement("canvas");
  shadeCanvas.width = SHADE_W;
  shadeCanvas.height = SHADE_H;
  const shadeCtx = shadeCanvas.getContext("2d");

  const shaftMaskCanvas = document.createElement("canvas");
  shaftMaskCanvas.width = SHADE_W;
  shaftMaskCanvas.height = SHADE_H;
  const shaftMaskCtx = shaftMaskCanvas.getContext("2d");

  const cloudMaskCanvas = document.createElement("canvas");
  cloudMaskCanvas.width = SHADE_W;
  cloudMaskCanvas.height = SHADE_H;
  const cloudMaskCtx = cloudMaskCanvas.getContext("2d");

  const cloudShaftCanvas = document.createElement("canvas");
  cloudShaftCanvas.width = SHADE_W;
  cloudShaftCanvas.height = SHADE_H;
  const cloudShaftCtx = cloudShaftCanvas.getContext("2d");

  const ambientShadeCanvas = document.createElement("canvas");
  ambientShadeCanvas.width = SHADE_W;
  ambientShadeCanvas.height = SHADE_H;
  const ambientShadeCtx = ambientShadeCanvas.getContext("2d");

  // Behind-character offscreen (beams + fine motes, masked by char_mask.png once per frame)
  const behindCanvas = document.createElement("canvas");
  behindCanvas.width = SHADE_W;
  behindCanvas.height = SHADE_H;
  const behindCtx = behindCanvas.getContext("2d");

  const beamTempCanvas = document.createElement("canvas");
  beamTempCanvas.width = SHADE_W;
  beamTempCanvas.height = SHADE_H;
  const beamTempCtx = beamTempCanvas.getContext("2d");

  // Pre-baked static HUD cache (re-rendered only when minute / time profile / config changes)
  const hudCacheCanvas = document.createElement("canvas");
  const hudCacheCtx = hudCacheCanvas.getContext("2d");
  let hudCacheKey = "";

  // Pre-baked procedural textures & sprites
  let beamNoisePattern = null;
  let beamStripCanvas = null;
  let grainPattern = null;
  let sheetGrainPattern = null;
  const moteSprites = [];
  const bokehSprites = [];

  // Assets (master.jpg + char_mask.png + hair_rim.png — ZERO cutouts/plates!)
  const images = {};
  let ready = false;
  let paused = false;
  let rafId = 0;

  // Motion & clock state
  let startTime = performance.now();
  let lastFrame = startTime;
  let lastShadeBake = -9999;
  let mouseNX = 0, mouseNY = 0;
  let curPX = 0, curPY = 0;

  // Passing cloud state (§2.2)
  const cloud = {
    active: false,
    t: 0,
    duration: 18.0,
    nextIn: 14.0, // first passing cloud arrives 14s after load so room feels alive quickly
    widthFrac: 1.12,
    yFrac: 0.42,
    peakShaftAlpha: 0.21,
    lobes: [
      { ox: 0.0, oy: 0.0, rx: 0.52, ry: 0.56, a: 1.0 },
      { ox: -0.24, oy: 0.08, rx: 0.38, ry: 0.44, a: 0.82 },
      { ox: 0.26, oy: -0.06, rx: 0.40, ry: 0.46, a: 0.78 },
      { ox: 0.05, oy: 0.16, rx: 0.34, ry: 0.36, a: 0.65 }
    ],
    curDim: 0.0, // instantaneous 0..1 cloud dimming over skylight shafts
    forced: false
  };

  // Occasional falling sheet state (§2.6)
  const falling = {
    active: false,
    phase: "idle", // idle | falling | resting | fading
    t: 0,
    fallDuration: 11.5,
    restDuration: 20.0,
    fadeDuration: 6.0,
    nextIn: 25.0, // first falling sheet 25s after load per §2.6
    startX: 0.83, startY: 0.08,
    endX: 0.28, endY: 0.90,
    glideAmp: 58,
    glidePeriod: 2.7,
    glidePhase: 0.4,
    flipSpeed: 1.35,
    flipPhase: 0.2,
    forced: false
  };

  // Hourly ink bloom state (§2.8)
  const bloom = { active: false, t: 0, lastHour: -1, initialFired: false };

  // Typewriter state (§2.9)
  const tw = {
    pool: [],
    lineIdx: 0,
    charCount: 0,
    phase: "typing", // typing | holding | erasing | pause
    timer: 0,
    nextCharDelay: 0.08,
    forced: false
  };

  // Fine dust motes (behind her) & Foreground bokeh (front)
  const MAX_MOTES = 90;
  const motes = [];
  const bokehs = [];

  // Live system audio FFT (48 smoothed bands, flat when silent)
  const AUDIO_BANDS = 48;
  const audioSmooth = new Float32Array(AUDIO_BANDS);
  let audioLevel = 0;

  // Utilities
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function smoothstep(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function lerpColor(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }
  function pointInPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > py) !== (yj > py)) &&
        (px < (xj - xi) * (py - yi) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }
  function inAnyShaft(nx, ny) {
    return pointInPoly(nx, ny, GEO.shafts[0]) || pointInPoly(nx, ny, GEO.shafts[1]);
  }
  function inFaceBox(nx, ny, padX, padY) {
    const fb = GEO.faceBox;
    return nx >= (fb[0] - padX) && nx <= (fb[2] + padX) && ny >= (fb[1] - padY) && ny <= (fb[3] + padY);
  }

  function loadImage(key, relPath) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { images[key] = img; resolve(img); };
      img.onerror = reject;
      if (window.__INLINE_ASSETS__ && window.__INLINE_ASSETS__[key]) {
        img.src = window.__INLINE_ASSETS__[key];
      } else {
        img.src = relPath;
      }
    });
  }

  // Time-of-day lighting keyframes (§2.11)
  const TIME_KEYS = [
    { h: 0.0,  shade: [44, 48, 78],    shadeMin: 0.46, shadeMax: 0.49, warm: [215, 224, 245], warmAlpha: 0.00, beamColor: [220, 228, 250], beamAlpha: 0.00, cloudTint: [118, 114, 152], cloudScale: 0.00, moteVis: 0.14, nightGlow: 1.00 },
    { h: 5.5,  shade: [52, 56, 86],    shadeMin: 0.42, shadeMax: 0.46, warm: [220, 228, 245], warmAlpha: 0.01, beamColor: [232, 236, 248], beamAlpha: 0.02, cloudTint: [128, 126, 158], cloudScale: 0.20, moteVis: 0.25, nightGlow: 0.85 },
    { h: 7.5,  shade: [130, 140, 166], shadeMin: 0.11, shadeMax: 0.16, warm: [238, 246, 255], warmAlpha: 0.03, beamColor: [244, 248, 255], beamAlpha: 0.11, cloudTint: [132, 138, 166], cloudScale: 0.90, moteVis: 0.88, nightGlow: 0.00 },
    { h: 12.0, shade: [140, 136, 164], shadeMin: 0.06, shadeMax: 0.11, warm: [255, 243, 222], warmAlpha: 0.03, beamColor: [255, 241, 220], beamAlpha: 0.13, cloudTint: [140, 136, 164], cloudScale: 1.00, moteVis: 1.00, nightGlow: 0.00 },
    { h: 17.0, shade: [148, 128, 154], shadeMin: 0.09, shadeMax: 0.15, warm: [255, 224, 180], warmAlpha: 0.07, beamColor: [255, 224, 184], beamAlpha: 0.17, cloudTint: [134, 118, 162], cloudScale: 1.05, moteVis: 1.00, nightGlow: 0.06 },
    { h: 19.5, shade: [108, 100, 144], shadeMin: 0.24, shadeMax: 0.29, warm: [255, 212, 178], warmAlpha: 0.04, beamColor: [255, 216, 188], beamAlpha: 0.06, cloudTint: [116, 104, 148], cloudScale: 0.55, moteVis: 0.55, nightGlow: 0.48 },
    { h: 21.5, shade: [46, 50, 82],    shadeMin: 0.45, shadeMax: 0.49, warm: [215, 224, 245], warmAlpha: 0.00, beamColor: [220, 228, 250], beamAlpha: 0.00, cloudTint: [118, 114, 152], cloudScale: 0.00, moteVis: 0.14, nightGlow: 1.00 },
    { h: 24.0, shade: [44, 48, 78],    shadeMin: 0.46, shadeMax: 0.49, warm: [215, 224, 245], warmAlpha: 0.00, beamColor: [220, 228, 250], beamAlpha: 0.00, cloudTint: [118, 114, 152], cloudScale: 0.00, moteVis: 0.14, nightGlow: 1.00 }
  ];

  function getEffectiveHours(nowDate) {
    if (SIM_HOURS !== null) return SIM_HOURS;
    if (CFG.time_of_day === "morning") return 7.5;
    if (CFG.time_of_day === "noon") return 12.0;
    if (CFG.time_of_day === "golden") return 17.0;
    if (CFG.time_of_day === "dusk") return 19.5;
    if (CFG.time_of_day === "night") return 23.0;
    return nowDate.getHours() + nowDate.getMinutes() / 60 + nowDate.getSeconds() / 3600;
  }

  function getTimeProfile(nowDate) {
    const hr = getEffectiveHours(nowDate);
    let a = TIME_KEYS[0], b = TIME_KEYS[TIME_KEYS.length - 1];
    for (let i = 0; i < TIME_KEYS.length - 1; i++) {
      if (hr >= TIME_KEYS[i].h && hr <= TIME_KEYS[i + 1].h) {
        a = TIME_KEYS[i];
        b = TIME_KEYS[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, b.h - a.h);
    const t = smoothstep(0, 1, (hr - a.h) / span);
    return {
      hr,
      shade: lerpColor(a.shade, b.shade, t),
      shadeMin: lerp(a.shadeMin, b.shadeMin, t),
      shadeMax: lerp(a.shadeMax, b.shadeMax, t),
      warm: lerpColor(a.warm, b.warm, t),
      warmAlpha: lerp(a.warmAlpha, b.warmAlpha, t),
      beamColor: lerpColor(a.beamColor, b.beamColor, t),
      beamAlpha: lerp(a.beamAlpha, b.beamAlpha, t),
      cloudTint: lerpColor(a.cloudTint, b.cloudTint, t),
      cloudScale: lerp(a.cloudScale, b.cloudScale, t),
      moteVis: lerp(a.moteVis, b.moteVis, t),
      nightGlow: lerp(a.nightGlow, b.nightGlow, t)
    };
  }

  // Pre-bake feathered skylight shaft mask on 960x540 (runs once at boot)
  function initShaftMask() {
    const g = shaftMaskCtx;
    g.clearRect(0, 0, SHADE_W, SHADE_H);
    g.save();
    g.filter = "blur(26px)";
    g.fillStyle = "#FFFFFF";
    for (const poly of GEO.shafts) {
      g.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const px = poly[i][0] * SHADE_W;
        const py = poly[i][1] * SHADE_H;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    }
    g.restore();
  }

  // Pre-bake seamless tileable 512x512 2-octave flowing noise texture for volumetric beams (§2.3)
  function initBeamTextures() {
    const sz = 512;
    const nc = document.createElement("canvas");
    nc.width = sz;
    nc.height = sz;
    const ng = nc.getContext("2d");
    const img = ng.createImageData(sz, sz);
    const d = img.data;
    // Periodic multi-frequency flowing wisps (seamlessly tileable across 512px)
    for (let y = 0; y < sz; y++) {
      const v = (y / sz) * TAU;
      for (let x = 0; x < sz; x++) {
        const u = (x / sz) * TAU;
        // Elongated along diagonal beam flow + 2nd octave detail
        const o1 = 0.5 + 0.25 * Math.sin(u * 2 + v * 1 + 0.4) + 0.25 * Math.cos(u * 1 - v * 2 + 1.1);
        const o2 = 0.5 + 0.25 * Math.sin(u * 4 + v * 3 + 2.3) + 0.25 * Math.cos(u * 5 - v * 2 + 0.8);
        const val = 0.65 * o1 + 0.35 * o2; // 0..1
        const alpha = Math.round((0.40 + 0.60 * val) * 255);
        const idx = (y * sz + x) * 4;
        d[idx] = 255;
        d[idx + 1] = 255;
        d[idx + 2] = 255;
        d[idx + 3] = alpha;
      }
    }
    ng.putImageData(img, 0, 0);
    beamNoisePattern = beamTempCtx.createPattern(nc, "repeat");

    // Pre-bake soft beam strip (transverse bell curve x longitudinal fade)
    const bs = document.createElement("canvas");
    bs.width = 256;
    bs.height = 512;
    const bg = bs.getContext("2d");
    const bImg = bg.createImageData(256, 512);
    const bd = bImg.data;
    for (let y = 0; y < 512; y++) {
      const fy = y / 511;
      const lon = smoothstep(0.0, 0.08, fy) * (1.0 - smoothstep(0.52, 1.0, fy));
      for (let x = 0; x < 256; x++) {
        const fx = (x / 255) * 2 - 1; // -1..1
        const tr = Math.pow(Math.max(0, Math.cos(fx * Math.PI * 0.5)), 1.7);
        const a = Math.round(tr * lon * 255);
        const idx = (y * 256 + x) * 4;
        bd[idx] = 255;
        bd[idx + 1] = 255;
        bd[idx + 2] = 255;
        bd[idx + 3] = a;
      }
    }
    bg.putImageData(bImg, 0, 0);
    beamStripCanvas = bs;
  }

  // Pre-bake paper grain patterns (main + falling sheet)
  function initGrain() {
    const gc = document.createElement("canvas");
    gc.width = 128;
    gc.height = 128;
    const gg = gc.getContext("2d");
    const img = gg.createImageData(128, 128);
    let s = 20261288;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const v = (s >>> 24) & 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = Math.min(255, v + 4);
      img.data[i + 3] = 255;
    }
    gg.putImageData(img, 0, 0);
    grainPattern = ctx.createPattern(gc, "repeat");

    // Ultra-subtle warm cotton paper grain for falling sheet
    const sc = document.createElement("canvas");
    sc.width = 64;
    sc.height = 64;
    const sg = sc.getContext("2d");
    const simg = sg.createImageData(64, 64);
    for (let i = 0; i < simg.data.length; i += 4) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const v = 236 + ((s >>> 28) & 15);
      simg.data[i] = v;
      simg.data[i + 1] = v - 4;
      simg.data[i + 2] = v - 10;
      simg.data[i + 3] = 255;
    }
    sg.putImageData(simg, 0, 0);
    sheetGrainPattern = ctx.createPattern(sc, "repeat");
  }

  // Pre-bake fine dust mote sprites (1.2-3.0px logical, crisp luminous core) + 4 bokeh sprites (§2.4)
  function initDustSprites() {
    moteSprites.length = 0;
    const mSizes = [6, 9, 13];
    for (const sz of mSizes) {
      const c = document.createElement("canvas");
      c.width = sz;
      c.height = sz;
      const g = c.getContext("2d");
      const r = sz / 2;
      const grad = g.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0.0, "rgba(255, 250, 242, 0.96)");
      grad.addColorStop(0.40, "rgba(255, 242, 224, 0.56)");
      grad.addColorStop(1.0, "rgba(255, 240, 218, 0.0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, sz, sz);
      moteSprites.push(c);
    }

    // Foreground bokeh sprites (18-60px logical, warm ivory core 0.10-0.18 + faint 1px warm rim)
    bokehSprites.length = 0;
    const bSizes = [24, 36, 48, 64];
    for (const sz of bSizes) {
      const c = document.createElement("canvas");
      c.width = sz;
      c.height = sz;
      const g = c.getContext("2d");
      const r = sz / 2;
      const grad = g.createRadialGradient(r, r, 0, r, r, r - 1);
      grad.addColorStop(0.0, "rgba(255, 246, 232, 0.22)");
      grad.addColorStop(0.72, "rgba(255, 241, 220, 0.16)");
      grad.addColorStop(0.88, "rgba(255, 232, 200, 0.24)"); // faint soft warm optical rim
      grad.addColorStop(1.0, "rgba(255, 232, 200, 0.0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(r, r, r - 0.5, 0, TAU);
      g.fill();
      bokehSprites.push(c);
    }
  }

  function spawnMote(initial) {
    let nx = 0.5, ny = 0.3;
    for (let tries = 0; tries < 40; tries++) {
      const tx = 0.18 + Math.random() * 0.68;
      const ty = 0.03 + Math.random() * 0.78;
      if (inAnyShaft(tx, ty)) {
        nx = tx; ny = ty; break;
      }
    }
    const speed = 7 + Math.random() * 11; // 7-18 px/s logical (<=20 px/s §3)
    const ang = 2.38 + (Math.random() - 0.5) * 0.18; // down-left along skylight angle
    return {
      x: nx * W,
      y: ny * H,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      spriteIdx: Math.floor(Math.random() * moteSprites.length),
      scale: 0.72 + Math.random() * 0.65,
      age: initial ? Math.random() * 12 : 0,
      life: 11 + Math.random() * 13,
      phase: Math.random() * TAU,
      wobbleFreq: 0.35 + Math.random() * 0.55
    };
  }

  function spawnBokeh(initial) {
    let nx = Math.random();
    let ny = initial ? Math.random() : (Math.random() < 0.6 ? -0.05 : Math.random() * 0.65);
    if (!initial && ny > 0) nx = 1.04;
    const speed = 4.5 + Math.random() * 5.5; // 4.5-10 px/s down-left (§2.4)
    const ang = 2.42 + (Math.random() - 0.5) * 0.22;
    return {
      x: nx * W,
      y: ny * H,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      spriteIdx: Math.floor(Math.random() * bokehSprites.length),
      alpha: 0.58 + Math.random() * 0.36, // multiplied by sprite's ~0.18 core -> 0.10-0.18
      phase: Math.random() * TAU
    };
  }

  function initDust() {
    motes.length = 0;
    for (let i = 0; i < MAX_MOTES; i++) motes.push(spawnMote(true));
    bokehs.length = 0;
    for (let i = 0; i < 7; i++) bokehs.push(spawnBokeh(true));
  }

  // Passing Cloud Shadow controller (§2.2)
  function getCloudInterval() {
    if (CFG.cloud_frequency === "rare") return 90 + Math.random() * 60;
    if (CFG.cloud_frequency === "frequent") return 30 + Math.random() * 30;
    return 60 + Math.random() * 60;
  }

  function triggerCloud() {
    cloud.active = true;
    cloud.t = 0;
    cloud.duration = 14 + Math.random() * 8; // 14-22s
    cloud.widthFrac = 0.95 + Math.random() * 0.32; // 0.95-1.27 x screen width
    cloud.yFrac = 0.34 + Math.random() * 0.24;
    cloud.peakShaftAlpha = 0.19 + Math.random() * 0.04; // 0.19-0.23 -> 8-12% luma drop
  }

  function updateCloud(dt, prof) {
    if (cloud.forced) return;
    if (!CFG.cloud_shadows || prof.cloudScale <= 0.02) {
      cloud.active = false;
      cloud.curDim = 0;
      return;
    }
    if (!cloud.active) {
      cloud.nextIn -= dt;
      cloud.curDim = Math.max(0, cloud.curDim - dt * 0.5);
      if (cloud.nextIn <= 0) triggerCloud();
      return;
    }
    cloud.t += dt;
    const u = cloud.t / cloud.duration;
    if (u >= 1.0) {
      cloud.active = false;
      cloud.curDim = 0;
      cloud.nextIn = getCloudInterval();
      return;
    }
    // Cloud center moves right -> left: 1.50 -> -0.50
    const cx = lerp(1.50, -0.50, u);
    // Compute how strongly this cloud covers the skylight region (x ~ 0.62)
    const dist = Math.abs(cx - 0.62) / (cloud.widthFrac * 0.55);
    const qMult = CFG.quiet_mode ? 0.60 : 1.0;
    cloud.curDim = Math.exp(-dist * dist * 1.8) * prof.cloudScale * qMult;
  }

  // Bake low-res 960x540 shade + passing cloud + sheet floor shadow layer (§2.2, §2.5)
  function bakeShadeLayer(tSec, prof) {
    const g = shadeCtx;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, 0, SHADE_W, SHADE_H);

    // 1. Base ambient shade (48s gentle breathing outside shafts: 0.06 -> 0.11 at noon)
    const breathWave = 0.5 - 0.5 * Math.cos((tSec / 48.0) * TAU);
    const breathAlpha = lerp(prof.shadeMin, prof.shadeMax, breathWave);
    const ag = ambientShadeCtx;
    ag.clearRect(0, 0, SHADE_W, SHADE_H);
    ag.globalCompositeOperation = "source-over";
    ag.fillStyle = `rgba(${prof.shade[0]}, ${prof.shade[1]}, ${prof.shade[2]}, ${breathAlpha.toFixed(3)})`;
    ag.fillRect(0, 0, SHADE_W, SHADE_H);
    // At daytime, carve out sun shafts so sun patches stay crisp white between clouds
    const carveAlpha = 1.0 - prof.nightGlow * 0.72;
    if (carveAlpha > 0.05) {
      ag.globalCompositeOperation = "destination-out";
      ag.globalAlpha = carveAlpha;
      ag.drawImage(shaftMaskCanvas, 0, 0);
      ag.globalAlpha = 1.0;
    }
    g.drawImage(ambientShadeCanvas, 0, 0);

    // 2. Synced hanging-sheet floor shadows (shift x0.6 in phase with in-place sheet warp)
    if (prof.nightGlow < 0.7) {
      const sVis = (1.0 - prof.nightGlow) * (1.0 - 0.45 * cloud.curDim);
      for (const s of GEO.sheets) {
        const swing = Math.sin((tSec / s.period) * TAU + s.phase);
        const shiftX = swing * (s.maxPx * 0.6) * (SHADE_W / W);
        const sx = s.shadow[0] * SHADE_W + shiftX;
        const sy = s.shadow[1] * SHADE_H;
        const rx = s.shadow[2] * SHADE_W;
        const ry = s.shadow[3] * SHADE_H;
        const sg = g.createRadialGradient(sx, sy, 2, sx, sy, rx);
        sg.addColorStop(0.0, `rgba(${prof.shade[0]}, ${prof.shade[1]}, ${prof.shade[2]}, ${(0.075 * sVis).toFixed(3)})`);
        sg.addColorStop(1.0, `rgba(${prof.shade[0]}, ${prof.shade[1]}, ${prof.shade[2]}, 0)`);
        g.save();
        g.translate(sx, sy);
        g.scale(1.0, ry / rx);
        g.fillStyle = sg;
        g.beginPath();
        g.arc(0, 0, rx, 0, TAU);
        g.fill();
        g.restore();
      }
    }

    // 3. Passing cloud shadow (§2.2): huge soft multi-lobe elliptical blob sweeping right -> left
    if (cloud.active && prof.cloudScale > 0.02) {
      const u = clamp(cloud.t / cloud.duration, 0, 1);
      const cx = lerp(1.50, -0.50, u) * SHADE_W;
      const cy = cloud.yFrac * SHADE_H;
      const bw = cloud.widthFrac * SHADE_W;
      const bh = SHADE_H * 1.15;
      const qMult = CFG.quiet_mode ? 0.60 : 1.0;

      // Build soft cloud alpha blob on cloudMaskCanvas
      const cg = cloudMaskCtx;
      cg.clearRect(0, 0, SHADE_W, SHADE_H);
      for (const lb of cloud.lobes) {
        const lx = cx + lb.ox * bw;
        const ly = cy + lb.oy * bh;
        const r = lb.rx * bw;
        const ratio = (lb.ry * bh) / r;
        const grad = cg.createRadialGradient(lx, ly, r * 0.15, lx, ly, r);
        grad.addColorStop(0.0, `rgba(255, 255, 255, ${lb.a})`);
        grad.addColorStop(0.55, `rgba(255, 255, 255, ${(lb.a * 0.55).toFixed(3)})`);
        grad.addColorStop(1.0, "rgba(255, 255, 255, 0)");
        cg.save();
        cg.translate(lx, ly);
        cg.scale(1.0, ratio);
        cg.translate(-lx, -ly);
        cg.fillStyle = grad;
        cg.beginPath();
        cg.arc(lx, ly, r, 0, TAU);
        cg.fill();
        cg.restore();
      }

      // 3a. Ambient cloud dim everywhere (0.06 peak)
      const [cr, cgCol, cb] = prof.cloudTint;
      const csg = cloudShaftCtx;
      csg.clearRect(0, 0, SHADE_W, SHADE_H);
      csg.globalCompositeOperation = "source-over";
      csg.drawImage(cloudMaskCanvas, 0, 0);
      csg.globalCompositeOperation = "source-in";
      csg.fillStyle = `rgba(${cr}, ${cgCol}, ${cb}, ${(0.06 * prof.cloudScale * qMult).toFixed(3)})`;
      csg.fillRect(0, 0, SHADE_W, SHADE_H);
      g.drawImage(cloudShaftCanvas, 0, 0);

      // 3b. Strong sun-patch cloud dim strictly modulated by shaftMaskCanvas (peak 0.19-0.23 -> 8-12% luma drop!)
      csg.clearRect(0, 0, SHADE_W, SHADE_H);
      csg.globalCompositeOperation = "source-over";
      csg.drawImage(cloudMaskCanvas, 0, 0);
      csg.globalCompositeOperation = "destination-in";
      csg.drawImage(shaftMaskCanvas, 0, 0);
      csg.globalCompositeOperation = "source-in";
      csg.fillStyle = `rgba(${cr}, ${cgCol}, ${cb}, ${(cloud.peakShaftAlpha * prof.cloudScale * qMult).toFixed(3)})`;
      csg.fillRect(0, 0, SHADE_W, SHADE_H);
      g.drawImage(cloudShaftCanvas, 0, 0);
    }
  }

  // Draw volumetric skylight beams (§2.3) + behind-character fine dust motes (§2.4),
  // masked once by char_mask.png via destination-out so both pass cleanly BEHIND her.
  function drawBehindCharacterLayer(dt, tSec, prof, px, py) {
    const bg = behindCtx;
    bg.clearRect(0, 0, SHADE_W, SHADE_H);

    const sx = SHADE_W / W;
    const sy = SHADE_H / H;
    const cloudMod = 1.0 - 0.72 * cloud.curDim;

    // 1. Volumetric flowing skylight beams (§2.3)
    const beamStrength = prof.beamAlpha * CFG.light_beams * cloudMod * (CFG.quiet_mode ? 0.75 : 1.0);
    if (beamStrength > 0.005 && beamStripCanvas && beamNoisePattern) {
      const tg = beamTempCtx;
      tg.clearRect(0, 0, SHADE_W, SHADE_H);
      tg.globalCompositeOperation = "source-over";

      // #6 Sundial skylight beam angle shift across real time of day (morning elongated left, noon tight, evening warm/long)
      const sunAngleShift = clamp((prof.hr - 12.0) / 5.5, -1.0, 1.0) * 0.042;
      const sunLenScale = 1.0 + Math.abs(sunAngleShift) * 1.4;

      for (const bm of GEO.beams) {
        const ax = bm.topA[0] * SHADE_W, ay = bm.topA[1] * SHADE_H;
        const bx = bm.topB[0] * SHADE_W, by = bm.topB[1] * SHADE_H;
        const cx = (bm.botB[0] - sunAngleShift) * SHADE_W, cy = bm.botB[1] * SHADE_H;
        const dx = (bm.botA[0] - sunAngleShift) * SHADE_W, dy = bm.botA[1] * SHADE_H;

        const topMidX = (ax + bx) * 0.5, topMidY = (ay + by) * 0.5;
        const botMidX = (dx + cx) * 0.5, botMidY = (dy + cy) * 0.5;
        const vx = botMidX - topMidX, vy = botMidY - topMidY;
        const len = Math.hypot(vx, vy) * sunLenScale;
        const ang = Math.atan2(vy, vx) - Math.PI * 0.5;
        const avgW = (Math.hypot(bx - ax, by - ay) + Math.hypot(cx - dx, cy - dy)) * 0.56;

        tg.save();
        tg.translate(topMidX, topMidY);
        tg.rotate(ang);
        tg.globalAlpha = clamp(beamStrength * bm.weight * 1.45, 0, 0.34);
        tg.drawImage(beamStripCanvas, -avgW * 0.5, -10, avgW, len + 24);
        tg.restore();
      }

      // Modulate beams with scrolling 2-octave flowing noise texture (8 px/s down-left along beam axis)
      tg.save();
      tg.globalCompositeOperation = "destination-in";
      const scrollDist = (tSec * 8.5 * sx) % 512;
      const flowX = -scrollDist * 0.62;
      const flowY = scrollDist * 0.78;
      tg.translate(flowX, flowY);
      tg.fillStyle = beamNoisePattern;
      tg.fillRect(-flowX - 64, -flowY - 64, SHADE_W + 128, SHADE_H + 128);
      tg.restore();

      // Tint to warm ivory (#FFF1DC at noon, #FFE0B8 at golden hour)
      tg.save();
      tg.globalCompositeOperation = "source-in";
      tg.fillStyle = `rgb(${prof.beamColor[0]}, ${prof.beamColor[1]}, ${prof.beamColor[2]})`;
      tg.fillRect(0, 0, SHADE_W, SHADE_H);
      tg.restore();

      bg.drawImage(beamTempCanvas, 0, 0);
    }

    // 2. Fine dust motes behind her (90 motes, 1.2-3.0px logical, strictly inside shafts)
    if (!CFG.quiet_mode && CFG.dust_density > 0.01 && prof.moteVis > 0.02) {
      const count = Math.round(motes.length * clamp(CFG.dust_density, 0, 1));
      const moteBright = prof.moteVis * (0.35 + 0.65 * cloudMod);
      const breezeEnv = breeze.active ? Math.sin(clamp(breeze.t / breeze.duration, 0, 1) * Math.PI) * breeze.strength : 0;
      bg.save();
      for (let i = 0; i < count; i++) {
        const m = motes[i];
        m.age += dt;
        const wobX = Math.sin(tSec * m.wobbleFreq + m.phase) * 4.5 * dt;
        const wobY = Math.cos(tSec * m.wobbleFreq * 0.8 + m.phase) * 3.0 * dt;
        // #1 Passing breeze gently carries sunlit motes down-left
        const windPushX = -breezeEnv * 18.0 * dt;
        const windPushY = breezeEnv * 6.5 * dt;
        // #5 "Fingers through sunlight": mouse gently swirls nearby beam motes
        let swirlX = 0, swirlY = 0;
        const mdx = m.x - mouseLX, mdy = m.y - mouseLY;
        const md2 = mdx * mdx + mdy * mdy;
        if (md2 > 1 && md2 < 96 * 96) {
          const dist = Math.sqrt(md2);
          const falloff = (1.0 - dist / 96.0);
          swirlX = ((mdx / dist) * 16.0 + clamp(mouseVX, -40, 40) * 0.32) * falloff * dt;
          swirlY = ((mdy / dist) * 16.0 + clamp(mouseVY, -40, 40) * 0.32) * falloff * dt;
        }
        m.x += m.vx * dt + wobX + windPushX + swirlX;
        m.y += m.vy * dt + wobY + windPushY + swirlY;
        if (m.age >= m.life || !inAnyShaft(m.x / W, m.y / H)) {
          motes[i] = spawnMote(false);
          continue;
        }
        const lifeFade = Math.min(1, m.age / 1.5) * Math.min(1, (m.life - m.age) / 2.0);
        const twinkle = 0.62 + 0.38 * Math.sin(tSec * 1.5 + m.phase * 2.1);
        const alpha = lifeFade * twinkle * moteBright * 0.92;
        if (alpha <= 0.02) continue;
        const sp = moteSprites[m.spriteIdx];
        const dw = sp.width * m.scale * sx;
        const dh = sp.height * m.scale * sy;
        bg.globalAlpha = alpha;
        bg.drawImage(sp, m.x * sx - dw * 0.5, m.y * sy - dh * 0.5, dw, dh);
      }
      bg.globalAlpha = 1.0;
      bg.restore();
    }

    // 3. Punch out character silhouette once via char_mask.png so beams & fine motes pass BEHIND her
    if (images.char_mask) {
      bg.save();
      bg.globalCompositeOperation = "destination-out";
      bg.drawImage(images.char_mask, 0, 0, SHADE_W, SHADE_H);
      bg.restore();
    }

    // Composite behind-character layer locked to master.jpg parallax (1.0x)
    ctx.drawImage(behindCanvas, px, py, W, H);
  }

  // Affine-mapped textured triangle helper for seamless in-place mesh warp (§2.5)
  function drawTexturedTriangle(img, sx0, sy0, sx1, sy1, sx2, sy2, dx0, dy0, dx1, dy1, dx2, dy2) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(dx0, dy0);
    ctx.lineTo(dx1, dy1);
    ctx.lineTo(dx2, dy2);
    ctx.closePath();
    ctx.clip();

    const denom = (sx0 - sx2) * (sy1 - sy2) - (sx1 - sx2) * (sy0 - sy2);
    if (Math.abs(denom) > 1e-4) {
      const m11 = ((dx0 - dx2) * (sy1 - sy2) - (dx1 - dx2) * (sy0 - sy2)) / denom;
      const m12 = ((dx1 - dx2) * (sx0 - sx2) - (dx0 - dx2) * (sx1 - sx2)) / denom;
      const m21 = ((dy0 - dy2) * (sy1 - sy2) - (dy1 - dy2) * (sy0 - sy2)) / denom;
      const m22 = ((dy1 - dy2) * (sx0 - sx2) - (dy0 - dy2) * (sx1 - sx2)) / denom;
      const tx = dx2 - m11 * sx2 - m12 * sy2;
      const ty = dy2 - m21 * sx2 - m22 * sy2;
      ctx.transform(m11, m21, m12, m22, tx, ty);
      ctx.drawImage(img, 0, 0);
    }
    ctx.restore();
  }

  // In-place C1 pinned-border warp directly on master.jpg (ZERO cutouts, ZERO seams!)
  // Expands the quad outward by padPx into smooth plaster/floor where displacement = 0,
  // while displacing the inner paper/hair quad smoothly up to maxPx!
  function drawInPlacePolyWarp(polyNorm, dxPeak, dyPeak, padNorm, pinTop, px, py) {
    const im = images.master;
    if (!im) return;
    const imW = im.width, imH = im.height;

    // Bilinear map on polyNorm with u, v in [-pad, 1+pad]
    function polyPt(u, v) {
      const topX = polyNorm[0][0] + (polyNorm[1][0] - polyNorm[0][0]) * u;
      const topY = polyNorm[0][1] + (polyNorm[1][1] - polyNorm[0][1]) * u;
      const botX = polyNorm[3][0] + (polyNorm[2][0] - polyNorm[3][0]) * u;
      const botY = polyNorm[3][1] + (polyNorm[2][1] - polyNorm[3][1]) * u;
      return [topX + (botX - topX) * v, topY + (botY - topY) * v];
    }

    const COLS = 4, ROWS = 6;
    const uVals = [-padNorm, 0, 0.35, 0.65, 1.0, 1 + padNorm];
    const vVals = pinTop ? [0, 0.20, 0.45, 0.72, 1.0, 1 + padNorm] : [-padNorm, 0, 0.33, 0.67, 1.0, 1 + padNorm];
    const nu = uVals.length, nv = vVals.length;

    const srcPts = [];
    const dstPts = [];
    for (let j = 0; j < nv; j++) {
      const v = vVals[j];
      const onBorderV = (j === 0 || j === nv - 1);
      for (let i = 0; i < nu; i++) {
        const u = uVals[i];
        const onBorderU = (i === 0 || i === nu - 1);
        const pt = polyPt(u, v);
        const sx = pt[0] * imW;
        const sy = pt[1] * imH;
        let dx = 0, dy = 0;
        if (!onBorderU && !onBorderV) {
          const vc = clamp(v, 0, 1);
          const env = pinTop ? (vc * vc) : Math.sin(vc * Math.PI);
          dx = dxPeak * env;
          dy = dyPeak * env;
        }
        srcPts.push([sx, sy]);
        dstPts.push([pt[0] * W + px + dx, pt[1] * H + py + dy]);
      }
    }

    for (let j = 0; j < nv - 1; j++) {
      for (let i = 0; i < nu - 1; i++) {
        const i00 = j * nu + i;
        const i10 = i00 + 1;
        const i01 = i00 + nu;
        const i11 = i01 + 1;
        const s00 = srcPts[i00], s10 = srcPts[i10], s01 = srcPts[i01], s11 = srcPts[i11];
        const d00 = dstPts[i00], d10 = dstPts[i10], d01 = dstPts[i01], d11 = dstPts[i11];
        drawTexturedTriangle(im, s00[0], s00[1], s10[0], s10[1], s11[0], s11[1], d00[0], d00[1], d10[0], d10[1], d11[0], d11[1]);
        drawTexturedTriangle(im, s00[0], s00[1], s11[0], s11[1], s01[0], s01[1], d00[0], d00[1], d11[0], d11[1], d01[0], d01[1]);
      }
    }
  }

  // Silk-wave in-place hair warp (C1 pinned border, traveling wave along strand length, zero cutouts!)
  function drawHairWaveWarp(polyNorm, ampX, ampY, wavePhase, waveFreq, px, py) {
    const im = images.master;
    if (!im) return;
    const imW = im.width, imH = im.height;
    function polyPt(u, v) {
      const topX = polyNorm[0][0] + (polyNorm[1][0] - polyNorm[0][0]) * u;
      const topY = polyNorm[0][1] + (polyNorm[1][1] - polyNorm[0][1]) * u;
      const botX = polyNorm[3][0] + (polyNorm[2][0] - polyNorm[3][0]) * u;
      const botY = polyNorm[3][1] + (polyNorm[2][1] - polyNorm[3][1]) * u;
      return [topX + (botX - topX) * v, topY + (botY - topY) * v];
    }
    const uVals = [0, 0.25, 0.50, 0.75, 1.0];
    const vVals = [0, 0.20, 0.40, 0.60, 0.80, 1.0];
    const nu = uVals.length, nv = vVals.length;
    const srcPts = [], dstPts = [];
    for (let j = 0; j < nv; j++) {
      const v = vVals[j];
      const onBV = (j === 0 || j === nv - 1);
      for (let i = 0; i < nu; i++) {
        const u = uVals[i];
        const onBU = (i === 0 || i === nu - 1);
        const pt = polyPt(u, v);
        let dx = 0, dy = 0;
        if (!onBU && !onBV) {
          // Smooth interior envelope = 0 on all 4 edges -> 100% seamless C1 stitch to master.jpg
          const env = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
          const travel = Math.sin(wavePhase - v * waveFreq);
          dx = ampX * env * travel;
          dy = ampY * env * (0.5 + 0.5 * travel);
        }
        srcPts.push([pt[0] * imW, pt[1] * imH]);
        dstPts.push([pt[0] * W + px + dx, pt[1] * H + py + dy]);
      }
    }
    for (let j = 0; j < nv - 1; j++) {
      for (let i = 0; i < nu - 1; i++) {
        const i00 = j * nu + i, i10 = i00 + 1, i01 = i00 + nu, i11 = i01 + 1;
        const s00 = srcPts[i00], s10 = srcPts[i10], s01 = srcPts[i01], s11 = srcPts[i11];
        const d00 = dstPts[i00], d10 = dstPts[i10], d01 = dstPts[i01], d11 = dstPts[i11];
        drawTexturedTriangle(im, s00[0], s00[1], s10[0], s10[1], s11[0], s11[1], d00[0], d00[1], d10[0], d10[1], d11[0], d11[1]);
        drawTexturedTriangle(im, s00[0], s00[1], s11[0], s11[1], s01[0], s01[1], d00[0], d00[1], d11[0], d11[1], d01[0], d01[1]);
      }
    }
  }

  function drawInPlaceWarps(tSec, px, py) {
    // #1 Calm near-still idle (0.32x) + occasional right-to-left staggered passing breeze wave
    for (const s of GEO.sheets) {
      const idleSwing = Math.sin((tSec / s.period) * TAU + s.phase) * 0.32;
      const gustSwing = getSheetBreezeImpulse(s.pin[0]) * 1.15;
      const totalSwing = clamp(idleSwing + gustSwing, -1.25, 1.25);
      const dx = totalSwing * s.maxPx;
      const dy = totalSwing * totalSwing * 0.55;
      drawInPlacePolyWarp(s.poly, dx, dy, 0.08, true, px, py);
    }

    // Flowing hair breeze physics (staggered right -> left: cascade -> pooled ends -> ahoge; face/collar 100% locked!)
    const gustHair = Math.abs(getSheetBreezeImpulse(0.75));
    const gustAhoge = Math.abs(getSheetBreezeImpulse(0.56));

    // 1) Long flowing hair cascade behind shoulder (downward traveling silk wave <= 2.6px)
    const cascadeAmp = 0.75 + gustHair * 1.95;
    drawHairWaveWarp(GEO.hairCascadePoly, -cascadeAmp, cascadeAmp * 0.28, tSec * 1.55, 2.6, px, py);

    // 2) Pooled hair tips resting on travertine step (gentle lagged ripple <= 1.6px)
    const poolAmp = 0.45 + gustHair * 1.15;
    drawHairWaveWarp(GEO.pooledHairPoly, -poolAmp, poolAmp * 0.22, tSec * 1.45 - 0.8, 2.0, px, py);

    // 3) Top ahoge strand (delicate buoyant spring bob <= 2.0px when breeze passes)
    const ahogeAmp = 0.55 + gustAhoge * 1.55;
    drawHairWaveWarp(GEO.ahogePoly, -ahogeAmp * 0.85, -ahogeAmp * 1.05, tSec * 1.85 + 0.4, 1.4, px, py);
  }

  // Occasional Falling Blank Sheet (§2.6)
  function triggerFallingSheet() {
    falling.active = true;
    falling.phase = "falling";
    falling.t = 0;
    falling.fallDuration = 9.5 + Math.random() * 4.0;
    falling.startX = lerp(GEO.fallingSheetSpawn[0], GEO.fallingSheetSpawn[2], Math.random());
    falling.startY = lerp(GEO.fallingSheetSpawn[1], GEO.fallingSheetSpawn[3], Math.random());
    falling.endX = lerp(GEO.fallingSheetLand[0], GEO.fallingSheetLand[2], Math.random());
    falling.endY = lerp(GEO.fallingSheetLand[1], GEO.fallingSheetLand[3], Math.random());
    falling.glideAmp = 42 + Math.random() * 42;
    falling.glidePeriod = 2.3 + Math.random() * 0.9;
    falling.glidePhase = Math.random() * TAU;
    falling.flipSpeed = 1.15 + Math.random() * 0.55;
    falling.flipPhase = Math.random() * TAU;
  }

  function updateFallingSheet(dt, prof) {
    if (falling.forced) return;
    if (!CFG.falling_sheets || CFG.quiet_mode) {
      falling.active = false;
      falling.phase = "idle";
      return;
    }
    if (!falling.active) {
      falling.nextIn -= dt;
      if (falling.nextIn <= 0) triggerFallingSheet();
      return;
    }
    // Slower at night (§2.11)
    const speedScale = prof.nightGlow > 0.5 ? 0.72 : 1.0;
    falling.t += dt * speedScale;
    if (falling.phase === "falling" && falling.t >= falling.fallDuration) {
      falling.phase = "resting";
      falling.t = 0;
    } else if (falling.phase === "resting" && falling.t >= falling.restDuration) {
      falling.phase = "fading";
      falling.t = 0;
    } else if (falling.phase === "fading" && falling.t >= falling.fadeDuration) {
      falling.active = false;
      falling.phase = "idle";
      falling.nextIn = 300 + Math.random() * 300; // 5-10 min (§2.6)
    }
  }

  function drawFallingSheet(prof, px, py) {
    if (!falling.active) return;

    let x, y, rot, flipCos, alpha = 1.0, flatScale = 1.0, shadowAlpha = 0.0;

    if (falling.phase === "falling") {
      const u = clamp(falling.t / falling.fallDuration, 0, 1);
      // Curved descent path that smoothly bows left/under the face box
      const midX = 0.42; // safely left of faceBox (0.545..0.665)
      const midY = 0.49;
      const omt = 1 - u;
      let bx = omt * omt * falling.startX + 2 * omt * u * midX + u * u * falling.endX;
      let by = omt * omt * falling.startY + 2 * omt * u * midY + u * u * falling.endY;

      // Smooth fade-out of lateral oscillation near ceiling detach and floor touchdown
      const glideEnv = Math.sin(u * Math.PI);
      const glideOsc = Math.sin((falling.t / falling.glidePeriod) * TAU + falling.glidePhase);
      const glideVel = Math.cos((falling.t / falling.glidePeriod) * TAU + falling.glidePhase);
      bx += (glideOsc * falling.glideAmp * glideEnv) / W;
      by += (Math.abs(glideOsc) * 10 * glideEnv) / H;

      // Hard safety guard: gently deflect left if ever near faceBox
      if (inFaceBox(bx, by, 0.04, 0.04)) {
        bx = GEO.faceBox[0] - 0.045;
      }

      x = bx * W + px;
      y = by * H + py;
      rot = glideVel * 0.42 * glideEnv - 0.14 * (1 - u) - 0.22 * u;
      flipCos = Math.cos(falling.t * falling.flipSpeed + falling.flipPhase);
      // Flatten gently in last 15% before landing
      const landBlend = smoothstep(0.84, 1.0, u);
      flipCos = lerp(flipCos, 0.94, landBlend);
      flatScale = lerp(1.0, 0.36, landBlend);
      alpha = smoothstep(0.0, 0.08, u);
      shadowAlpha = landBlend * 0.22;
    } else {
      x = falling.endX * W + px;
      y = falling.endY * H + py;
      rot = -0.22;
      flipCos = 0.94;
      flatScale = 0.36;
      alpha = falling.phase === "fading" ? Math.max(0, 1.0 - falling.t / falling.fadeDuration) : 1.0;
      shadowAlpha = 0.22 * alpha;
    }

    if (alpha <= 0.01) return;

    const sw = 58;
    const sh = 76;
    const inShaft = inAnyShaft((x - px) / W, (y - py) / H);
    const cloudMod = 1.0 - 0.55 * cloud.curDim;
    const isNight = prof.nightGlow > 0.5;

    // Soft contact shadow when near/on floor
    if (shadowAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.translate(x + 4, y + 6);
      ctx.rotate(rot);
      ctx.scale(1.05, 0.34);
      const sg = ctx.createRadialGradient(0, 0, 6, 0, 0, sw * 0.82);
      sg.addColorStop(0.0, `rgba(116, 112, 140, ${shadowAlpha.toFixed(3)})`);
      sg.addColorStop(1.0, "rgba(116, 112, 140, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, sw * 0.82, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Code-drawn cream blank sheet (#F7F2E8, 2% grain, 1px #B9B2A6 deckle edge)
    ctx.save();
    ctx.globalAlpha = alpha * (isNight ? 0.68 : 0.96);
    ctx.translate(x, y);
    ctx.rotate(rot);
    const sxFlip = Math.sign(flipCos || 1) * Math.max(0.14, Math.abs(flipCos));
    ctx.scale(sxFlip, flatScale);

    // Subtle organic deckle contour path
    const hw = sw * 0.5, hh = sh * 0.5;
    ctx.beginPath();
    ctx.moveTo(-hw + 1, -hh);
    ctx.lineTo(0, -hh + 1.2);
    ctx.lineTo(hw, -hh - 0.6);
    ctx.lineTo(hw - 1.2, 0);
    ctx.lineTo(hw + 0.8, hh);
    ctx.lineTo(0, hh - 1.0);
    ctx.lineTo(-hw - 0.6, hh + 0.6);
    ctx.lineTo(-hw + 1.0, 0);
    ctx.closePath();

    // Dynamic lighting: brightens inside sun shaft, shades gently on back face or in shade
    const frontLit = flipCos >= 0;
    let baseFill;
    if (isNight) {
      baseFill = frontLit ? "#C9C6D6" : "#A8A5BA";
    } else if (inShaft && cloudMod > 0.65) {
      baseFill = frontLit ? "#FDF9F0" : "#F3EDE0";
    } else {
      baseFill = frontLit ? "#EFEAE0" : "#E3DDD2";
    }
    ctx.fillStyle = baseFill;
    ctx.fill();

    // 2% cotton paper grain overlay
    if (sheetGrainPattern) {
      ctx.save();
      ctx.clip();
      ctx.globalAlpha = alpha * 0.14;
      ctx.fillStyle = sheetGrainPattern;
      ctx.fillRect(-hw - 4, -hh - 4, sw + 8, sh + 8);
      ctx.restore();
    }

    ctx.strokeStyle = isNight ? "rgba(130, 128, 152, 0.55)" : "rgba(185, 178, 166, 0.85)";
    ctx.lineWidth = 1.0 / Math.max(0.35, Math.abs(sxFlip));
    ctx.stroke();
    ctx.restore();
  }

  // Foreground out-of-focus bokeh dust (§2.4, parallax 2.5x, avoids faceBox, off at night)
  function updateAndDrawBokeh(dt, tSec, prof, px, py) {
    if (!CFG.bokeh || CFG.quiet_mode || prof.nightGlow > 0.65) return;
    const vis = (1.0 - prof.nightGlow) * (0.45 + 0.55 * (1.0 - 0.65 * cloud.curDim));
    if (vis <= 0.02) return;

    ctx.save();
    for (let i = 0; i < bokehs.length; i++) {
      const b = bokehs[i];
      b.x += (b.vx + Math.sin(tSec * 0.35 + b.phase) * 2.2) * dt;
      b.y += (b.vy + Math.cos(tSec * 0.28 + b.phase) * 1.6) * dt;
      if (b.x < -80 || b.y > H + 80) {
        bokehs[i] = spawnBokeh(false);
        continue;
      }
      const dx = b.x + px * 2.5;
      const dy = b.y + py * 2.5;
      const sp = bokehSprites[b.spriteIdx];
      const padX = (sp.width * 0.7) / W;
      const padY = (sp.height * 0.7) / H;
      if (inFaceBox(dx / W, dy / H, padX, padY)) continue; // §2.4 never cross face box

      const pulse = 0.82 + 0.18 * Math.sin(tSec * 0.65 + b.phase);
      ctx.globalAlpha = b.alpha * vis * pulse;
      ctx.drawImage(sp, dx - sp.width * 0.5, dy - sp.height * 0.5);
    }
    ctx.globalAlpha = 1.0;
    ctx.restore();
  }

  // Character hair rim light breathing (§2.7)
  function drawHairRim(prof, px, py) {
    if (!images.hair_rim || prof.nightGlow > 0.75 || CFG.light_beams <= 0.01) return;
    const cloudMod = 1.0 - 0.75 * cloud.curDim;
    const alpha = clamp(0.22 * (1.0 - prof.nightGlow) * cloudMod * CFG.light_beams, 0, 0.24);
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(images.hair_rim, px, py, W, H);
    ctx.restore();
  }

  // Night warm candle pool near ink bottle & lap paper (§2.11, 3-5% dual-sine 0.7/1.9 Hz flicker)
  function drawNightCandleGlow(tSec, prof, px, py) {
    if (prof.nightGlow <= 0.02) return;
    const flicker = 0.96 + 0.025 * Math.sin(tSec * 0.7 * TAU) + 0.018 * Math.sin(tSec * 1.9 * TAU + 1.3);
    const gx = GEO.inkBottle.x * W + px;
    const gy = GEO.inkBottle.y * H + py;

    ctx.save();
    const grad = ctx.createRadialGradient(gx, gy, 6, gx, gy, 320);
    grad.addColorStop(0.0, `rgba(255, 194, 126, ${(0.44 * prof.nightGlow * flicker).toFixed(3)})`);
    grad.addColorStop(0.35, `rgba(244, 164, 96, ${(0.20 * prof.nightGlow * flicker).toFixed(3)})`);
    grad.addColorStop(1.0, "rgba(244, 164, 96, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, 320, 0, TAU);
    ctx.fill();

    // #9 Enhanced late-night solitary lamp on lap paper & pen nib + faint moonlit glow on left typewriter wall
    const lx = GEO.inkDrop[0] * W + px;
    const ly = GEO.inkDrop[1] * H + py;
    const g2 = ctx.createRadialGradient(lx, ly, 4, lx, ly, 210);
    g2.addColorStop(0.0, `rgba(255, 218, 168, ${(0.24 * prof.nightGlow * flicker).toFixed(3)})`);
    g2.addColorStop(0.50, `rgba(252, 198, 142, ${(0.10 * prof.nightGlow * flicker).toFixed(3)})`);
    g2.addColorStop(1.0, "rgba(252, 198, 142, 0)");
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(lx, ly, 210, 0, TAU);
    ctx.fill();

    // Subtle cool silver-lavender moon wash illuminating the left-wall typewriter zone
    const tx = (GEO.typewriter.x + 0.13) * W + px;
    const ty = GEO.typewriter.y * H + py;
    const g3 = ctx.createRadialGradient(tx, ty, 12, tx, ty, 280);
    g3.addColorStop(0.0, `rgba(216, 222, 248, ${(0.10 * prof.nightGlow).toFixed(3)})`);
    g3.addColorStop(1.0, "rgba(216, 222, 248, 0)");
    ctx.fillStyle = g3;
    ctx.beginPath();
    ctx.arc(tx, ty, 280, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // #8 Hourly Silent Trio: Ink-drop bloom + dried watermark ring + clock chime breath
  function triggerInkBloom() {
    bloom.active = true;
    bloom.t = 0;
    clockChime.active = true;
    clockChime.t = 0;
  }

  function updateInkBloom(dt, nowDate, elapsedSec) {
    if (!CFG.ink_bloom_hourly) { bloom.active = false; return; }
    if (!bloom.initialFired && elapsedSec >= 6.0) {
      bloom.initialFired = true;
      triggerInkBloom();
    }
    const hr = nowDate.getHours();
    const mn = nowDate.getMinutes();
    if (mn === 0 && hr !== bloom.lastHour && elapsedSec > 10.0) {
      bloom.lastHour = hr;
      triggerInkBloom();
    }
    if (bloom.active) {
      const prevT = bloom.t;
      bloom.t += dt;
      if (prevT < 1.5 && bloom.t >= 1.5 && !tw.forced && !CFG.quiet_mode) {
        tw.phase = "typing";
        tw.charCount = 0;
        tw.timer = 0;
      }
      if (bloom.t >= 104.0) bloom.active = false; // 9s bloom + 40s hold + 20s fade + 35s faint dried watermark ring
    }
    if (clockChime.active) {
      clockChime.t += dt;
      if (clockChime.t >= clockChime.duration) clockChime.active = false;
    }
  }

  function drawInkBloom(px, py) {
    if (!bloom.active) return;
    const ix = GEO.inkDrop[0] * W + px;
    const iy = GEO.inkDrop[1] * H + py;

    // Main wet ink blot (0..69s)
    if (bloom.t < 69.0) {
      let grow = 1.0, fade = 1.0;
      if (bloom.t < 9.0) {
        const u = bloom.t / 9.0;
        grow = 1.0 - Math.pow(1.0 - u, 3);
      } else if (bloom.t > 49.0) {
        fade = Math.max(0, 1.0 - (bloom.t - 49.0) / 20.0);
      }
      const r = 11.5 * grow;
      if (r >= 0.5 && fade > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.translate(ix, iy);
        ctx.rotate(0.42);
        ctx.scale(1.22, 0.58);
        const grad = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
        grad.addColorStop(0.0, `rgba(180, 83, 42, ${(0.84 * fade).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(180, 83, 42, ${(0.52 * fade).toFixed(3)})`);
        grad.addColorStop(1.0, "rgba(180, 83, 42, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const a = (i / 36) * TAU;
          const feather = 1.0 + 0.14 * Math.sin(a * 3 + 0.5) + 0.09 * Math.cos(a * 5 - 1.1) + 0.06 * Math.sin(a * 7 + 2.0);
          const rx = Math.cos(a) * r * feather;
          const ry = Math.sin(a) * r * feather;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // #8 Faint dried cotton-paper watermark ring (lingers smoothly from 45s -> 104s as ink evaporates)
    if (bloom.t >= 45.0 && bloom.t < 104.0) {
      const ringIn = smoothstep(45.0, 56.0, bloom.t);
      const ringOut = 1.0 - smoothstep(69.0, 104.0, bloom.t);
      const ringAlpha = 0.22 * ringIn * ringOut;
      if (ringAlpha > 0.006) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.translate(ix, iy);
        ctx.rotate(0.42);
        ctx.scale(1.24, 0.60);
        ctx.strokeStyle = `rgba(176, 98, 64, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const a = (i / 36) * TAU;
          const feather = 1.0 + 0.12 * Math.sin(a * 3 + 0.5) + 0.08 * Math.cos(a * 5 - 1.1);
          const rx = Math.cos(a) * 12.2 * feather;
          const ry = Math.sin(a) * 12.2 * feather;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Left-wall Typewriter (§2.9 — strictly single-line or explicit authored \n, ZERO mid-word wrap!)
  function rebuildLinePool() {
    if (tw.forced) return;
    const custom = (CFG.custom_lines || "").trim();
    if (custom.length > 0) {
      const split = custom.split("|").map(s => s.trim()).filter(Boolean);
      if (split.length > 0) {
        tw.pool = split;
        tw.lineIdx = 0;
        tw.charCount = 0;
        tw.phase = "typing";
        return;
      }
    }
    if (CFG.typewriter_lang === "zh") {
      tw.pool = DEFAULT_LINES.zh.slice();
    } else if (CFG.typewriter_lang === "en") {
      tw.pool = DEFAULT_LINES.en.slice();
    } else {
      const mixed = [];
      const n = Math.max(DEFAULT_LINES.zh.length, DEFAULT_LINES.en.length);
      for (let i = 0; i < n; i++) {
        if (i < DEFAULT_LINES.en.length) mixed.push(DEFAULT_LINES.en[i]);
        if (i < DEFAULT_LINES.zh.length) mixed.push(DEFAULT_LINES.zh[i]);
      }
      tw.pool = mixed;
    }
    tw.lineIdx = tw.lineIdx % Math.max(1, tw.pool.length);
  }

  function updateTypewriter(dt) {
    if (!CFG.typewriter_enabled || tw.forced || tw.pool.length === 0) return;
    const line = tw.pool[tw.lineIdx];
    tw.timer += dt;
    if (tw.phase === "typing") {
      if (tw.timer >= tw.nextCharDelay) {
        tw.timer = 0;
        tw.charCount++;
        playNibScratch(); // #7 subtle cotton-paper nib scratch
        tw.nextCharDelay = 0.055 + Math.random() * 0.035; // 55-90ms/char jitter
        if (tw.charCount >= line.length) {
          tw.phase = "holding";
          tw.timer = 0;
        }
      }
    } else if (tw.phase === "holding") {
      if (tw.timer >= 30.0) {
        tw.phase = "erasing";
        tw.timer = 0;
      }
    } else if (tw.phase === "erasing") {
      if (tw.timer >= 0.032) {
        tw.timer = 0;
        tw.charCount--;
        if (tw.charCount <= 0) {
          tw.charCount = 0;
          tw.phase = "pause";
          tw.timer = 0;
        }
      }
    } else if (tw.phase === "pause") {
      if (tw.timer >= 8.0) {
        tw.lineIdx = (tw.lineIdx + 1) % tw.pool.length;
        tw.phase = "typing";
        tw.timer = 0;
        tw.nextCharDelay = 0.075;
      }
    }
  }

  function drawTypewriter(tSec, prof, px, py) {
    if (!CFG.typewriter_enabled) return;
    const rawLine = tw.pool[tw.lineIdx] || "";
    const visible = rawLine.slice(0, tw.charCount);
    const tx = GEO.typewriter.x * W + CFG.hud_offset_x + px;
    const ty = GEO.typewriter.y * H + py;
    const isNight = prof.nightGlow > 0.55;
    const isCJK = /[\u4e00-\u9fff]/.test(rawLine);

    ctx.save();
    ctx.font = isCJK
      ? '300 30px "Cormorant Garamond", "STSong", "SimSun", serif'
      : '300 35px "Cormorant Garamond", "Georgia", serif';
    ctx.fillStyle = isNight ? "rgba(218, 214, 232, 0.86)" : "rgba(110, 106, 128, 0.86)";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    // Only break on explicit authored "\n" — never auto-wrap mid-phrase (§2.9)
    const lines = visible.split("\n");
    let caretX = tx;
    let caretY = ty;
    for (let i = 0; i < lines.length; i++) {
      const ly = ty + i * 42;
      ctx.fillText(lines[i], tx, ly);
      if (i === lines.length - 1) {
        caretX = tx + ctx.measureText(lines[i]).width + 4;
        caretY = ly;
      }
    }

    // Claude's signature terracotta caret (#C2643A, 1.06s cycle)
    const caretBlink = (tw.phase === "typing" || tw.phase === "erasing")
      ? 0.92
      : (0.14 + 0.82 * (0.5 + 0.5 * Math.cos((tSec / 1.06) * TAU)));
    if (!CFG.quiet_mode) {
      ctx.fillStyle = `rgba(194, 100, 58, ${caretBlink.toFixed(3)})`;
      ctx.fillRect(caretX, caretY - 16, 2.0, 32);
    }
    ctx.restore();
  }

  // Masthead + centered-top frameless clock (§2.10 — date moved under left masthead & off by default)
  const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  function formatTime(nowDate) {
    let h = SIM_HOURS !== null ? Math.floor(SIM_HOURS) : nowDate.getHours();
    const m = SIM_HOURS !== null ? Math.round((SIM_HOURS - Math.floor(SIM_HOURS)) * 60) % 60 : nowDate.getMinutes();
    if (!CFG.clock_24h) h = (h % 12) || 12;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function formatDateLine(nowDate) {
    const wd = WEEKDAYS[nowDate.getDay()];
    const dd = String(nowDate.getDate()).padStart(2, "0");
    const mo = MONTHS[nowDate.getMonth()];
    const yy = nowDate.getFullYear();
    return `${wd} · ${dd} ${mo} ${yy}`;
  }

  function bakeHudCache(nowDate, prof) {
    const timeStr = formatTime(nowDate);
    const isNight = prof.nightGlow > 0.55;
    const key = `${timeStr}|${isNight ? 1 : 0}|${CFG.show_date ? 1 : 0}|${CFG.hud_offset_x}`;
    if (key === hudCacheKey) return;
    hudCacheKey = key;

    hudCacheCanvas.width = W;
    hudCacheCanvas.height = 240;
    const g = hudCacheCtx;
    g.clearRect(0, 0, W, 240);

    const inkMain = isNight ? "rgba(222, 218, 236, 0.88)" : "rgba(94, 90, 112, 0.88)";
    const inkSub = isNight ? "rgba(196, 192, 214, 0.72)" : "rgba(110, 106, 128, 0.72)";
    const ruleCol = isNight ? "rgba(205, 198, 224, 0.28)" : "rgba(110, 106, 128, 0.30)";

    // 1. Top-left Masthead: O P U S
    const mx = GEO.masthead.x * W + CFG.hud_offset_x;
    const my = GEO.masthead.y * H;
    g.save();
    g.font = '300 66px "Cormorant Garamond", "Georgia", serif';
    g.fillStyle = inkMain;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    const letters = ["O", "P", "U", "S"];
    let cx = mx;
    for (const ch of letters) {
      g.fillText(ch, cx, my);
      cx += g.measureText(ch).width + 20;
    }
    const ruleW = cx - mx - 20;
    g.strokeStyle = ruleCol;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(mx, my + 12);
    g.lineTo(mx + ruleW, my + 12);
    g.stroke();

    // Micro-caption
    g.font = '500 11px "Cormorant Garamond", "Georgia", serif';
    g.fillStyle = inkSub;
    const cap = "THE SCRIPTORIUM · BEFORE THE FIRST WORD";
    let capX = mx;
    for (let i = 0; i < cap.length; i++) {
      g.fillText(cap[i], capX, my + 29);
      capX += g.measureText(cap[i]).width + 2.4;
    }

    // Optional date line cleanly on left calm plaster wall (never touching ceiling threads! §2.10)
    if (CFG.show_date) {
      g.font = '500 11px "Cormorant Garamond", "Georgia", serif';
      g.fillStyle = inkSub;
      const dStr = formatDateLine(nowDate);
      let dx = mx;
      for (let i = 0; i < dStr.length; i++) {
        g.fillText(dStr[i], dx, my + 48);
        dx += g.measureText(dStr[i]).width + 2.4;
      }
    }
    g.restore();

    // 2. Centered-top frameless HH:MM clock (clean, zero date collision under threads!)
    const clkX = GEO.clock.x * W;
    const clkY = GEO.clock.y * H;
    g.save();
    g.font = '300 38px "Cormorant Garamond", "Georgia", serif';
    g.fillStyle = inkMain;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillText(timeStr, clkX, clkY);
    g.restore();
  }

  function drawClockSecondsArc(nowDate, prof, px, py) {
    const sec = nowDate.getSeconds() + nowDate.getMilliseconds() / 1000;
    const clkX = GEO.clock.x * W + px * 0.4;
    const clkY = GEO.clock.y * H + 11 + py * 0.4;
    const isNight = prof.nightGlow > 0.55;
    const baseCol = isNight ? "rgba(210, 206, 228, 0.22)" : "rgba(110, 106, 128, 0.24)";
    const activeCol = "#C2643A";
    const span = 96;
    const x0 = clkX - span / 2;
    const activeIdx = Math.floor(sec);
    for (let i = 0; i < 60; i++) {
      const u = i / 59;
      const dx = x0 + u * span;
      const dy = clkY + Math.sin(u * Math.PI) * 4.0;
      ctx.fillStyle = (i <= activeIdx)
        ? (i === activeIdx ? activeCol : (isNight ? "rgba(218,214,232,0.58)" : "rgba(94,90,112,0.55)"))
        : baseCol;
      const r = (i % 15 === 0) ? 1.3 : 0.85;
      ctx.fillRect(dx - r * 0.5, dy - r * 0.5, r, r);
    }
  }

  // Floor perspective 5-line audio staff (§2.12)
  function floorMap(u, v) {
    const q = GEO.floorStaffQuad;
    const x0 = q[0][0] + (q[1][0] - q[0][0]) * u;
    const y0 = q[0][1] + (q[1][1] - q[0][1]) * u;
    const x1 = q[3][0] + (q[2][0] - q[3][0]) * u;
    const y1 = q[3][1] + (q[2][1] - q[3][1]) * u;
    return [
      (x0 + (x1 - x0) * v) * W,
      (y0 + (y1 - y0) * v) * H
    ];
  }

  function drawFloorAudioStaff(prof, px, py) {
    if (CFG.quiet_mode) return;
    const active = CFG.sys_audio_react && audioLevel > 0.008;
    const isNight = prof.nightGlow > 0.55;
    ctx.save();
    ctx.translate(px, py);
    for (let li = 0; li < 5; li++) {
      const vBase = 0.16 + (li / 4) * 0.68;
      ctx.beginPath();
      let peakEnergy = 0;
      for (let i = 0; i < AUDIO_BANDS; i++) {
        const u = i / (AUDIO_BANDS - 1);
        const env = active ? audioSmooth[i] : 0;
        if (env > peakEnergy) peakEnergy = env;
        const lift = env * 0.14 * Math.sin(u * Math.PI);
        const pt = floorMap(u, vBase - lift);
        if (i === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      const mix = Math.min(1, peakEnergy * 1.9);
      const r = Math.round(lerp(isNight ? 185 : 110, 194, mix));
      const g = Math.round(lerp(isNight ? 180 : 106, 100, mix));
      const b = Math.round(lerp(isNight ? 204 : 128, 58, mix));
      const alpha = active ? Math.min(0.56, 0.18 + peakEnergy * 0.42) : 0.15;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Debug geometry alignment overlay (?debug=1 §6.1)
  function drawDebugOverlay(px, py) {
    ctx.save();
    ctx.translate(px, py);
    ctx.lineWidth = 1.8;

    // Shafts (amber)
    ctx.strokeStyle = "rgba(240, 170, 40, 0.85)";
    for (const poly of GEO.shafts) {
      ctx.beginPath();
      poly.forEach((p, i) => i === 0 ? ctx.moveTo(p[0]*W, p[1]*H) : ctx.lineTo(p[0]*W, p[1]*H));
      ctx.closePath();
      ctx.stroke();
    }

    // Sheet polys & pins (blue / red)
    ctx.strokeStyle = "rgba(50, 150, 240, 0.92)";
    for (const s of GEO.sheets) {
      ctx.beginPath();
      s.poly.forEach((p, i) => i === 0 ? ctx.moveTo(p[0]*W, p[1]*H) : ctx.lineTo(p[0]*W, p[1]*H));
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "#E03020";
      ctx.beginPath();
      ctx.arc(s.pin[0]*W, s.pin[1]*H, 4.5, 0, TAU);
      ctx.fill();
    }

    // Face box (magenta dashed — protected zone)
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "rgba(220, 40, 180, 0.95)";
    const fb = GEO.faceBox;
    ctx.strokeRect(fb[0]*W, fb[1]*H, (fb[2]-fb[0])*W, (fb[3]-fb[1])*H);
    ctx.restore();

    // Falling sheet spawn & landing zones (cyan)
    ctx.strokeStyle = "rgba(30, 185, 210, 0.9)";
    const sp = GEO.fallingSheetSpawn;
    ctx.strokeRect(sp[0]*W, sp[1]*H, (sp[2]-sp[0])*W, (sp[3]-sp[1])*H);
    const ld = GEO.fallingSheetLand;
    ctx.strokeRect(ld[0]*W, ld[1]*H, (ld[2]-ld[0])*W, (ld[3]-ld[1])*H);

    // Floor staff quad (green)
    ctx.strokeStyle = "rgba(70, 195, 110, 0.9)";
    ctx.beginPath();
    GEO.floorStaffQuad.forEach((p, i) => i === 0 ? ctx.moveTo(p[0]*W, p[1]*H) : ctx.lineTo(p[0]*W, p[1]*H));
    ctx.closePath();
    ctx.stroke();

    // Lap paper quad (terracotta)
    ctx.strokeStyle = "rgba(200, 60, 40, 0.92)";
    ctx.beginPath();
    GEO.lapPaperQuad.forEach((p, i) => i === 0 ? ctx.moveTo(p[0]*W, p[1]*H) : ctx.lineTo(p[0]*W, p[1]*H));
    ctx.closePath();
    ctx.stroke();

    // Typewriter zone (violet)
    ctx.strokeStyle = "rgba(130, 90, 220, 0.85)";
    ctx.strokeRect(GEO.typewriter.x * W, GEO.typewriter.y * H - 24, GEO.typewriter.maxWidth * W, 48);

    ctx.restore();
  }

  function resize() {
    const is4k = CFG.render_quality === "4k";
    const is2k = CFG.render_quality === "1440p";
    const dpr = Math.min(window.devicePixelRatio || 1, is4k ? 2.5 : (is2k ? 2 : 1.5));
    const maxW = is4k ? 3840 : (is2k ? 2560 : 1920);
    const maxH = is4k ? 2160 : (is2k ? 1440 : 1080);
    canvas.width = Math.max(640, Math.min(maxW, Math.round(window.innerWidth * dpr)));
    canvas.height = Math.max(360, Math.min(maxH, Math.round(window.innerHeight * dpr)));
    lastShadeBake = -9999;
  }

  function render(now) {
    if (!paused) rafId = requestAnimationFrame(render);
    if (!ready) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    const tSec = (now - startTime) / 1000;
    const nowDate = new Date();
    const prof = getTimeProfile(nowDate);

    // Rigid micro-parallax <= 6px (§2.1)
    const pStr = CFG.mouse_parallax ? (CFG.parallax_strength * MAX_PARALLAX) : 0;
    const targetPX = -mouseNX * pStr;
    const targetPY = -mouseNY * pStr;
    const damp = 1.0 - Math.exp(-dt * 4.5);
    curPX += (targetPX - curPX) * damp;
    curPY += (targetPY - curPY) * damp;

    // Decay live audio smooth bins
    let levelSum = 0;
    for (let i = 0; i < AUDIO_BANDS; i++) {
      audioSmooth[i] *= Math.exp(-dt * 7.5);
      levelSum += audioSmooth[i];
    }
    audioLevel = levelSum / AUDIO_BANDS;

    // Update world events
    updateCloud(dt, prof);
    updateBreeze(dt);
    updateBlink(dt);
    updateAmbientAudio(dt);
    updateInkBloom(dt, nowDate, tSec);
    updateTypewriter(dt);
    bakeHudCache(nowDate, prof);
    mouseVX *= Math.exp(-dt * 8.0);
    mouseVY *= Math.exp(-dt * 8.0);

    // Re-bake low-res shade layer every frame while cloud or breeze is active, else every 250ms
    if (cloud.active || breeze.active || (now - lastShadeBake > 250)) {
      bakeShadeLayer(tSec, prof);
      lastShadeBake = now;
    }

    // Uniform cover-fit + overscan >= maxParallax + 18px (§2)
    const cw = canvas.width, ch = canvas.height;
    const overscan = 1.028;
    const uScale = Math.max(cw / W, ch / H) * overscan;
    const ox = (cw - W * uScale) * 0.5;
    const oy = (ch - H * uScale) * 0.5;

    ctx.setTransform(uScale, 0, 0, uScale, ox, oy);
    ctx.fillStyle = "#F4F2EE";
    ctx.fillRect(-40, -40, W + 80, H + 80);

    // 2.1 Untouched intact 8K-supersampled master plate (drawn whole, rigid <= 6px)
    ctx.drawImage(images.master, curPX, curPY, W, H);

    // #4 Natural Eye Blink (drawn on master before shade multiply so lighting matches 100%!)
    drawBlinkPatch(curPX, curPY);

    // 2.5 In-place C1 hanging-sheet & pooled-hair-tip warps (idle + staggered passing breeze)
    drawInPlaceWarps(tSec, curPX, curPY);

    // 2.2 Passing cloud shadows + 48s ambient breathing + synced sheet shadows (offscreen multiply)
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(shadeCanvas, curPX, curPY, W, H);
    ctx.restore();

    // Subtle warm golden/noon sunlight wash inside shafts (dims when cloud passes)
    const warmA = prof.warmAlpha * (1.0 - 0.72 * cloud.curDim);
    if (warmA > 0.004) {
      ctx.save();
      ctx.fillStyle = `rgba(${prof.warm[0]}, ${prof.warm[1]}, ${prof.warm[2]}, ${warmA.toFixed(3)})`;
      for (const poly of GEO.shafts) {
        ctx.beginPath();
        poly.forEach((p, i) => {
          const x = p[0] * W + curPX;
          const y = p[1] * H + curPY;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 2.12 Floor perspective 5-line audio staff
    drawFloorAudioStaff(prof, curPX, curPY);

    // 2.3 Volumetric flowing skylight beams + 2.4 Fine dust motes (masked BEHIND character via char_mask!)
    drawBehindCharacterLayer(dt, tSec, prof, curPX, curPY);

    // 2.7 Character sunlit hair rim breathing (no character motion!)
    drawHairRim(prof, curPX, curPY);

    // #2 Ink-bottle amber glass caustics + champagne-gold pen nib glint
    drawCausticsAndNibGlint(tSec, prof, curPX, curPY);

    // 2.11 Night warm candle glow pool near ink bottle & lap paper (+ left wall moon wash)
    drawNightCandleGlow(tSec, prof, curPX, curPY);

    // 2.8 Hourly terracotta ink-drop bloom + dried watermark ring on lap paper
    drawInkBloom(curPX, curPY);

    // 2.4 Foreground out-of-focus bokeh dust (2.5x parallax, avoids face box)
    updateAndDrawBokeh(dt, tSec, prof, curPX, curPY);

    // 2.9 Left-wall single-line typewriter with terracotta caret
    drawTypewriter(tSec, prof, curPX, curPY);

    // 2.10 Masthead + centered-top frameless clock (cached) + #8 hourly chime halo + 60-dot seconds arc
    if (clockChime.active) {
      const cu = clockChime.t / clockChime.duration;
      const haloA = Math.sin(cu * Math.PI) * 0.20;
      const clkX = GEO.clock.x * W + curPX * 0.4;
      const clkY = GEO.clock.y * H - 10 + curPY * 0.4;
      ctx.save();
      const cg = ctx.createRadialGradient(clkX, clkY, 4, clkX, clkY, 76);
      cg.addColorStop(0.0, `rgba(255, 232, 198, ${haloA.toFixed(3)})`);
      cg.addColorStop(1.0, "rgba(255, 232, 198, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(clkX, clkY, 76, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.drawImage(hudCacheCanvas, curPX * 0.4, curPY * 0.4, W, 240);
    drawClockSecondsArc(nowDate, prof, curPX, curPY);

    // 2.12 Subtle paper grain + whisper-soft corner vignette
    if (grainPattern) {
      ctx.save();
      ctx.globalAlpha = 0.030;
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    ctx.save();
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.36, W * 0.5, H * 0.5, W * 0.68);
    vig.addColorStop(0.0, "rgba(130, 126, 154, 0)");
    vig.addColorStop(1.0, `rgba(116, 112, 144, ${(0.048 + prof.nightGlow * 0.06).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    if (DEBUG_MODE) drawDebugOverlay(curPX, curPY);
  }

  // Events & preview hotkeys (B = ink bloom, C = passing cloud, W = breeze gust, Q = quiet mode)
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    const newLX = (e.clientX / Math.max(1, window.innerWidth)) * W;
    const newLY = (e.clientY / Math.max(1, window.innerHeight)) * H;
    if (mouseLX > -500) {
      mouseVX = clamp((newLX - mouseLX) * 6, -60, 60);
      mouseVY = clamp((newLY - mouseLY) * 6, -60, 60);
    }
    mouseLX = newLX; mouseLY = newLY;
    mouseNX = nx; mouseNY = ny;
  });
  // #3 Hidden zero-UI left-wall interaction: click typewriter zone -> ink bloom + smooth next quote
  window.addEventListener("click", (e) => {
    ensureAmbientAudio();
    syncBgm();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const nx = e.clientX / Math.max(1, window.innerWidth);
    const ny = e.clientY / Math.max(1, window.innerHeight);
    if (CFG.typewriter_enabled && nx >= 0.04 && nx <= 0.39 && ny >= 0.38 && ny <= 0.56) {
      triggerInkBloom();
      if (!tw.forced && tw.pool.length > 0) {
        tw.phase = "erasing";
        tw.timer = 0;
      }
      playNibScratch();
    }
  });
  window.addEventListener("keydown", (e) => {
    ensureAmbientAudio();
    if (e.key === "b" || e.key === "B") triggerInkBloom();
    if (e.key === "c" || e.key === "C") triggerCloud();
    if (e.key === "w" || e.key === "W") triggerBreeze();
    if (e.key === "q" || e.key === "Q") CFG.quiet_mode = !CFG.quiet_mode;
  });

  // Wallpaper Engine sidebar property listener (§4)
  window.wallpaperPropertyListener = {
    applyUserProperties: function (props) {
      if (props.render_quality) { CFG.render_quality = props.render_quality.value; resize(); }
      if (props.time_of_day) { CFG.time_of_day = props.time_of_day.value; lastShadeBake = -9999; hudCacheKey = ""; }
      if (props.cloud_shadows) CFG.cloud_shadows = !!props.cloud_shadows.value;
      if (props.cloud_frequency) CFG.cloud_frequency = props.cloud_frequency.value;
      if (props.light_beams) CFG.light_beams = Number(props.light_beams.value);
      if (props.bokeh) CFG.bokeh = !!props.bokeh.value;
      if (props.dust_density) CFG.dust_density = Number(props.dust_density.value);
      if (props.mouse_parallax) CFG.mouse_parallax = !!props.mouse_parallax.value;
      if (props.parallax_strength) CFG.parallax_strength = Number(props.parallax_strength.value);
      if (props.typewriter_enabled) CFG.typewriter_enabled = !!props.typewriter_enabled.value;
      if (props.typewriter_lang) { CFG.typewriter_lang = props.typewriter_lang.value; rebuildLinePool(); }
      if (props.custom_lines) { CFG.custom_lines = props.custom_lines.value || ""; rebuildLinePool(); }
      if (props.clock_24h) { CFG.clock_24h = !!props.clock_24h.value; hudCacheKey = ""; }
      if (props.show_date) { CFG.show_date = !!props.show_date.value; hudCacheKey = ""; }
      if (props.hud_offset_x) { CFG.hud_offset_x = Number(props.hud_offset_x.value); hudCacheKey = ""; }
      if (props.sys_audio_react) CFG.sys_audio_react = !!props.sys_audio_react.value;
      if (props.ink_bloom_hourly) CFG.ink_bloom_hourly = !!props.ink_bloom_hourly.value;
      if (props.blink_enabled) CFG.blink_enabled = !!props.blink_enabled.value;
      if (props.ambient_audio) {
        CFG.ambient_audio = !!props.ambient_audio.value;
        if (CFG.ambient_audio) ensureAmbientAudio();
      }
      if (props.bgm_enabled) { CFG.bgm_enabled = !!props.bgm_enabled.value; syncBgm(); }
      if (props.bgm_volume) { CFG.bgm_volume = Number(props.bgm_volume.value); syncBgm(); }
      if (props.quiet_mode) { CFG.quiet_mode = !!props.quiet_mode.value; syncBgm(); }
    },
    setPaused: function (isPaused) {
      paused = !!isPaused;
      syncBgm();
      if (paused) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        lastFrame = performance.now();
        if (!rafId) rafId = requestAnimationFrame(render);
      }
    }
  };

  // Wallpaper Engine live system audio FFT (zero fake sine waves)
  if (typeof window.wallpaperRegisterAudioListener === "function") {
    window.wallpaperRegisterAudioListener(function (audioArray) {
      if (!audioArray || audioArray.length < 64) return;
      const half = Math.min(64, Math.floor(audioArray.length / 2));
      for (let k = 0; k < AUDIO_BANDS; k++) {
        const bin = Math.min(half - 1, Math.floor((k / AUDIO_BANDS) * half));
        const raw = 0.5 * ((audioArray[bin] || 0) + (audioArray[bin + half] || 0));
        const boosted = Math.min(1.0, Math.pow(Math.max(0, raw) * (1.35 + k * 0.028), 0.72));
        audioSmooth[k] = Math.max(audioSmooth[k], boosted);
      }
    });
  }

  // Deterministic QC state controller for Headless Chrome verification (§6)
  window.__qcSetState = function (opts) {
    paused = true;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (opts.timeHours !== undefined) { SIM_HOURS = opts.timeHours; CFG.time_of_day = "auto"; hudCacheKey = ""; }
    if (opts.showDate !== undefined) { CFG.show_date = !!opts.showDate; hudCacheKey = ""; }
    if (opts.parallax) {
      mouseNX = opts.parallax[0]; mouseNY = opts.parallax[1];
      curPX = -mouseNX * CFG.parallax_strength * MAX_PARALLAX;
      curPY = -mouseNY * CFG.parallax_strength * MAX_PARALLAX;
    }
    if (opts.typewriterLine !== undefined) {
      tw.forced = true;
      tw.pool = [opts.typewriterLine];
      tw.lineIdx = 0;
      tw.charCount = opts.charCount !== undefined ? opts.charCount : opts.typewriterLine.length;
      tw.phase = "typing";
    }
    if (opts.bloomT !== undefined) { bloom.active = opts.bloomT > 0; bloom.t = opts.bloomT; }
    if (opts.cloudU !== undefined) {
      if (opts.cloudU < 0) {
        cloud.forced = true; cloud.active = false; cloud.curDim = 0;
      } else {
        cloud.forced = true; cloud.active = true; cloud.duration = 20.0;
        cloud.t = opts.cloudU * cloud.duration;
        cloud.widthFrac = 1.12; cloud.yFrac = 0.42; cloud.peakShaftAlpha = 0.22;
        const cx = lerp(1.50, -0.50, opts.cloudU);
        const dist = Math.abs(cx - 0.62) / (cloud.widthFrac * 0.55);
        cloud.curDim = Math.exp(-dist * dist * 1.8);
      }
    } else {
      cloud.forced = true; cloud.active = false; cloud.curDim = 0;
    }
    if (opts.fallingU !== undefined) {
      if (opts.fallingU < 0) {
        falling.forced = true; falling.active = false; falling.phase = "idle";
      } else {
        falling.forced = true; falling.active = true;
        falling.startX = 0.84; falling.startY = 0.08;
        falling.endX = 0.28; falling.endY = 0.90;
        falling.glideAmp = 54; falling.glidePeriod = 2.6; falling.glidePhase = 0.4;
        falling.flipSpeed = 1.45; falling.flipPhase = 0.2;
        falling.fallDuration = 12.0;
        if (opts.fallingU <= 1.0) {
          falling.phase = "falling";
          falling.t = opts.fallingU * falling.fallDuration;
        } else {
          falling.phase = "resting";
          falling.t = 2.0;
        }
      }
    } else {
      falling.forced = true; falling.active = false; falling.phase = "idle";
    }
    if (opts.audioDemo) {
      for (let k = 0; k < AUDIO_BANDS; k++) audioSmooth[k] = 0.22 + 0.58 * Math.exp(-Math.pow((k - 18) / 8, 2));
      audioLevel = 0.34;
    } else {
      audioSmooth.fill(0);
      audioLevel = 0;
    }
    if (opts.blinkAlpha !== undefined) {
      blink.forced = true;
      blink.alpha = opts.blinkAlpha;
    } else {
      blink.forced = false;
      blink.alpha = 0;
    }
    if (opts.simTimeSec !== undefined) {
      startTime = performance.now() - opts.simTimeSec * 1000;
    }
    lastShadeBake = -9999;
    render(performance.now() + 16);
  };

  // Boot: master.jpg + char_mask.png + hair_rim.png + blink_patch.png (zero cutouts / zero clean plate!)
  Promise.all([
    loadImage("master", "assets/master.jpg"),
    loadImage("char_mask", "assets/char_mask.png"),
    loadImage("hair_rim", "assets/hair_rim.png"),
    loadImage("blink_patch", "assets/blink_patch.png")
  ]).then(() => {
    rebuildLinePool();
    initShaftMask();
    initBeamTextures();
    initGrain();
    initDustSprites();
    initDust();
    resize();
    ready = true;
    syncBgm();
    lastFrame = performance.now();
    rafId = requestAnimationFrame(render);
  }).catch((err) => {
    console.error("Failed to load scriptorium v2 assets:", err);
  });
})();
