// Default Orbit background from the portfolio owner's Silverfield Motion Studies.
(() => {
  "use strict";
  const tau = Math.PI * 2;
  function randomSource(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function orbitPoint(u, v, grain) {
    const a = u * tau;
    const b = v * tau;
    const rough = (grain - .5) * .13;
    const { sin, cos } = Math;
      const radius = .94 + .15 * sin(a * 2 - .4) + .12 * cos(a * 3 + .5);
      const twist = b + 1.6 * sin(a) + .7 * sin(a * 2);
      const ridge = sin(a * 10 + sin(b * 2) * 2.2) * cos(b * 3 - a * 2);
      const tube = .37 + .10 * cos(a * 3) + .095 * ridge + rough;
      const distance = radius + tube * cos(twist);
      const x = cos(a) * distance;
      const y = sin(a) * distance * .91;
      const z = tube * sin(twist) + .29 * cos(a * 2 - .6);
      const foil = Math.pow(Math.max(0, sin(12 * a + 3 * b + 3 * sin(b + 2 * a))), 9);
      return [
        .91 * x + .39 * y,
        -.33 * x + .77 * y + .38 * z,
        .37 * x - .22 * y + .91 * z,
        Math.max(.07, .30 + .32 * sin(twist + .85) + .16 * ridge + .16 * sin(7 * a + b * 5) + .24 * foil),
      ];
  }

  function makePoints(count) {
    const random = randomSource(19621);
    const result = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const u = random();
      const v = random();
      const grain = random();
      if (i % 19 === 0) {
        result.set([(u - .5) * 3.5, (v - .5) * 2.9, grain - .5, .035 + grain * .055], i * 4);
      } else {
        result.set(orbitPoint(u, v, grain), i * 4);
      }
    }
    return result;
  }

  function createCanvasRenderer(surface, compact) {
    const ctx = surface.getContext("2d");
    if (!ctx) return null;
    const points = makePoints(compact ? 6200 : 11000);
    let time = 0;
    let px = 0;
    let py = 0;
    let energy = 0;
    return {
      resize(size) {
        ctx.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
      },
      draw(dt, size, pointer) {
        time += dt;
        const ease = 1 - Math.exp(-dt * 6);
        px += (pointer.x - px) * ease;
        py += (pointer.y - py) * ease;
        energy += (pointer.active - energy) * ease;
        const yaw = Math.sin(time * .24) * .24 + px * .3;
        const pitch = Math.sin(time * .31) * .13 - py * .2;
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const cx = Math.cos(pitch), sx = Math.sin(pitch);
        const centerX = size.width / 2 + size.x;
        const centerY = size.height / 2 - size.y;
        const pointerX = (px + 1) * size.width / 2;
        const pointerY = (1 - py) * size.height / 2;
        const influence = size.radius * size.radius * .1;
        ctx.clearRect(0, 0, size.width, size.height);
        ctx.globalCompositeOperation = "lighter";
        const colors = ["#b1a0f3", "#efefff"];
        for (let band = 0; band < colors.length; band++) {
          ctx.fillStyle = colors[band];
          for (let i = band * 4; i < points.length; i += 8) {
            const x = points[i], y = points[i + 1], z = points[i + 2];
            const zTurn = z * cy - x * sy;
            const depth = y * sx + zTurn * cx;
            const perspective = 1 + depth * .23;
            let screenX = centerX + (x * cy + z * sy) * size.radius * perspective;
            let screenY = centerY - (y * cx - zTurn * sx) * size.radius * perspective;
            if (energy > .025) {
              const dx = screenX - pointerX;
              const dy = screenY - pointerY;
              const d2 = dx * dx + dy * dy;
              if (d2 < influence * 4) {
                const falloff = Math.exp(-d2 / influence) * energy;
                screenX += (dx * .43 - dy * .21) * falloff;
                screenY += (dy * .43 + dx * .21) * falloff;
              }
            }
            const bright = i % 116 === 0;
            const sparkle = bright ? (1.13 + .4 * Math.sin(time * 1.6 + i * .39)) : .73;
            ctx.globalAlpha = Math.min(1, points[i + 3] * (.55 + .37 * perspective) * sparkle);
            const dot = (bright ? 2.2 : 1.14) * perspective;
            ctx.fillRect(screenX, screenY, dot, dot);
          }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      },
    };
  }

  const vertex = `
  attribute vec4 aOrbit;
  uniform vec2 uViewport;
  uniform vec2 uCenter;
  uniform vec2 uPointer;
  uniform float uTime;
  uniform float uRadius;
  uniform float uRatio;
  uniform float uEnergy;
  varying float vLight;
  varying float vDepth;
  varying float vSeed;
  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 19.731))) * 43758.5453);
  }
  void main() {
    vec4 state = aOrbit;
    vec3 p = state.xyz;
    float seed = hash(aOrbit.xyz);
    float ax = uPointer.y * -.38 + sin(uTime * .25) * .12;
    float ay = uPointer.x * .50 + sin(uTime * .19) * .23;
    p.yz = mat2(cos(ax), sin(ax), -sin(ax), cos(ax)) * p.yz;
    p.xz = mat2(cos(ay), sin(ay), -sin(ay), cos(ay)) * p.xz;
    float ripple = sin(10.0 * p.y + 7.0 * p.x + uTime * .9 + seed) * .020;
    p.xy *= 1.0 + ripple;
    float perspective = 1.0 + p.z * .24;
    vec2 screen = p.xy * perspective * uRadius + uCenter;
    vec2 delta = screen - uPointer * uViewport * .5;
    float falloff = exp(-dot(delta, delta) / (uRadius * uRadius * .075));
    screen += (delta * .55 + vec2(-delta.y, delta.x) * .29) * falloff * uEnergy;
    gl_Position = vec4(screen / (uViewport * .5), 0.0, 1.0);
    float spark = pow(seed, 15.0);
    gl_PointSize = max(1., (1.24 + seed * .91 + spark * 3.15) * uRatio * perspective);
    float shimmer = .78 + .22 * sin(uTime * 1.35 + seed * 36.0 + p.z * 17.0);
    vLight = state.w * (.85 + .85 * spark + .35 * falloff * uEnergy) * shimmer;
    vDepth = p.z;
    vSeed = seed;
  }
  `;
  const fragment = `
  precision mediump float;
  varying float vLight;
  varying float vDepth;
  varying float vSeed;
  void main() {
    float distance = length(gl_PointCoord - vec2(.5)) * 2.0;
    float core = 1.0 - smoothstep(.18, 1.0, distance);
    vec3 color = mix(vec3(.47, .44, .70), vec3(.94, .96, 1.0), smoothstep(.04, .77, vSeed));
    float depth = clamp(.76 + vDepth * .42, .38, 1.15);
    gl_FragColor = vec4(color, core * vLight * depth);
  }
  `;


  function createGL(surface, compact) {
    const gl = surface.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return null;
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    }
    const program = gl.createProgram();
    const shaders = [compile(gl.VERTEX_SHADER, vertex), compile(gl.FRAGMENT_SHADER, fragment)];
    for (const shader of shaders) gl.attachShader(program, shader);
    gl.linkProgram(program);
    for (const shader of shaders) gl.deleteShader(shader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);

    const count = compact ? 49000 : 96500;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, makePoints(count), gl.STATIC_DRAW);
    const index = gl.getAttribLocation(program, "aOrbit");
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 4, gl.FLOAT, false, 0, 0);
    const uniforms = Object.fromEntries(
      ["Viewport", "Center", "Pointer", "Time", "Radius", "Ratio", "Energy"]
        .map(name => [name, gl.getUniformLocation(program, "u" + name)]),
    );
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.clearColor(.024, .024, .035, 1);
    let x = 0;
    let y = 0;
    let energy = 0;
    let time = 0;
    return {
      resize() { gl.viewport(0, 0, surface.width, surface.height); },
      draw(dt, size, pointer) {
        const easing = 1 - Math.exp(-dt * 7.5);
        x += (pointer.x - x) * easing;
        y += (pointer.y - y) * easing;
        energy += (pointer.active - energy) * easing;
        time += dt;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uniforms.Viewport, size.width, size.height);
        gl.uniform2f(uniforms.Center, size.x, size.y);
        gl.uniform2f(uniforms.Pointer, x, y);
        gl.uniform1f(uniforms.Time, time);
        gl.uniform1f(uniforms.Radius, size.radius);
        gl.uniform1f(uniforms.Ratio, size.ratio);
        gl.uniform1f(uniforms.Energy, energy);
        gl.drawArrays(gl.POINTS, 0, count);
      },
    };
  }

  function createSilverfieldParticles(surface, compact, canvasOnly = false) {
    const webgl = canvasOnly ? null : createGL(surface, compact);
    const renderer = webgl ?? createCanvasRenderer(surface, compact);
    const frameInterval = webgl ? 31 : 43;
    let size;
    let timer = 0;
    let previous = 0;
    const state = { paused: false, visible: true };
    const pointer = { x: 0, y: 0, active: 0 };

    function sync() {
      clearTimeout(timer);
      timer = 0;
      previous = 0;
      if (renderer && size && state.visible && !state.paused) {
        timer = setTimeout(tick, 0);
      }
    }

    function tick() {
      const now = performance.now();
      const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
      previous = now;
      renderer.draw(dt, size, pointer);
      timer = setTimeout(tick, Math.max(12, frameInterval - (performance.now() - now)));
    }

    return {
      resize(width, height, ratio) {
        if (width < 1 || height < 1) return;
        const narrow = width <= 700;
        size = {
          width, height, ratio,
          radius: narrow ? Math.min(width * .55, height * .46) : Math.min(width * .365, height * .49),
          x: width * (narrow ? .15 : .073),
          y: height * (narrow ? .1 : .035),
        };
        surface.width = Math.round(width * ratio);
        surface.height = Math.round(height * ratio);
        renderer?.resize(size);
        renderer?.draw(0, size, pointer);
        sync();
      },
      state(update) {
        for (const key of ["paused", "visible"]) {
          if (update[key] !== undefined) state[key] = update[key];
        }
        sync();
      },
      pointer(update) {
        if (!size || !update.active) {
          pointer.x = pointer.y = pointer.active = 0;
          return;
        }
        pointer.x = update.x / size.width * 2 - 1;
        pointer.y = 1 - update.y / size.height * 2;
        pointer.active = 1;
      },
    };
  }

  if (typeof document !== "undefined") {
    window.createSilverfieldParticles = createSilverfieldParticles;
  } else {
    let particles;
    self.onmessage = ({ data }) => {
      if (data.type === "init") particles = createSilverfieldParticles(data.canvas, data.compact);
      else if (data.type === "resize") particles?.resize(data.width, data.height, data.dpr);
      else if (data.type === "state") particles?.state(data);
      else if (data.type === "pointer") particles?.pointer(data);
    };
  }
})();
