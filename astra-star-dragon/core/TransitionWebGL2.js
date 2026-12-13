(function (global) {
  const vertexSource = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 position = gl_VertexID == 0 ? vec2(-1.0, -1.0) : gl_VertexID == 1 ? vec2(3.0, -1.0) : vec2(-1.0, 3.0);
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

  const fragmentSource = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform sampler2D uAtlas;
uniform vec2 uCoverScale;
uniform vec2 uCoverOffset;
uniform vec4 uContainRect;
uniform int uFitMode;
uniform float uProgress;
uniform float uSeconds;
uniform float uDirection;
uniform float uShimmer;
uniform float uAtlasReady;
const vec2 DAY_ANCHOR = vec2(1845.0 / 3840.0, 1678.0 / 2160.0);
const vec2 NIGHT_ANCHOR = vec2(1795.0 / 3840.0, 1735.0 / 2160.0);
const vec2 DAY_GATE_FOCUS = vec2(1200.0 / 3840.0, 950.0 / 2160.0);
const vec3 MIRROR = vec3(0.010, 0.013, 0.020);
vec3 toLinear(vec3 value) {
  bvec3 low = lessThanEqual(value, vec3(0.04045));
  vec3 lower = value / 12.92;
  vec3 upper = pow((value + 0.055) / 1.055, vec3(2.4));
  return mix(upper, lower, low);
}
vec3 toSrgb(vec3 value) {
  vec3 safeValue = max(value, vec3(0.0));
  bvec3 low = lessThanEqual(safeValue, vec3(0.0031308));
  vec3 lower = safeValue * 12.92;
  vec3 upper = 1.055 * pow(safeValue, vec3(1.0 / 2.4)) - 0.055;
  return clamp(mix(upper, lower, low), 0.0, 1.0);
}
float segmentDistance(vec2 point, vec2 startPoint, vec2 endPoint) {
  vec2 segment = endPoint - startPoint;
  float amount = clamp(dot(point - startPoint, segment) / max(dot(segment, segment), 0.0001), 0.0, 1.0);
  return length(point - (startPoint + amount * segment));
}
void main() {
  vec2 screenUv = vec2(vUv.x, 1.0 - vUv.y);
  bool outsideContain = false;
  vec2 sourceUv = screenUv;
  if (uFitMode == 0) {
    sourceUv = screenUv * uCoverScale + uCoverOffset;
  } else {
    vec2 containEnd = uContainRect.xy + uContainRect.zw;
    outsideContain = any(lessThan(screenUv, uContainRect.xy)) || any(greaterThan(screenUv, containEnd));
    sourceUv = (screenUv - uContainRect.xy) / max(uContainRect.zw, vec2(0.000001));
  }
  vec2 textureUv = vec2(sourceUv.x, 1.0 - sourceUv.y);
  vec4 fromSample = texture(uFrom, textureUv);
  vec4 toSample = texture(uTo, textureUv);
  if (outsideContain) {
    bool endpoint = uProgress <= 0.000001 || uProgress >= 0.999999;
    vec3 edgeColor = endpoint ? vec3(4.0, 7.0, 12.0) / 255.0 : toSrgb(MIRROR);
    outColor = vec4(edgeColor, 1.0);
    return;
  }
  if (uProgress <= 0.000001) {
    outColor = vec4(fromSample.rgb, 1.0);
    return;
  }
  if (uProgress >= 0.999999) {
    outColor = vec4(toSample.rgb, 1.0);
    return;
  }
  float firstPhaseEnd = uDirection > 0.0 ? 0.95 : 0.85;
  float bufferEnd = uDirection > 0.0 ? 1.25 : 1.10;
  float totalDuration = uDirection > 0.0 ? 3.20 : 2.80;
  vec3 result = MIRROR;
  if (uSeconds < firstPhaseEnd) {
    float extinguish = smoothstep(0.0, firstPhaseEnd, uSeconds);
    result = mix(toLinear(fromSample.rgb), MIRROR, extinguish);
  } else if (uSeconds < bufferEnd) {
    float transfer = smoothstep(firstPhaseEnd, bufferEnd, uSeconds);
    vec2 sparkStart = uDirection > 0.0 ? DAY_ANCHOR : NIGHT_ANCHOR;
    vec2 sparkEnd = uDirection > 0.0 ? NIGHT_ANCHOR : DAY_ANCHOR;
    vec2 sparkUv = mix(sparkStart, sparkEnd, transfer);
    vec2 distancePx = (sourceUv - sparkUv) * vec2(3840.0, 2160.0);
    float core = exp(-dot(distancePx, distancePx) / 13.0);
    float halo = exp(-dot(distancePx, distancePx) / 430.0);
    float shimmer = 1.0 + clamp(uShimmer, 0.0, 1.0) * 0.08;
    result = MIRROR + vec3(0.78, 0.90, 1.0) * (core * 0.72 + halo * 0.055) * shimmer;
  } else {
    float revealProgress = clamp((uSeconds - bufferEnd) / max(totalDuration - bufferEnd, 0.0001), 0.0, 1.0);
    vec2 anchor = uDirection > 0.0 ? NIGHT_ANCHOR : DAY_ANCHOR;
    vec2 distancePx = (sourceUv - anchor) * vec2(3840.0, 2160.0);
    float distanceFromAnchor = length(distancePx);
    float radius = mix(18.0, 2900.0, smoothstep(0.0, 1.0, revealProgress));
    float reveal = 1.0 - smoothstep(radius - 90.0, radius + 90.0, distanceFromAnchor);
    result = mix(MIRROR, toLinear(toSample.rgb), reveal);
    float safeFade = smoothstep(692.0 / 3840.0, 756.0 / 3840.0, sourceUv.x);
    float atlasMark = uAtlasReady > 0.5 ? texture(uAtlas, textureUv).a : 0.0;
    if (uDirection > 0.0) {
      float ring = exp(-pow(abs(distanceFromAnchor - radius) / 3.5, 2.0));
      result += vec3(0.58, 0.76, 0.95) * ring * safeFade * (0.025 + 0.018 * atlasMark);
    } else {
      vec2 pixel = sourceUv * vec2(3840.0, 2160.0);
      vec2 seam = DAY_ANCHOR * vec2(3840.0, 2160.0);
      vec2 focus = DAY_GATE_FOCUS * vec2(3840.0, 2160.0);
      vec2 activeEnd = mix(seam, focus, revealProgress);
      float rayDistance = segmentDistance(pixel, seam, activeEnd);
      float ray = exp(-pow(rayDistance / 2.8, 2.0)) * (1.0 - smoothstep(0.88, 1.0, revealProgress));
      float ring = exp(-pow(abs(distanceFromAnchor - radius) / 3.5, 2.0));
      result += vec3(0.62, 0.80, 1.0) * (ray * 0.038 + ring * 0.012 + atlasMark * 0.006) * safeFade;
    }
  }
  outColor = vec4(toSrgb(result), 1.0);
}`;

  class TransitionWebGL2 {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = null;
      this.program = null;
      this.locations = null;
      this.textures = [];
      this.textureSizes = new WeakMap();
      this.atlasReady = false;
      this.available = false;
      this.lost = false;
      this.vertexArray = null;
      this._handleLost = (event) => {
        event.preventDefault();
        this.lost = true;
        this.available = false;
      };
      canvas.addEventListener("webglcontextlost", this._handleLost, false);
      try {
        this.gl = canvas.getContext("webgl2", {
          alpha: false,
          antialias: false,
          depth: false,
          desynchronized: true,
          powerPreference: "high-performance",
          premultipliedAlpha: false,
          preserveDrawingBuffer: false,
          stencil: false,
        });
        if (!this.gl) return;
        this.program = this._createProgram(vertexSource, fragmentSource);
        this.vertexArray = this.gl.createVertexArray();
        this.gl.bindVertexArray(this.vertexArray);
        this.locations = this._getLocations();
        this.textures = [this._createTexture(), this._createTexture(), this._createTexture()];
        this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, true);
        this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        this.gl.pixelStorei(this.gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, this.gl.BROWSER_DEFAULT_WEBGL);
        if ("drawingBufferColorSpace" in this.gl) this.gl.drawingBufferColorSpace = "srgb";
        this.available = true;
      } catch (_error) {
        this.available = false;
      }
    }

    _compile(type, source) {
      const shader = this.gl.createShader(type);
      if (!shader) throw new Error("Shader allocation failed");
      this.gl.shaderSource(shader, source);
      this.gl.compileShader(shader);
      if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
        this.gl.deleteShader(shader);
        throw new Error("Shader compile failed");
      }
      return shader;
    }

    _createProgram(vertex, fragment) {
      const program = this.gl.createProgram();
      const vertexShader = this._compile(this.gl.VERTEX_SHADER, vertex);
      const fragmentShader = this._compile(this.gl.FRAGMENT_SHADER, fragment);
      this.gl.attachShader(program, vertexShader);
      this.gl.attachShader(program, fragmentShader);
      this.gl.linkProgram(program);
      this.gl.deleteShader(vertexShader);
      this.gl.deleteShader(fragmentShader);
      if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
        this.gl.deleteProgram(program);
        throw new Error("Program link failed");
      }
      return program;
    }

    _getLocations() {
      const names = ["uFrom", "uTo", "uAtlas", "uCoverScale", "uCoverOffset", "uContainRect", "uFitMode", "uProgress", "uSeconds", "uDirection", "uShimmer", "uAtlasReady"];
      return Object.fromEntries(names.map((name) => [name, this.gl.getUniformLocation(this.program, name)]));
    }

    _createTexture() {
      const texture = this.gl.createTexture();
      if (!texture) throw new Error("Texture allocation failed");
      this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
      this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, 1, 1, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      this.textureSizes.set(texture, [1, 1]);
      return texture;
    }

    resize(fit) {
      if (!this.gl || this.lost) return;
      const rect = this.canvas.getBoundingClientRect();
      const ratio = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
      const width = Math.max(1, Math.round(rect.width * ratio));
      const height = Math.max(1, Math.round(rect.height * ratio));
      if (this.canvas.width !== width || this.canvas.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
      }
      this.gl.viewport(0, 0, width, height);
      this.fit = fit === "contain" ? "contain" : "cover";
    }

    async loadAtlas(url) {
      this.atlasReady = false;
      if (!this.gl || this.lost || !url) return false;
      const image = new Image();
      image.decoding = "async";
      const loaded = await new Promise((resolve) => {
        let settled = false;
        const finish = (value) => {
          if (settled) return;
          settled = true;
          resolve(value);
        };
        image.onload = () => finish(true);
        image.onerror = () => finish(false);
        image.src = url;
        if (image.complete && image.naturalWidth > 0) finish(true);
      });
      if (!loaded || !this.gl || this.lost) return false;
      try {
        this.gl.bindTexture(this.gl.TEXTURE_2D, this.textures[2]);
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, image);
        this.atlasReady = true;
        return true;
      } catch (_error) {
        this.atlasReady = false;
        return false;
      }
    }

    _fitUniforms(sourceWidth, sourceHeight, fit) {
      const viewportAspect = this.canvas.width / Math.max(1, this.canvas.height);
      const sourceAspect = sourceWidth / Math.max(1, sourceHeight);
      if (fit === "contain") {
        if (sourceAspect > viewportAspect) {
          const height = viewportAspect / sourceAspect;
          return { scale: [1, 1], offset: [0, 0], rect: [0, (1 - height) * 0.5, 1, height], mode: 1 };
        }
        const width = sourceAspect / viewportAspect;
        return { scale: [1, 1], offset: [0, 0], rect: [(1 - width) * 0.5, 0, width, 1], mode: 1 };
      }
      if (sourceAspect > viewportAspect) {
        const width = viewportAspect / sourceAspect;
        return { scale: [width, 1], offset: [(1 - width) * 0.5, 0], rect: [0, 0, 1, 1], mode: 0 };
      }
      const height = sourceAspect / viewportAspect;
      return { scale: [1, height], offset: [0, (1 - height) * 0.5], rect: [0, 0, 1, 1], mode: 0 };
    }

    _upload(texture, source) {
      if (!source) return false;
      if (source.tagName === "VIDEO" && source.readyState < 2) return false;
      if (source.tagName === "IMG" && (!source.complete || source.naturalWidth < 1)) return false;
      const width = source.videoWidth || source.naturalWidth || source.width;
      const height = source.videoHeight || source.naturalHeight || source.height;
      if (!width || !height) return false;
      this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
      const size = this.textureSizes.get(texture);
      if (!size || size[0] !== width || size[1] !== height) {
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, source);
        this.textureSizes.set(texture, [width, height]);
      } else {
        this.gl.texSubImage2D(this.gl.TEXTURE_2D, 0, 0, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, source);
      }
      return true;
    }

    render(options) {
      if (!this.available || !this.gl || this.lost) return false;
      try {
        this.resize(options.fit);
        if (!this._upload(this.textures[0], options.from) || !this._upload(this.textures[1], options.to)) return false;
        const width = options.from.videoWidth || options.from.naturalWidth || 3840;
        const height = options.from.videoHeight || options.from.naturalHeight || 2160;
        const fit = this._fitUniforms(width, height, options.fit);
        const gl = this.gl;
        gl.useProgram(this.program);
        gl.bindVertexArray(this.vertexArray);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textures[0]);
        gl.uniform1i(this.locations.uFrom, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.textures[1]);
        gl.uniform1i(this.locations.uTo, 1);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, this.textures[2]);
        gl.uniform1i(this.locations.uAtlas, 2);
        gl.uniform2fv(this.locations.uCoverScale, fit.scale);
        gl.uniform2fv(this.locations.uCoverOffset, fit.offset);
        gl.uniform4fv(this.locations.uContainRect, fit.rect);
        gl.uniform1i(this.locations.uFitMode, fit.mode);
        gl.uniform1f(this.locations.uProgress, Math.max(0, Math.min(1, options.progress)));
        gl.uniform1f(this.locations.uSeconds, options.progress * options.duration);
        gl.uniform1f(this.locations.uDirection, options.direction === "day-to-night" ? 1 : -1);
        gl.uniform1f(this.locations.uShimmer, Math.max(0, Math.min(1, options.shimmer || 0)));
        gl.uniform1f(this.locations.uAtlasReady, this.atlasReady ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
      } catch (_error) {
        this.available = false;
        return false;
      }
    }

    releaseVideoTextures() {
      if (!this.gl || this.lost) return;
      for (const texture of this.textures.slice(0, 2)) {
        this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, 1, 1, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        this.textureSizes.set(texture, [1, 1]);
      }
    }

    dispose() {
      if (this.gl && !this.lost) {
        for (const texture of this.textures) this.gl.deleteTexture(texture);
        if (this.vertexArray) this.gl.deleteVertexArray(this.vertexArray);
        if (this.program) this.gl.deleteProgram(this.program);
      }
      this.canvas.removeEventListener("webglcontextlost", this._handleLost, false);
      this.available = false;
      this.gl = null;
    }
  }

  global.AstraTransitionWebGL2 = TransitionWebGL2;
})(globalThis);
