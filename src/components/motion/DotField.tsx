"use client";

import { useEffect, useRef } from "react";

const COUNT = 900;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * A slowly turning 3D sphere of dots whose surface ripples like liquid.
 * Plain canvas, no libraries. Leans towards the pointer, pauses when
 * off-screen, and draws a single still frame under reduced motion.
 */
export function DotField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Evenly spread points on a unit sphere (Fibonacci lattice).
    const pts = new Float32Array(COUNT * 3);
    const accent = new Uint8Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = GOLDEN * i;
      pts[i * 3] = Math.cos(t) * r;
      pts[i * 3 + 1] = y;
      pts[i * 3 + 2] = Math.sin(t) * r;
      accent[i] = i % 37 === 0 ? 1 : 0; // a few red dots
    }

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    // Theme colours, re-read when <html class> changes.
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

    // Pointer tilt (eased).
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;
    const onPointer = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 0.8;
      ty = (e.clientY / window.innerHeight - 0.5) * 0.6;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (time: number) => {
      const s = time / 1000;
      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;

      const rotY = s * 0.18 + px;
      const rotX = -0.35 + py;
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);

      const R = Math.min(w, h) * 0.29; // leaves room for ripple + perspective
      const cam = 3.2; // camera distance in sphere radii
      const ox = w / 2;
      const oy = h / 2;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < COUNT; i++) {
        let x = pts[i * 3];
        let y = pts[i * 3 + 1];
        let z = pts[i * 3 + 2];

        // liquid ripple: push points in/out along their normal
        const k =
          1 +
          0.09 * Math.sin(x * 3.2 + s * 1.1) * Math.cos(y * 2.6 - s * 0.9) +
          0.05 * Math.sin(z * 4 + s * 1.6);
        x *= k;
        y *= k;
        z *= k;

        // rotate around Y, then X
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;

        const persp = cam / (cam - z2);
        const X = ox + x1 * R * persp;
        const Y = oy + y2 * R * persp;
        const depth = (z2 + 1.2) / 2.4; // 0 back … 1 front

        ctx.globalAlpha = 0.12 + depth * 0.78;
        ctx.fillStyle = accent[i] ? red : fg;
        const size = (accent[i] ? 1.9 : 1.15) * persp * (0.6 + depth * 0.7);
        ctx.beginPath();
        ctx.arc(X, Y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let visible = false;
    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
      else draw(4000);
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`block ${className}`} />;
}
