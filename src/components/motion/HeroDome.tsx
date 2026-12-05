"use client";

import { useEffect, useRef } from "react";

const COUNT = 2200;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const REACH = 140; // px around the cursor that dots react to
const PUSH = 46; // how far (px) the closest dots are pushed away
const STRIDE = 5; // floats per dot sent to the GPU: x, y, radius, alpha, glow

const VERT = `
attribute vec2 a_pos;
attribute float a_size;
attribute float a_alpha;
attribute float a_lit;
uniform vec2 u_res;
uniform float u_dpr;
varying float v_alpha;
varying float v_lit;
varying float v_px;
void main() {
  vec2 c = a_pos / u_res * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  v_px = a_size * 2.0 * u_dpr + 1.5;
  gl_PointSize = v_px;
  v_alpha = a_alpha;
  v_lit = a_lit;
}`;

const FRAG = `
precision mediump float;
uniform vec3 u_fg;
uniform vec3 u_red;
varying float v_alpha;
varying float v_lit;
varying float v_px;
void main() {
  float d = length(gl_PointCoord * 2.0 - 1.0);
  float aa = 2.0 / v_px;
  float edge = 1.0 - smoothstep(1.0 - aa * 1.5, 1.0, d);
  vec3 col = mix(u_fg, u_red, smoothstep(0.12, 0.4, v_lit));
  float a = v_alpha * edge;
  gl_FragColor = vec4(col * a, a);
}`;

const hexToRgb = (hex: string): [number, number, number] => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h, 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/**
 * A dotted half-sphere rising from the bottom of the hero. It turns slowly,
 * leans towards the pointer, and dots near the cursor are pushed aside and
 * glow red, then drift back.
 *
 * Drawn with WebGL: all dots go to the graphics card in one call, so it runs
 * at full frame rate and leaves the page free for the headline animation.
 * Falls back to a plain 2D canvas if WebGL is unavailable. Pauses off-screen;
 * a single still frame under reduced motion.
 */
export function HeroDome({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Points on the upper half of a unit sphere (Fibonacci lattice).
    const pts: number[] = [];
    for (let i = 0; i < COUNT * 2; i++) {
      const y = 1 - (i / (COUNT * 2 - 1)) * 2;
      if (y < -0.02) break;
      const r = Math.sqrt(1 - y * y);
      const t = GOLDEN * i;
      pts.push(Math.cos(t) * r, y, Math.sin(t) * r);
    }
    const n = pts.length / 3;
    // Per-dot screen offset (pushed by the cursor) and glow, eased each frame.
    const offX = new Float32Array(n);
    const offY = new Float32Array(n);
    const glow = new Float32Array(n);
    const data = new Float32Array(n * STRIDE);
    let visible = 0; // dots written to `data` this frame

    // ---- renderer: WebGL, or 2D fallback ----
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    const ctx2d = gl ? null : canvas.getContext("2d");
    if (!gl && !ctx2d) return;

    let uRes: WebGLUniformLocation | null = null;
    let uDpr: WebGLUniformLocation | null = null;
    let uFg: WebGLUniformLocation | null = null;
    let uRed: WebGLUniformLocation | null = null;
    let buf: WebGLBuffer | null = null;

    if (gl) {
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      const bytes = STRIDE * 4;
      const attr = (name: string, size: number, offset: number) => {
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, bytes, offset * 4);
      };
      attr("a_pos", 2, 0);
      attr("a_size", 1, 2);
      attr("a_alpha", 1, 3);
      attr("a_lit", 1, 4);

      uRes = gl.getUniformLocation(prog, "u_res");
      uDpr = gl.getUniformLocation(prog, "u_dpr");
      uFg = gl.getUniformLocation(prog, "u_fg");
      uRed = gl.getUniformLocation(prog, "u_red");

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplied alpha
      gl.clearColor(0, 0, 0, 0);
    }

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, w, h);
        gl.uniform1f(uDpr, dpr);
      } else ctx2d!.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let fg = "#111111";
    let red = "#e5281e";
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      fg = cs.getPropertyValue("--fg").trim() || fg;
      red = cs.getPropertyValue("--accent").trim() || red;
      if (gl) {
        gl.uniform3f(uFg, ...hexToRgb(fg));
        gl.uniform3f(uRed, ...hexToRgb(red));
      }
    };
    readColors();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Pointer position in canvas space (far away when absent).
    let mx = -9999;
    let my = -9999;
    let tilt = 0;
    let tiltTarget = 0;
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
      tiltTarget = (e.clientX / window.innerWidth - 0.5) * 0.6;
    };
    const onLeave = () => {
      mx = -9999;
      my = -9999;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Work out every dot's screen position, size, alpha and glow.
    let lastT = 0;
    const update = (time: number) => {
      // frame-rate independent easing (same feel at 60Hz and 120Hz)
      const dt = lastT ? Math.min(50, time - lastT) / 16.67 : 1;
      lastT = time;
      const ePos = 1 - Math.pow(1 - 0.14, dt);
      const eGlow = 1 - Math.pow(1 - 0.12, dt);
      tilt += (tiltTarget - tilt) * (1 - Math.pow(1 - 0.04, dt));

      const s = time / 1000;
      const rotY = s * 0.12 + tilt;
      const rotX = 0.42; // look slightly down onto the dome
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);

      const R = Math.min(w * (w < 640 ? 0.66 : 0.46), h * 0.98); // wider on phones
      const cam = 3.4;
      const ox = w / 2;
      const oy = h + R * 0.12; // base sits just below the bottom edge

      visible = 0;
      for (let i = 0; i < n; i++) {
        const x = pts[i * 3];
        const y = pts[i * 3 + 1];
        const z = pts[i * 3 + 2];

        // gentle breathing ripple
        const k = 1 + 0.025 * Math.sin(x * 4 + s * 0.9) * Math.cos(z * 4 - s * 0.7);

        const x1 = (x * cy + z * sy) * k;
        const z1 = (-x * sy + z * cy) * k;
        const yk = y * k;
        const y2 = yk * cx - z1 * sx;
        const z2 = yk * sx + z1 * cx;

        const persp = cam / (cam - z2);
        let X = ox + x1 * R * persp;
        let Y = oy - y2 * R * persp;

        // cursor: push nearby dots away, then let them ease back
        const dx = X - mx;
        const dy = Y - my;
        const d = Math.hypot(dx, dy);
        let tx = 0;
        let ty = 0;
        let g = 0;
        if (d < REACH && d > 0.001) {
          const f = 1 - d / REACH;
          const p = f * f * PUSH;
          tx = (dx / d) * p;
          ty = (dy / d) * p;
          g = f;
        }
        offX[i] += (tx - offX[i]) * ePos;
        offY[i] += (ty - offY[i]) * ePos;
        glow[i] += (g - glow[i]) * eGlow;
        X += offX[i];
        Y += offY[i];

        if (Y < -4 || Y > h + 4) continue;

        const depth = (z2 + 1.1) / 2.2; // 0 back … 1 front
        // fade towards the top so the name above stays readable
        const heightFade = 0.3 + 0.7 * Math.min(1, Y / (h * 0.8));
        const lit = glow[i];

        const o = visible * STRIDE;
        data[o] = X;
        data[o + 1] = Y;
        data[o + 2] = (0.95 + lit * 1.4) * persp * (0.55 + depth * 0.6);
        data[o + 3] = Math.min(1, (0.1 + depth * 0.62) * heightFade + lit * 0.7);
        data[o + 4] = lit;
        visible++;
      }
    };

    const render = () => {
      if (gl) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, visible * STRIDE));
        gl.drawArrays(gl.POINTS, 0, visible);
        return;
      }
      const c = ctx2d!;
      c.clearRect(0, 0, w, h);
      for (let j = 0; j < visible; j++) {
        const o = j * STRIDE;
        c.globalAlpha = data[o + 3];
        c.fillStyle = data[o + 4] > 0.25 ? red : fg;
        c.beginPath();
        c.arc(data[o], data[o + 1], data[o + 2], 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    };

    let raf = 0;
    const loop = (t: number) => {
      update(t);
      render();
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      lastT = 0; // resume without a jump
      if (entry.isIntersecting && !reduce) raf = requestAnimationFrame(loop);
      else {
        update(4000);
        render();
      }
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`block ${className}`} />;
}
