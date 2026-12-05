"use client";

import { useEffect, useRef } from "react";
import { isMelting } from "@/lib/melt";

const COUNT = 2200;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const REACH = 140; // px around the cursor that dots react to
const PUSH = 46; // how far (px) the closest dots are pushed away

/**
 * A dotted half-sphere rising from the bottom of the hero. It turns slowly,
 * leans towards the pointer, and dots near the cursor are pushed aside and
 * glow red, then drift back. Plain canvas, no libraries. Pauses off-screen;
 * a single still frame under reduced motion.
 */
export function HeroDome({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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

    let w = 0;
    let h = 0;
    let left = 0;
    let top = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // dots stay crisp; far less to fill
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let fg = "#111";
    let red = "#e5281e";
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      fg = cs.getPropertyValue("--fg").trim() || fg;
      red = cs.getPropertyValue("--accent").trim() || red;
    };
    readColors();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Pointer position in canvas space (null when away).
    let mx = -9999;
    let my = -9999;
    let tilt = 0;
    let tiltTarget = 0;
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      left = rect.left;
      top = rect.top;
      mx = e.clientX - left;
      my = e.clientY - top;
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

    const draw = (time: number) => {
      const s = time / 1000;
      tilt += (tiltTarget - tilt) * 0.04;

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

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = fg;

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
        offX[i] += (tx - offX[i]) * 0.14;
        offY[i] += (ty - offY[i]) * 0.14;
        glow[i] += (g - glow[i]) * 0.12;
        X += offX[i];
        Y += offY[i];

        if (Y < -4 || Y > h + 4) continue;

        const depth = (z2 + 1.1) / 2.2; // 0 back … 1 front
        // fade towards the top so the name above stays readable
        const heightFade = 0.3 + 0.7 * Math.min(1, Y / (h * 0.8));
        const lit = glow[i];

        ctx.globalAlpha = Math.min(1, (0.1 + depth * 0.62) * heightFade + lit * 0.7);
        const size = (0.95 + lit * 1.4) * persp * (0.55 + depth * 0.6);
        if (lit > 0.25) {
          // the few glowing dots near the cursor: true circles in red
          ctx.fillStyle = red;
          ctx.beginPath();
          ctx.arc(X, Y, size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = fg;
        } else {
          // everything else: tiny squares read as dots and are much cheaper
          const d2 = size * 1.8;
          ctx.fillRect(X - d2 / 2, Y - d2 / 2, d2, d2);
        }
      }
      ctx.globalAlpha = 1;
    };

    // While the name above is melting (a heavy filter), draw on every other
    // frame: a steady 30fps dome instead of both animations stuttering.
    let raf = 0;
    let frame = 0;
    const loop = (t: number) => {
      frame++;
      if (!isMelting() || frame % 2 === 0) draw(t);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !reduce) raf = requestAnimationFrame(loop);
      else draw(4000);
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
