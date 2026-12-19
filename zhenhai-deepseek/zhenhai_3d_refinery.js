/**
 * zhenhai_3d_refinery.js (v2.0 — Authentic Modular Sinopec Zhenhai Refining & Chemical CAD Engine)
 * -----------------------------------------------------------------------------------------------
 * Pure-code WebGL2 Procedural 2D Modular Assembly Blueprint -> 3D Wireframe Zhenhai Megacomplex
 * Based on real Sinopec Zhenhai Refining & Chemical (40 MTPA Refining / 2.5 MTPA Ethylene /
 * 18 Process Units / Suanshan 300,000 DWT VLCC Deep-Water Jetty — "Front Port, Back Plant"):
 *
 *   MOD-06: Central Cross-Axis Multi-Lane Pipe Rack Bus (with authentic Omega thermal expansion loops!)
 *           + East China Sea Seawall & Suanshan VLCC Deep-Water Trestle Jetty
 *   MOD-01: CDU / VDU (11 MTPA Atmospheric & Vacuum Distillation — Box Furnaces w/ serpentine coils,
 *           Heat Exchanger Train, Fin-Fan Air Cooler Matrix, 3-Tower Cascade)
 *   MOD-02: FCCU (Catalytic Cracking Heart — Twin Reactor/Regenerator w/ inclined riser & standpipe,
 *           Hero Unit-01 Main Fractionator, Gas Compressor Hall)
 *   MOD-03: ETHYLENE (2.5 MTPA Steam Cracker Core — 10-Unit CPU-like Cracking Furnace Array,
 *           Quench Columns, Cryogenic Demethanizer/Ethylene/Propylene Super-Tower Forest w/ Hero Unit-02)
 *   MOD-04: PDH / AROMATICS (600 KTPA Propane Dehydrogenation & CCR Stacked Reactor + Extraction Columns)
 *   MOD-05: SUANSHAN TANK FARM (Bunded Floating-Roof Crude Tanks w/ radial spiral stairs & manifolds +
 *           4x3 Spherical Pressure LPG Tank Matrix)
 *
 * Aesthetic Redlines:
 *   - ZERO explosions, ZERO harsh flashes, ZERO cheap neon cyan (#00FFFF)
 *   - Dense, museum-grade industrial CAD line clarity in 2D plan view, extruding smoothly
 *     along Z into a breathtaking 3D wireframe Zhenhai skyline in sync with John Stanford - Cymatics!
 */
(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1.0 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }

  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    let xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1,
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  // Vertex stride = 8 floats: [x, y, z0, z1, drawOrder, growOrder, colIdx, baseAlpha]
  //   colIdx: 0 = crisp silver-white primary steel
  //           1 = blueprint architectural steel-blue
  //           2 = industrial safety orange (#E87222) — strictly restrained accents & datum markers
  //           3 = fine subtle sheet grid & secondary partition
  //           4 = Cymatics acoustic resonance ring
  class BlueprintGeometry {
    constructor() {
      this.verts = [];
      this.beacons = []; // [x, y, z1, growOrder, phase, size]
    }

    addSeg(x0, y0, z0a, z1a, x1, y1, z0b, z1b, dO, gO, col, alpha) {
      this.verts.push(
        x0, y0, z0a, z1a, dO, gO, col, alpha,
        x1, y1, z0b, z1b, dO, gO, col, alpha
      );
    }

    addBeacon(x, y, z1, gO, phase, size) {
      this.beacons.push(x, y, z1, gO, phase, size);
    }

    addRect2D(x0, y0, x1, y1, z, dO, gO, col, alpha) {
      this.addSeg(x0, y0, z, z, x1, y0, z, z, dO, gO, col, alpha);
      this.addSeg(x1, y0, z, z, x1, y1, z, z, dO + 0.006, gO, col, alpha);
      this.addSeg(x1, y1, z, z, x0, y1, z, z, dO + 0.012, gO, col, alpha);
      this.addSeg(x0, y1, z, z, x0, y0, z, z, dO + 0.018, gO, col, alpha);
    }

    // Plot boundary dashed/corner-bracketed zone frame for each modular petrochemical unit!
    addModulePlotFrame(x0, y0, x1, y1, dO, isPrimary) {
      const col = isPrimary ? 2 : 1;
      const a = isPrimary ? 0.62 : 0.44;
      // Clean thin perimeter boundary
      this.addRect2D(x0, y0, x1, y1, 0.03, dO, 0.0, 1, 0.34);
      // Heavy architectural corner brackets (unmistakable modular CAD block!)
      const b = 1.6;
      const corners = [
        [x0, y0, 1, 1], [x1, y0, -1, 1],
        [x1, y1, -1, -1], [x0, y1, 1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        this.addSeg(cx, cy, 0.04, 0.04, cx + dx * b, cy, 0.04, 0.04, dO, 0.0, col, a);
        this.addSeg(cx, cy, 0.04, 0.04, cx, cy + dy * b, 0.04, 0.04, dO, 0.0, col, a);
      }
      // Subtle internal CAD sub-grid inside each process unit plot
      const step = 3.0;
      for (let gx = x0 + step; gx < x1 - 0.5; gx += step) {
        this.addSeg(gx, y0, 0.01, 0.01, gx, y1, 0.01, 0.01, dO + 0.01, 0.0, 3, 0.14);
      }
      for (let gy = y0 + step; gy < y1 - 0.5; gy += step) {
        this.addSeg(x0, gy, 0.01, 0.01, x1, gy, 0.01, 0.01, dO + 0.01, 0.0, 3, 0.14);
      }
    }

    addPolyline(pts, z0, z1, dBase, dSpan, gO, col, alpha) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const d = dBase + (i / Math.max(1, n)) * dSpan;
        this.addSeg(pts[i][0], pts[i][1], z0, z1, pts[i + 1][0], pts[i + 1][1], z0, z1, d, gO, col, alpha);
      }
    }

    addRing(cx, cy, r, segs, z0, z1, dO, gO, col, alpha) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        this.addSeg(
          cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z0, z1,
          cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z0, z1,
          dO + (i / segs) * 0.025, gO, col, alpha
        );
      }
    }

    addSteelBox(cx, cy, wx, wy, zBot, zTop, dO, gO, col, alpha, xBrace, roofGrid) {
      const hx = wx * 0.5, hy = wy * 0.5;
      const c = [
        [cx - hx, cy - hy], [cx + hx, cy - hy],
        [cx + hx, cy + hy], [cx - hx, cy + hy],
      ];
      for (let i = 0; i < 4; i++) {
        const p0 = c[i], p1 = c[(i + 1) % 4];
        this.addSeg(p0[0], p0[1], 0, zBot, p1[0], p1[1], 0, zBot, dO, gO, col, alpha * 0.85);
        this.addSeg(p0[0], p0[1], 0, zTop, p1[0], p1[1], 0, zTop, dO + 0.008, gO, col, alpha);
        this.addSeg(p0[0], p0[1], 0, zBot, p0[0], p0[1], 0, zTop, dO + 0.008, gO, col, alpha * 0.9);
        if (xBrace) {
          this.addSeg(p0[0], p0[1], 0, zBot, p1[0], p1[1], 0, zTop, dO + 0.012, gO, col, alpha * 0.42);
          this.addSeg(p1[0], p1[1], 0, zBot, p0[0], p0[1], 0, zTop, dO + 0.012, gO, col, alpha * 0.42);
        }
      }
      if (roofGrid) {
        // Architectural roof truss purlins (makes 2D plan look super technical & dense!)
        const steps = Math.max(2, Math.round(wx / 1.4));
        for (let s = 1; s < steps; s++) {
          const rx = cx - hx + (s / steps) * wx;
          this.addSeg(rx, cy - hy, 0, zTop, rx, cy + hy, 0, zTop, dO + 0.012, gO, col, alpha * 0.48);
        }
        this.addSeg(cx - hx, cy, 0, zTop, cx + hx, cy, 0, zTop, dO + 0.012, gO, col, alpha * 0.45);
      }
    }

    // --------------------------------------------------------------------------
    // REAL PETROCHEMICAL SUB-ASSEMBLIES (High CAD density in 2D AND 3D!)
    // --------------------------------------------------------------------------

    // A) Tubular Cracking / Process Box Furnace (with serpentine radiant coils + stack!)
    addBoxFurnace(cx, cy, wx, wy, height, stackH, dO, gO, alpha) {
      // Main radiant firebox
      this.addSteelBox(cx, cy, wx, wy, 0.4, height, dO, gO, 0, alpha * 0.82, false, false);
      // Narrower convection section atop firebox
      this.addSteelBox(cx, cy, wx * 0.62, wy * 0.78, height, height * 1.42, dO + 0.01, gO + 0.02, 1, alpha * 0.75, false, false);
      // Serpentine tube coils visible in 2D plan & inside firebox!
      const coils = 4;
      const hx = wx * 0.38, hy = wy * 0.36;
      for (let i = 0; i < coils; i++) {
        const py = cy - hy + (i / (coils - 1)) * (hy * 2);
        this.addSeg(cx - hx, py, 0.02, height * 0.55, cx + hx, py, 0.02, height * 0.55, dO + 0.015, gO, 1, alpha * 0.65);
        if (i < coils - 1) {
          const ny = cy - hy + ((i + 1) / (coils - 1)) * (hy * 2);
          const endX = (i % 2 === 0) ? (cx + hx) : (cx - hx);
          this.addSeg(endX, py, 0.02, height * 0.55, endX, ny, 0.02, height * 0.55, dO + 0.015, gO, 1, alpha * 0.65);
        }
      }
      // Flue gas stack atop convection section
      const sr = Math.min(wx, wy) * 0.16;
      this.addRing(cx, cy, sr, 8, 0, height * 1.42, dO + 0.02, gO + 0.04, 0, alpha * 0.8);
      this.addRing(cx, cy, sr * 0.85, 8, 0, stackH, dO + 0.02, gO + 0.05, 0, alpha * 0.9);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        this.addSeg(cx + Math.cos(a) * sr, cy + Math.sin(a) * sr, 0, height * 1.42, cx + Math.cos(a) * sr * 0.85, cy + Math.sin(a) * sr * 0.85, 0, stackH, dO + 0.02, gO + 0.05, 1, alpha * 0.72);
      }
    }

    // B) Shell-and-Tube Heat Exchanger Train (looks like dense SMD chip capacitor bank in 2D!)
    addHeatExchangerBank(x0, y0, count, spacing, len, radius, alongX, dO, gO, alpha) {
      for (let i = 0; i < count; i++) {
        const cx = alongX ? x0 : x0 + i * spacing;
        const cy = alongX ? y0 + i * spacing : y0;
        const dx = alongX ? len * 0.5 : 0;
        const dy = alongX ? 0 : len * 0.5;
        const nx = alongX ? 0 : radius;
        const ny = alongX ? radius : 0;
        const z = radius * 1.6;
        const di = dO + i * 0.008;
        // Cylindrical horizontal shell outline (2 parallel edges + 2 end-bonnets + centerline!)
        this.addSeg(cx - dx - nx, cy - dy - ny, 0.02, z, cx + dx - nx, cy + dy - ny, 0.02, z, di, gO, 0, alpha * 0.78);
        this.addSeg(cx - dx + nx, cy - dy + ny, 0.02, z, cx + dx + nx, cy + dy + ny, 0.02, z, di, gO, 0, alpha * 0.78);
        this.addSeg(cx - dx - nx, cy - dy - ny, 0.02, z, cx - dx + nx, cy - dy + ny, 0.02, z, di, gO, 1, alpha * 0.85);
        this.addSeg(cx + dx - nx, cy + dy - ny, 0.02, z, cx + dx + nx, cy + dy + ny, 0.02, z, di, gO, 1, alpha * 0.85);
        // Centerline + end nozzle pipes
        this.addSeg(cx - dx * 1.25, cy - dy * 1.25, 0.02, z, cx + dx * 1.25, cy + dy * 1.25, 0.02, z, di, gO, 1, alpha * 0.55);
        // Saddle legs down to concrete plinth
        this.addSeg(cx - dx * 0.65, cy - dy * 0.65, 0, 0, cx - dx * 0.65, cy - dy * 0.65, 0, z, di, gO, 1, alpha * 0.6);
        this.addSeg(cx + dx * 0.65, cy + dy * 0.65, 0, 0, cx + dx * 0.65, cy + dy * 0.65, 0, z, di, gO, 1, alpha * 0.6);
      }
    }

    // C) Fin-Fan Air Cooler Matrix (iconic petrochemical top-down fan grid!)
    addAirCoolerMatrix(x0, y0, cols, rows, cellW, cellH, zElev, dO, gO, alpha) {
      const totalW = cols * cellW, totalH = rows * cellH;
      this.addSteelBox(x0 + totalW * 0.5, y0 + totalH * 0.5, totalW, totalH, 0, zElev, dO, gO, 1, alpha * 0.65, false, false);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = x0 + (c + 0.5) * cellW;
          const cy = y0 + (r + 0.5) * cellH;
          const fr = Math.min(cellW, cellH) * 0.36;
          const di = dO + (r * cols + c) * 0.004;
          // Fan shroud circle + 4-blade cross + cell divider
          this.addRing(cx, cy, fr, 12, 0.02, zElev + 0.12, di, gO, 0, alpha * 0.78);
          this.addSeg(cx - fr * 0.85, cy, 0.02, zElev + 0.12, cx + fr * 0.85, cy, 0.02, zElev + 0.12, di, gO, 1, alpha * 0.48);
          this.addSeg(cx, cy - fr * 0.85, 0.02, zElev + 0.12, cx, cy + fr * 0.85, 0.02, zElev + 0.12, di, gO, 1, alpha * 0.48);
        }
      }
    }

    // D) Heavy Distillation / Fractionation Tower (high-density trays, flanged tiers, X-truss, spiral stair)
    addDistillationTower(cx, cy, rBase, height, tierCount, dO, gO, isHero, rng) {
      const segs = isHero ? 16 : 12;
      const mainCol = isHero ? 0 : 1;
      const mainAlpha = isHero ? 0.94 : 0.70;

      // Detailed 2D CAD plinth + concentric nozzle/tray schematic rings + axis crosshair
      const pl = rBase * 2.1;
      this.addRing(cx, cy, rBase * 1.42, segs, 0, 0.02, dO, gO, 1, mainAlpha * 0.72);
      this.addRing(cx, cy, rBase * 0.48, 10, 0, 0.02, dO, gO, 0, mainAlpha * 0.60);
      this.addSeg(cx - pl, cy, 0.01, 0.01, cx + pl, cy, 0.01, 0.01, dO, gO, 1, mainAlpha * 0.52);
      this.addSeg(cx, cy - pl, 0.01, 0.01, cx, cy + pl, 0.01, 0.01, dO, gO, 1, mainAlpha * 0.52);

      // Multi-stage tapered cylindrical shell
      const sections = [
        { f0: 0.0, f1: 0.36, r: rBase },
        { f0: 0.36, f1: 0.72, r: rBase * 0.82 },
        { f0: 0.72, f1: 1.0, r: rBase * 0.62 },
      ];
      for (let s = 0; s < sections.length; s++) {
        const sec = sections[s];
        const zA = height * sec.f0;
        const zB = height * sec.f1;
        this.addRing(cx, cy, sec.r, segs, 0, zA, dO + 0.015, gO, mainCol, mainAlpha * 0.82);
        this.addRing(cx, cy, sec.r, segs, 0, zB, dO + 0.02, gO, mainCol, mainAlpha * 0.96);
        for (let i = 0; i < segs; i += 2) {
          const ang = (i / segs) * Math.PI * 2;
          const px = cx + Math.cos(ang) * sec.r;
          const py = cy + Math.sin(ang) * sec.r;
          this.addSeg(px, py, 0, zA, px, py, 0, zB, dO + 0.018, gO, mainCol, mainAlpha * 0.76);
        }
      }

      // Outer X-braced steel structure gantry + inspection platforms
      const trussW = rBase * 2.55;
      const trussH = height * (isHero ? 0.92 : 0.80);
      const bayH = trussH / tierCount;
      for (let b = 0; b < tierCount; b++) {
        const zb0 = b * bayH, zb1 = (b + 1) * bayH;
        const shrink = b >= tierCount - 2 ? 0.84 : 1.0;
        this.addSteelBox(
          cx, cy, trussW * shrink, trussW * shrink, zb0, zb1,
          dO + 0.015 + b * 0.005, gO + b * 0.014,
          mainCol, mainAlpha * (isHero ? 0.70 : 0.50),
          isHero || (b % 2 === 0), false
        );
        if (isHero || b % 2 === 1) {
          const rPlat = rBase * 1.48 * shrink;
          this.addRing(cx, cy, rPlat, segs, 0, zb1, dO + 0.022, gO + b * 0.014, mainCol, mainAlpha * 0.64);
        }
      }

      if (isHero) {
        // Overhead vapor downcomer pipe + safety-orange elevation caliper line
        const ox = cx + rBase * 1.15, oy = cy - rBase * 0.42;
        this.addSeg(cx, cy, 0, height * 0.96, ox, oy, 0, height * 0.96, dO + 0.03, gO + 0.05, 0, 0.90);
        this.addSeg(ox, oy, 0, height * 0.96, ox, oy, 0, height * 0.14, dO + 0.03, gO + 0.05, 0, 0.82);
        const mx = cx - trussW * 0.56, my = cy - trussW * 0.56;
        this.addSeg(mx, my, 0, height * 0.86, mx, my, 0, height * 1.04, dO + 0.035, gO + 0.06, 2, 0.90);
      }

      const spireTop = height * (isHero ? 1.13 : 1.09);
      this.addSeg(cx, cy, 0, height, cx, cy, 0, spireTop, dO + 0.035, gO + 0.06, 0, mainAlpha);
      this.addBeacon(cx, cy, spireTop, gO + 0.08, rng() * Math.PI * 2, isHero ? 7.8 : 4.8);
      if (isHero) {
        const hr = rBase * 1.15;
        this.addBeacon(cx - hr, cy, height * 0.95, gO + 0.07, 1.2, 5.2);
        this.addBeacon(cx + hr, cy, height * 0.95, gO + 0.07, 2.7, 5.2);
      }
    }

    // E) Authentic FCCU Twin Reactor-Regenerator Converter (iconic inclined catalyst standpipes!)
    addFCCUConverter(cx, cy, dO, gO, rng) {
      // Regenerator (wider lower vessel) at (cx - 2.6, cy + 0.8) & Reactor (taller slender) at (cx + 2.4, cy - 0.8)
      const rx = cx - 2.6, ry = cy + 0.8;
      const sx = cx + 2.4, sy = cy - 0.8;
      this.addDistillationTower(rx, ry, 2.15, 13.5, 4, dO, gO, false, rng);
      this.addDistillationTower(sx, sy, 1.55, 16.8, 5, dO + 0.02, gO + 0.03, false, rng);
      // Iconic diagonal catalyst circulation riser & spent-catalyst standpipe connecting the two vessels!
      this.addSeg(rx, ry, 0.04, 4.2, sx, sy, 0.04, 11.2, dO + 0.03, gO + 0.04, 2, 0.86);
      this.addSeg(rx, ry, 0.04, 5.4, sx, sy, 0.04, 12.2, dO + 0.03, gO + 0.04, 0, 0.82);
      this.addSeg(sx, sy, 0.04, 7.6, rx, ry, 0.04, 10.6, dO + 0.03, gO + 0.04, 0, 0.82);
      // Structural twin-vessel gantry bridge
      this.addSteelBox(cx, cy, 9.6, 5.4, 0, 12.6, dO + 0.025, gO + 0.03, 1, 0.46, true, false);
    }

    // F) Multi-Lane Elevated Pipe Rack WITH authentic petrochemical Omega (Ω) Thermal Expansion Loops!
    addPipeRack(x0, y0, x1, y1, width, height, lanes, dO, gO, alpha, addOmegaLoops) {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;

      for (let tier = 0; tier < 2; tier++) {
        const zt = height * (tier === 0 ? 0.68 : 1.0);
        const cnt = tier === 0 ? lanes : Math.max(3, lanes - 1);
        for (let k = 0; k < cnt; k++) {
          const frac = cnt === 1 ? 0 : (k / (cnt - 1) - 0.5);
          const ox = nx * frac * width * 0.84;
          const oy = ny * frac * width * 0.84;
          const col = (tier === 1 && (k === 0 || k === cnt - 1)) ? 0 : 1;
          this.addSeg(
            x0 + ox, y0 + oy, 0.02, zt,
            x1 + ox, y1 + oy, 0.02, zt,
            dO + k * 0.008, gO, col, alpha * (tier === 1 ? 0.94 : 0.66)
          );
        }
      }

      // Authentic petrochemical Ω-shaped thermal expansion loops sticking cleanly out to one side!
      if (addOmegaLoops && len > 24) {
        const loopFracs = [0.28, 0.72];
        for (const lf of loopFracs) {
          const mx = x0 + dx * lf, my = y0 + dy * lf;
          for (let k = 0; k < 3; k++) {
            const outD = width * 0.55 + 1.3 + k * 0.45;
            const halfW = 1.6 + k * 0.35;
            const pts = [
              [mx - ux * halfW + nx * (width * 0.38), my - uy * halfW + ny * (width * 0.38)],
              [mx - ux * halfW + nx * outD,           my - uy * halfW + ny * outD],
              [mx + ux * halfW + nx * outD,           my + uy * halfW + ny * outD],
              [mx + ux * halfW + nx * (width * 0.38), my + uy * halfW + ny * (width * 0.38)],
            ];
            this.addPolyline(pts, 0.03, height, dO + 0.04, 0.02, gO, k === 1 ? 2 : 0, k === 1 ? 0.78 : alpha * 0.85);
          }
        }
      }

      // Portal H-frame stanchions (gives crisp PCB bus-bar rungs in 2D plan!)
      const bayStep = 2.4;
      const numBays = Math.max(2, Math.round(len / bayStep));
      for (let i = 0; i <= numBays; i++) {
        const t = i / numBays;
        const bx = x0 + dx * t, by = y0 + dy * t;
        const lx = bx - nx * width * 0.52, ly = by - ny * width * 0.52;
        const rx = bx + nx * width * 0.52, ry = by + ny * width * 0.52;
        const di = dO + t * 0.06;
        this.addSeg(lx, ly, 0.02, 0.02, rx, ry, 0.02, 0.02, di, gO, 1, alpha * 0.54);
        this.addSeg(lx, ly, 0, 0, lx, ly, 0, height, di, gO, 1, alpha * 0.74);
        this.addSeg(rx, ry, 0, 0, rx, ry, 0, height, di, gO, 1, alpha * 0.74);
        this.addSeg(lx, ly, 0, height * 0.68, rx, ry, 0, height * 0.68, di, gO, 1, alpha * 0.68);
        this.addSeg(lx, ly, 0, height, rx, ry, 0, height, di, gO, 0, alpha * 0.80);
      }
    }

    // G) Floating-Roof Crude Oil Tank (detailed 2D CAD concentric pontoon, spiral stair & valve manifold!)
    addFloatingRoofTank(cx, cy, radius, height, dO, gO, alpha) {
      const segs = 18;
      // Outer tank wall & inner floating-roof pontoon ring (instant petrochemical CAD readability!)
      this.addRing(cx, cy, radius, segs, 0.02, 0.02, dO, gO, 0, alpha * 0.80);
      this.addRing(cx, cy, radius * 0.84, segs, 0.02, height * 0.90, dO + 0.008, gO, 1, alpha * 0.65);
      this.addRing(cx, cy, radius, segs, 0, height, dO + 0.012, gO, 0, alpha * 0.90);
      this.addRing(cx, cy, radius * 0.22, 8, 0.02, height * 0.92, dO + 0.015, gO, 1, alpha * 0.55);
      // Radial roof ribs + rolling ladder chord + inlet/outlet nozzle stub
      for (let i = 0; i < segs; i += 3) {
        const ang = (i / segs) * Math.PI * 2;
        const px = cx + Math.cos(ang) * radius, py = cy + Math.sin(ang) * radius;
        this.addSeg(px, py, 0, 0, px, py, 0, height, dO + 0.01, gO, 1, alpha * 0.58);
        this.addSeg(px, py, 0.02, height * 0.90, cx, cy, 0.02, height * 0.92, dO + 0.016, gO, 1, alpha * 0.36);
      }
      // Tangent exterior spiral staircase projection + manifold stub
      this.addSeg(cx + radius * 1.08, cy - radius * 0.5, 0.02, 0, cx + radius * 1.08, cy + radius * 0.5, 0.02, height, dO + 0.018, gO, 1, alpha * 0.62);
      this.addSeg(cx, cy - radius, 0.03, 0.3, cx, cy - radius * 1.38, 0.03, 0.3, dO + 0.02, gO, 0, alpha * 0.72);
    }

    // H) Spherical High-Pressure LPG Storage Tank (geodesic meridian + equator legs!)
    addSphericalTank(cx, cy, radius, dO, gO, alpha) {
      const zC = radius * 1.18;
      this.addRing(cx, cy, radius * 1.06, 16, 0.02, 0.02, dO, gO, 1, alpha * 0.62);
      const lats = [-0.66, -0.32, 0.0, 0.34, 0.68];
      for (let li = 0; li < lats.length; li++) {
        const s = lats[li];
        const rL = Math.sqrt(Math.max(0.01, 1 - s * s)) * radius;
        this.addRing(cx, cy, rL, 14, 0.02, zC + s * radius, dO + 0.012, gO, li === 2 ? 0 : 1, alpha * (li === 2 ? 0.92 : 0.62));
      }
      for (let m = 0; m < 4; m++) {
        const phi = (m / 4) * Math.PI;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        for (let k = 0; k < 10; k++) {
          const a0 = (k / 10) * Math.PI * 2, a1 = ((k + 1) / 10) * Math.PI * 2;
          this.addSeg(
            cx + Math.cos(a0) * radius * cp, cy + Math.cos(a0) * radius * sp, 0.02, zC + Math.sin(a0) * radius,
            cx + Math.cos(a1) * radius * cp, cy + Math.cos(a1) * radius * sp, 0.02, zC + Math.sin(a1) * radius,
            dO + 0.018, gO, 1, alpha * 0.56
          );
        }
      }
      for (let leg = 0; leg < 6; leg++) {
        const ang = (leg / 6) * Math.PI * 2;
        const px = cx + Math.cos(ang) * radius * 0.96, py = cy + Math.sin(ang) * radius * 0.96;
        this.addSeg(px, py, 0, 0, px, py, 0, zC, dO + 0.015, gO, 1, alpha * 0.72);
      }
    }

    // I) Suanshan 300,000 DWT Deep-Water Oil Jetty (Trestle Causeway + T-Berth + Loading Arms + VLCC Envelope!)
    addSuanshanJetty(cx, seawallY, dO, gO) {
      const tipY = seawallY - 14.5;
      // Main pipeline trestle causeway extending into the East China Sea
      this.addPipeRack(cx, seawallY, cx, tipY, 2.2, 1.8, 4, dO, gO, 0.80, false);
      // T-head loading platform deck
      this.addSteelBox(cx, tipY - 1.2, 14.0, 2.8, 0.4, 1.8, dO + 0.03, gO, 0, 0.85, false, true);
      // 4 articulated marine oil loading arms atop loading platform
      for (let i = -1.5; i <= 1.5; i += 1.0) {
        const ax = cx + i * 2.2;
        this.addSeg(ax, tipY - 1.2, 0.04, 1.8, ax, tipY - 2.6, 0.04, 4.4, dO + 0.04, gO + 0.04, 2, 0.86);
        this.addSeg(ax, tipY - 2.6, 0.04, 4.4, ax, tipY - 3.8, 0.04, 2.2, dO + 0.04, gO + 0.04, 0, 0.80);
      }
      // Outer mooring dolphins flanking the T-head berth
      for (const off of [-13.0, -9.2, 9.2, 13.0]) {
        this.addSteelBox(cx + off, tipY - 1.0, 1.8, 1.8, 0, 1.6, dO + 0.04, gO, 1, 0.72, false, false);
        this.addSeg(cx + (off < 0 ? -7.0 : 7.0), tipY - 1.0, 0.03, 1.4, cx + off, tipY - 1.0, 0.03, 1.4, dO + 0.04, gO, 1, 0.52);
      }
      // Subtle 300,000 DWT VLCC tanker hull blueprint envelope docked at berth (pure engineering CAD elegance!)
      const vy = tipY - 5.2;
      const hull = [
        [cx - 12.5, vy - 2.2], [cx + 9.5, vy - 2.2], [cx + 14.0, vy],
        [cx + 9.5, vy + 2.2], [cx - 12.5, vy + 2.2], [cx - 13.8, vy + 1.2],
        [cx - 13.8, vy - 1.2], [cx - 12.5, vy - 2.2],
      ];
      this.addPolyline(hull, 0.03, 0.03, dO + 0.05, 0.03, 0.0, 2, 0.56);
    }

    addGroundPcbTrace(pts, dO, col, alpha) {
      this.addPolyline(pts, 0.02, 0.03, dO, 0.04, 0.0, col, alpha);
      const p0 = pts[0], p1 = pts[pts.length - 1];
      this.addRing(p0[0], p0[1], 0.42, 10, 0.02, 0.03, dO, 0.0, col, alpha * 1.15);
      this.addRing(p1[0], p1[1], 0.42, 10, 0.02, 0.03, dO + 0.04, 0.0, col, alpha * 1.15);
    }
  }

  // ============================================================================
  // ASSEMBLE THE AUTHENTIC 6-MODULE SINOPEC ZHENHAI PETROCHEMICAL MASTERPLAN
  // Staggered drawOrder (0.02 -> 0.96) matches John Stanford - Cymatics 2D assembly:
  //   0.00 - 0.14 : Coordinate Datum, East China Sea Seawall & Suanshan VLCC Jetty (MOD-06)
  //   0.14 - 0.28 : Central Cross-Axis Multi-Lane Pipe Rack Bus w/ Omega Loops (MOD-06)
  //   0.28 - 0.44 : MOD-01 CDU / VDU Atmospheric & Vacuum Distillation Complex (West-Center)
  //   0.44 - 0.58 : MOD-02 FCCU Catalytic Cracking Core + Hero Unit-01 Main Column (Center)
  //   0.58 - 0.74 : MOD-03 2.5 MTPA Ethylene Cracking Furnace Array + Hero Unit-02 (East-Center)
  //   0.74 - 0.85 : MOD-04 PDH 600KT & Aromatics / CCR New Materials Zone (North)
  //   0.85 - 0.96 : MOD-05 Suanshan Bunded Crude Tank Farm & 4x3 Spherical LPG Matrix (Flanks)
  // ============================================================================
  function buildZhenhaiPetrochemicalCity() {
    const geom = new BlueprintGeometry();
    const rng = mulberry32(20261219);

    // ---- BASE SHEET GRID & CYMATICS HARMONIC RESONANCE FIELD (drawOrder 0.01..0.10) ----
    const gridSpanX = 64, gridSpanY = 48;
    for (let x = -gridSpanX; x <= gridSpanX; x += 4) {
      const major = (x % 16 === 0);
      geom.addSeg(x, -gridSpanY, 0, 0, x, gridSpanY, 0, 0, 0.01 + (Math.abs(x) / gridSpanX) * 0.07, 0.0, major ? 1 : 3, major ? 0.30 : 0.14);
    }
    for (let y = -gridSpanY; y <= gridSpanY; y += 4) {
      const major = (y % 16 === 0);
      geom.addSeg(-gridSpanX, y, 0, 0, gridSpanX, y, 0, 0, 0.01 + (Math.abs(y) / gridSpanY) * 0.07, 0.0, major ? 1 : 3, major ? 0.30 : 0.14);
    }

    // Subtle Cymatics concentric harmonic arcs centered on Hero Unit-01 process heart
    const cymRadii = [7.5, 15.0, 24.0, 34.0];
    for (let i = 0; i < cymRadii.length; i++) {
      geom.addRing(6, 0, cymRadii[i], 72, 0.01, 0.015, 0.04 + i * 0.025, 0.0, 4, 0.32 - i * 0.04);
    }

    // ---- MOD-06A: EAST CHINA SEA COASTAL SEAWALL & SUANSHAN 300K DWT JETTY (drawOrder 0.08..0.16) ----
    const seawallY = -19.5;
    geom.addSeg(-62, seawallY, 0.04, 0.06, 62, seawallY, 0.04, 0.06, 0.08, 0.0, 0, 0.82);
    geom.addSeg(-62, seawallY - 1.5, 0.03, 0.04, 62, seawallY - 1.5, 0.03, 0.04, 0.09, 0.0, 1, 0.50);
    for (let sy = seawallY - 5.0; sy >= -44; sy -= 4.5) {
      geom.addSeg(-62, sy, 0.01, 0.01, 62, sy, 0.01, 0.01, 0.10, 0.0, 3, 0.18);
    }
    for (let bx = -52; bx <= 52; bx += 8) {
      geom.addRing(bx, seawallY - 0.75, 0.48, 8, 0.04, 0.06, 0.10, 0.0, bx === -12 ? 2 : 0, bx === -12 ? 0.92 : 0.55);
    }
    // Real Suanshan Deep-Water VLCC Jetty protruding south into the East China Sea!
    geom.addSuanshanJetty(-6.0, seawallY, 0.10, 0.04);

    // ---- MOD-06B: CENTRAL CROSS-AXIS MULTI-LANE PIPE RACK BUS & EARTH-PCB TRACES (drawOrder 0.15..0.28) ----
    // Primary East-West 5-lane arterial pipe rack (with real petrochemical Omega thermal expansion loops!)
    geom.addPipeRack(-50, -3.5, 52, -3.5, 3.8, 4.0, 5, 0.15, 0.05, 0.88, true);
    geom.addPipeRack(-50, 15.5, 50, 15.5, 3.2, 3.5, 4, 0.20, 0.09, 0.72, true);
    // Primary North-South arterial spines forming the silicon-wafer circuit grid!
    geom.addPipeRack(-16.5, seawallY + 1, -16.5, 38, 3.2, 3.6, 4, 0.17, 0.07, 0.78, false);
    geom.addPipeRack(12.2, seawallY + 1, 12.2, 38, 3.6, 4.0, 5, 0.16, 0.06, 0.88, false);
    geom.addPipeRack(33.5, seawallY + 1, 33.5, 36, 2.8, 3.2, 4, 0.22, 0.12, 0.68, false);
    geom.addPipeRack(-34.5, seawallY + 1, -34.5, 34, 2.6, 3.0, 4, 0.23, 0.13, 0.64, false);
    // Iconic diagonal process bridge sweeping from foreground seawall toward Hero Unit-01!
    geom.addPipeRack(-13.2, -13.5, 8.2, -3.2, 3.0, 4.0, 4, 0.24, 0.08, 0.92, false);

    // Ground 45-degree Earth-PCB signal & feed conduits interlinking all 6 modules!
    const pcbRoutes = [
      [[-44, -12], [-22, -12], [-15, -5], [6, -5], [13, 2], [46, 2]],
      [[-38, -16.5], [-10, -16.5], [-4, -10.5], [22, -10.5], [30, -2.5], [50, -2.5]],
      [[-34, 12.5], [-10, 12.5], [-2, 20.5], [26, 20.5], [36, 10.5], [50, 10.5]],
      [[9.2, seawallY + 0.5], [9.2, -3.5], [15.5, 2.8], [15.5, 32]],
      [[-6.0, seawallY + 0.5], [-6.0, -7.0], [-14.0, 1.0], [-14.0, 32]],
    ];
    for (let i = 0; i < pcbRoutes.length; i++) {
      const accent = (i === 0 || i === 3);
      geom.addGroundPcbTrace(pcbRoutes[i], 0.18 + i * 0.02, accent ? 2 : 0, accent ? 0.76 : 0.46);
    }

    // ---- MOD-01: CDU / VDU ATMOSPHERIC & VACUUM DISTILLATION (West-Center: x=-32..-19, y=-17..13, dO=0.28..0.44) ----
    geom.addModulePlotFrame(-32.2, -17.2, -18.8, 13.2, 0.28, false);
    // 3-Tower Cascade (Pre-flash + Atmospheric + Wide Vacuum Column)
    geom.addDistillationTower(-22.5, 7.2, 1.50, 17.5, 5, 0.30, 0.20, false, rng);
    geom.addDistillationTower(-28.0, 7.0, 1.75, 15.2, 4, 0.33, 0.23, false, rng);
    geom.addDistillationTower(-24.8, 1.8, 1.15, 13.0, 4, 0.35, 0.25, false, rng);
    // Twin Box Fired Heaters with serpentine coils
    geom.addBoxFurnace(-29.2, -9.2, 4.2, 3.0, 3.6, 11.5, 0.36, 0.14, 0.85);
    geom.addBoxFurnace(-29.2, -14.0, 4.2, 3.0, 3.6, 11.5, 0.38, 0.16, 0.85);
    // Dense 8-Unit Shell-and-Tube Heat Exchanger Train
    geom.addHeatExchangerBank(-23.2, -15.4, 7, 1.45, 4.0, 0.42, true, 0.39, 0.12, 0.86);
    // 2x4 Fin-Fan Air Cooler Matrix along north side of CDU
    geom.addAirCoolerMatrix(-31.2, 10.2, 4, 1, 2.8, 2.4, 3.8, 0.41, 0.15, 0.84);

    // ---- MOD-02: FCCU CATALYTIC CRACKING HEART + HERO UNIT-01 (Center: x=-14..10, y=-17..13, dO=0.44..0.58) ----
    geom.addModulePlotFrame(-14.2, -17.2, 10.2, 13.2, 0.44, true);
    // HERO UNIT-01: Iconic Main Cracking Fractionator (aligned to 4K Master Apex x~70%!)
    geom.addDistillationTower(9.2, -1.2, 1.98, 23.0, 7, 0.45, 0.18, true, rng);
    // Authentic Twin Reactor/Regenerator FCCU Converter with inclined catalyst riser & standpipe!
    geom.addFCCUConverter(-5.5, 5.2, 0.48, 0.22, rng);
    // Absorption / Stabilization 3-Column Stripper Row
    geom.addDistillationTower(3.2, 6.2, 1.25, 15.6, 5, 0.51, 0.26, false, rng);
    geom.addDistillationTower(3.2, 10.6, 1.05, 13.8, 4, 0.52, 0.28, false, rng);
    geom.addDistillationTower(-0.4, 10.6, 0.95, 12.6, 4, 0.53, 0.29, false, rng);
    // Wet Gas Compressor Hall (with roof truss grid) + Heat Exchanger train + Air Cooler bank
    geom.addSteelBox(-8.5, -9.8, 7.6, 4.4, 0, 4.6, 0.53, 0.14, 0, 0.72, true, true);
    geom.addHeatExchangerBank(1.5, -15.2, 6, 1.35, 3.8, 0.40, true, 0.55, 0.15, 0.86);
    geom.addAirCoolerMatrix(-12.8, -15.8, 3, 2, 2.4, 2.0, 3.6, 0.56, 0.16, 0.82);

    // ---- MOD-03: 2.5 MTPA ETHYLENE STEAM CRACKER CORE + HERO UNIT-02 (East-Center: x=14.5..31.5, y=-17..13, dO=0.58..0.74) ----
    geom.addModulePlotFrame(14.6, -17.2, 31.4, 13.2, 0.58, true);
    // HERO UNIT-02: Towering Cryogenic Ethylene Super-Fractionator (aligned to 4K Master Secondary Apex x~81%!)
    geom.addDistillationTower(19.6, 5.2, 1.48, 16.6, 5, 0.59, 0.24, true, rng);
    // CPU-like 10-Unit Cracking Furnace Array (2 rows x 5 furnaces — iconic Earth Integrated Circuit!)
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        const fx = 16.6 + col * 3.1;
        const fy = -14.8 + row * 4.8;
        geom.addBoxFurnace(fx, fy, 2.35, 3.3, 3.5, 10.2, 0.61 + (row * 5 + col) * 0.008, 0.14 + col * 0.02, 0.84);
      }
    }
    // Cryogenic Separation Column Forest (Demethanizer, Deethanizer, Propylene, Quench Oil/Water)
    geom.addDistillationTower(25.2, 4.5, 1.32, 19.2, 6, 0.68, 0.28, false, rng);
    geom.addDistillationTower(28.8, 9.6, 1.15, 16.0, 5, 0.70, 0.31, false, rng);
    geom.addDistillationTower(23.5, 10.2, 1.10, 14.8, 4, 0.71, 0.33, false, rng);
    // Cracked Gas Compressor Turbine Hall + Air Coolers
    geom.addSteelBox(17.8, 10.4, 5.0, 4.0, 0, 4.4, 0.72, 0.16, 0, 0.68, true, true);
    geom.addAirCoolerMatrix(25.0, -1.6, 3, 2, 1.9, 1.8, 3.5, 0.73, 0.17, 0.80);

    // ---- MOD-04: PDH 600KT & AROMATICS / CCR NEW MATERIALS ZONE (North: x=-32..31, y=18..35, dO=0.74..0.85) ----
    geom.addModulePlotFrame(-32.2, 17.8, 10.2, 34.5, 0.74, false);
    geom.addModulePlotFrame(14.6, 17.8, 31.4, 34.5, 0.76, false);
    // CCR 4-Stage Stacked Reformer Tower + Aromatics Extraction Twin Columns + PDH Reactors
    const northTowers = [
      [-26.5, 24.5, 1.35, 16.5, 5], [-19.5, 23.0, 1.25, 15.2, 4],
      [-10.5, 22.0, 0.82, 20.4, 4], // High Flare / Vent Stack
      [-4.0, 24.5, 1.45, 18.2, 5],  [4.5, 23.5, 1.50, 19.0, 5],
      [18.0, 24.5, 1.35, 16.8, 5],  [25.5, 22.0, 1.25, 15.5, 4],
      [22.5, 11.5, 0.70, 21.0, 4],  // Tall Ethylene Flare Stack
    ];
    for (let i = 0; i < northTowers.length; i++) {
      const [tx, ty, tr, th, tiers] = northTowers[i];
      geom.addDistillationTower(tx, ty, tr, th, tiers, 0.76 + i * 0.01, 0.28 + i * 0.03, false, rng);
    }
    // PDH Reactor Quartet + Central Control Building + Exchanger Arrays
    geom.addSteelBox(-8.0, 29.8, 8.2, 4.4, 0, 4.6, 0.79, 0.18, 1, 0.58, true, true);
    geom.addSteelBox(21.5, 29.8, 7.6, 4.2, 0, 4.4, 0.80, 0.19, 1, 0.58, true, true);
    geom.addHeatExchangerBank(-29.0, 30.2, 6, 1.5, 3.6, 0.38, false, 0.81, 0.16, 0.74);
    geom.addAirCoolerMatrix(-0.5, 29.5, 4, 2, 2.2, 1.8, 3.4, 0.82, 0.17, 0.76);

    // ---- MOD-05: SUANSHAN BUNDED CRUDE TANK FARM & 4x3 SPHERICAL LPG MATRIX (Flanks, dO=0.85..0.96) ----
    // East Flank: Bunded Spherical Pressure LPG Tank Matrix (4 cols x 3 rows!)
    geom.addModulePlotFrame(36.0, -17.2, 54.0, 13.2, 0.85, false);
    // Internal containment bund divider wall
    geom.addSeg(36.0, -2.0, 0.03, 0.65, 54.0, -2.0, 0.03, 0.65, 0.86, 0.08, 1, 0.55);
    const spX = [39.0, 43.8, 48.6, 52.6];
    const spY = [-14.2, -8.8, 3.2, 8.8];
    let spIdx = 0;
    for (let r = 0; r < spY.length; r++) {
      for (let c = 0; c < 3; c++) {
        geom.addSphericalTank(spX[c] + 1.2, spY[r], 1.92, 0.86 + spIdx * 0.006, 0.12 + spIdx * 0.02, 0.64);
        spIdx++;
      }
    }

    // West Flank & North-East Flank: Bunded External Floating-Roof Crude Oil Tank Farm!
    geom.addModulePlotFrame(-54.0, -17.2, -37.0, 34.5, 0.87, false);
    // Bund walls separating pairs of giant floating-roof crude tanks
    for (const by of [-3.5, 11.5, 23.0]) {
      geom.addSeg(-54.0, by, 0.03, 0.7, -37.0, by, 0.03, 0.7, 0.88, 0.08, 1, 0.56);
    }
    const westTanks = [
      [-49.5, -11.5, 3.1, 3.8], [-41.8, -11.5, 3.1, 3.8],
      [-49.5, 3.8, 3.1, 3.8],   [-41.8, 3.8, 3.1, 3.8],
      [-49.5, 17.2, 3.0, 3.8],  [-41.8, 17.2, 3.0, 3.8],
      [-49.5, 28.8, 3.0, 3.8],  [-41.8, 28.8, 3.0, 3.8],
    ];
    for (let i = 0; i < westTanks.length; i++) {
      const [cx, cy, cr, ch] = westTanks[i];
      geom.addFloatingRoofTank(cx, cy, cr, ch, 0.88 + i * 0.008, 0.10 + i * 0.02, 0.66);
    }

    // North-East Finished Product Storage Tanks
    geom.addModulePlotFrame(36.0, 17.8, 54.0, 34.5, 0.90, false);
    const neTanks = [
      [40.5, 22.5, 2.8, 3.6], [48.5, 22.5, 2.8, 3.6],
      [40.5, 30.0, 2.8, 3.6], [48.5, 30.0, 2.8, 3.6],
    ];
    for (let i = 0; i < neTanks.length; i++) {
      const [cx, cy, cr, ch] = neTanks[i];
      geom.addFloatingRoofTank(cx, cy, cr, ch, 0.91 + i * 0.01, 0.12 + i * 0.02, 0.64);
    }

    return {
      lineData: new Float32Array(geom.verts),
      lineVertexCount: geom.verts.length / 8,
      beaconData: new Float32Array(geom.beacons),
      beaconCount: geom.beacons.length / 6,
    };
  }

  // ============================================================================
  // WebGL2 Renderer Class
  // ============================================================================
  class Zhenhai3DBlueprintRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
      });
      if (!gl) throw new Error('WebGL2 context unavailable');
      this.gl = gl;
      this.scene = buildZhenhaiPetrochemicalCity();
      this._initPrograms();
      this._initBuffers();
    }

    _compile(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error('GLSL compile error: ' + gl.getShaderInfoLog(sh));
      }
      return sh;
    }

    _link(vsSrc, fsSrc) {
      const gl = this.gl;
      const prog = gl.createProgram();
      gl.attachShader(prog, this._compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(prog, this._compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error('GLSL link error: ' + gl.getProgramInfoLog(prog));
      }
      return prog;
    }

    _initPrograms() {
      const vsLine = `#version 300 es
        precision highp float;
        layout(location = 0) in vec2 aXY;
        layout(location = 1) in vec2 aZ01;
        layout(location = 2) in vec2 aTiming;
        layout(location = 3) in vec2 aStyle;

        uniform mat4 uMVP;
        uniform vec3 uCamPos;
        uniform float uCamRefDist;
        uniform float uDrawProg;
        uniform float uGrowProg;
        uniform float uAudioMid;
        uniform float uAudioBass;
        uniform float uTime;

        out vec4 vColor;

        float easeOutCubic(float t) {
          float u = 1.0 - clamp(t, 0.0, 1.0);
          return 1.0 - u * u * u;
        }

        void main() {
          float gLocal = easeOutCubic((uGrowProg - aTiming.y * 0.55) / 0.42);
          float z = mix(aZ01.x, aZ01.y, gLocal);

          vec2 xy = aXY;
          if (aStyle.x > 3.5) {
            float rad = length(xy - vec2(6.0, 0.0));
            float wave = sin(rad * 0.42 - uTime * 2.0) * (0.10 + uAudioMid * 0.42);
            xy += normalize(xy - vec2(6.0, 0.0) + vec2(0.0001)) * wave;
          }

          vec3 worldPos = vec3(xy.x, xy.y, z);
          gl_Position = uMVP * vec4(worldPos, 1.0);

          // Progressive modular blueprint drafting (gentle rise, subtle active-edge highlight, ZERO flash!)
          float reveal = smoothstep(aTiming.x - 0.025, aTiming.x + 0.055, uDrawProg);
          float freshEdge = smoothstep(aTiming.x - 0.01, aTiming.x + 0.02, uDrawProg)
                          * (1.0 - smoothstep(aTiming.x + 0.03, aTiming.x + 0.12, uDrawProg));

          // Relative atmospheric depth fog (100% crisp across entire 2D masterplan!)
          float dist = length(worldPos - uCamPos);
          float relDist = max(0.0, dist - uCamRefDist * 0.88);
          float fog = clamp(1.0 - relDist / 92.0, 0.24, 1.0);

          vec3 col = vec3(0.86, 0.92, 0.98);      // 0: Cold metal-halide silver white
          if (aStyle.x > 0.5 && aStyle.x < 1.5) {
            col = vec3(0.62, 0.77, 0.91);         // 1: Blueprint architectural steel-blue
          } else if (aStyle.x >= 1.5 && aStyle.x < 2.5) {
            col = vec3(0.92, 0.47, 0.15);         // 2: Industrial safety orange (#E87222)
          } else if (aStyle.x >= 2.5 && aStyle.x < 3.5) {
            col = vec3(0.42, 0.56, 0.72);         // 3: Subtle sheet grid
          } else if (aStyle.x >= 3.5) {
            col = vec3(0.72, 0.85, 0.97);         // 4: Cymatics harmonic ring
          }
          // Subtle warm-silver lift right as a module is being drafted onto the sheet
          col = mix(col, vec3(0.95, 0.97, 1.0), freshEdge * 0.30);

          float heightLift = 1.0 + clamp(z / 22.0, 0.0, 1.0) * 0.26;
          float musicBreath = 1.0 + uAudioBass * 0.10 + (aStyle.x > 3.5 ? uAudioMid * 0.32 : 0.0);

          float alpha = aStyle.y * reveal * fog * heightLift * musicBreath * (1.0 + freshEdge * 0.28);
          vColor = vec4(col, clamp(alpha, 0.0, 0.95));
        }
      `;

      const fsLine = `#version 300 es
        precision highp float;
        in vec4 vColor;
        uniform float uMasterOpacity;
        out vec4 outColor;
        void main() {
          float a = vColor.a * uMasterOpacity;
          if (a < 0.004) discard;
          outColor = vec4(vColor.rgb, a);
        }
      `;

      const vsBeacon = `#version 300 es
        precision highp float;
        layout(location = 0) in vec3 aXYZ;
        layout(location = 1) in vec3 aMeta;

        uniform mat4 uMVP;
        uniform float uGrowProg;
        uniform float uTime;
        uniform float uDpr;

        out float vPulse;

        float easeOutCubic(float t) {
          float u = 1.0 - clamp(t, 0.0, 1.0);
          return 1.0 - u * u * u;
        }

        void main() {
          float gLocal = easeOutCubic((uGrowProg - aMeta.x * 0.55) / 0.42);
          vec3 pos = vec3(aXYZ.x, aXYZ.y, aXYZ.z * gLocal);
          gl_Position = uMVP * vec4(pos, 1.0);
          float pulse = 0.52 + 0.48 * sin(uTime * 2.0 + aMeta.y);
          vPulse = pulse * smoothstep(0.65, 1.0, gLocal);
          gl_PointSize = aMeta.z * uDpr * (0.85 + 0.22 * pulse);
        }
      `;

      const fsBeacon = `#version 300 es
        precision highp float;
        in float vPulse;
        uniform float uMasterOpacity;
        out vec4 outColor;
        void main() {
          vec2 uv = gl_PointCoord * 2.0 - 1.0;
          float r2 = dot(uv, uv);
          if (r2 > 1.0) discard;
          float core = exp(-r2 * 5.2);
          float halo = exp(-r2 * 1.8) * 0.35;
          vec3 col = mix(vec3(0.88, 0.24, 0.18), vec3(1.0, 0.62, 0.48), core);
          float a = (core + halo) * vPulse * uMasterOpacity;
          outColor = vec4(col, clamp(a, 0.0, 0.92));
        }
      `;

      this.progLine = this._link(vsLine, fsLine);
      this.progBeacon = this._link(vsBeacon, fsBeacon);
    }

    _initBuffers() {
      const gl = this.gl;
      this.lineVao = gl.createVertexArray();
      gl.bindVertexArray(this.lineVao);
      const lb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, lb);
      gl.bufferData(gl.ARRAY_BUFFER, this.scene.lineData, gl.STATIC_DRAW);
      const stride = 8 * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 8);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 16);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 2, gl.FLOAT, false, stride, 24);

      this.beaconVao = gl.createVertexArray();
      gl.bindVertexArray(this.beaconVao);
      const bb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bb);
      gl.bufferData(gl.ARRAY_BUFFER, this.scene.beaconData, gl.STATIC_DRAW);
      const bStride = 6 * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, bStride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, bStride, 12);
      gl.bindVertexArray(null);
    }

    render(params) {
      const gl = this.gl;
      const w = this.canvas.width, h = this.canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (params.masterOpacity <= 0.002) return;

      const aspect = w / Math.max(1, h);
      const proj = mat4Perspective(params.fovDeg * Math.PI / 180, aspect, 0.5, 360.0);
      const view = mat4LookAt(params.camEye, params.camTarget, params.camUp || [0, 0, 1]);
      const mvp = mat4Mul(proj, view);
      const camRefDist = Math.hypot(
        params.camEye[0] - params.camTarget[0],
        params.camEye[1] - params.camTarget[1],
        params.camEye[2] - params.camTarget[2]
      );

      gl.enable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(this.progLine);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progLine, 'uMVP'), false, mvp);
      gl.uniform3fv(gl.getUniformLocation(this.progLine, 'uCamPos'), new Float32Array(params.camEye));
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uCamRefDist'), camRefDist);
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uDrawProg'), params.drawProg);
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uGrowProg'), params.growProg);
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uAudioMid'), params.audioMid || 0);
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uAudioBass'), params.audioBass || 0);
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uTime'), params.time || 0);
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uMasterOpacity'), params.masterOpacity);

      gl.bindVertexArray(this.lineVao);
      gl.drawArrays(gl.LINES, 0, this.scene.lineVertexCount);

      if (params.growProg > 0.25) {
        gl.useProgram(this.progBeacon);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.progBeacon, 'uMVP'), false, mvp);
        gl.uniform1f(gl.getUniformLocation(this.progBeacon, 'uGrowProg'), params.growProg);
        gl.uniform1f(gl.getUniformLocation(this.progBeacon, 'uTime'), params.time || 0);
        gl.uniform1f(gl.getUniformLocation(this.progBeacon, 'uDpr'), Math.max(1.0, w / 1920.0));
        gl.uniform1f(gl.getUniformLocation(this.progBeacon, 'uMasterOpacity'), params.masterOpacity);
        gl.bindVertexArray(this.beaconVao);
        gl.drawArrays(gl.POINTS, 0, this.scene.beaconCount);
      }
      gl.bindVertexArray(null);
    }

    // Helper: project a 3D world point (x, y, z) -> logical 3840x2160 screen coordinates!
    // Allows Canvas2D engineering callouts to track real 2D/3D modular units with pixel accuracy!
    projectPoint4K(worldPt, params) {
      const aspect = this.canvas.width / Math.max(1, this.canvas.height);
      const proj = mat4Perspective(params.fovDeg * Math.PI / 180, aspect, 0.5, 360.0);
      const view = mat4LookAt(params.camEye, params.camTarget, params.camUp || [0, 0, 1]);
      const m = mat4Mul(proj, view);
      const x = worldPt[0], y = worldPt[1], z = worldPt[2];
      const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
      const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
      const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (cw <= 0.001) return null;
      const ndcX = cx / cw;
      const ndcY = cy / cw;
      return [(ndcX * 0.5 + 0.5) * 3840, (0.5 - ndcY * 0.5) * 2160];
    }
  }

  global.Zhenhai3DBlueprintRenderer = Zhenhai3DBlueprintRenderer;
})(window);
