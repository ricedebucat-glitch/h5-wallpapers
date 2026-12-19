/*
 * PROJECT ARGON // GEMINI — page bootstrap.
 * Standard static-site entry: plain scripts, every dependency is a relative URL.
 * Works when double-clicking index.html (file://) and over http(s).
 */
(() => {
  // Relative to this script file, so the site can live in any folder or subpath.
  const CHARACTER_URL = new URL("../assets/character.png", document.currentScript.src).href;

  (async () => {
    const canvas = document.getElementById("wp");
    const engine = new window.Argon.WallpaperEngine(canvas);
    // Debug handle, e.g. Argon.engine.renderPhase(0.5)
    window.Argon.engine = engine;
    await engine.init(CHARACTER_URL);

    let tx = 0, ty = 0;
    window.addEventListener("mousemove", (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    const LOOP_MS = 16000;
    const t0 = performance.now();
    function tick(now) {
      engine.mouseX += (tx - engine.mouseX) * 0.06;
      engine.mouseY += (ty - engine.mouseY) * 0.06;
      engine.renderPhase(((now - t0) % LOOP_MS) / LOOP_MS);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
})();
