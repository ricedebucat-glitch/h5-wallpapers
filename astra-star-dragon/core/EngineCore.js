(function (global) {
  const schema = global.AstraConfigSchema;
  const durations = Object.freeze({ "day-to-night": 3.2, "night-to-day": 2.8 });

  function clamp01(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : 0;
  }

  function smoothstep(value) {
    const amount = clamp01(value);
    return amount * amount * (3 - 2 * amount);
  }

  class EngineCore {
    constructor(options) {
      const settings = options && typeof options === "object" ? options : {};
      const edition = settings.edition || global.ASTRA_EDITION || "flagship";
      this.config = schema.sanitize(settings.config || {}, edition);
      this.assets = schema.assetPaths;
      this.document = settings.document || global.document;
      this.root = settings.root || this.document;
      this.stage = null;
      this.canvas = null;
      this.posterLayer = null;
      this.debugOverlay = null;
      this.videos = { day: null, night: null };
      this.fallbackImages = { day: null, night: null };
      this.posterImages = new Map();
      this.videoListeners = new Map();
      this.renderer = null;
      this.audio = new global.AstraAudioEngine(this.assets.audio);
      this.activeMode = null;
      this.state = null;
      this.transition = null;
      this.pendingMode = null;
      this.preparing = false;
      this.preparingTarget = null;
      this.prepareToken = 0;
      this.manualOverride = null;
      this.qaFrozen = false;
      this.paused = false;
      this.pauseStartedAt = 0;
      this.rafId = 0;
      this.scheduleTimer = 0;
      this.resizeObserver = null;
      this.mounted = false;
      this.destroyed = false;
      this.lastProgress = 0;
      this.debugEnabled = false;
    }

    _element(id) {
      return this.root && typeof this.root.getElementById === "function"
        ? this.root.getElementById(id)
        : this.root.querySelector(`#${id}`);
    }

    mount() {
      if (this.mounted) return this;
      if (!this.document || !this.root) throw new Error("Astra Engine requires a document root");
      this.stage = this._element("stage");
      this.canvas = this._element("transition-canvas");
      this.posterLayer = this._element("poster-layer");
      this.debugOverlay = this._element("debug-overlay");
      this.videos.day = this._element("video-day");
      this.videos.night = this._element("video-night");
      this.fallbackImages.day = this._element("fallback-day");
      this.fallbackImages.night = this._element("fallback-night");
      if (!this.stage || !this.canvas || !this.posterLayer || !this.videos.day || !this.videos.night) {
        throw new Error("Astra Engine entry markup is incomplete");
      }
      const query = new URLSearchParams(global.location.search);
      this.debugEnabled = query.get("debug") === "1";
      if (this.debugEnabled) this.document.body.classList.add("debug-enabled");
      this.stage.dataset.fit = this.config.fit;
      if (["day", "night"].includes(query.get("mode"))) this.config = schema.sanitize({ ...this.config, mode: query.get("mode") }, this.config.edition);
      for (const mode of ["day", "night"]) {
        const video = this.videos[mode];
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "none";
        const onLoaded = () => this._onVideoLoaded(mode);
        const onError = () => this._onVideoError(mode);
        video.addEventListener("loadeddata", onLoaded);
        video.addEventListener("canplay", onLoaded);
        video.addEventListener("error", onError);
        this.videoListeners.set(mode, { onLoaded, onError });
      }
      const initialMode = this.config.edition === "day"
        ? "day"
        : this.config.edition === "night"
          ? "night"
          : this.config.mode === "day" || this.config.mode === "night"
            ? this.config.mode
            : this._scheduledMode(new Date());
      this.mounted = true;
      this._activateInitialMode(initialMode);
      if (this.config.edition === "flagship") {
        this.scheduleTimer = global.setInterval(() => this._checkSchedule(), 60000);
      }
      if (typeof global.ResizeObserver === "function") {
        this.resizeObserver = new global.ResizeObserver(() => this._resizeRenderer());
        this.resizeObserver.observe(this.stage);
      } else {
        global.addEventListener("resize", this._resizeHandler = () => this._resizeRenderer());
      }
      this._updateDebug();
      return this;
    }

    _poster(mode) {
      if (this.posterImages.has(mode)) return this.posterImages.get(mode);
      const image = new global.Image();
      image.decoding = "async";
      image.src = this.assets.poster[mode];
      this.posterImages.set(mode, image);
      return image;
    }

    _awaitPoster(mode, timeoutMs) {
      const image = this._poster(mode);
      if (image.complete && image.naturalWidth > 0) return Promise.resolve(image);
      return new Promise((resolve) => {
        let settled = false;
        const finish = (value) => {
          if (settled) return;
          settled = true;
          global.clearTimeout(timer);
          image.removeEventListener("load", onLoad);
          image.removeEventListener("error", onError);
          resolve(value);
        };
        const onLoad = () => finish(image.naturalWidth > 0 ? image : null);
        const onError = () => finish(null);
        const timer = global.setTimeout(() => finish(null), timeoutMs);
        image.addEventListener("load", onLoad, { once: true });
        image.addEventListener("error", onError, { once: true });
      });
    }

    _setVideoSource(mode) {
      const video = this.videos[mode];
      const path = this.assets.video[mode];
      if (video.dataset.asset === path && video.dataset.failed !== "true") return video;
      video.pause();
      video.removeAttribute("src");
      video.dataset.asset = path;
      video.dataset.failed = "false";
      video.poster = this.assets.poster[mode];
      video.preload = "auto";
      video.src = path;
      video.load();
      return video;
    }

    _releaseVideo(mode) {
      const video = this.videos[mode];
      if (!video) return;
      video.pause();
      video.removeAttribute("src");
      video.preload = "none";
      video.dataset.asset = "";
      video.dataset.failed = "false";
      video.load();
    }

    _videoReady(mode) {
      const video = this.videos[mode];
      return Boolean(video && video.readyState >= 2 && !video.error && video.dataset.failed !== "true");
    }

    async _playVideo(video) {
      if (!video || this.paused) return false;
      try {
        const result = video.play();
        if (result && typeof result.then === "function") await result;
        return true;
      } catch (_error) {
        return false;
      }
    }

    _waitForPresentedFrame(video, timeoutMs) {
      if (!video || video.readyState < 2) return Promise.resolve(false);
      if (typeof video.requestVideoFrameCallback !== "function") return Promise.resolve(true);
      return new Promise((resolve) => {
        let callbackId = 0;
        let settled = false;
        const finish = (presented) => {
          if (settled) return;
          settled = true;
          global.clearTimeout(timer);
          if (callbackId && typeof video.cancelVideoFrameCallback === "function") video.cancelVideoFrameCallback(callbackId);
          resolve(presented || video.readyState >= 2);
        };
        const timer = global.setTimeout(() => finish(false), timeoutMs);
        try {
          callbackId = video.requestVideoFrameCallback(() => finish(true));
        } catch (_error) {
          finish(false);
        }
      });
    }

    _prepareVideo(mode, timeoutMs) {
      const video = this._setVideoSource(mode);
      if (video.readyState >= 2 && !video.error) {
        if (video.currentTime > 0 && video.currentTime < (video.duration || 0)) {
          try {
            video.currentTime = 0;
          } catch (_error) {
            video.pause();
          }
        }
        return this._playVideo(video)
          .then(() => this._waitForPresentedFrame(video, 250))
          .then(() => this._videoReady(mode));
      }
      return new Promise((resolve) => {
        let settled = false;
        const finish = (ready) => {
          if (settled) return;
          settled = true;
          global.clearTimeout(timer);
          video.removeEventListener("loadeddata", onReady);
          video.removeEventListener("canplay", onReady);
          video.removeEventListener("error", onError);
          if (ready) {
            void this._playVideo(video)
              .then(() => this._waitForPresentedFrame(video, 250))
              .then(() => resolve(this._videoReady(mode)));
          }
          else resolve(false);
        };
        const onReady = () => finish(video.readyState >= 2 && !video.error);
        const onError = () => finish(false);
        const timer = global.setTimeout(() => finish(false), timeoutMs);
        video.addEventListener("loadeddata", onReady);
        video.addEventListener("canplay", onReady);
        video.addEventListener("error", onError);
        if (video.readyState >= 2) onReady();
      });
    }

    _activateInitialMode(mode) {
      this.activeMode = mode;
      this.state = mode === "day" ? "STEADY_DAY" : "STEADY_NIGHT";
      this._setSteadyVisual(mode, true);
      void this._awaitPoster(mode, 800).then(() => {
        if (this.activeMode === mode && !this._videoReady(mode)) this._setSteadyVisual(mode, true);
      });
      const video = this._setVideoSource(mode);
      void this._playVideo(video).then(() => {
        if (!this.destroyed && this.activeMode === mode) this._setSteadyVisual(mode, false);
      });
      void this.audio.setMode(mode);
    }

    _onVideoLoaded(mode) {
      if (this.destroyed || this.activeMode !== mode || this.transition) return;
      this._setSteadyVisual(mode, false);
      void this._playVideo(this.videos[mode]);
    }

    _onVideoError(mode) {
      const video = this.videos[mode];
      video.dataset.failed = "true";
      video.pause();
      if (this.activeMode === mode && !this.transition) this._setSteadyVisual(mode, true);
    }

    _setSteadyVisual(mode, forcePoster) {
      if (!this.stage || this.destroyed) return;
      this.stage.classList.remove("is-transitioning", "is-fallback-transition");
      this.canvas.classList.remove("is-visible");
      const activeVideo = this.videos[mode];
      for (const video of Object.values(this.videos)) {
        video.style.visibility = "hidden";
        video.style.opacity = "0";
      }
      for (const image of Object.values(this.fallbackImages)) {
        if (!image) continue;
        image.style.visibility = "hidden";
        image.style.opacity = "0";
      }
      const ready = !forcePoster && this._videoReady(mode);
      this.posterLayer.src = this.assets.poster[mode];
      this.posterLayer.style.visibility = ready ? "hidden" : "visible";
      this.posterLayer.style.opacity = ready ? "0" : "1";
      if (ready) {
        activeVideo.style.visibility = "visible";
        activeVideo.style.opacity = "1";
        void this._playVideo(activeVideo);
      }
      this.stage.dataset.mode = mode;
      this.stage.dataset.fit = this.config.fit;
      this._updateDebug();
    }

    _ensureRenderer() {
      if (this.renderer) return this.renderer;
      if (typeof global.AstraTransitionWebGL2 !== "function") return null;
      this.renderer = new global.AstraTransitionWebGL2(this.canvas);
      return this.renderer;
    }

    _resizeRenderer() {
      if (this.renderer) this.renderer.resize(this.config.fit);
    }

    _scheduledMode(date) {
      const hour = date.getHours();
      const dayStart = this.config.dayStartHour;
      const nightStart = this.config.nightStartHour;
      if (dayStart === nightStart) return "day";
      const isDay = dayStart < nightStart
        ? hour >= dayStart && hour < nightStart
        : hour >= dayStart || hour < nightStart;
      return isDay ? "day" : "night";
    }

    _checkSchedule() {
      if (!this.mounted || this.config.edition !== "flagship" || this.config.mode !== "auto" || this.manualOverride) return;
      this._requestMode(this._scheduledMode(new Date()));
    }

    _stateFor(direction) {
      return direction === "day-to-night" ? "TRANS_DAY_TO_NIGHT" : "TRANS_NIGHT_TO_DAY";
    }

    _direction(fromMode, toMode) {
      return fromMode === "day" && toMode === "night" ? "day-to-night" : "night-to-day";
    }

    _requestMode(mode) {
      if (!["day", "night"].includes(mode) || this.destroyed || !this.mounted) return false;
      if (this.config.edition === "day" || this.config.edition === "night") return mode === this.config.edition;
      if (this.qaFrozen) this._abortTransition();
      if (this.transition || this.preparing) {
        this.pendingMode = mode;
        return true;
      }
      if (mode === this.activeMode) return true;
      if (this.paused) {
        this.pendingMode = mode;
        return true;
      }
      if (!this.config.transitionEnabled) {
        void this._activateImmediately(mode);
        return true;
      }
      void this._beginTransition(mode, false);
      return true;
    }

    async _activateImmediately(mode) {
      const previous = this.activeMode;
      if (previous && previous !== mode) this.videos[previous].pause();
      const poster = await this._awaitPoster(mode, 700);
      if (this.destroyed) return;
      const video = this._setVideoSource(mode);
      this.activeMode = mode;
      this.state = mode === "day" ? "STEADY_DAY" : "STEADY_NIGHT";
      this._setSteadyVisual(mode, !this._videoReady(mode));
      await this._prepareVideo(mode, 1100);
      if (this.destroyed) return;
      this._setSteadyVisual(mode, !this._videoReady(mode) && !poster);
      if (previous && previous !== mode) this._releaseVideo(previous);
      void this.audio.setMode(mode);
    }

    async _beginTransition(targetMode, qaMode, forcedFromMode) {
      if (this.preparing || this.transition || this.destroyed) {
        this.pendingMode = targetMode;
        return false;
      }
      const fromMode = forcedFromMode || this.activeMode;
      if (!fromMode || targetMode === fromMode) return false;
      this.preparing = true;
      this.preparingTarget = targetMode;
      const token = ++this.prepareToken;
      const direction = this._direction(fromMode, targetMode);
      const renderer = this._ensureRenderer();
      const atlasPromise = renderer && renderer.available
        ? renderer.loadAtlas(this.assets.atlas[targetMode])
        : Promise.resolve(false);
      const fromReady = this._videoReady(fromMode);
      const fromPosterPromise = fromReady ? Promise.resolve(null) : this._awaitPoster(fromMode, 900);
      const targetPosterPromise = this._awaitPoster(targetMode, 900);
      const targetReady = await this._prepareVideo(targetMode, 1200);
      const [fromPoster, targetPoster] = await Promise.all([fromPosterPromise, targetPosterPromise]);
      if (this.destroyed) return false;
      if (token !== this.prepareToken) {
        const newerPrepareOwnsTarget = this.preparing && this.preparingTarget === targetMode;
        if (!newerPrepareOwnsTarget && targetMode !== this.activeMode) this._releaseVideo(targetMode);
        return false;
      }
      if (!qaMode && this.pendingMode === fromMode) {
        this.pendingMode = null;
        this._releaseVideo(targetMode);
        this.preparing = false;
        this.preparingTarget = null;
        return false;
      }
      const fromSource = fromReady ? this.videos[fromMode] : fromPoster;
      const targetSource = targetReady ? this.videos[targetMode] : targetPoster;
      if (!fromSource || !targetSource) {
        this.preparing = false;
        this.preparingTarget = null;
        this.pendingMode = null;
        this._releaseVideo(targetMode);
        this._setSteadyVisual(fromMode, !fromReady);
        return false;
      }
      if (renderer && renderer.available) await Promise.race([atlasPromise, new Promise((resolve) => global.setTimeout(resolve, 320))]);
      if (this.destroyed) return false;
      if (token !== this.prepareToken) {
        const newerPrepareOwnsTarget = this.preparing && this.preparingTarget === targetMode;
        if (!newerPrepareOwnsTarget && targetMode !== this.activeMode) this._releaseVideo(targetMode);
        return false;
      }
      this.preparing = false;
      this.preparingTarget = null;
      this.pendingMode = null;
      this.qaFrozen = qaMode;
      this.transition = {
        fromMode,
        toMode: targetMode,
        direction,
        duration: durations[direction] / this.config.transitionSpeed,
        baseDuration: durations[direction],
        fromSource,
        toSource: targetSource,
        startTimestamp: null,
        progress: 0,
      };
      this.state = this._stateFor(direction);
      this.lastProgress = 0;
      this.stage.classList.add("is-transitioning");
      this.stage.classList.remove("is-fallback-transition");
      this.posterLayer.style.visibility = "hidden";
      this.posterLayer.style.opacity = "0";
      for (const video of Object.values(this.videos)) {
        video.style.visibility = "hidden";
        video.style.opacity = "0";
      }
      if (this.fallbackImages.day) this.fallbackImages.day.src = this.assets.poster.day;
      if (this.fallbackImages.night) this.fallbackImages.night.src = this.assets.poster.night;
      void this.audio.setMode(targetMode, this.transition.duration);
      void this.audio.playTransitionCue(direction);
      this._renderAt(0);
      if (!qaMode && !this.paused) this.rafId = global.requestAnimationFrame((timestamp) => this._tick(timestamp));
      this._updateDebug();
      return true;
    }

    _renderAt(progress) {
      if (!this.transition) return false;
      const value = clamp01(progress);
      const transition = this.transition;
      const renderer = this.renderer;
      const rendered = renderer && renderer.render({
        from: transition.fromSource,
        to: transition.toSource,
        progress: value,
        duration: transition.baseDuration,
        direction: transition.direction,
        fit: this.config.fit,
        shimmer: this.audio.shimmer,
      });
      transition.progress = value;
      this.lastProgress = value;
      if (rendered) {
        this.stage.classList.remove("is-fallback-transition");
        this.canvas.classList.add("is-visible");
        this._hideFallbackSources();
      } else {
        this.canvas.classList.remove("is-visible");
        this._renderFallback(value);
      }
      this._updateDebug();
      return Boolean(rendered);
    }

    _hideFallbackSources() {
      for (const video of Object.values(this.videos)) {
        video.style.visibility = "hidden";
        video.style.opacity = "0";
      }
      for (const image of Object.values(this.fallbackImages)) {
        if (!image) continue;
        image.style.visibility = "hidden";
        image.style.opacity = "0";
      }
    }

    _setFallbackOpacity(mode, opacity) {
      const amount = Math.max(0, Math.min(1, opacity));
      const video = this.videos[mode];
      const image = this.fallbackImages[mode];
      if (this._videoReady(mode)) {
        video.style.visibility = amount > 0 ? "visible" : "hidden";
        video.style.opacity = String(amount);
        if (image) {
          image.style.visibility = "hidden";
          image.style.opacity = "0";
        }
      } else if (image) {
        image.style.visibility = amount > 0 ? "visible" : "hidden";
        image.style.opacity = String(amount);
      }
    }

    _renderFallback(progress) {
      const transition = this.transition;
      if (!transition) return;
      this.stage.classList.add("is-fallback-transition");
      this.stage.classList.remove("is-transitioning");
      const elapsed = progress * transition.baseDuration;
      const phaseEnd = transition.direction === "day-to-night" ? 0.95 : 0.85;
      const bufferEnd = transition.direction === "day-to-night" ? 1.25 : 1.10;
      let fromOpacity = 0;
      let toOpacity = 0;
      if (elapsed < phaseEnd) fromOpacity = 1 - smoothstep(elapsed / phaseEnd);
      else if (elapsed >= bufferEnd) toOpacity = smoothstep((elapsed - bufferEnd) / Math.max(0.01, transition.baseDuration - bufferEnd));
      this._setFallbackOpacity(transition.fromMode, fromOpacity);
      this._setFallbackOpacity(transition.toMode, toOpacity);
      this.posterLayer.style.visibility = "hidden";
      this.posterLayer.style.opacity = "0";
    }

    _tick(timestamp) {
      this.rafId = 0;
      if (this.destroyed || this.paused || this.qaFrozen || !this.transition) return;
      if (this.transition.startTimestamp === null) this.transition.startTimestamp = timestamp;
      const elapsed = Math.max(0, timestamp - this.transition.startTimestamp) / 1000;
      const progress = Math.min(1, elapsed / Math.max(0.01, this.transition.duration));
      this._renderAt(progress);
      if (progress >= 1) {
        this._finishTransition();
        return;
      }
      this.rafId = global.requestAnimationFrame((nextTimestamp) => this._tick(nextTimestamp));
    }

    _finishTransition() {
      if (!this.transition) return;
      const transition = this.transition;
      const targetVideo = this.videos[transition.toMode];
      targetVideo.pause();
      this._renderAt(1);
      this.activeMode = transition.toMode;
      this.transition = null;
      this.state = this.activeMode === "day" ? "STEADY_DAY" : "STEADY_NIGHT";
      this.qaFrozen = false;
      this._setSteadyVisual(this.activeMode, !this._videoReady(this.activeMode));
      this._releaseVideo(transition.fromMode);
      if (this.renderer) this.renderer.releaseVideoTextures();
      void this.audio.setMode(this.activeMode);
      this._updateDebug();
      const pending = this.pendingMode;
      this.pendingMode = null;
      if (pending && pending !== this.activeMode) this._requestMode(pending);
      else this._checkSchedule();
    }

    _abortTransition() {
      this.qaFrozen = false;
      if (this.rafId) global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
      this.prepareToken += 1;
      this.preparing = false;
      this.preparingTarget = null;
      if (this.transition) {
        const otherMode = this.transition.toMode === this.activeMode ? this.transition.fromMode : this.transition.toMode;
        if (otherMode !== this.activeMode) this._releaseVideo(otherMode);
      }
      this.transition = null;
      this.pendingMode = null;
      if (this.activeMode) {
        this.state = this.activeMode === "day" ? "STEADY_DAY" : "STEADY_NIGHT";
        this._setSteadyVisual(this.activeMode, !this._videoReady(this.activeMode));
      }
    }

    setMode(mode) {
      if (mode === "auto") return this.clearManualOverride();
      if (!["day", "night"].includes(mode)) return false;
      if (this.config.edition === "day" || this.config.edition === "night") return mode === this.config.edition;
      this.manualOverride = mode;
      if (this.qaFrozen) this._abortTransition();
      return this._requestMode(mode);
    }

    clearManualOverride() {
      this.manualOverride = null;
      this.config = schema.sanitize({ ...this.config, mode: "auto" }, this.config.edition);
      this._checkSchedule();
      return true;
    }

    setSchedule(dayStartHour, nightStartHour) {
      this.config = schema.sanitize({
        ...this.config,
        dayStartHour: dayStartHour === undefined ? this.config.dayStartHour : dayStartHour,
        nightStartHour: nightStartHour === undefined ? this.config.nightStartHour : nightStartHour,
      }, this.config.edition);
      this._checkSchedule();
      return { dayStartHour: this.config.dayStartHour, nightStartHour: this.config.nightStartHour };
    }

    setTransitionEnabled(enabled) {
      this.config = schema.sanitize({ ...this.config, transitionEnabled: Boolean(enabled) }, this.config.edition);
    }

    setTransitionSpeed(speed) {
      this.config = schema.sanitize({ ...this.config, transitionSpeed: speed }, this.config.edition);
    }

    setAudioEnabled(enabled) {
      void this.audio.setEnabled(Boolean(enabled));
    }

    setAudioVolume(volume) {
      this.audio.setVolume(volume);
    }

    setAudioShimmer(amount) {
      this.audio.setShimmerAmount(amount);
    }

    setAudioData(values) {
      this.audio.setAudioData(values);
    }

    triggerTransition() {
      if (this.config.edition !== "flagship") return false;
      const intent = this.pendingMode || (this.transition && this.transition.toMode) || (this.preparing && this.preparingTarget) || this.activeMode;
      const target = intent === "day" ? "night" : "day";
      if (this.manualOverride) this.manualOverride = target;
      return this._requestMode(target);
    }

    async seekTransitionForQA(direction, progress01) {
      if (this.config.edition !== "flagship") return false;
      const normalized = String(direction).toLowerCase();
      const fromMode = normalized === "night-to-day" || normalized === "n2d" || normalized === "night" ? "night" : "day";
      const toMode = fromMode === "day" ? "night" : "day";
      this._abortTransition();
      if (this.activeMode !== fromMode) await this._activateImmediately(fromMode);
      const started = await this._beginTransition(toMode, true, fromMode);
      if (!started) return false;
      this.qaFrozen = true;
      const progress = clamp01(progress01);
      this._renderAt(progress);
      return { state: this.state, direction: this.transition.direction, progress, webgl: Boolean(this.renderer && this.renderer.available) };
    }

    resumeAfterQA() {
      if (!this.qaFrozen || !this.transition) return false;
      if (this.transition.progress >= 1) {
        this._finishTransition();
        return true;
      }
      this._abortTransition();
      return true;
    }

    setPaused(paused) {
      const next = Boolean(paused);
      if (next === this.paused) return;
      this.paused = next;
      if (next) {
        this.pauseStartedAt = global.performance.now();
        if (this.rafId) global.cancelAnimationFrame(this.rafId);
        this.rafId = 0;
        for (const video of Object.values(this.videos)) video.pause();
        void this.audio.setPaused(true);
        return;
      }
      const pauseDuration = Math.max(0, global.performance.now() - this.pauseStartedAt);
      if (this.transition && this.transition.startTimestamp !== null) this.transition.startTimestamp += pauseDuration;
      for (const mode of ["day", "night"]) {
        if (this.transition ? mode === this.transition.fromMode || mode === this.transition.toMode : mode === this.activeMode) {
          void this._playVideo(this.videos[mode]);
        }
      }
      void this.audio.setPaused(false);
      if (this.transition && !this.qaFrozen) this.rafId = global.requestAnimationFrame((timestamp) => this._tick(timestamp));
      const pending = this.pendingMode;
      this.pendingMode = null;
      if (pending) this._requestMode(pending);
      this._checkSchedule();
    }

    _updateDebug() {
      if (!this.debugOverlay || !this.debugEnabled) return;
      const direction = this.transition ? this.transition.direction : "steady";
      const progress = this.transition ? this.transition.progress.toFixed(3) : "—";
      this.debugOverlay.textContent = `${this.state || "BOOT"} · ${this.activeMode || "—"} · ${direction} · ${progress}`;
    }

    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this.prepareToken += 1;
      if (this.rafId) global.cancelAnimationFrame(this.rafId);
      if (this.scheduleTimer) global.clearInterval(this.scheduleTimer);
      if (this.resizeObserver) this.resizeObserver.disconnect();
      if (this._resizeHandler) global.removeEventListener("resize", this._resizeHandler);
      for (const mode of ["day", "night"]) {
        const video = this.videos[mode];
        const listeners = this.videoListeners.get(mode);
        if (video && listeners) {
          video.removeEventListener("loadeddata", listeners.onLoaded);
          video.removeEventListener("canplay", listeners.onLoaded);
          video.removeEventListener("error", listeners.onError);
          this._releaseVideo(mode);
        }
      }
      if (this.renderer) this.renderer.dispose();
      void this.audio.dispose();
      this.mounted = false;
    }
  }

  global.AstraEngineCore = Object.freeze({ EngineCore });
})(globalThis);
