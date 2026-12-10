"use client";

import * as React from "react";

/*
 * Sakura petals drifting over footer-01, drawn with raw WebGL2.
 *
 * Raw WebGL rather than three: a footer sits on every page, and this is one
 * instanced quad and a fragment shader. three would add its whole core to every
 * route for that. No textures: the petal shapes are drawn in the shader.
 *
 * Motion: every petal relaxes toward one shared wind field, so a gust moves
 * them all together (left to right, as a slow swell), and each petal adds only
 * its own flutter, spin and tumble on top. The flutter is a falling leaf's:
 * a pendulum sway that rocks the petal into each swing and lifts it at the
 * ends, and a petal falls faster edge on than broadside. Petals enter through the top edge
 * between the left corner and the middle, or through the upper left edge, and
 * leave through the bottom or the right edge, where they are recycled.
 *
 * A second, far layer falls inside the scene: tiny hazed petals that appear in
 * the air over the town and forest (the element marked data-petal-ground),
 * ride the same wind at a fraction of the speed, and fade out as they settle.
 *
 * The canvas is created by mountPetals, not rendered by React, so a fresh
 * context exists for every mount. Cleanup loses the context, and a canvas whose
 * context was lost hands back that same dead context on the next getContext:
 * under Strict Mode's mount, unmount, mount the second mount would draw nothing.
 */

const MAX_DPR = 1.5;
const MAX_NEAR = 64;
const MAX_FAR = 40;
const MAX_PETALS = MAX_NEAR + MAX_FAR;
// x, y, size, rotation | tumble, alpha, shape, tint | soft, far, -, -
const FLOATS_PER_PETAL = 12;
const FADE_IN_S = 1.4;
const FADE_OUT_S = 1.6;
const TOP_FADE_PX = 72;
const WARMUP_S = 48;
/** Peak rock of a petal at the end of its sway, in radians (about 18°). */
const ROCK = 0.32;
const TAU = Math.PI * 2;

type Petal = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Half the drawn size, in CSS px. */
  size: number;
  /** 0 far, 1 near: near petals are bigger, faster and more opaque. */
  depth: number;
  speed: number;
  alphaMax: number;
  fall: number;
  rot: number;
  spin: number;
  tumble: number;
  tumbleSpeed: number;
  phase: number;
  flutterFreq: number;
  age: number;
  /** Seconds before an initial petal starts, so the first ones don't arrive as one front. */
  wait: number;
  shape: number;
  tint: number;
  /** A long-view petal falling inside the scene rather than in front of it. */
  far: boolean;
  /** Far petals only: seconds until it settles and fades out. */
  life: number;
};

const VERT = `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aA; // x, y, size, rotation
layout(location = 2) in vec4 aB; // tumble, alpha, shape, tint
layout(location = 3) in vec4 aC; // soft, far
uniform vec2 uRes;
out vec2 vUv;
out float vAlpha;
out float vShape;
out float vTint;
out float vFlip;
out float vSoft;
out float vFar;

// The quad reaches past the petal (1.3 of its half size) so a softened edge
// is not clipped square by the quad.
const float EXTENT = 1.3;

void main() {
  float flip = cos(aB.x);
  vec2 p = aCorner * EXTENT * aA.z;
  // Tumble turns the petal about its long axis: it narrows, never to zero.
  p.x *= max(abs(flip), 0.14);
  float s = sin(aA.w);
  float c = cos(aA.w);
  p = mat2(c, s, -s, c) * p;
  vec2 pos = aA.xy + p;
  vec2 clip = pos / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);

  vUv = aCorner * EXTENT;
  vFlip = flip;
  vShape = aB.z;
  vTint = aB.w;
  vSoft = aC.x;
  vFar = aC.y;
  // Fade in under the footer's top edge, so a petal drifts in instead of
  // appearing cut by the edge of the canvas.
  vAlpha = aB.y * smoothstep(0.0, ${TOP_FADE_PX.toFixed(1)}, aA.y);
}
`;

const FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
in float vAlpha;
in float vShape;
in float vTint;
in float vFlip;
in float vSoft;
in float vFar;
uniform float uDark;
uniform float uAlphaScale;
out vec4 outColor;

// Signed distance-ish field for a petal in [-1, 1], base at -y, tip at +y.
// The metric is uneven, which is fine: the edge is antialiased with fwidth.
float petal(vec2 p, float shape) {
  if (shape < 0.5) {
    // Sakura petal: narrow at the base, wide at the tip, with the notch.
    float w = mix(0.16, 0.66, smoothstep(-1.0, 0.45, p.y));
    float body = (length(vec2(p.x / w, p.y)) - 0.95) * w;
    float notch = length(p - vec2(0.0, 1.02)) - 0.2;
    return max(body, -notch);
  }
  if (shape < 1.5) {
    // Plain oval petal.
    float w = mix(0.3, 0.56, smoothstep(-1.0, 0.2, p.y));
    return (length(vec2(p.x / w, p.y)) - 0.92) * w;
  }
  // Curled petal seen edge-on: an oval with a bite out of one side.
  float a = (length(vec2(p.x / 0.6, p.y)) - 0.92) * 0.6;
  float b = (length(vec2((p.x - 0.42) / 0.5, (p.y + 0.08) / 0.98)) - 0.9) * 0.5;
  return max(a, -b);
}

void main() {
  float d = petal(vUv, vShape);
  // Edge softness rides the fade-in: blurred while appearing, crisp at full strength.
  float aa = fwidth(d) * (1.0 + vSoft * 5.0);
  float cover = 1.0 - smoothstep(-aa, aa, d);
  if (cover <= 0.0) discard;

  vec3 blush = vec3(0.99, 0.85, 0.89);
  vec3 tipDeep = vec3(0.98, 0.72, 0.81);
  vec3 rose = vec3(0.95, 0.52, 0.67);
  vec3 deep = vec3(0.84, 0.26, 0.48);

  vec3 tip = mix(blush, tipDeep, vTint);
  vec3 base = mix(rose, deep, vTint);
  float along = smoothstep(-1.0, 0.9, vUv.y);
  vec3 col = mix(base, tip, along);

  // A faint lighter crease down the middle.
  float crease = 1.0 - smoothstep(0.0, 0.09, abs(vUv.x));
  col = mix(col, tip, crease * 0.25 * along);

  // The rim deepens a little, which reads as a rounded petal.
  float rim = smoothstep(-0.16, 0.0, d);
  col *= 1.0 - 0.1 * rim;

  // Broadside catches the light; edge-on and the underside are dimmer.
  if (vFlip < 0.0) col = mix(col, base, 0.35);
  col *= 0.78 + 0.22 * abs(vFlip);

  // Long view, dark: haze lifts the far petals toward the pale tip colour, the
  // way distance washes colour out, so they read as behind the town.
  // Light: pale on cream walls would vanish, so they lean to the deeper rose.
  col = mix(col, blush, 0.35 * vFar * uDark);
  col = mix(col, rose, 0.45 * vFar * (1.0 - uDark));

  // Dark ground: a touch less ink, so the petals sit in the scene rather than on it.
  col *= mix(1.0, 0.94, uDark);

  float alpha = cover * vAlpha * uAlphaScale;
  outColor = vec4(col * alpha, alpha);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds the canvas, its context and the simulation inside `host`, and returns
 * the cleanup. Returns nothing when WebGL2 is unavailable.
 */
function mountPetals(host: HTMLDivElement): (() => void) | undefined {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(canvas);

  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) {
    // No WebGL2: the footer simply has no petals.
    canvas.remove();
    return;
  }

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) {
    canvas.remove();
    return;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    canvas.remove();
    return;
  }
  gl.useProgram(program);
  const uRes = gl.getUniformLocation(program, "uRes");
  const uDark = gl.getUniformLocation(program, "uDark");
  const uAlphaScale = gl.getUniformLocation(program, "uAlphaScale");

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const cornerBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const data = new Float32Array(MAX_PETALS * FLOATS_PER_PETAL);
  const instanceBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  const stride = FLOATS_PER_PETAL * 4;
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 16);
  gl.vertexAttribDivisor(2, 1);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 32);
  gl.vertexAttribDivisor(3, 1);

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplied
  gl.clearColor(0, 0, 0, 0);

  // ---- simulation -------------------------------------------------------

  let width = 1;
  let height = 1;
  let time = 0;
  const petals: Petal[] = [];
  const farPetals: Petal[] = [];
  // Where the scene is, in canvas px: the art box the footer marks, or the
  // lower part of the canvas when nothing is marked.
  const ground = { top: 0, height: 1 };
  // Far first, so the near layer draws over it. One fixed list, so the
  // per-frame loops allocate nothing.
  const layers = [farPetals, petals];

  // Tall, narrow footers (phones) get a gentler wind so petals fall through
  // the height instead of crossing the width in a few seconds.
  const windScale = () => Math.min(1, Math.max(0.45, (width / height) * 1.4));

  const spawn = (p: Petal, initial: boolean) => {
    const r = Math.random;
    p.depth = r();
    const z = p.depth;
    p.size = 5 + 9 * z * z;
    p.speed = 0.55 + 0.6 * z;
    p.alphaMax = 0.55 + 0.4 * z;
    p.fall = 15 + 14 * r();
    // Entry: the top edge from the left corner to the middle, or the upper left edge.
    if (r() < 0.6) {
      p.x = (-0.05 + 0.6 * r()) * width;
      p.y = -p.size * 1.5 - r() * 30;
    } else {
      p.x = -p.size * 1.5 - r() * 30;
      p.y = r() * 0.5 * height;
    }
    p.vx = 30 * p.speed * windScale();
    p.vy = p.fall * p.speed;
    p.rot = r() * TAU;
    p.spin = (r() < 0.5 ? -1 : 1) * (0.12 + 0.45 * r());
    p.tumble = r() * TAU;
    p.tumbleSpeed = 0.5 + 1.5 * r();
    p.phase = r() * TAU;
    p.flutterFreq = 0.45 + 0.6 * r();
    p.age = 0;
    p.wait = initial ? r() * WARMUP_S : 0;
    const s = r();
    p.shape = s < 0.55 ? 0 : s < 0.8 ? 1 : 2;
    p.tint = r();
    p.far = false;
    p.life = Infinity;
  };

  // A far petal appears in the air over the town and the forest's lower
  // slopes (28% to 85% down the art, below the peak) and settles there.
  const spawnFar = (p: Petal, initial: boolean) => {
    const r = Math.random;
    p.far = true;
    p.depth = 0;
    p.size = 1.4 + 1.6 * r();
    p.speed = 0.22 + 0.16 * r();
    p.alphaMax = 0.55 + 0.3 * r();
    p.fall = 10 + 8 * r();
    p.x = r() * width;
    p.y = ground.top + ground.height * (0.28 + 0.57 * r());
    p.vx = 30 * p.speed * windScale();
    p.vy = p.fall * p.speed;
    p.rot = r() * TAU;
    p.spin = (r() < 0.5 ? -1 : 1) * (0.2 + 0.5 * r());
    p.tumble = r() * TAU;
    p.tumbleSpeed = 0.8 + 1.6 * r();
    p.phase = r() * TAU;
    p.flutterFreq = 0.5 + 0.6 * r();
    p.age = 0;
    p.life = 7 + 9 * r();
    p.wait = initial ? r() * 8 : r() * 1.5;
    const s = r();
    p.shape = s < 0.6 ? 0 : s < 0.85 ? 1 : 2;
    p.tint = r() * 0.6;
  };

  const targetCount = () =>
    Math.max(14, Math.min(MAX_NEAR, Math.round((width * height) / 14000)));

  const targetFarCount = () => Math.max(8, Math.min(MAX_FAR, Math.round(width / 36)));

  const syncCount = (initial: boolean) => {
    const n = targetCount();
    while (petals.length < n) {
      const p = {} as Petal;
      spawn(p, initial);
      petals.push(p);
    }
    petals.length = n;
    const nf = targetFarCount();
    while (farPetals.length < nf) {
      const p = {} as Petal;
      spawnFar(p, initial);
      farPetals.push(p);
    }
    farPetals.length = nf;
  };

  const step = (dt: number) => {
    time += dt;
    const ws = windScale();
    const k = 1 - Math.exp(-dt * 0.9);
    const kFall = 1 - Math.exp(-dt * 3);
    for (const layer of layers) for (const p of layer) {
      if (p.wait > 0) {
        p.wait -= dt;
        continue;
      }
      // The shared wind: a slow swell that travels left to right, plus a
      // smaller ripple across the height. Every petal samples the same field.
      const swell = Math.sin(time * 0.18 - p.x * 0.0018) * 0.5 + 0.5;
      const windX = (26 + 30 * swell + 6 * Math.sin(time * 0.53 + p.y * 0.006)) * ws;
      const windY = 4 * Math.sin(time * 0.27 - p.x * 0.003);

      // Drag follows the face the petal turns to the fall. Broadside it is a
      // small parachute; edge on it slices down. |cos(tumble)| averages 2/π,
      // so 1.55 - 0.85 * |cos| averages 1.0 and the mean fall is unchanged.
      // A petal weighs next to nothing, so it settles to that speed quickly
      // (kFall); the sideways pull of a gust builds more slowly (k).
      const drag = 1.55 - 0.85 * Math.abs(Math.cos(p.tumble));
      p.vx += (windX * p.speed - p.vx) * k;
      p.vy += ((p.fall * drag + windY) * p.speed - p.vy) * kFall;

      // Falling-leaf sway: a pendulum hung from a point above the petal.
      // Sideways velocity is cos(phase), so the displacement goes as
      // +sin(phase): right of centre for phase in (0, π).
      // A pendulum bob is lowest mid-swing and rises at both ends. y grows
      // downward here, so the y offset goes as +cos(2 * phase): largest
      // (lowest) at phase 0 and π, smallest (highest) at ±π/2. Its velocity
      // goes as -sin(2 * phase). The minus lifts the petal as it swings out
      // to an end and drops it back through the middle.
      p.phase += dt * p.flutterFreq;
      const flutterX = Math.cos(p.phase) * 10 * p.speed;
      const flutterY = -Math.sin(p.phase * 2) * 5 * p.speed;
      p.x += (p.vx + flutterX) * dt;
      p.y += (p.vy + flutterY) * dt;

      // A gust spins and tumbles a petal faster, as it pushes it faster.
      const gust = 0.7 + 0.6 * swell;
      p.rot += p.spin * gust * dt;
      p.tumble += p.tumbleSpeed * gust * dt;
      p.age += dt;

      if (p.far) {
        if (p.age > p.life || p.x - p.size * 1.5 > width || p.y - p.size * 1.5 > height)
          spawnFar(p, false);
      } else if (p.x - p.size * 1.5 > width || p.y - p.size * 1.5 > height) {
        spawn(p, false);
      }
    }
  };

  const warmUp = () => {
    for (let t = 0; t < WARMUP_S; t += 1 / 20) step(1 / 20);
  };

  // ---- drawing ----------------------------------------------------------

  let alphaScale = 1;
  const readTheme = () => {
    const dark = document.documentElement.classList.contains("dark");
    gl.useProgram(program);
    gl.uniform1f(uDark, dark ? 1 : 0);
    alphaScale = dark ? 0.92 : 1;
    gl.uniform1f(uAlphaScale, alphaScale);
  };

  const draw = () => {
    let n = 0;
    for (const layer of layers) for (const p of layer) {
      if (p.wait > 0 || n === MAX_PETALS) continue;
      const o = n * FLOATS_PER_PETAL;
      // Fade progress in and (far petals) out; the edge blur rides it, so a
      // petal is soft while appearing or settling and crisp at full strength.
      const fade =
        smoothstep(0, FADE_IN_S, p.age) *
        (p.far ? 1 - smoothstep(p.life - FADE_OUT_S, p.life, p.age) : 1);
      data[o] = p.x;
      data[o + 1] = p.y;
      data[o + 2] = p.size;
      // The petal rocks with its sway, as the pendulum bob does. The vertex
      // shader's rotation, with y pointing down, turns a positive angle
      // clockwise on screen. A pendulum swung right (+sin(phase)) has its
      // bottom out to the right: that is a counterclockwise turn, a negative
      // angle. Hence -ROCK * sin(phase): the tilt tracks the swing, and is
      // level at mid-swing, where the petal moves fastest.
      data[o + 3] = p.rot - ROCK * Math.sin(p.phase);
      data[o + 4] = p.tumble;
      data[o + 5] = p.alphaMax * fade;
      data[o + 6] = p.shape;
      data[o + 7] = p.tint;
      data[o + 8] = 1 - fade;
      data[o + 9] = p.far ? 1 : 0;
      n++;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (n === 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * FLOATS_PER_PETAL);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  };

  const resize = () => {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.uniform2f(uRes, width, height);

    const art = host.parentElement?.querySelector("[data-petal-ground]");
    if (art) {
      const a = art.getBoundingClientRect();
      ground.top = a.top - rect.top;
      ground.height = Math.max(1, a.height);
    } else {
      ground.top = height * 0.45;
      ground.height = height * 0.55;
    }
  };

  // ---- lifecycle ----------------------------------------------------------

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = motionQuery.matches;
  let inView = false;
  let pageVisible = !document.hidden;
  let raf = 0;
  let last = 0;
  let lost = false;

  const frame = (now: number) => {
    // Clamped so a stall (a long task, a tab switch) never jumps the petals.
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  };

  const updateLoop = () => {
    const run = inView && pageVisible && !reduce && !lost;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    // Reduced motion: one still frame of petals mid-drift, no movement.
    if (reduce && !lost) draw();
  };

  resize();
  readTheme();
  syncCount(true);
  warmUp();
  draw();

  const resizeObserver = new ResizeObserver(() => {
    resize();
    syncCount(false);
    if (!raf && !lost) draw();
  });
  resizeObserver.observe(host);

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      updateLoop();
    },
    { rootMargin: "120px 0px" },
  );
  intersectionObserver.observe(host);

  const themeObserver = new MutationObserver(() => {
    readTheme();
    if (!raf && !lost) draw();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  const onVisibility = () => {
    pageVisible = !document.hidden;
    updateLoop();
  };
  document.addEventListener("visibilitychange", onVisibility);

  const onMotionChange = () => {
    reduce = motionQuery.matches;
    updateLoop();
  };
  motionQuery.addEventListener("change", onMotionChange);

  const onContextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    updateLoop();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    themeObserver.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    motionQuery.removeEventListener("change", onMotionChange);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    if (!lost) {
      gl.deleteBuffer(cornerBuffer);
      gl.deleteBuffer(instanceBuffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    canvas.remove();
  };
}

export function SakuraPetals({ className }: { className?: string }) {
  const hostRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    /*
     * A footer is usually far below the fold, and many visits never reach it.
     * Nothing is built until it comes within a viewport's height of the
     * screen: no WebGL context, no shader compile, no warm-up. That margin
     * leaves time to build and warm up before the footer shows, so it shows
     * with the petals already mid-drift, as it always has.
     */
    let dispose: (() => void) | undefined;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        dispose = mountPetals(host);
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(host);

    return () => {
      near.disconnect();
      dispose?.();
    };
  }, []);

  return <div ref={hostRef} aria-hidden className={`pointer-events-none ${className ?? ""}`} />;
}
