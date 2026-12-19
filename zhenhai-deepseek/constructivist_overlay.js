/**
 * constructivist_overlay.js
 * -----------------------------------------------------------------------------
 * Pure-code Vector Constructivist Typography, Blueprint Drafting HUD,
 * Behind-Tower Depth Occlusion Compositor (Layouts A / B / C / None),
 * Subtle Aviation Beacons & Mega Project // 01 End Card.
 *
 * All coordinates are authored on an exact 3840 x 2160 logical 4K grid
 * and scale losslessly to any viewport resolution.
 */
(function (global) {
  'use strict';

  const MAIN_APEX = [2668, 198];
  const SEC_APEX = [3105, 576];

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function drawTracked(ctx, text, x, y, tracking, align) {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let cx = x;
    if (align === 'right') cx -= totalW;
    else if (align === 'center') cx -= totalW * 0.5;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cx, y);
      cx += widths[i] + tracking;
    }
    return totalW;
  }

  function drawPcbTrace(ctx, pts, color, width, padStart, padEnd, padR, progress) {
    const prog = progress === undefined ? 1 : clamp(progress, 0, 1);
    if (prog <= 0.001 || pts.length < 2) return;

    // Measure cumulative lengths for progressive drafting sweep!
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segLens.push(l);
      totalLen += l;
    }
    const targetLen = totalLen * prog;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    let acc = 0;
    let tip = pts[0];
    for (let i = 0; i < segLens.length; i++) {
      const sl = segLens[i];
      if (acc + sl <= targetLen) {
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        acc += sl;
        tip = pts[i + 1];
      } else {
        const rem = (targetLen - acc) / Math.max(1e-5, sl);
        const nx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * rem;
        const ny = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * rem;
        ctx.lineTo(nx, ny);
        tip = [nx, ny];
        break;
      }
    }
    ctx.stroke();

    const drawPad = (p) => {
      ctx.beginPath();
      ctx.arc(p[0], p[1], padR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p[0], p[1], Math.max(2, padR * 0.35), 0, Math.PI * 2);
      ctx.fill();
    };
    if (padStart && prog > 0.02) drawPad(pts[0]);
    if (padEnd && prog > 0.96) drawPad(pts[pts.length - 1]);
    // Subtle tiny drafting stylus dot at live drawing head while animating
    if (prog > 0.02 && prog < 0.98) {
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], Math.max(2.5, width * 1.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCrosshair(ctx, cx, cy, sz, color, width) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 2;
    ctx.beginPath();
    ctx.moveTo(cx - sz, cy); ctx.lineTo(cx + sz, cy);
    ctx.moveTo(cx, cy - sz); ctx.lineTo(cx, cy + sz);
    ctx.stroke();
    ctx.restore();
  }

  // Tint whale PNG smoothly onto an offscreen canvas cache
  const whaleTintCache = new Map();
  function drawWhaleIcon(ctx, whaleImg, x, y, height, rgbaStr) {
    if (!whaleImg || !whaleImg.complete || !whaleImg.naturalWidth) return;
    const w = Math.round(height * (whaleImg.naturalWidth / whaleImg.naturalHeight));
    const key = `${w}x${height}_${rgbaStr}`;
    let c = whaleTintCache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = w;
      c.height = height;
      const g = c.getContext('2d');
      g.drawImage(whaleImg, 0, 0, w, height);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = rgbaStr;
      g.fillRect(0, 0, w, height);
      whaleTintCache.set(key, c);
    }
    ctx.drawImage(c, x, y, w, height);
  }

  // ============================================================================
  // 1. BLUEPRINT INTRO DRAFTING HUD (2D Plan -> 3D Extrusion Phase, ZERO Flash!)
  // ============================================================================
  function drawBlueprintIntroHUD(ctx, st) {
    const a = clamp(st.hudOpacity, 0, 1);
    if (a <= 0.002) return;

    ctx.save();
    ctx.globalAlpha = a;
    ctx.textBaseline = 'top';

    // Outer ultra-restrained CAD blueprint sheet border & corner registration ticks
    const m = 78;
    ctx.strokeStyle = 'rgba(182, 206, 232, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(m, m, 3840 - m * 2, 2160 - m * 2);

    // Subtle corner L-brackets
    const cb = 34;
    ctx.strokeStyle = 'rgba(218, 232, 246, 0.55)';
    ctx.lineWidth = 3;
    const corners = [
      [m, m, 1, 1],
      [3840 - m, m, -1, 1],
      [m, 2160 - m, 1, -1],
      [3840 - m, 2160 - m, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * cb, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * cb);
      ctx.stroke();
    }

    // Top-left drafting plate label
    const tlAlpha = smoothstep(0.0, 1.8, st.tPhase);
    ctx.save();
    ctx.globalAlpha = a * tlAlpha;
    ctx.fillStyle = 'rgba(232, 114, 34, 0.92)';
    ctx.fillRect(118, 114, 42, 24);
    ctx.fillStyle = 'rgba(224, 236, 248, 0.90)';
    ctx.font = '700 28px "Bahnschrift", sans-serif';
    drawTracked(ctx, 'MEGA PROJECT  //  01', 176, 112, 6, 'left');

    ctx.fillStyle = 'rgba(166, 192, 220, 0.72)';
    ctx.font = '400 22px "Bahnschrift", sans-serif';
    drawTracked(ctx, '29°59\'14"N  121°42\'38"E   ·   EAST CHINA SEA', 118, 154, 3, 'left');
    ctx.restore();

    // Top-right dynamic blueprint stage status (calm, dignified technical readout)
    ctx.save();
    ctx.globalAlpha = a * smoothstep(0.4, 2.2, st.tPhase);
    ctx.fillStyle = 'rgba(212, 226, 244, 0.80)';
    ctx.font = '600 24px "Bahnschrift", sans-serif';
    drawTracked(ctx, st.stageCode || 'PLAN VIEW  //  SCALE 1:2500', 3722, 114, 4, 'right');

    // Subtle drafting progress ruler bar
    const barW = 340;
    const bx = 3722 - barW;
    ctx.fillStyle = 'rgba(176, 200, 226, 0.22)';
    ctx.fillRect(bx, 152, barW, 4);
    ctx.fillStyle = 'rgba(232, 114, 34, 0.85)';
    ctx.fillRect(bx, 152, barW * clamp(st.stageProgress, 0, 1), 4);
    ctx.restore();

    // Bottom-left blueprint legend & subtle Cymatics waveform trace (ZERO flashy EQ bars!)
    ctx.save();
    ctx.globalAlpha = a * smoothstep(1.0, 3.0, st.tPhase);
    ctx.fillStyle = 'rgba(166, 192, 220, 0.68)';
    ctx.font = '400 21px "Bahnschrift", sans-serif';
    drawTracked(ctx, 'ZHENHAI PETROCHEMICAL MEGACOMPLEX  —  INTEGRATED CIRCUIT ON EARTH', 118, 2022, 3, 'left');

    // Bottom-right delicate harmonic sine-wave telemetry trace responding softly to Cymatics
    const wx0 = 3360, wy0 = 2032, ww = 360;
    ctx.strokeStyle = 'rgba(192, 214, 238, 0.50)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const amp = 4 + (st.audioMid || 0) * 14;
    for (let i = 0; i <= 72; i++) {
      const f = i / 72;
      const env = Math.sin(f * Math.PI);
      const y = wy0 + Math.sin(f * Math.PI * 10 - st.time * 4.5) * amp * env;
      if (i === 0) ctx.moveTo(wx0 + f * ww, y);
      else ctx.lineTo(wx0 + f * ww, y);
    }
    ctx.stroke();
    ctx.restore();

    // Poetic Constructivist Chapter Titles (positioned cleanly at top-center breathing space — NEVER covers Suanshan Jetty!)
    if (st.chapterText && st.chapterAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = a * st.chapterAlpha;
      const cx = 1920, cy = 104;
      ctx.fillStyle = 'rgba(7, 11, 17, 0.58)';
      ctx.fillRect(cx - 600, cy - 16, 1200, 102);
      ctx.fillStyle = 'rgba(232, 114, 34, 0.90)';
      ctx.fillRect(cx - 56, cy - 16, 112, 4);

      ctx.fillStyle = 'rgba(234, 242, 250, 0.96)';
      ctx.font = '400 44px "EurostileExt", "Bahnschrift", sans-serif';
      drawTracked(ctx, st.chapterText, cx, cy + 4, 10, 'center');

      if (st.chapterSub) {
        ctx.fillStyle = 'rgba(172, 196, 224, 0.86)';
        ctx.font = '400 20px "Bahnschrift", sans-serif';
        drawTracked(ctx, st.chapterSub, cx, cy + 58, 5, 'center');
      }
      ctx.restore();
    }

    // --------------------------------------------------------------------------
    // MODULAR ZHENHAI PETROCHEMICAL COMPONENT CALLOUTS & ASSEMBLY MANIFEST
    // Projects real 6-unit process block coordinates right onto the 2D masterplan!
    // --------------------------------------------------------------------------
    if (st.modules && st.modules.length > 0 && st.modOverlayAlpha > 0.004) {
      const ma = a * clamp(st.modOverlayAlpha, 0, 1);
      ctx.save();
      ctx.globalAlpha = ma;

      // 1) On-map projected engineering tags anchored directly to each assembled petrochemical unit!
      for (const mod of st.modules) {
        const localA = smoothstep(mod.drawAt - 0.01, mod.drawAt + 0.07, st.drawProg);
        if (localA <= 0.01 || !mod.screenPt) continue;
        const [sx, sy] = mod.screenPt;
        if (sx < 140 || sx > 3680 || sy < 190 || sy > 1920) continue;

        const isActive = st.drawProg >= mod.drawAt && st.drawProg <= mod.drawAt + 0.16;
        ctx.save();
        ctx.globalAlpha = ma * localA;

        // Precision 45-degree engineering callout pin
        const dirX = mod.labelRight ? 1 : -1;
        const elbowX = sx + dirX * 36;
        const elbowY = sy - 36;
        const tailX = elbowX + dirX * 260;
        const colLine = isActive ? 'rgba(232, 114, 34, 0.92)' : 'rgba(196, 218, 242, 0.65)';
        drawPcbTrace(ctx, [[sx, sy], [elbowX, elbowY], [tailX, elbowY]], colLine, 2, true, false, 5, localA);

        // Subtle dark slate pill behind text so CAD lines stay crisp and legible
        const boxX = dirX > 0 ? elbowX + 6 : tailX;
        ctx.fillStyle = 'rgba(7, 11, 17, 0.72)';
        ctx.fillRect(boxX, elbowY - 52, 254, 48);
        if (isActive) {
          ctx.fillStyle = '#E87222';
          ctx.fillRect(boxX, elbowY - 52, 6, 48);
        }

        ctx.fillStyle = isActive ? 'rgba(244, 248, 254, 0.98)' : 'rgba(218, 232, 246, 0.88)';
        ctx.font = '700 20px "Bahnschrift", sans-serif';
        drawTracked(ctx, mod.code, boxX + 14, elbowY - 46, 2, 'left');
        ctx.fillStyle = isActive ? 'rgba(236, 152, 82, 0.95)' : 'rgba(156, 184, 214, 0.82)';
        ctx.font = '400 16px "Bahnschrift", sans-serif';
        drawTracked(ctx, mod.spec, boxX + 14, elbowY - 22, 1.5, 'left');
        ctx.restore();
      }

      // 2) Left-side Compact Modular Assembly Schedule (shows real Sinopec Zhenhai 40MTPA specs assembling!)
      const lx = 118, ly = 248, lw = 420;
      ctx.save();
      ctx.globalAlpha = ma * smoothstep(0.05, 0.14, st.drawProg);
      ctx.fillStyle = 'rgba(7, 11, 17, 0.64)';
      ctx.fillRect(lx, ly, lw, 412);
      ctx.strokeStyle = 'rgba(182, 206, 232, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(lx, ly, lw, 412);

      // Header
      ctx.fillStyle = 'rgba(214, 228, 246, 0.88)';
      ctx.font = '700 18px "Bahnschrift", sans-serif';
      drawTracked(ctx, 'MODULAR ASSEMBLY  //  6 UNITS', lx + 16, ly + 14, 3, 'left');
      ctx.strokeStyle = 'rgba(182, 206, 232, 0.28)';
      ctx.beginPath(); ctx.moveTo(lx, ly + 44); ctx.lineTo(lx + lw, ly + 44); ctx.stroke();

      for (let i = 0; i < st.modules.length; i++) {
        const mod = st.modules[i];
        const ry = ly + 56 + i * 50;
        const done = st.drawProg >= mod.drawAt + 0.12;
        const active = st.drawProg >= mod.drawAt && !done;
        const locked = st.drawProg < mod.drawAt;

        // Status pip
        ctx.fillStyle = active ? '#E87222' : (done ? 'rgba(184, 212, 240, 0.85)' : 'rgba(120, 145, 172, 0.25)');
        ctx.fillRect(lx + 16, ry + 6, 8, 24);

        ctx.fillStyle = locked ? 'rgba(130, 152, 178, 0.38)' : (active ? 'rgba(244, 248, 254, 0.98)' : 'rgba(208, 224, 242, 0.82)');
        ctx.font = '700 18px "Bahnschrift", sans-serif';
        drawTracked(ctx, mod.code, lx + 36, ry + 3, 2, 'left');

        ctx.fillStyle = locked ? 'rgba(110, 132, 158, 0.30)' : 'rgba(154, 182, 212, 0.78)';
        ctx.font = '400 15px "Bahnschrift", sans-serif';
        drawTracked(ctx, mod.spec, lx + 36, ry + 24, 1, 'left');

        // Right-aligned status badge
        const statusTxt = done ? 'OK' : (active ? 'DRAFT' : '--');
        ctx.fillStyle = active ? '#E87222' : (done ? 'rgba(164, 198, 230, 0.78)' : 'rgba(110, 132, 158, 0.30)');
        ctx.font = '700 15px "Bahnschrift", sans-serif';
        drawTracked(ctx, statusTxt, lx + lw - 16, ry + 11, 2, 'right');
      }

      // Bottom authentic Sinopec Zhenhai Base scale summary
      ctx.strokeStyle = 'rgba(182, 206, 232, 0.28)';
      ctx.beginPath(); ctx.moveTo(lx, ly + 362); ctx.lineTo(lx + lw, ly + 362); ctx.stroke();
      ctx.fillStyle = 'rgba(204, 222, 244, 0.85)';
      ctx.font = '600 16px "Bahnschrift", sans-serif';
      drawTracked(ctx, '40 MTPA REFINING  ·  2.5 MTPA ETHYLENE', lx + 16, ly + 378, 2, 'left');
      ctx.restore();

      ctx.restore();
    }

    ctx.restore();
  }

  // ============================================================================
  // 2. CONSTRUCTIVIST LAYOUTS A / B / C (Split Behind-Tower vs Open-Sky Front)
  // ============================================================================
  function renderLayoutA(db, df, dc, prog, whaleImg, flags) {
    const p = clamp(prog, 0, 1);
    const pText = smoothstep(0.15, 0.85, p);
    const pLine = smoothstep(0.0, 0.78, p);
    const pHead = smoothstep(0.25, 0.95, p);

    db.save();
    db.textBaseline = 'top';
    // Behind-Tower Restrained Architectural Monolith "ZHENHAI" (toggleable via show_bg_text)
    if (flags.showBgText && pText > 0.01) {
      db.fillStyle = `rgba(206, 224, 244, ${(0.18 * pText).toFixed(3)})`;
      db.font = '400 136px "EurostileExt", "Bahnschrift", sans-serif';
      drawTracked(db, 'ZHENHAI', 3748, 508, 14, 'right');
    }

    // Horizontal constructivist datum beam & 45-degree PCB conduits behind towers (toggleable via show_grid_lines)
    if (flags.showGridLines) {
      const yBeam = 420;
      const beamEnd = 2080 + (3750 - 2080) * pLine;
      db.strokeStyle = `rgba(208, 224, 244, ${(0.38 * pLine).toFixed(3)})`;
      db.lineWidth = 2;
      db.beginPath();
      db.moveTo(2080, yBeam);
      db.lineTo(beamEnd, yBeam);
      db.stroke();
      for (let x = 2120; x <= beamEnd; x += 40) {
        const th = (x - 2120) % 200 === 0 ? 16 : 7;
        db.beginPath();
        db.moveTo(x, yBeam);
        db.lineTo(x, yBeam + th);
        db.stroke();
      }

      const cPcb = `rgba(196, 218, 242, ${(0.34 * pLine).toFixed(3)})`;
      drawPcbTrace(db, [[2480, 960], [2480, 500], [2560, 420], [2980, 420]], cPcb, 2, false, true, 6, pLine);
      drawPcbTrace(db, [[2960, 920], [2960, 520], [3060, 420]], cPcb, 2, false, false, 6, pLine);
      drawPcbTrace(db, [[3220, 820], [3220, 495], [3295, 420], [3680, 420]], cPcb, 2, false, true, 6, pLine);
      if (pLine > 0.5) {
        drawCrosshair(db, 2320, 165, 14, `rgba(200, 218, 240, ${(0.43 * pText).toFixed(3)})`, 2);
        drawCrosshair(db, 3680, 420, 18, `rgba(232, 114, 34, ${(0.74 * pText).toFixed(3)})`, 2);
        db.strokeStyle = `rgba(195, 214, 236, ${(0.18 * pText).toFixed(3)})`;
        db.beginPath(); db.moveTo(2975, 110); db.lineTo(2975, 1020); db.stroke();
      }
    }
    db.restore();

    // Front Open-Sky Hero Constructivist Title Lockup (floating foreground parallax plane, toggleable via show_title_block)
    if (flags.showTitleBlock) {
      df.save();
      df.textBaseline = 'top';
      df.globalAlpha = pHead;
      const rx = 3748;

      df.fillStyle = '#E87222';
      df.fillRect(3095, 92, 55, 28);
      df.fillStyle = 'rgba(226, 236, 248, 0.94)';
      df.font = '700 30px "Bahnschrift", sans-serif';
      drawTracked(df, 'MEGA PROJECT  //  01', 3168, 89, 6, 'left');

      df.strokeStyle = 'rgba(220, 232, 246, 0.60)';
      df.lineWidth = 2;
      df.beginPath(); df.moveTo(3095, 138); df.lineTo(rx, 138); df.stroke();
      df.fillStyle = '#E87222';
      df.fillRect(3095, 136, 145, 4);

      df.fillStyle = 'rgba(238, 244, 252, 0.97)';
      df.font = '700 124px "DengB", "Microsoft YaHei", sans-serif';
      drawTracked(df, '镇海', 3095, 162, 16, 'left');

      const divX = 3402;
      df.strokeStyle = 'rgba(210, 224, 242, 0.58)';
      df.lineWidth = 2;
      df.beginPath(); df.moveTo(divX, 168); df.lineTo(divX, 294); df.stroke();

      df.fillStyle = 'rgba(230, 240, 252, 0.95)';
      df.font = '700 34px "Bahnschrift", sans-serif';
      drawTracked(df, 'DEEPSEEK', divX + 22, 168, 5, 'left');
      df.fillStyle = 'rgba(178, 200, 226, 0.86)';
      df.font = '400 22px "Bahnschrift", sans-serif';
      drawTracked(df, 'ZHENHAI REFINERY', divX + 22, 214, 3, 'left');
      df.fillStyle = 'rgba(178, 200, 226, 0.80)';
      df.font = '400 22px "Bahnschrift", sans-serif';
      drawTracked(df, '29°59\'N  121°42\'E', divX + 22, 246, 2, 'left');

      drawWhaleIcon(df, whaleImg, divX + 22, 276, 22, 'rgba(124, 152, 255, 0.90)');
      df.fillStyle = 'rgba(154, 178, 208, 0.80)';
      df.font = '600 19px "Bahnschrift", sans-serif';
      drawTracked(df, 'EAST CHINA SEA', divX + 60, 278, 3, 'left');

      df.strokeStyle = 'rgba(200, 218, 238, 0.44)';
      df.lineWidth = 2;
      df.beginPath(); df.moveTo(3095, 318); df.lineTo(rx, 318); df.stroke();
      df.fillStyle = 'rgba(184, 206, 230, 0.78)';
      df.font = '400 20px "Bahnschrift", sans-serif';
      drawTracked(df, 'INTEGRATED CIRCUIT ON EARTH  ·  PETROCHEMICAL MEGACOMPLEX', rx, 332, 3, 'right');
      df.restore();
    }

    // Main & Secondary Tower Apex Callout Leaders (pinned to towers on dc layer, toggleable via show_tower_callouts)
    if (flags.showTowerCallouts) {
      dc.save();
      dc.textBaseline = 'top';
      dc.globalAlpha = pHead;
      const cLead = 'rgba(216, 230, 246, 0.70)';
      const [mx, my] = MAIN_APEX;
      drawPcbTrace(dc, [[mx + 14, my - 10], [mx + 56, my - 52], [mx + 255, my - 52]], cLead, 2, true, false, 6, pLine);
      dc.fillStyle = 'rgba(220, 232, 246, 0.86)';
      dc.font = '600 20px "Bahnschrift", sans-serif';
      drawTracked(dc, 'UNIT-01 // CRACKING TOWER', mx + 64, my - 78, 2, 'left');
      dc.fillStyle = '#E87222';
      dc.fillRect(mx + 255, my - 56, 11, 8);

      const [sx, sy] = SEC_APEX;
      drawPcbTrace(dc, [[sx + 16, sy - 8], [sx + 68, sy - 60], [sx + 290, sy - 60]], cLead, 2, true, false, 5, pLine);
      dc.fillStyle = 'rgba(208, 224, 242, 0.80)';
      dc.font = '600 19px "Bahnschrift", sans-serif';
      drawTracked(dc, 'UNIT-02 // FRACTIONATOR', sx + 76, sy - 84, 2, 'left');
      dc.restore();
    }
  }

  function renderLayoutB(db, df, dc, prog, whaleImg, flags) {
    const p = clamp(prog, 0, 1);
    const pLine = smoothstep(0.0, 0.80, p);
    const pHead = smoothstep(0.20, 0.95, p);

    // Behind-Tower PCB Wafer Blueprint Grid & Elevation Scale (toggleable via show_grid_lines)
    if (flags.showGridLines) {
      db.save();
      db.textBaseline = 'top';
      db.strokeStyle = `rgba(182, 208, 236, ${(0.14 * pLine).toFixed(3)})`;
      db.lineWidth = 1;
      for (let x = 2000; x <= 3800; x += 160) {
        db.beginPath(); db.moveTo(x, 70); db.lineTo(x, 1180); db.stroke();
      }
      for (let y = 100; y <= 1180; y += 160) {
        db.beginPath(); db.moveTo(1960, y); db.lineTo(3760, y); db.stroke();
      }
      for (let x = 2000; x <= 3800; x += 320) {
        for (let y = 100; y <= 1080; y += 320) {
          drawCrosshair(db, x, y, 8, `rgba(198, 220, 244, ${(0.36 * pLine).toFixed(3)})`, 2);
        }
      }

      const cBus = `rgba(196, 222, 248, ${(0.42 * pLine).toFixed(3)})`;
      const cDim = `rgba(180, 206, 236, ${(0.28 * pLine).toFixed(3)})`;
      [0, 16, 32].forEach((off, i) => {
        drawPcbTrace(
          db,
          [[2580 + off, 920], [2580 + off, 380 - off], [2740 + off, 220 - off], [3030, 220 - off]],
          i === 0 ? cBus : cDim, i === 0 ? 2 : 1, false, true, 5, pLine
        );
      });
      [0, 18].forEach((off, i) => {
        drawPcbTrace(
          db,
          [[2260, 440 + off], [3340 - off, 440 + off], [3440 - off, 540 + off], [3740, 540 + off]],
          i === 0 ? cBus : cDim, i === 0 ? 2 : 1, true, true, 6, pLine
        );
      });
      drawPcbTrace(db, [[3120, 440], [3240, 560], [3490, 560], [3590, 660], [3590, 880]], cBus, 2, true, true, 6, pLine);

      const sx = 3695;
      db.strokeStyle = `rgba(200, 220, 244, ${(0.45 * pLine).toFixed(3)})`;
      db.lineWidth = 2;
      db.beginPath(); db.moveTo(sx, 480); db.lineTo(sx, 1180); db.stroke();
      db.fillStyle = `rgba(192, 214, 238, ${(0.52 * pLine).toFixed(3)})`;
      db.font = '400 18px "Bahnschrift", sans-serif';
      for (let idx = 0; idx < 6; idx++) {
        const yt = 500 + idx * 130;
        const elev = 120 - idx * 20;
        db.beginPath(); db.moveTo(sx - 12, yt); db.lineTo(sx + 6, yt); db.stroke();
        drawTracked(db, `+${String(elev).padStart(3, '0')}M`, sx - 20, yt - 10, 1, 'right');
      }
      db.restore();
    }

    const x0 = 3030, y0 = 82, x1 = 3750;
    if (flags.showTitleBlock) {
      df.save();
      df.textBaseline = 'top';
      df.globalAlpha = pHead;
      const hi = 'rgba(224, 236, 248, 0.78)';
      const lo = 'rgba(188, 210, 234, 0.46)';

      df.strokeStyle = hi; df.lineWidth = 3;
      df.beginPath(); df.moveTo(x0, y0); df.lineTo(x1, y0); df.stroke();
      df.fillStyle = '#E87222'; df.fillRect(x0, y0, 96, 8);
      df.strokeStyle = lo; df.lineWidth = 2;
      df.beginPath();
      df.moveTo(x0, y0); df.lineTo(x0, 448);
      df.moveTo(x1, y0); df.lineTo(x1, 448);
      df.moveTo(x0, y0 + 64); df.lineTo(x1, y0 + 64);
      df.moveTo(x0, y0 + 196); df.lineTo(x1, y0 + 196);
      df.moveTo(x0, y0 + 286); df.lineTo(x1, y0 + 286);
      df.stroke();
      df.strokeStyle = hi;
      df.beginPath(); df.moveTo(x0, 448); df.lineTo(x1, 448); df.stroke();

      df.fillStyle = 'rgba(226, 236, 248, 0.92)';
      df.font = '700 24px "Bahnschrift", sans-serif';
      drawTracked(df, 'MEGA PROJECT  /  SHEET 01', x0 + 22, y0 + 22, 4, 'left');
      drawWhaleIcon(df, whaleImg, x1 - 54, y0 + 20, 28, 'rgba(224, 236, 248, 0.90)');

      df.fillStyle = 'rgba(240, 246, 252, 0.98)';
      df.font = '700 92px "DengB", "Microsoft YaHei", sans-serif';
      drawTracked(df, '镇海', x0 + 22, y0 + 86, 12, 'left');
      const dx = x0 + 258, dy = y0 + 134;
      df.fillStyle = '#E87222';
      df.beginPath();
      df.moveTo(dx, dy - 8); df.lineTo(dx + 8, dy); df.lineTo(dx, dy + 8); df.lineTo(dx - 8, dy);
      df.closePath(); df.fill();

      df.fillStyle = 'rgba(226, 238, 250, 0.96)';
      df.font = '400 44px "EurostileExt", "Bahnschrift", sans-serif';
      drawTracked(df, 'DEEPSEEK', x0 + 286, y0 + 112, 4, 'left');

      const c1 = x0 + 245, c2 = x0 + 485;
      df.strokeStyle = lo; df.lineWidth = 1;
      df.beginPath();
      df.moveTo(c1, y0 + 196); df.lineTo(c1, y0 + 286);
      df.moveTo(c2, y0 + 196); df.lineTo(c2, y0 + 286);
      df.stroke();

      df.fillStyle = 'rgba(154, 180, 210, 0.78)';
      df.font = '400 16px "Bahnschrift", sans-serif';
      drawTracked(df, 'COORDINATES', x0 + 22, y0 + 208, 2, 'left');
      drawTracked(df, 'ARCHITECTURE', c1 + 18, y0 + 208, 2, 'left');
      drawTracked(df, 'STATUS', c2 + 18, y0 + 208, 2, 'left');

      df.fillStyle = 'rgba(222, 234, 248, 0.92)';
      df.font = '700 22px "Bahnschrift", sans-serif';
      drawTracked(df, '29°59\'N 121°42\'E', x0 + 22, y0 + 236, 1, 'left');
      drawTracked(df, 'EARTH-PCB ARRAY', c1 + 18, y0 + 236, 1, 'left');
      df.fillStyle = 'rgba(238, 134, 52, 0.95)';
      drawTracked(df, 'ONLINE // 24H', c2 + 18, y0 + 236, 1, 'left');

      df.fillStyle = 'rgba(176, 200, 226, 0.82)';
      df.font = '400 20px "Bahnschrift", sans-serif';
      drawTracked(df, 'SINOPETRO · ZHENHAI COASTAL BASE', x0 + 22, y0 + 306, 3, 'left');
      const bx = x1 - 190;
      for (let k = 0; k < 18; k++) {
        const bw = k % 4 === 0 ? 4 : 2;
        const bh = k % 3 === 0 ? 20 : 12;
        df.fillStyle = k === 0 ? '#E87222' : 'rgba(206, 222, 240, 0.72)';
        df.fillRect(bx + k * 9, y0 + 306 + (20 - bh), bw, bh);
      }
      df.restore();
    }

    if (flags.showTowerCallouts) {
      dc.save();
      dc.textBaseline = 'top';
      dc.globalAlpha = pHead;
      const [mx, my] = MAIN_APEX;
      drawPcbTrace(dc, [[mx + 12, my - 8], [mx + 50, my - 46], [x0, my - 46]], 'rgba(214, 230, 248, 0.68)', 2, true, true, 6, pLine);
      dc.fillStyle = 'rgba(214, 228, 246, 0.84)';
      dc.font = '600 19px "Bahnschrift", sans-serif';
      drawTracked(dc, 'NODE-01 // MAIN COLUMN', mx + 58, my - 72, 2, 'left');
      dc.restore();
    }
  }

  function renderLayoutC(db, df, dc, prog, whaleImg, flags) {
    const p = clamp(prog, 0, 1);
    const pLine = smoothstep(0.0, 0.80, p);
    const pHead = smoothstep(0.20, 0.95, p);

    db.save();
    db.textBaseline = 'top';
    if (flags.showBgText) {
      db.fillStyle = `rgba(206, 224, 244, ${(0.19 * pHead).toFixed(3)})`;
      db.font = '700 720px "Bahnschrift", sans-serif';
      drawTracked(db, '01', 2620, 40, 10, 'left');
    }

    if (flags.showGridLines) {
      db.strokeStyle = `rgba(208, 224, 244, ${(0.28 * pLine).toFixed(3)})`;
      db.lineWidth = 2;
      db.beginPath(); db.moveTo(2380, 740); db.lineTo(3120, 0); db.stroke();
      db.strokeStyle = `rgba(232, 114, 34, ${(0.38 * pLine).toFixed(3)})`;
      db.beginPath(); db.moveTo(2410, 740); db.lineTo(3150, 0); db.stroke();

      const [sx, sy] = SEC_APEX;
      db.strokeStyle = `rgba(204, 222, 242, ${(0.30 * pLine).toFixed(3)})`;
      db.beginPath(); db.arc(sx, sy, 170, 0, Math.PI * 2); db.stroke();
      drawCrosshair(db, sx, sy, 210, `rgba(196, 216, 238, ${(0.20 * pLine).toFixed(3)})`, 1);

      const [mx, my] = MAIN_APEX;
      drawPcbTrace(db, [[mx + 22, my], [3505, my]], `rgba(204, 222, 242, ${(0.45 * pLine).toFixed(3)})`, 2, true, true, 6, pLine);
    }
    db.restore();

    if (flags.showTitleBlock) {
      df.save();
      df.textBaseline = 'top';
      df.globalAlpha = pHead;
      const axisX = 3545;
      df.strokeStyle = 'rgba(224, 236, 248, 0.70)';
      df.lineWidth = 2;
      df.beginPath(); df.moveTo(axisX, 96); df.lineTo(axisX, 1080); df.stroke();
      df.fillStyle = '#E87222';
      df.fillRect(axisX - 8, 96, 16, 114);

      df.fillStyle = 'rgba(232, 240, 250, 0.94)';
      df.font = '700 28px "Bahnschrift", sans-serif';
      drawTracked(df, 'MEGA PROJECT', axisX - 28, 98, 5, 'right');
      df.fillStyle = 'rgba(186, 208, 232, 0.84)';
      df.font = '400 22px "Bahnschrift", sans-serif';
      drawTracked(df, 'ISSUE // 01', axisX - 28, 134, 4, 'right');

      df.fillStyle = 'rgba(240, 246, 252, 0.98)';
      df.font = '700 116px "DengB", "Microsoft YaHei", sans-serif';
      df.fillText('镇', 3602, 110);
      df.fillText('海', 3602, 252);

      df.fillStyle = '#E87222';
      df.fillRect(3604, 414, 112, 8);

      df.save();
      df.translate(3676, 452);
      df.rotate(Math.PI * 0.5);
      df.fillStyle = 'rgba(226, 238, 250, 0.92)';
      df.font = '400 32px "EurostileExt", "Bahnschrift", sans-serif';
      drawTracked(df, 'DEEPSEEK  //  ZHENHAI', 0, 0, 6, 'left');
      df.restore();

      df.save();
      df.translate(3614, 452);
      df.rotate(Math.PI * 0.5);
      df.fillStyle = 'rgba(176, 198, 224, 0.82)';
      df.font = '400 22px "Bahnschrift", sans-serif';
      drawTracked(df, '29°59\'N  121°42\'E  ·  EARTH CIRCUIT', 0, 0, 3, 'left');
      df.restore();

      drawWhaleIcon(df, whaleImg, axisX - 48, 1044, 32, 'rgba(226, 238, 250, 0.88)');
      df.strokeStyle = 'rgba(210, 226, 244, 0.62)';
      df.lineWidth = 2;
      for (let yt = 260; yt <= 1020; yt += 48) {
        const tw = (yt - 260) % 192 === 0 ? 16 : 8;
        df.beginPath(); df.moveTo(axisX - tw, yt); df.lineTo(axisX, yt); df.stroke();
      }
      df.restore();
    }
  }

  // ============================================================================
  // 3. SUBTLE AVIATION RED BEACON PULSE ON REAL 4K TOWER APEXES
  // ============================================================================
  function drawTowerBeacons(ctx, t, opacity) {
    if (opacity <= 0.005) return;
    // Exact red aviation lamps verified on our 4K master image!
    const lamps = [
      [2668, 198, 0.0, 15],
      [2638, 220, 0.6, 11],
      [2760, 210, 1.3, 12],
      [3105, 576, 2.2, 13],
      [3148, 594, 2.8, 10],
    ];
    ctx.save();
    for (const [x, y, ph, rad] of lamps) {
      const pulse = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.85 + ph), 1.8);
      const a = pulse * opacity * 0.65;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0.0, `rgba(255, 132, 108, ${a.toFixed(3)})`);
      g.addColorStop(0.35, `rgba(232, 62, 48, ${(a * 0.62).toFixed(3)})`);
      g.addColorStop(1.0, 'rgba(232, 62, 48, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ============================================================================
  // 4. MEGA PROJECT // 01 FLAGSHIP END CARD (Dignified, Restrained, Zero Flash)
  // ============================================================================
  function drawFlagshipEndCard(ctx, alpha, whaleImg) {
    const a = clamp(alpha, 0, 1);
    if (a <= 0.004) return;
    ctx.save();
    // Graceful deep twilight dimming over the live 4K60 scene
    ctx.fillStyle = `rgba(6, 10, 16, ${(a * 0.72).toFixed(3)})`;
    ctx.fillRect(0, 0, 3840, 2160);

    ctx.globalAlpha = a;
    ctx.textBaseline = 'top';
    const cx = 1920, cy = 840;

    // Top orange constructivist bar + series tag
    ctx.fillStyle = '#E87222';
    ctx.fillRect(cx - 210, cy, 52, 26);
    ctx.fillStyle = 'rgba(226, 236, 248, 0.92)';
    ctx.font = '700 32px "Bahnschrift", sans-serif';
    drawTracked(ctx, 'MEGA PROJECT  //  01', cx - 138, cy - 3, 8, 'left');

    // Fine structural horizontal rule
    ctx.strokeStyle = 'rgba(208, 224, 244, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 520, cy + 62); ctx.lineTo(cx + 520, cy + 62); ctx.stroke();

    // Centered Hero Lockup: 镇海 — DEEPSEEK
    ctx.fillStyle = 'rgba(242, 247, 254, 0.98)';
    ctx.font = '700 132px "DengB", "Microsoft YaHei", sans-serif';
    drawTracked(ctx, '镇海', cx - 425, cy + 102, 22, 'left');

    ctx.fillStyle = '#E87222';
    ctx.fillRect(cx - 96, cy + 166, 36, 6);

    ctx.fillStyle = 'rgba(232, 240, 250, 0.96)';
    ctx.font = '400 72px "EurostileExt", "Bahnschrift", sans-serif';
    drawTracked(ctx, 'DEEPSEEK', cx - 26, cy + 132, 10, 'left');

    // Subtitle & Wallpaper Engine badge
    ctx.strokeStyle = 'rgba(208, 224, 244, 0.35)';
    ctx.beginPath(); ctx.moveTo(cx - 520, cy + 286); ctx.lineTo(cx + 520, cy + 286); ctx.stroke();

    ctx.fillStyle = 'rgba(182, 206, 232, 0.85)';
    ctx.font = '400 26px "Bahnschrift", sans-serif';
    drawTracked(ctx, '4K 60FPS INTERACTIVE WALLPAPER  ·  WALLPAPER ENGINE WORKSHOP', cx, cy + 318, 6, 'center');

    // Official Whale micro-mark + Mega Project series hook
    drawWhaleIcon(ctx, whaleImg, cx - 24, cy + 390, 36, 'rgba(206, 224, 246, 0.80)');
    ctx.fillStyle = 'rgba(150, 176, 206, 0.65)';
    ctx.font = '400 21px "Bahnschrift", sans-serif';
    drawTracked(ctx, 'NEXT MEGA PROJECT  //  LOADING...', cx, cy + 458, 7, 'center');
    ctx.restore();
  }

  // ============================================================================
  // UNIFIED COMPOSITOR HELPER (handles true behind-tower occlusion + parallax!)
  // ============================================================================
  class ConstructivistOverlayManager {
    constructor(width, height) {
      this.w = width;
      this.h = height;
      this.offBehind = document.createElement('canvas');
      this.offFront = document.createElement('canvas');
      this.offCallout = document.createElement('canvas');
      this.resize(width, height);
    }

    resize(w, h) {
      this.w = w;
      this.h = h;
      this.offBehind.width = w;
      this.offBehind.height = h;
      this.offFront.width = w;
      this.offFront.height = h;
      this.offCallout.width = w;
      this.offCallout.height = h;
    }

    renderLayout(targetCtx, opts) {
      const key = opts.layoutKey || 'A';
      const opacity = clamp(opts.opacity === undefined ? 1 : opts.opacity, 0, 1);
      if (key === 'none' || opacity <= 0.002) return;

      const w = this.w, h = this.h;
      const sx = w / 3840, sy = h / 2160;
      const db = this.offBehind.getContext('2d');
      const df = this.offFront.getContext('2d');
      const dc = this.offCallout.getContext('2d');
      db.clearRect(0, 0, w, h);
      df.clearRect(0, 0, w, h);
      dc.clearRect(0, 0, w, h);

      // True 3-Plane Differential Depth Parallax:
      //  - Behind-tower layer (db): deeper Z plane -> shifts +1.0x relative to towers (masked strictly behind towers!)
      //  - Tower-pinned callouts (dc): locked 0.0x directly to refinery tower apexes!
      //  - Floating foreground title block (df): closer Z plane -> shifts -0.65x opposite direction for crisp floating depth!
      const px = (opts.parallaxX || 0) * sx;
      const py = (opts.parallaxY || 0) * sy;

      db.save();
      db.translate(px, py);
      db.scale(sx, sy);

      df.save();
      df.translate(-px * 0.65, -py * 0.65);
      df.scale(sx, sy);

      dc.save();
      dc.scale(sx, sy);

      const prog = opts.revealProg === undefined ? 1.0 : opts.revealProg;
      const flags = {
        showTitleBlock: opts.showTitleBlock === undefined ? true : Boolean(opts.showTitleBlock),
        showTowerCallouts: opts.showTowerCallouts === undefined ? true : Boolean(opts.showTowerCallouts),
        showGridLines: opts.showGridLines === undefined ? true : Boolean(opts.showGridLines),
        showBgText: opts.showBgText === undefined ? true : Boolean(opts.showBgText),
      };
      if (key === 'A') renderLayoutA(db, df, dc, prog, opts.whaleImg, flags);
      else if (key === 'B') renderLayoutB(db, df, dc, prog, opts.whaleImg, flags);
      else if (key === 'C') renderLayoutC(db, df, dc, prog, opts.whaleImg, flags);

      db.restore();
      df.restore();
      dc.restore();

      // Mask behind-tower layer strictly through our 4K depth occlusion mask!
      if (opts.depthMaskImg && opts.depthMaskImg.complete && opts.depthMaskImg.naturalWidth) {
        db.save();
        db.globalCompositeOperation = 'destination-in';
        db.drawImage(opts.depthMaskImg, 0, 0, w, h);
        db.restore();
      }

      targetCtx.save();
      targetCtx.globalAlpha = opacity;
      targetCtx.drawImage(this.offBehind, 0, 0, w, h);
      targetCtx.drawImage(this.offCallout, 0, 0, w, h);
      targetCtx.drawImage(this.offFront, 0, 0, w, h);
      targetCtx.restore();
    }

    renderBlueprintHUD(targetCtx, st) {
      targetCtx.save();
      targetCtx.scale(this.w / 3840, this.h / 2160);
      drawBlueprintIntroHUD(targetCtx, st);
      targetCtx.restore();
    }

    renderBeacons(targetCtx, t, opacity) {
      targetCtx.save();
      targetCtx.scale(this.w / 3840, this.h / 2160);
      drawTowerBeacons(targetCtx, t, opacity);
      targetCtx.restore();
    }

    renderEndCard(targetCtx, alpha, whaleImg) {
      targetCtx.save();
      targetCtx.scale(this.w / 3840, this.h / 2160);
      drawFlagshipEndCard(targetCtx, alpha, whaleImg);
      targetCtx.restore();
    }
  }

  global.ConstructivistOverlayManager = ConstructivistOverlayManager;
})(window);
