(function (global) {
  const schema = global.AstraConfigSchema;
  const saved = {
    mode: "auto",
    dayStartHour: 7,
    nightStartHour: 19,
    previewTransition: false,
    transitionEnabled: true,
    transitionSpeed: 1,
    audioEnabled: false,
    audioVolume: 0.18,
    audioShimmer: 0,
  };
  let engine = null;
  let previewInitialized = false;
  let previousPreviewValue = false;
  let propertiesInitialized = false;
  let lastAppliedMode = null;
  let wallpaperPaused = false;
  let pageHidden = Boolean(global.document && global.document.hidden);

  function boolValue(value) {
    return value === true || value === 1 || value === "true";
  }

  function propertyValue(properties, key) {
    if (!properties || !Object.prototype.hasOwnProperty.call(properties, key)) return undefined;
    const property = properties[key];
    return property && Object.prototype.hasOwnProperty.call(property, "value") ? property.value : undefined;
  }

  function readProperties(properties) {
    const mode = propertyValue(properties, "world_mode");
    if (mode === "day" || mode === "night" || mode === "auto") saved.mode = mode;
    const dayStart = propertyValue(properties, "day_start_hour");
    const nightStart = propertyValue(properties, "night_start_hour");
    if (dayStart !== undefined) saved.dayStartHour = Number(dayStart);
    if (nightStart !== undefined) saved.nightStartHour = Number(nightStart);
    const preview = propertyValue(properties, "preview_transition");
    if (preview !== undefined) saved.previewTransition = boolValue(preview);
    const transitionEnabled = propertyValue(properties, "transition_enabled");
    if (transitionEnabled !== undefined) saved.transitionEnabled = boolValue(transitionEnabled);
    const speed = propertyValue(properties, "transition_speed");
    if (speed !== undefined) saved.transitionSpeed = Number(speed) / 100;
    const audioEnabled = propertyValue(properties, "audio_enabled");
    if (audioEnabled !== undefined) saved.audioEnabled = boolValue(audioEnabled);
    const volume = propertyValue(properties, "audio_volume");
    if (volume !== undefined) saved.audioVolume = Number(volume) / 100;
    const shimmer = propertyValue(properties, "audio_shimmer");
    if (shimmer !== undefined) saved.audioShimmer = Number(shimmer) / 100;
  }

  function applyProperties(triggerPreview) {
    if (!engine) return;
    engine.setSchedule(saved.dayStartHour, saved.nightStartHour);
    engine.setTransitionEnabled(saved.transitionEnabled);
    engine.setTransitionSpeed(saved.transitionSpeed);
    engine.setAudioEnabled(saved.audioEnabled);
    engine.setAudioVolume(saved.audioVolume);
    engine.setAudioShimmer(saved.audioShimmer);
    if (lastAppliedMode !== saved.mode) {
      if (saved.mode === "auto") engine.clearManualOverride();
      else engine.setMode(saved.mode);
      lastAppliedMode = saved.mode;
    }
    if (!previewInitialized) {
      previousPreviewValue = saved.previewTransition;
      previewInitialized = true;
    } else if (triggerPreview && saved.previewTransition && !previousPreviewValue) {
      engine.triggerTransition();
    }
    previousPreviewValue = saved.previewTransition;
  }

  function updatePausedState() {
    if (engine) engine.setPaused(wallpaperPaused || pageHidden);
  }

  function boot() {
    if (engine || !global.AstraEngineCore) return;
    const edition = global.ASTRA_EDITION || "flagship";
    const config = schema.sanitize({
      mode: saved.mode,
      dayStartHour: saved.dayStartHour,
      nightStartHour: saved.nightStartHour,
      transitionEnabled: saved.transitionEnabled,
      transitionSpeed: saved.transitionSpeed,
      audioEnabled: saved.audioEnabled,
      audioVolume: saved.audioVolume,
      audioShimmer: saved.audioShimmer,
    }, edition);
    engine = new global.AstraEngineCore.EngineCore({ edition, config });
    engine.mount();
    lastAppliedMode = saved.mode;
    global.ASTRA_APP = engine;
    global.ASTRA_ENGINE = Object.freeze({
      setMode: (mode) => engine.setMode(mode),
      triggerTransition: () => engine.triggerTransition(),
      seekTransitionForQA: (direction, progress01) => engine.seekTransitionForQA(direction, progress01),
      resumeAfterQA: () => engine.resumeAfterQA(),
      get state() { return engine.state; },
      get mode() { return engine.activeMode; },
    });
    applyProperties(false);
    updatePausedState();
  }

  global.wallpaperPropertyListener = {
    applyUserProperties(properties) {
      readProperties(properties);
      const triggerPreview = propertiesInitialized && Boolean(engine);
      propertiesInitialized = true;
      applyProperties(triggerPreview);
    },
    setPaused(paused) {
      wallpaperPaused = Boolean(paused);
      updatePausedState();
    },
  };

  if (typeof global.wallpaperRegisterAudioListener === "function") {
    global.wallpaperRegisterAudioListener((audioArray) => {
      if (engine) engine.setAudioData(audioArray);
    });
  }

  global.document.addEventListener("visibilitychange", () => {
    pageHidden = global.document.hidden;
    updatePausedState();
  });
  global.addEventListener("pagehide", () => {
    if (engine) engine.destroy();
    engine = null;
  }, { once: true });
  if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})(globalThis);
