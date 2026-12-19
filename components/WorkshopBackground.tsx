"use client";

import { useEffect, useRef } from "react";

type ParticleSeed = {
  x: number;
  z: number;
  speed: number;
  dir: 1 | -1;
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

type ArcSeed = {
  base: number;
  amp: number;
  cycles: number;
  speed: number;
  dir: 1 | -1;
  phase: number;
  thickness: number;
  fill: number;
  crest: number;
  drift: number;
  driftSpeed: number;
};

type Rgb = { r: number; g: number; b: number };

const TAU = Math.PI * 2;
const CYAN: Rgb = { r: 103, g: 232, b: 249 };
const CYAN_PALE: Rgb = { r: 160, g: 230, b: 244 };
const CYAN_DEEP: Rgb = { r: 34, g: 120, b: 138 };
const WARM: Rgb = { r: 208, g: 204, b: 190 };
const STATIC_TIME = 16.4;

const rgba = (color: Rgb, alpha: number) =>
  `rgba(${color.r},${color.g},${color.b},${alpha.toFixed(3)})`;

const PARTICLES_DESKTOP: ParticleSeed[] = [
  { x: -3.9, z: 0.15, speed: 0.028, dir: 1, phase: 0.2, size: 1.0, brightness: 0.8 },
  { x: 2.7, z: 0.42, speed: 0.022, dir: -1, phase: 1.8, size: 0.9, brightness: 0.74 },
  { x: -1.2, z: 0.68, speed: 0.03, dir: 1, phase: 3.1, size: 1.0, brightness: 0.8 },
  { x: 4.3, z: 0.08, speed: 0.034, dir: -1, phase: 4.4, size: 0.82, brightness: 0.7 },
  { x: 0.7, z: 0.56, speed: 0.024, dir: 1, phase: 5.3, size: 1.12, brightness: 0.86 },
  { x: -4.8, z: 0.84, speed: 0.02, dir: -1, phase: 2.6, size: 0.78, brightness: 0.66 },
  { x: 1.9, z: 0.28, speed: 0.032, dir: 1, phase: 0.9, size: 0.92, brightness: 0.76 },
  { x: -2.6, z: 0.5, speed: 0.026, dir: -1, phase: 3.8, size: 0.82, brightness: 0.7 },
  { x: 3.5, z: 0.74, speed: 0.023, dir: 1, phase: 5.8, size: 1.02, brightness: 0.82 },
  { x: -0.4, z: 0.2, speed: 0.031, dir: -1, phase: 1.1, size: 0.76, brightness: 0.64 },
  { x: -3.2, z: 0.36, speed: 0.029, dir: 1, phase: 4.9, size: 0.9, brightness: 0.74 },
  { x: 5.1, z: 0.62, speed: 0.021, dir: -1, phase: 2.2, size: 0.86, brightness: 0.7 },
];

const PARTICLES_MOBILE: ParticleSeed[] = [
  { x: -3.4, z: 0.2, speed: 0.03, dir: 1, phase: 0.5, size: 1.05, brightness: 0.82 },
  { x: 2.8, z: 0.5, speed: 0.024, dir: -1, phase: 2.4, size: 0.94, brightness: 0.76 },
  { x: -0.8, z: 0.7, speed: 0.028, dir: 1, phase: 4.1, size: 1.0, brightness: 0.8 },
  { x: 4.0, z: 0.12, speed: 0.032, dir: -1, phase: 1.3, size: 0.88, brightness: 0.74 },
  { x: -2.2, z: 0.38, speed: 0.026, dir: 1, phase: 3.4, size: 0.9, brightness: 0.74 },
  { x: 1.1, z: 0.86, speed: 0.022, dir: -1, phase: 5.2, size: 0.96, brightness: 0.76 },
  { x: 4.8, z: 0.72, speed: 0.025, dir: 1, phase: 1.9, size: 0.88, brightness: 0.72 },
];

const STREAKS_DESKTOP: StreakSeed[] = [
  { axis: "x", lane: 3.0, speed: 0.052, offset: 0.08, length: 0.26, dir: 1 },
  { axis: "x", lane: -3.2, speed: 0.044, offset: 0.56, length: 0.23, dir: -1 },
  { axis: "z", lane: -2.0, speed: 0.048, offset: 0.3, length: 0.28, dir: -1 },
  { axis: "z", lane: 4.1, speed: 0.056, offset: 0.76, length: 0.22, dir: 1 },
];

const STREAKS_MOBILE: StreakSeed[] = [
  { axis: "x", lane: 2.6, speed: 0.05, offset: 0.12, length: 0.25, dir: 1 },
  { axis: "z", lane: -2.2, speed: 0.045, offset: 0.62, length: 0.26, dir: -1 },
];

// Large, soft cyan arcs above the horizon. Each layer has its own speed and
// direction so the sky changes shape through slow overlap instead of flashes.
const ARCS_DESKTOP: ArcSeed[] = [
  { base: -0.09, amp: 0.14, cycles: 0.82, speed: 0.18, dir: 1, phase: 0.4, thickness: 0.36, fill: 0.09, crest: 0.2, drift: 0.03, driftSpeed: 0.075 },
  { base: 0.03, amp: 0.15, cycles: 1.34, speed: 0.24, dir: -1, phase: 2.1, thickness: 0.36, fill: 0.1, crest: 0.22, drift: 0.026, driftSpeed: 0.06 },
  { base: 0.17, amp: 0.11, cycles: 1.06, speed: 0.31, dir: 1, phase: 4.0, thickness: 0.32, fill: 0.075, crest: 0.17, drift: 0.022, driftSpeed: 0.09 },
];

const ARCS_MOBILE: ArcSeed[] = [
  { base: -0.03, amp: 0.11, cycles: 0.9, speed: 0.24, dir: 1, phase: 0.6, thickness: 0.28, fill: 0.1, crest: 0.21, drift: 0.028, driftSpeed: 0.08 },
  { base: 0.09, amp: 0.115, cycles: 1.3, speed: 0.3, dir: -1, phase: 2.5, thickness: 0.29, fill: 0.11, crest: 0.23, drift: 0.024, driftSpeed: 0.065 },
  { base: 0.2, amp: 0.09, cycles: 1.05, speed: 0.27, dir: 1, phase: 4.4, thickness: 0.26, fill: 0.085, crest: 0.18, drift: 0.02, driftSpeed: 0.095 },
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
      lastMove: 0,
    };

    const particles = () =>
      lowPower ? PARTICLES_MOBILE : PARTICLES_DESKTOP;
    const streaks = () => (lowPower ? STREAKS_MOBILE : STREAKS_DESKTOP);
    const arcs = () => (lowPower ? ARCS_MOBILE : ARCS_DESKTOP);

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      lowPower = coarseQuery.matches || width < 768;
      reduced = reduceQuery.matches;
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.35 : 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (pointer.x === 0 && pointer.y === 0) {
        pointer.x = pointer.tx = width * 0.66;
        pointer.y = pointer.ty = height * 0.42;
      }

      if (reduced) draw(true);
    };

    const drawPool = (
      cx: number,
      cy: number,
      radius: number,
      alpha: number,
    ) => {
      if (radius <= 0 || alpha <= 0) return;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, rgba(CYAN, alpha));
      gradient.addColorStop(0.34, rgba(CYAN, alpha * 0.62));
      gradient.addColorStop(0.64, rgba(CYAN, alpha * 0.22));
      gradient.addColorStop(1, rgba(CYAN, 0));
      ctx.fillStyle = gradient;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    };

    const draw = (staticMode: boolean, dt = 1 / 60) => {
      if (!width || !height) return;

      const viewHeight = Math.max(height, 1);
      if (!staticMode) {
        scrollY += (targetScrollY - scrollY) * (1 - Math.exp(-4.5 * dt));
      }

      // The reduced-motion scene is a fixed, composed still independent of
      // scroll and pointer. The animated scene uses time as its main driver.
      const t = staticMode ? STATIC_TIME : time;
      const scrollPos = staticMode ? 0 : scrollY;
      const calm = clamp(1 - scrollPos / (viewHeight * 1.05), 0.62, 1);
      const parallax = Math.min(scrollPos, viewHeight * 1.6) * 0.042;
      const waveTime = t + scrollPos * 0.00018;

      // Auto-drift keeps the light moving on touch screens and when the
      // pointer is idle. A real mouse takes over briefly while it moves.
      if (!pointer.active || staticMode) {
        pointer.tx =
          width *
          (0.66 +
            0.11 * Math.sin(t * 0.085) +
            0.035 * Math.sin(t * 0.16 + 1.3));
        pointer.ty = height * (0.42 + 0.07 * Math.cos(t * 0.07));
      }

      if (staticMode) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }

      const pointerNX = clamp((pointer.x / width - 0.5) * 2, -1, 1);
      const pointerNY = clamp((pointer.y / height - 0.5) * 2, -1, 1);
      const cx = width * 0.5 + (lowPower ? 0 : pointerNX * 22);
      const horizon = height * 0.42 + parallax - (lowPower ? 0 : pointerNY * 8);
      const focal = height * 0.95;
      const camDist = 2.2;
      const camH = 1.55;
      const pointerStrength = (pointer.active ? 0.85 : 0.5) * calm;
      const sigma = lowPower ? 150 : 205;
      const sigma2 = sigma * sigma;

      // Low-frequency travelling waves. Near parts move slightly faster than
      // the far horizon, which makes the grid roll in layered, calm swells.
      const waveAt = (x: number, z: number) => {
        const depth = clamp((z - 0.7) / 13.3, 0, 1);
        const nearSpeed = 0.62 - depth * 0.24;
        return (
          0.26 * Math.sin(x * 0.3 + z * 0.2 + waveTime * nearSpeed) +
          0.16 *
            Math.sin(z * 0.4 - waveTime * 0.4 + x * 0.16 + 0.8 + depth * 0.6) +
          0.08 * Math.sin(x * 0.72 - z * 0.36 + waveTime * 0.9 + 1.7)
        );
      };

      const project = (x: number, z: number) => {
        const scale = focal / (z + camDist);
        const sway = 0.085 * Math.sin(z * 0.26 + waveTime * 0.19 + 0.6);
        const wx = x + sway;
        let sx = cx + wx * scale;
        let sy = horizon + (camH - waveAt(wx, z)) * scale;

        const dx = sx - pointer.x;
        const dy = sy - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < sigma2 * 6) {
          const influence = Math.exp(-dist2 / (2 * sigma2)) * pointerStrength;
          sy +=
            Math.sin(waveTime * 0.85 + sx * 0.012) * influence * 13 +
            influence * 5;
          sx += Math.cos(waveTime * 0.7 + sy * 0.011) * influence * 6;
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
        const alpha = (0.09 + depth * 0.145 + near * 0.12) * calm;

        // Muted warm grid far from the light, cyan inside the soft pool.
        const mix = near * (pointer.active ? 0.9 : 0.6);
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
      ctx.globalCompositeOperation = "source-over";

      // 1. Deep graphite-teal depth that gives the dark landscape a horizon.
      const horizonRatio = clamp(horizon / height, 0.28, 0.78);
      const depth = ctx.createLinearGradient(0, 0, 0, height);
      depth.addColorStop(0, "rgba(7, 9, 8, 0)");
      depth.addColorStop(
        Math.max(0.02, horizonRatio - 0.16),
        rgba(CYAN_DEEP, 0.045 * calm),
      );
      depth.addColorStop(horizonRatio, rgba(CYAN_DEEP, 0.11 * calm));
      depth.addColorStop(
        Math.min(0.98, horizonRatio + 0.2),
        rgba(CYAN_DEEP, 0.04 * calm),
      );
      depth.addColorStop(1, "rgba(6, 8, 7, 0.2)");
      ctx.fillStyle = depth;
      ctx.fillRect(0, 0, width, height);

      // 2. Two large, low light pools drifting at different calm speeds.
      drawPool(
        width *
          (0.67 +
            0.14 * Math.sin(t * 0.1 + 0.6) +
            0.04 * Math.sin(t * 0.19 + 2.1)),
        horizon - height * (0.1 - 0.06 * Math.cos(t * 0.08 + 0.4)),
        Math.max(width * 0.55, height * 0.46) *
          (1 + 0.1 * Math.sin(t * 0.15 + 1.1)),
        (lowPower ? 0.048 : 0.042) * calm,
      );
      drawPool(
        width * (0.24 + 0.14 * Math.sin(t * 0.07 + 2.3)),
        horizon + height * (0.22 + 0.06 * Math.cos(t * 0.095 + 0.7)),
        Math.max(width * 0.42, height * 0.36) *
          (1 + 0.1 * Math.sin(t * 0.12 + 2.8)),
        (lowPower ? 0.04 : 0.034) * calm,
      );

      // 3. Broad cyan light arcs that slowly roll across the horizon.
      const arcStep = lowPower ? 20 : 24;
      for (const arc of arcs()) {
        const phase = arc.phase + t * arc.speed * arc.dir;
        const baseY =
          horizon +
          height *
            (arc.base + arc.drift * Math.sin(t * arc.driftSpeed + arc.phase));
        const breathe = 0.86 + 0.14 * Math.sin(t * 0.115 + arc.phase * 1.4);
        const amp = height * arc.amp * breathe;
        const freq = (TAU * arc.cycles) / Math.max(width, 1);
        const thickness = height * arc.thickness;

        const points: Array<{ x: number; y: number }> = [];
        for (let x = -arcStep; x <= width + arcStep; x += arcStep) {
          const y =
            baseY +
            Math.sin(x * freq + phase) * amp +
            Math.sin(x * freq * 0.52 - phase * 0.74 + arc.phase * 1.6) *
              amp *
              0.44 +
            Math.sin(x * freq * 1.9 + phase * 0.42 + arc.phase) * amp * 0.13;
          points.push({ x, y });
        }

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (const point of points) ctx.lineTo(point.x, point.y);
        ctx.lineTo(points[points.length - 1].x, baseY + thickness);
        ctx.lineTo(points[0].x, baseY + thickness);
        ctx.closePath();

        const ribbonGradient = ctx.createLinearGradient(
          0,
          baseY - amp * 1.45,
          0,
          baseY + thickness,
        );
        const topAlpha = arc.fill * calm;
        ribbonGradient.addColorStop(0, rgba(CYAN, topAlpha));
        ribbonGradient.addColorStop(0.48, rgba(CYAN, topAlpha * 0.55));
        ribbonGradient.addColorStop(0.85, rgba(CYAN, topAlpha * 0.16));
        ribbonGradient.addColorStop(1, rgba(CYAN, 0));
        ctx.fillStyle = ribbonGradient;
        ctx.fill();

        ctx.beginPath();
        points.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.strokeStyle = rgba(CYAN, arc.fill * 0.55 * calm);
        ctx.lineWidth = lowPower ? 8 : 12;
        ctx.stroke();

        ctx.beginPath();
        points.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        ctx.strokeStyle = rgba(CYAN_PALE, arc.crest * calm);
        ctx.lineWidth = lowPower ? 1.15 : 1.35;
        ctx.stroke();
      }

      // 4. Soft light along the horizon, breathing slowly.
      const hazeRadius = Math.max(width * 0.52, height * 0.42);
      const hazeX = width * (0.62 + 0.07 * Math.sin(t * 0.085 + 1));
      const haze = ctx.createRadialGradient(
        hazeX,
        horizon,
        0,
        hazeX,
        horizon,
        hazeRadius,
      );
      haze.addColorStop(0, rgba(CYAN, 0.055 * calm));
      haze.addColorStop(0.4, rgba(CYAN, 0.026 * calm));
      haze.addColorStop(0.75, rgba(CYAN, 0.007 * calm));
      haze.addColorStop(1, rgba(CYAN, 0));
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      // 5. Soft light pool around the auto-drifting / pointer position.
      drawPool(
        pointer.x,
        pointer.y,
        lowPower ? 190 : 280,
        (pointer.active ? 0.06 : 0.028) * calm,
      );

      // 6. Perspective grid with slow, travelling waves.
      ctx.lineWidth = lowPower ? 1.15 : 1.3;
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
      const depthSamples = lowPower ? 10 : 22;
      const xSamples = lowPower ? 10 : 22;

      for (const x of columns) {
        let prev = project(x, zMin);
        for (let i = 1; i <= depthSamples; i++) {
          const z = zMin + ((zMax - zMin) * i) / depthSamples;
          const next = project(x, z);
          const depthValue = 1 - (z - zMin) / (zMax - zMin);
          strokeSegment(prev, next, depthValue);
          prev = next;
        }
      }

      for (const z of rows) {
        const depthValue = 1 - (z - zMin) / (zMax - zMin);
        let prev = project(-6, z);
        for (let i = 1; i <= xSamples; i++) {
          const x = -6 + (12 * i) / xSamples;
          const next = project(x, z);
          strokeSegment(prev, next, depthValue);
          prev = next;
        }
      }

      // 7. Slow light streaks travelling along the grid.
      for (const streak of streaks()) {
        const progress = ((t * streak.speed + streak.offset) % 1 + 1) % 1;
        const headProgress = streak.dir === 1 ? progress : 1 - progress;
        const tailProgress = clamp(
          headProgress - streak.dir * streak.length,
          0,
          1,
        );
        const edgeFade = Math.pow(Math.sin(Math.PI * progress), 0.68);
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
          const boost = 1 + near * 0.45;

          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[i + 1].x, points[i + 1].y);
          ctx.strokeStyle = rgba(CYAN, fade * 0.07 * calm * boost);
          ctx.lineWidth = lowPower ? 5 : 7;
          ctx.stroke();
          ctx.strokeStyle = rgba(
            CYAN_PALE,
            fade * 0.34 * calm * Math.min(1.1, boost),
          );
          ctx.lineWidth = lowPower ? 1.3 : 1.5;
          ctx.stroke();
        }

        const head = points[0];
        const headStrength = edgeFade * calm;
        ctx.fillStyle = rgba(CYAN, 0.11 * headStrength);
        ctx.beginPath();
        ctx.arc(head.x, head.y, lowPower ? 11 : 15, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(CYAN_PALE, 0.36 * headStrength);
        ctx.beginPath();
        ctx.arc(head.x, head.y, lowPower ? 2 : 2.2, 0, TAU);
        ctx.fill();
      }

      // 8. Soft cyan points drifting at two depths (towards and away).
      for (const particle of particles()) {
        const cycle =
          ((particle.z + t * particle.speed * particle.dir) % 1 + 1) % 1;
        const z = 0.9 + cycle * 11.8;
        const wave = waveAt(particle.x, z);
        const x =
          particle.x +
          Math.sin(t * 0.18 + particle.phase) * 0.5 +
          wave * 0.45;
        const pt = project(x, z);

        const dx = pointer.x - pt.x;
        const dy = pointer.y - pt.y;
        const near = Math.exp(-(dx * dx + dy * dy) / (2 * sigma2));
        const shift = near * (pointer.active ? 0.06 : 0.03) * calm;
        const px = pt.x + dx * shift;
        const py = pt.y + dy * shift;

        const edgeFade = Math.sin(Math.PI * cycle);
        const alpha =
          (0.24 + particle.brightness * 0.28 + near * 0.12) *
          edgeFade *
          calm *
          (1 - (z / 14) * 0.22);
        const radius = clamp(
          pt.scale * 0.0072 * particle.size * (lowPower ? 1.2 : 1.4),
          1.15,
          3.6,
        );

        ctx.fillStyle = rgba(CYAN, alpha * 0.2);
        ctx.beginPath();
        ctx.arc(px, py, radius * 4.6, 0, TAU);
        ctx.fill();

        ctx.fillStyle = rgba(CYAN_PALE, Math.min(0.56, alpha));
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, TAU);
        ctx.fill();
      }

      // 9. Quiet vignette keeps graphite dominant at the edges.
      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        Math.min(width, height) * 0.35,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.78,
      );
      vignette.addColorStop(0, "rgba(7, 9, 8, 0)");
      vignette.addColorStop(1, "rgba(7, 9, 8, 0.38)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (timestamp: number) => {
      if (destroyed || !running) return;

      if (lowPower && timestamp - lastDraw < 33) {
        rafId = requestAnimationFrame(frame);
        return;
      }

      const dt = lastTimestamp
        ? Math.min(0.05, (timestamp - lastTimestamp) / 1000)
        : 1 / 60;
      lastTimestamp = timestamp;
      lastDraw = timestamp;
      time += dt;

      if (pointer.active && timestamp - pointer.lastMove > 2400) {
        pointer.active = false;
      }

      // Smooth the pointer follow at the real cadence so the light never
      // jumps when a mouse stops or an auto-drift resumes.
      const follow = 1 - Math.exp(-1.8 * dt);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;

      draw(false, dt);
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
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || event.pointerType === "touch") return;
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.active = true;
      pointer.lastMove = performance.now();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else if (reduced) {
        draw(true);
      } else {
        start();
      }
    };

    const onReduceChange = () => {
      reduced = reduceQuery.matches;
      if (reduced) {
        stop();
        draw(true);
      } else {
        start();
      }
    };

    const onResize = () => {
      resize();
    };

    resize();
    targetScrollY = window.scrollY || 0;
    scrollY = targetScrollY;
    if (reduced) draw(true);
    else start();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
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
      window.removeEventListener("pointerleave", onPointerLeave);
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
