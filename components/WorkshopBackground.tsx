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

const TAU = Math.PI * 2;

const PARTICLES_DESKTOP: ParticleSeed[] = [
  { x: -3.9, z: 0.15, speed: 0.026, phase: 0.2, size: 1.0, brightness: 0.85 },
  { x: 2.7, z: 0.42, speed: 0.019, phase: 1.8, size: 0.78, brightness: 0.7 },
  { x: -1.2, z: 0.68, speed: 0.023, phase: 3.1, size: 0.9, brightness: 0.8 },
  { x: 4.3, z: 0.08, speed: 0.03, phase: 4.4, size: 0.72, brightness: 0.72 },
  { x: 0.7, z: 0.56, speed: 0.017, phase: 5.3, size: 1.08, brightness: 0.9 },
  { x: -4.8, z: 0.84, speed: 0.021, phase: 2.6, size: 0.66, brightness: 0.6 },
  { x: 1.9, z: 0.28, speed: 0.025, phase: 0.9, size: 0.84, brightness: 0.78 },
  { x: -2.6, z: 0.5, speed: 0.02, phase: 3.8, size: 0.7, brightness: 0.68 },
  { x: 3.5, z: 0.74, speed: 0.024, phase: 5.8, size: 0.96, brightness: 0.84 },
  { x: -0.4, z: 0.2, speed: 0.018, phase: 1.1, size: 0.62, brightness: 0.58 },
  { x: -3.2, z: 0.36, speed: 0.028, phase: 4.9, size: 0.8, brightness: 0.74 },
  { x: 5.1, z: 0.62, speed: 0.016, phase: 2.2, size: 0.75, brightness: 0.65 },
  { x: 0.2, z: 0.88, speed: 0.022, phase: 0.6, size: 0.88, brightness: 0.82 },
];

const PARTICLES_MOBILE: ParticleSeed[] = [
  { x: -3.4, z: 0.2, speed: 0.024, phase: 0.5, size: 0.95, brightness: 0.85 },
  { x: 2.8, z: 0.5, speed: 0.018, phase: 2.4, size: 0.8, brightness: 0.75 },
  { x: -0.8, z: 0.7, speed: 0.022, phase: 4.1, size: 0.9, brightness: 0.82 },
  { x: 4.0, z: 0.12, speed: 0.026, phase: 1.3, size: 0.72, brightness: 0.7 },
  { x: -2.2, z: 0.38, speed: 0.02, phase: 3.4, size: 0.78, brightness: 0.72 },
  { x: 1.1, z: 0.86, speed: 0.017, phase: 5.2, size: 0.84, brightness: 0.76 },
  { x: -4.4, z: 0.6, speed: 0.021, phase: 2.9, size: 0.68, brightness: 0.62 },
];

const STREAKS_DESKTOP: StreakSeed[] = [
  { axis: "x", lane: 3.2, speed: 0.027, offset: 0.12, length: 0.15, dir: 1 },
  { axis: "x", lane: -3.4, speed: 0.021, offset: 0.58, length: 0.13, dir: -1 },
  { axis: "z", lane: -2.0, speed: 0.025, offset: 0.34, length: 0.16, dir: -1 },
  { axis: "z", lane: 4.2, speed: 0.019, offset: 0.78, length: 0.12, dir: -1 },
];

const STREAKS_MOBILE: StreakSeed[] = [
  { axis: "x", lane: 3.0, speed: 0.024, offset: 0.16, length: 0.15, dir: 1 },
  { axis: "z", lane: -2.2, speed: 0.022, offset: 0.56, length: 0.14, dir: -1 },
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
        pointer.y = pointer.ty = height * 0.44;
      }

      if (reduced) draw(0, true);
    };

    const draw = (dt: number, staticMode: boolean) => {
      if (!width || !height) return;

      const heroHeight = Math.max(height, 1);
      scrollY = staticMode
        ? targetScrollY
        : scrollY + (targetScrollY - scrollY) * (1 - Math.exp(-dt * 5));

      const calm = clamp(1 - scrollY / (heroHeight * 0.9), 0.38, 1);
      const parallax = Math.min(scrollY, heroHeight * 1.7) * 0.052;
      const waveTime = time + scrollY * 0.0007;

      // Auto-drift keeps the background alive on touch screens and when the
      // mouse is still. A real mouse pointer takes over while it moves.
      if (!pointer.active || staticMode) {
        pointer.tx =
          width *
          (0.67 +
            0.1 * Math.sin(time * 0.17) +
            0.035 * Math.sin(time * 0.07 + 1.3));
        pointer.ty = height * (0.43 + 0.065 * Math.cos(time * 0.13));
      }

      if (!staticMode) {
        const follow = 1 - Math.exp(-dt * 3.4);
        pointer.x += (pointer.tx - pointer.x) * follow;
        pointer.y += (pointer.ty - pointer.y) * follow;
      } else {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }

      const pointerNX = clamp((pointer.x / width - 0.5) * 2, -1, 1);
      const pointerNY = clamp((pointer.y / height - 0.5) * 2, -1, 1);
      const cx = width * 0.5 + (lowPower ? 0 : pointerNX * 20);
      const horizon = height * 0.42 + parallax - (lowPower ? 0 : pointerNY * 6);
      const focal = height * 0.95;
      const camDist = 2.2;
      const camH = 1.55;
      const pointerStrength = (pointer.active ? 1 : 0.55) * calm;
      const sigma = lowPower ? 125 : 170;
      const sigma2 = sigma * sigma;

      const waveAt = (x: number, z: number) =>
        0.082 * Math.sin(x * 0.52 + z * 0.34 + waveTime * 0.32) +
        0.048 * Math.sin(z * 0.58 - waveTime * 0.22 + x * 0.22) +
        0.024 * Math.sin(x * 1.15 - z * 0.42 + waveTime * 0.48);

      const project = (x: number, z: number) => {
        const scale = focal / (z + camDist);
        let sx = cx + x * scale;
        let sy = horizon + (camH - waveAt(x, z)) * scale;

        const dx = sx - pointer.x;
        const dy = sy - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < sigma2 * 6) {
          const influence = Math.exp(-dist2 / (2 * sigma2)) * pointerStrength;
          sy +=
            Math.sin(waveTime * 1.2 + sx * 0.014) * influence * 11 +
            influence * 5;
          sx += Math.cos(waveTime * 0.9 + sy * 0.012) * influence * 4.5;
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
        const alpha =
          (0.085 + depth * 0.13 + near * 0.17) * calm;

        // Blend from warm white far from the pointer to lime near it.
        const r = Math.round(244 - 29 * near);
        const g = Math.round(240 + 15 * near);
        const b = Math.round(227 - 164 * near);

        ctx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      };

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 1;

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
      const depthSamples = lowPower ? 12 : 22;
      const xSamples = lowPower ? 12 : 22;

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

      const glowRadius = lowPower ? 190 : 260;
      const glow = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        glowRadius,
      );
      const glowAlpha = (pointer.active ? 0.17 : 0.09) * calm;
      glow.addColorStop(0, `rgba(215,255,63,${glowAlpha.toFixed(3)})`);
      glow.addColorStop(0.42, `rgba(215,255,63,${(glowAlpha * 0.34).toFixed(3)})`);
      glow.addColorStop(1, "rgba(215,255,63,0)");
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
        const progress = (time * streak.speed + streak.offset) % 1;
        const headProgress =
          streak.dir === 1 ? progress : 1 - progress;
        const tailProgress = clamp(
          headProgress - streak.dir * streak.length,
          0,
          1,
        );
        const steps = lowPower ? 5 : 8;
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
          const fade = Math.pow(1 - i / (points.length - 1), 1.55);
          ctx.strokeStyle = `rgba(215,255,63,${(fade * 0.58 * calm).toFixed(3)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[i + 1].x, points[i + 1].y);
          ctx.stroke();
        }

        const head = points[0];
        ctx.fillStyle = `rgba(215,255,63,${(0.16 * calm).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(head.x, head.y, lowPower ? 11 : 13, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(232,255,140,${(0.82 * calm).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.1, 0, TAU);
        ctx.fill();
      }

      // Discrete lime points drifting through the grid.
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
        const near = Math.exp(-(dx * dx + dy * dy) / (2 * 190 * 190));
        const shift = near * (pointer.active ? 0.075 : 0.04) * calm;
        const px = pt.x + dx * shift;
        const py = pt.y + dy * shift;

        const edgeFade = Math.sin(Math.PI * cycle);
        const alpha =
          (0.28 + particle.brightness * 0.42 + near * 0.38) *
          edgeFade *
          calm *
          (1 - (z / 14) * 0.28);
        const radius = clamp(
          pt.scale * 0.0072 * particle.size * (lowPower ? 0.9 : 1.2),
          1.2,
          3.4,
        );

        ctx.fillStyle = `rgba(215,255,63,${(alpha * 0.18).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius * 4.6, 0, TAU);
        ctx.fill();

        ctx.fillStyle = `rgba(226,255,120,${alpha.toFixed(3)})`;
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
