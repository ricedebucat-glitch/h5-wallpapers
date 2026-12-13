(function (global) {
  class AudioEngine {
    constructor(paths) {
      this.paths = paths;
      this.enabled = false;
      this.volume = 0.18;
      this.shimmerAmount = 0;
      this.smoothedLevel = 0;
      this.context = null;
      this.master = null;
      this.elements = new Map();
      this.nodes = new Map();
      this.ambientMode = null;
      this.paused = false;
      this.destroyed = false;
    }

    _key(kind, name) {
      return `${kind}:${name}`;
    }

    _element(kind, name) {
      const key = this._key(kind, name);
      if (this.elements.has(key)) return this.elements.get(key);
      const path = kind === "ambient" ? this.paths.ambient[name] : this.paths.cue[name];
      const element = new Audio();
      element.preload = "none";
      element.loop = kind === "ambient";
      element.muted = false;
      element.addEventListener("error", () => {
        element.pause();
        element.removeAttribute("src");
        element.load();
        this.nodes.delete(key);
      }, { once: true });
      element.src = path;
      this.elements.set(key, element);
      return element;
    }

    _ensureAudioGraph() {
      if (this.context || typeof global.AudioContext !== "function") return Boolean(this.context);
      try {
        this.context = new global.AudioContext();
        this.master = this.context.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.context.destination);
        return true;
      } catch (_error) {
        this.context = null;
        this.master = null;
        return false;
      }
    }

    _gainFor(kind, name, element) {
      const key = this._key(kind, name);
      if (this.nodes.has(key)) return this.nodes.get(key).gain;
      if (!this._ensureAudioGraph()) return null;
      try {
        const source = this.context.createMediaElementSource(element);
        const gain = this.context.createGain();
        source.connect(gain);
        gain.connect(this.master);
        this.nodes.set(key, { source, gain });
        return gain;
      } catch (_error) {
        return null;
      }
    }

    _setGain(gain, value, seconds) {
      if (!gain || !this.context) return;
      const now = this.context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, value)), now + Math.max(0.01, seconds));
    }

    async _play(element) {
      try {
        const result = element.play();
        if (result && typeof result.then === "function") await result;
      } catch (_error) {
        return false;
      }
      return true;
    }

    async setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (!this.enabled) {
        for (const element of this.elements.values()) element.pause();
        if (this.context && this.context.state === "running") {
          try {
            await this.context.suspend();
          } catch (_error) {
            return;
          }
        }
        return;
      }
      if (this.paused || !this.ambientMode) return;
      if (this.context && this.context.state === "suspended") {
        try {
          await this.context.resume();
        } catch (_error) {
          this.context = null;
          this.master = null;
          this.nodes.clear();
        }
      }
      await this.setMode(this.ambientMode);
    }

    setVolume(value) {
      const number = Number(value);
      this.volume = Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : 0.18;
      if (this.master && this.context) {
        this.master.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.04);
      } else {
        for (const [key, element] of this.elements) {
          const isCue = key.startsWith("cue:");
          element.volume = this.volume * (isCue ? 0.14 : 1);
        }
      }
    }

    setShimmerAmount(value) {
      const number = Number(value);
      this.shimmerAmount = Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : 0;
    }

    async setMode(mode, fadeSeconds) {
      if (!this.enabled || this.paused || !["day", "night"].includes(mode)) {
        this.ambientMode = mode;
        return;
      }
      const fade = Number.isFinite(Number(fadeSeconds)) ? Math.max(0.05, Number(fadeSeconds)) : 1.2;
      const previous = this.ambientMode;
      this.ambientMode = mode;
      const nextElement = this._element("ambient", mode);
      const nextGain = this._gainFor("ambient", mode, nextElement);
      if (nextGain) this._setGain(nextGain, 1, fade);
      else nextElement.volume = this.volume;
      await this._play(nextElement);
      if (previous && previous !== mode) {
        const previousElement = this._element("ambient", previous);
        const previousGain = this._gainFor("ambient", previous, previousElement);
        if (previousGain) {
          this._setGain(previousGain, 0, fade);
          global.setTimeout(() => previousElement.pause(), Math.ceil(fade * 1000) + 100);
        } else {
          previousElement.pause();
        }
      }
    }

    async playTransitionCue(direction) {
      if (!this.enabled || this.paused) return;
      const name = direction === "day-to-night" ? "dayToNight" : "nightToDay";
      const element = this._element("cue", name);
      element.loop = false;
      try {
        element.currentTime = 0;
      } catch (_error) {
        return;
      }
      const gain = this._gainFor("cue", name, element);
      if (gain) this._setGain(gain, 0.14, 0.05);
      else element.volume = this.volume * 0.14;
      await this._play(element);
    }

    setAudioData(values) {
      if (!values || typeof values.length !== "number") return;
      const count = Math.min(128, values.length);
      let sum = 0;
      for (let index = 0; index < count; index += 1) sum += Number(values[index]) || 0;
      const level = count ? Math.max(0, Math.min(1, sum / count)) : 0;
      this.smoothedLevel += (level - this.smoothedLevel) * (level > this.smoothedLevel ? 0.16 : 0.06);
    }

    get shimmer() {
      return this.smoothedLevel * this.shimmerAmount;
    }

    async setPaused(paused) {
      this.paused = Boolean(paused);
      if (this.paused) {
        for (const element of this.elements.values()) element.pause();
        if (this.context && this.context.state === "running") {
          try {
            await this.context.suspend();
          } catch (_error) {
            return;
          }
        }
        return;
      }
      if (this.enabled) {
        if (this.context && this.context.state === "suspended") {
          try {
            await this.context.resume();
          } catch (_error) {
            this.context = null;
            this.master = null;
            this.nodes.clear();
          }
        }
        if (this.ambientMode) await this.setMode(this.ambientMode);
      }
    }

    async dispose() {
      this.destroyed = true;
      for (const element of this.elements.values()) {
        element.pause();
        element.removeAttribute("src");
        element.load();
      }
      this.elements.clear();
      this.nodes.clear();
      if (this.context) {
        try {
          await this.context.close();
        } catch (_error) {
          return;
        }
      }
      this.context = null;
      this.master = null;
    }
  }

  global.AstraAudioEngine = AudioEngine;
})(globalThis);
