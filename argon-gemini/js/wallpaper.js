/*
 * PROJECT ARGON // GEMINI — wallpaper orchestrator
 * ConstructivistWallpaper class: layer order, kinetic camera, loop phase.
 * Unpacked from the original standalone wallpaper; rendering code unchanged.
 */

window.Argon = window.Argon || {};
(() => {
  const { drawBackgroundArchitecture, drawTiltedHaloArc } = window.Argon.background;
  const { drawWeldingArcFX, drawForegroundBlades, drawSwissConstructivistHUD } = window.Argon.foreground;
  const { computeKineticState, buildCharacterFXBuffers, drawCharacterWithKineticFX, drawChoreographedOverlays } = window.Argon.transitions;

const W = 1920;
const H = 1080;

class ConstructivistWallpaper {
  constructor(canvas) {
    this.canvas = canvas;
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.charImg = null;
    this.fxBuffers = null;
    this.ready = false;
    this.mouseX = 0;
    this.mouseY = 0;

    // Stationary subtle gallery paper texture tile
    this.grain = document.createElement("canvas");
    this.grain.width = 200;
    this.grain.height = 200;
    const gctx = this.grain.getContext("2d");
    const gd = gctx.createImageData(200, 200);
    let seed = 12062026;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < gd.data.length; i += 4) {
      const v = Math.floor(214 + rand() * 42);
      gd.data[i] = v; gd.data[i + 1] = v - 2; gd.data[i + 2] = v - 6; gd.data[i + 3] = 255;
    }
    gctx.putImageData(gd, 0, 0);
  }

  async init(imgSrc) {
    await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { this.charImg = img; resolve(); };
      img.onerror = reject;
      img.src = imgSrc;
    });

    this.fxBuffers = buildCharacterFXBuffers(this.charImg);
    this.ready = true;
  }

  computeGeometry(p) {
    const t2pi = p * Math.PI * 2;
    const charH = 1020;
    const charW = (this.charImg.naturalWidth / this.charImg.naturalHeight) * charH;
    const floatY = Math.sin(t2pi) * 11;
    const floatX = Math.cos(t2pi) * 5;
    const charX = 568 + floatX + this.mouseX * 16;
    const charY = 98 + floatY + this.mouseY * 10;

    return {
      charRect: { x: charX, y: charY, w: charW, h: charH },
      charCenter: { x: charX + charW * 0.58, y: charY + charH * 0.44 },
      torch: { x: charX + charW * 0.185, y: charY + charH * 0.242 },
      halo: {
        cx: charX + charW * 0.620,
        cy: charY - 26,
        rx: 224,
        ry: 32,
        tilt: 0.08 + Math.sin(t2pi) * 0.025,
      },
    };
  }

  drawWorld(ctx, p, kinetic, geom, inverted = false) {
    const impact = Math.max(kinetic.surge, kinetic.slashIntensity, kinetic.splitIntensity, kinetic.counterIntensity);

    // 1. High-density Constructivist background architecture, astrolabe & kinetic conveyors
    drawBackgroundArchitecture(ctx, p, {
      inverted,
      mx: this.mouseX,
      my: this.mouseY,
      impact,
      charCenter: geom.charCenter,
      torch: geom.torch,
    });

    // 2. Back half of 3D Constructivist Halo
    drawTiltedHaloArc(
      ctx,
      geom.halo.cx, geom.halo.cy, geom.halo.rx, geom.halo.ry, geom.halo.tilt,
      p, false, inverted
    );

    // 3. Hero Neon Gemini with chromatic echoes & glitch slices on peak beats
    drawCharacterWithKineticFX(ctx, this.charImg, this.fxBuffers, geom.charRect, p, kinetic, inverted);

    // 4. Front half of 3D Constructivist Halo
    drawTiltedHaloArc(
      ctx,
      geom.halo.cx, geom.halo.cy, geom.halo.rx, geom.halo.ry, geom.halo.tilt,
      p, true, inverted
    );

    // 5. Welding torch plasma lightning arc, targeting reticle & floating 4-point neon stars
    drawWeldingArcFX(ctx, geom.torch.x, geom.torch.y, p, {
      inverted,
      surge: kinetic.surge,
    });

    // 6. Interlocking razor foreground cutouts & 45° diagonal blades (NO frosted white box!)
    drawForegroundBlades(ctx, p, {
      inverted,
      mx: this.mouseX,
      my: this.mouseY,
      impact,
    });

    // 7. High-density Swiss Constructivist typography & telemetry HUD
    drawSwissConstructivistHUD(ctx, p, {
      inverted,
      surge: kinetic.surge,
      slashActive: kinetic.slashIntensity > 0.05 || kinetic.counterIntensity > 0.05,
    });
  }

  renderPhase(pRaw) {
    if (!this.ready) return;
    const p = ((pRaw % 1) + 1) % 1;
    const ctx = this.ctx;
    const kinetic = computeKineticState(p);
    const geom = this.computeGeometry(p);

    ctx.save();
    // Apply subtle snappy kinetic camera kick & zoom punch on peak beats (strictly 0 at loop seam!)
    const z = 1 + (kinetic.zoomKick || 0);
    if (z !== 1 || kinetic.shakeX || kinetic.shakeY) {
      ctx.translate(W / 2 + (kinetic.shakeX || 0), H / 2 + (kinetic.shakeY || 0));
      ctx.scale(z, z);
      ctx.translate(-W / 2, -H / 2);
    }

    // 1. Primary gallery-paper high-density world
    this.drawWorld(ctx, p, kinetic, geom, false);

    // 2. 4-Beat choreographed screen-wide kinetic impact & X-Ray slash overlays
    drawChoreographedOverlays(
      ctx,
      p,
      kinetic,
      (invCtx) => this.drawWorld(invCtx, p, kinetic, geom, true),
      geom.torch
    );

    ctx.restore();

    // 3. Stationary matte gallery paper grain unify pass
    ctx.save();
    ctx.globalAlpha = 0.042;
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = ctx.createPattern(this.grain, "repeat");
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

  window.Argon.WallpaperEngine = ConstructivistWallpaper;
})();
