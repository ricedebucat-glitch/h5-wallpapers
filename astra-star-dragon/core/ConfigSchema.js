(function (global) {
  const editions = new Set(["flagship", "day", "night"]);
  const modes = new Set(["auto", "day", "night"]);
  const defaults = Object.freeze({
    edition: "flagship",
    mode: "auto",
    dayStartHour: 7,
    nightStartHour: 19,
    transitionEnabled: true,
    transitionSpeed: 1,
    audioEnabled: false,
    audioVolume: 0.18,
    audioShimmer: 0,
    fit: "cover",
  });
  const assetPaths = Object.freeze({
    video: Object.freeze({ day: "assets/video/astra_day_4k60_vp9.webm", night: "assets/video/astra_night_4k60_vp9.webm" }),
    poster: Object.freeze({ day: "assets/posters/day_poster.jpg", night: "assets/posters/night_poster.jpg" }),
    atlas: Object.freeze({ day: "assets/atlases/day_transition_atlas.png", night: "assets/atlases/night_transition_atlas.png" }),
    audio: Object.freeze({
      ambient: Object.freeze({ day: "assets/audio/day_ambient_53s.ogg", night: "assets/audio/night_ambient_67s.ogg" }),
      cue: Object.freeze({ dayToNight: "assets/audio/trans_day_to_night_3200ms.ogg", nightToDay: "assets/audio/trans_night_to_day_2800ms.ogg" }),
    }),
  });

  function clamp(value, minimum, maximum, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
  }

  function sanitize(input, requestedEdition) {
    const source = input && typeof input === "object" ? input : {};
    const edition = editions.has(requestedEdition) ? requestedEdition : defaults.edition;
    const fixedMode = edition === "day" ? "day" : edition === "night" ? "night" : null;
    const requestedMode = modes.has(source.mode) ? source.mode : defaults.mode;
    return Object.freeze({
      edition,
      mode: fixedMode || requestedMode,
      dayStartHour: Math.round(clamp(source.dayStartHour, 0, 23, defaults.dayStartHour)),
      nightStartHour: Math.round(clamp(source.nightStartHour, 0, 23, defaults.nightStartHour)),
      transitionEnabled: source.transitionEnabled === undefined ? defaults.transitionEnabled : source.transitionEnabled === true,
      transitionSpeed: clamp(source.transitionSpeed, 0.5, 1.5, defaults.transitionSpeed),
      audioEnabled: source.audioEnabled === true,
      audioVolume: clamp(source.audioVolume, 0, 1, defaults.audioVolume),
      audioShimmer: clamp(source.audioShimmer, 0, 1, defaults.audioShimmer),
      fit: source.fit === "contain" ? "contain" : defaults.fit,
    });
  }

  const resolvedAssets = Object.freeze({ ...assetPaths, video: Object.freeze({ ...assetPaths.video, ...(global.ASTRA_ASSET_OVERRIDES && global.ASTRA_ASSET_OVERRIDES.video || {}) }) });
  global.AstraConfigSchema = Object.freeze({ defaultConfig: defaults, assetPaths: resolvedAssets, editions: Object.freeze(Array.from(editions)), modes: Object.freeze(Array.from(modes)), sanitize });
})(globalThis);
