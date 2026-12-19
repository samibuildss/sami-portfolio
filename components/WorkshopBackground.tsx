"use client";

import { useEffect, useRef } from "react";

type ParticleSeed = {
  x: number;
  z: number;
  speed: number;
  phase: number;
  size: number;
  brightness: number;
};

type StreakSeed = {
  axis: "x" | "z";
  lane: number;
  speed: number;
  offset: number;
  length: number;
  dir: 1 | -1;
};

type Rgb = { r: number; g: number; b: number };

const TAU = Math.PI * 2;
const CYAN: Rgb = { r: 103, g: 232, b: 249 };
const CYAN_PALE: Rgb = { r: 206, g: 250, b: 254 };
const WARM: Rgb = { r: 244, g: 240, b: 227 };

const rgba = (color: Rgb, alpha: number) =>
  `rgba(${color.r},${color.g},${color.b},${alpha.toFixed(3)})`;

const PARTICLES_DESKTOP: ParticleSeed[] = [
  { x: -3.9, z: 0.15, speed: 0.026, phase: 0.2, size: 1.0, brightness: 0.85 },
  { x: 2.7, z: 0.42, speed: 0.019, phase: 1.8, size: 0.9, brightness: 0.78 },
  { x: -1.2, z: 0.68, speed: 0.023, phase: 3.1, size: 1.0, brightness: 0.85 },
  { x: 4.3, z: 0.08, speed: 0.03, phase: 4.4, size: 0.82, brightness: 0.75 },
  { x: 0.7, z: 0.56, speed: 0.017, phase: 5.3, size: 1.12, brightness: 0.92 },
  { x: -4.8, z: 0.84, speed: 0.021, phase: 2.6, size: 0.78, brightness: 0.68 },
  { x: 1.9, z: 0.28, speed: 0.025, phase: 0.9, size: 0.92, brightness: 0.8 },
  { x: -2.6, z: 0.5, speed: 0.02, phase: 3.8, size: 0.82, brightness: 0.74 },
  { x: 3.5, z: 0.74, speed: 0.024, phase: 5.8, size: 1.02, brightness: 0.88 },
  { x: -0.4, z: 0.2, speed: 0.018, phase: 1.1, size: 0.76, brightness: 0.65 },
  { x: -3.2, z: 0.36, speed: 0.028, phase: 4.9, size: 0.9, brightness: 0.78 },
  { x: 5.1, z: 0.62, speed: 0.016, phase: 2.2, size: 0.86, brightness: 0.72 },
  { x: 0.2, z: 0.88, speed: 0.022, phase: 0.6, size: 0.98, brightness: 0.86 },
  { x: 5.5, z: 0.28, speed: 0.022, phase: 3.3, size: 0.84, brightness: 0.74 },
  { x: -5.4, z: 0.58, speed: 0.019, phase: 1.4, size: 0.82, brightness: 0.7 },
];

const PARTICLES_MOBILE: ParticleSeed[] = [
  { x: -3.4, z: 0.2, speed: 0.026, phase: 0.5, size: 1.05, brightness: 0.9 },
  { x: 2.8, z: 0.5, speed: 0.02, phase: 2.4, size: 0.92, brightness: 0.8 },
  { x: -0.8, z: 0.7, speed: 0.024, phase: 4.1, size: 1.0, brightness: 0.88 },
  { x: 4.0, z: 0.12, speed: 0.028, phase: 1.3, size: 0.85, brightness: 0.78 },
  { x: -2.2, z: 0.38, speed: 0.022, phase: 3.4, size: 0.9, brightness: 0.78 },
  { x: 1.1, z: 0.86, speed: 0.019, phase: 5.2, size: 0.96, brightness: 0.82 },
  { x: -4.4, z: 0.6, speed: 0.023, phase: 2.9, size: 0.82, brightness: 0.72 },
  { x: 4.8, z: 0.72, speed: 0.021, phase: 1.9, size: 0.88, brightness: 0.76 },
  { x: 0.4, z: 0.32, speed: 0.018, phase: 4.7, size: 0.84, brightness: 0.72 },
];

const STREAKS_DESKTOP: StreakSeed[] = [
  { axis: "x", lane: 3.2, speed: 0.03, offset: 0.1, length: 0.26, dir: 1 },
  { axis: "x", lane: -3.4, speed: 0.025, offset: 0.5, length: 0.22, dir: -1 },
  { axis: "x", lane: 1.6, speed: 0.022, offset: 0.78, length: 0.2, dir: 1 },
  { axis: "z", lane: -2.0, speed: 0.027, offset: 0.32, length: 0.28, dir: -1 },
  { axis: "z", lane: 4.3, speed: 0.021, offset: 0.66, length: 0.22, dir: -1 },
];

const STREAKS_MOBILE: StreakSeed[] = [
  { axis: "x", lane: 3.0, speed: 0.027, offset: 0.14, length: 0.24, dir: 1 },
  { axis: "z", lane: -2.2, speed: 0.024, offset: 0.52, length: 0.26, dir: -1 },
  { axis: "x", lane: -2.6, speed: 0.022, offset: 0.76, length: 0.22, dir: 1 },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function WorkshopBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let lowPower = false;
    let reduced = reduceQuery.matches;
    let rafId = 0;
    let running = false;
    let destroyed = false;
    let time = 0;
    let lastTimestamp = 0;
    let lastDraw = 0;

    let targetScrollY = 0;
    let scrollY = 0;

    const pointer = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      active: false,
    };

    const particles = () =>
      lowPower ? PARTICLES_MOBILE : PARTICLES_DESKTOP;
    const streaks = () => (lowPower ? STREAKS_MOBILE : STREAKS_DESKTOP);

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      lowPower = coarseQuery.matches || width < 768;
      reduced = reduceQuery.matches;
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (pointer.x === 0 && pointer.y === 0) {
        pointer.x = pointer.tx = width * 0.68;
        pointer.y = pointer.ty = height * 0.46;
      }

      if (reduced) draw(0, true);
    };

    const draw = (dt: number, staticMode: boolean) => {
      if (!width || !height) return;

      const viewHeight = Math.max(height, 1);
      scrollY = staticMode
        ? targetScrollY
        : scrollY + (targetScrollY - scrollY) * (1 - Math.exp(-dt * 5));

      const calm = clamp(1 - scrollY / (viewHeight * 0.9), 0.38, 1);
      const parallax = Math.min(scrollY, viewHeight * 1.7) * 0.052;
      const waveTime = time + scrollY * 0.0007;

      // Auto-drift keeps the background alive on touch screens and when the
      // mouse is still. A real mouse pointer takes over while it moves.
      if (!pointer.active || staticMode) {
        pointer.tx =
          width *
          (0.66 +
            0.12 * Math.sin(time * 0.2) +
            0.04 * Math.sin(time * 0.08 + 1.3));
        pointer.ty = height * (0.46 + 0.08 * Math.cos(time * 0.15));
      }

      if (!staticMode) {
        const follow = 1 - Math.exp(-dt * 4.2);
        pointer.x += (pointer.tx - pointer.x) * follow;
        pointer.y += (pointer.ty - pointer.y) * follow;
      } else {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }

      const pointerNX = clamp((pointer.x / width - 0.5) * 2, -1, 1);
      const pointerNY = clamp((pointer.y / height - 0.5) * 2, -1, 1);
      const cx = width * 0.5 + (lowPower ? 0 : pointerNX * 26);
      const horizon = height * 0.42 + parallax - (lowPower ? 0 : pointerNY * 8);
      const focal = height * 0.95;
      const camDist = 2.2;
      const camH = 1.55;
      const pointerStrength = (pointer.active ? 1 : 0.62) * calm;
      const sigma = lowPower ? 150 : 210;
      const sigma2 = sigma * sigma;

      // Low-frequency waves with more height make the perspective surface roll
      // in broad, slow shapes instead of small ripples.
      const waveAt = (x: number, z: number) =>
        0.19 * Math.sin(x * 0.3 + z * 0.18 + waveTime * 0.3) +
        0.11 * Math.sin(z * 0.36 - waveTime * 0.22 + x * 0.16 + 0.8) +
        0.05 * Math.sin(x * 0.78 - z * 0.34 + waveTime * 0.44);

      const project = (x: number, z: number) => {
        const scale = focal / (z + camDist);
        let sx = cx + x * scale;
        let sy = horizon + (camH - waveAt(x, z)) * scale;

        const dx = sx - pointer.x;
        const dy = sy - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < sigma2 * 7) {
          const influence = Math.exp(-dist2 / (2 * sigma2)) * pointerStrength;
          sy +=
            Math.sin(waveTime * 1.25 + sx * 0.014) * influence * 18 +
            influence * 8;
          sx += Math.cos(waveTime * 0.95 + sy * 0.012) * influence * 8;
        }

        return { x: sx, y: sy, scale };
      };

      const strokeSegment = (
        p1: { x: number; y: number },
        p2: { x: number; y: number },
        depth: number,
      ) => {
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        const dx = mx - pointer.x;
        const dy = my - pointer.y;
        const near = Math.exp(-(dx * dx + dy * dy) / (2 * sigma2));
        const alpha = (0.15 + depth * 0.22 + near * 0.3) * calm;

        // Warm white grid far from the pointer, ice blue in its light pool.
        const mix = near * (pointer.active ? 1 : 0.72);
        const r = Math.round(WARM.r - (WARM.r - CYAN.r) * mix);
        const g = Math.round(WARM.g - (WARM.g - CYAN.g) * mix);
        const b = Math.round(WARM.b - (WARM.b - CYAN.b) * mix);

        ctx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      };

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Large, slow light curtains shape the horizon behind the grid.
      ctx.globalCompositeOperation = "lighter";
      const ribbonCount = lowPower ? 2 : 3;
      const ribbonStep = lowPower ? 18 : 22;
      for (let r = 0; r < ribbonCount; r++) {
        const base =
          horizon +
          height *
            (lowPower ? 0.02 + r * 0.2 : -0.015 + r * 0.145);
        const amp = height * (lowPower ? 0.075 + r * 0.02 : 0.088 + r * 0.022);
        const freq = (lowPower ? 0.011 : 0.006) * (1 - r * 0.12);
        const direction = r % 2 === 0 ? 1 : -1;
        const phase = r * 1.8 + time * (0.1 + r * 0.03) * direction;
        const thickness = height * (lowPower ? 0.2 : 0.24);

        const points: Array<{ x: number; y: number }> = [];
        for (let x = -ribbonStep; x <= width + ribbonStep; x += ribbonStep) {
          const y =
            base +
            Math.sin(x * freq + phase) * amp +
            Math.sin(x * freq * 0.52 - phase * 0.65 + r * 1.3) * amp * 0.5 +
            Math.sin(x * freq * 1.9 + phase * 0.5 + r) * amp * 0.16;
          points.push({ x, y });
        }

        ctx.beginPath();
        ctx.moveTo(points[0].x, base + thickness);
        for (const point of points) ctx.lineTo(point.x, point.y);
        ctx.lineTo(points[points.length - 1].x, base + thickness);
        ctx.closePath();

        const ribbonGradient = ctx.createLinearGradient(
          0,
          base - amp * 1.7,
          0,
          base + thickness,
        );
        const topAlpha = (0.16 - r * 0.02) * calm * (lowPower ? 1.05 : 1);
        ribbonGradient.addColorStop(0, rgba(CYAN, topAlpha));
        ribbonGradient.addColorStop(0.38, rgba(CYAN, topAlpha * 0.45));
        ribbonGradient.addColorStop(1, rgba(CYAN, 0));
        ctx.fillStyle = ribbonGradient;
        ctx.fill();

        const crest = (lineWidth: number, alpha: number) => {
          ctx.beginPath();
          points.forEach((point, index) => {
            if (index === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
          });
          ctx.strokeStyle = rgba(CYAN_PALE, alpha);
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        };
        crest(lowPower ? 6 : 9, (0.08 - r * 0.015) * calm);
        crest(lowPower ? 1.25 : 1.5, (0.3 - r * 0.055) * calm);
      }

      // Soft light along the horizon ties the curtains and grid together.
      const hazeRadius = Math.max(width * 0.5, 360);
      const haze = ctx.createRadialGradient(
        width * 0.64,
        horizon,
        0,
        width * 0.64,
        horizon,
        hazeRadius,
      );
      haze.addColorStop(0, rgba(CYAN, 0.13 * calm));
      haze.addColorStop(0.5, rgba(CYAN, 0.045 * calm));
      haze.addColorStop(1, rgba(CYAN, 0));
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      // Perspective grid.
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = lowPower ? 1 : 1.15;

      const columns = lowPower
        ? [-4.8, -3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6, 4.8]
        : [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
      const rows = lowPower
        ? [0.85, 1.3, 1.9, 2.7, 3.7, 4.9, 6.3, 8.1, 10.3, 13]
        : [
            0.7, 0.95, 1.25, 1.6, 2.0, 2.5, 3.1, 3.8, 4.6, 5.5, 6.5, 7.6,
            8.9, 10.4, 12.1, 14,
          ];
      const zMin = 0.7;
      const zMax = 14;
      const depthSamples = lowPower ? 12 : 24;
      const xSamples = lowPower ? 12 : 24;

      // Lines running into the depth of the grid.
      for (const x of columns) {
        let prev = project(x, zMin);
        for (let i = 1; i <= depthSamples; i++) {
          const z = zMin + ((zMax - zMin) * i) / depthSamples;
          const next = project(x, z);
          const depth = 1 - (z - zMin) / (zMax - zMin);
          strokeSegment(prev, next, depth);
          prev = next;
        }
      }

      // Lines crossing the grid.
      for (const z of rows) {
        const depth = 1 - (z - zMin) / (zMax - zMin);
        let prev = project(-6, z);
        for (let i = 1; i <= xSamples; i++) {
          const x = -6 + (12 * i) / xSamples;
          const next = project(x, z);
          strokeSegment(prev, next, depth);
          prev = next;
        }
      }

      // Light effects use additive blending for a soft glow.
      ctx.globalCompositeOperation = "lighter";

      const glowRadius = lowPower ? 210 : 320;
      const glow = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        glowRadius,
      );
      const glowAlpha = (pointer.active ? 0.26 : 0.12) * calm;
      glow.addColorStop(0, rgba(CYAN, glowAlpha));
      glow.addColorStop(0.36, rgba(CYAN, glowAlpha * 0.45));
      glow.addColorStop(1, rgba(CYAN, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(
        pointer.x - glowRadius,
        pointer.y - glowRadius,
        glowRadius * 2,
        glowRadius * 2,
      );

      // Slow light streaks that travel along the grid.
      const streakList = streaks();
      for (const streak of streakList) {
        const progress =
          ((time * streak.speed + streak.offset) % 1 + 1) % 1;
        const headProgress = streak.dir === 1 ? progress : 1 - progress;
        const tailProgress = clamp(
          headProgress - streak.dir * streak.length,
          0,
          1,
        );
        const edgeFade = Math.pow(Math.sin(Math.PI * progress), 0.55);
        const steps = lowPower ? 6 : 9;
        const points: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= steps; i++) {
          const f = i / steps;
          const p = headProgress + (tailProgress - headProgress) * f;
          if (streak.axis === "x") {
            points.push(project(-5.6 + p * 11.2, streak.lane));
          } else {
            points.push(project(streak.lane, 0.85 + p * 11.4));
          }
        }

        for (let i = 0; i < points.length - 1; i++) {
          const fade = Math.pow(1 - i / (points.length - 1), 1.35) * edgeFade;
          const mx = (points[i].x + points[i + 1].x) * 0.5;
          const my = (points[i].y + points[i + 1].y) * 0.5;
          const dx = mx - pointer.x;
          const dy = my - pointer.y;
          const near = Math.exp(-(dx * dx + dy * dy) / (2 * sigma2));
          const boost = 1 + near * 0.9;

          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[i + 1].x, points[i + 1].y);
          ctx.strokeStyle = rgba(CYAN, fade * 0.2 * calm * boost);
          ctx.lineWidth = lowPower ? 5.5 : 8;
          ctx.stroke();
          ctx.strokeStyle = rgba(
            CYAN_PALE,
            fade * 0.82 * calm * Math.min(1.25, boost),
          );
          ctx.lineWidth = lowPower ? 1.9 : 2.3;
          ctx.stroke();
        }

        const head = points[0];
        const headStrength = edgeFade * calm;
        ctx.fillStyle = rgba(CYAN, 0.28 * headStrength);
        ctx.beginPath();
        ctx.arc(head.x, head.y, lowPower ? 14 : 20, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(CYAN_PALE, 0.55 * headStrength);
        ctx.beginPath();
        ctx.arc(head.x, head.y, lowPower ? 4 : 4.8, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(WARM, 0.95 * headStrength);
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.2, 0, TAU);
        ctx.fill();
      }

      // Discrete ice-blue points drifting through the grid.
      for (const particle of particles()) {
        const cycle =
          ((particle.z + time * particle.speed) % 1 + 1) % 1;
        const z = 0.9 + cycle * 11.8;
        const wave = waveAt(particle.x, z);
        const x =
          particle.x +
          Math.sin(time * 0.22 + particle.phase) * 0.55 +
          wave * 0.5;
        const pt = project(x, z);

        const dx = pointer.x - pt.x;
        const dy = pointer.y - pt.y;
        const near = Math.exp(-(dx * dx + dy * dy) / (2 * sigma2));
        const shift = near * (pointer.active ? 0.075 : 0.04) * calm;
        const px = pt.x + dx * shift;
        const py = pt.y + dy * shift;

        const edgeFade = Math.sin(Math.PI * cycle);
        const alpha =
          (0.42 + particle.brightness * 0.42 + near * 0.28) *
          edgeFade *
          calm *
          (1 - (z / 14) * 0.26);
        const radius = clamp(
          pt.scale * 0.0085 * particle.size * (lowPower ? 1.05 : 1.35),
          1.3,
          4.2,
        );

        ctx.fillStyle = rgba(CYAN, alpha * 0.24);
        ctx.beginPath();
        ctx.arc(px, py, radius * 4.8, 0, TAU);
        ctx.fill();

        ctx.fillStyle = rgba(CYAN_PALE, Math.min(1, alpha));
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, TAU);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (timestamp: number) => {
      if (destroyed || !running) return;

      if (lowPower && timestamp - lastDraw < 32) {
        rafId = requestAnimationFrame(frame);
        return;
      }

      const dt = lastTimestamp
        ? Math.min(0.05, (timestamp - lastTimestamp) / 1000)
        : 0.016;
      lastTimestamp = timestamp;
      lastDraw = timestamp;
      time += dt;
      draw(dt, false);
      rafId = requestAnimationFrame(frame);
    };

    const start = () => {
      if (destroyed || reduced || running || document.hidden) return;
      running = true;
      lastTimestamp = 0;
      lastDraw = 0;
      rafId = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const onScroll = () => {
      targetScrollY = window.scrollY || 0;
      if (reduced) draw(0, true);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || event.pointerType === "touch") return;
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else if (reduced) {
        draw(0, true);
      } else {
        start();
      }
    };

    const onReduceChange = () => {
      reduced = reduceQuery.matches;
      if (reduced) {
        stop();
        draw(0, true);
      } else {
        start();
      }
    };

    const onResize = () => {
      resize();
      if (reduced) draw(0, true);
    };

    resize();
    targetScrollY = window.scrollY || 0;
    scrollY = targetScrollY;
    if (reduced) draw(0, true);
    else start();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (typeof reduceQuery.addEventListener === "function") {
      reduceQuery.addEventListener("change", onReduceChange);
    }

    return () => {
      destroyed = true;
      stop();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (typeof reduceQuery.removeEventListener === "function") {
        reduceQuery.removeEventListener("change", onReduceChange);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="workshop-bg"
      aria-hidden="true"
      data-workshop-bg="true"
    />
  );
}
