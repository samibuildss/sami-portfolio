"use client";

import { useEffect, useRef } from "react";

type Rgb = { r: number; g: number; b: number };

type RibbonSpec = {
  depth: number;
  base: number;
  tilt: number;
  bow: number;
  amp: [number, number, number];
  cycles: [number, number, number];
  speed: [number, number, number];
  phase: [number, number, number];
  drift: number;
  driftSpeed: number;
  driftPhase: number;
  width: number;
  pinch: number;
  pinchCycles: number;
  pinchSpeed: number;
  pinchPhase: number;
  strands: number;
  strandWidth: number;
  strandAlpha: number;
  bodyAlpha: number;
  haloAlpha: number;
  accentAlpha: number;
  shear: number;
  color: Rgb;
  pale: Rgb;
  timeScale: number;
};

type MoteSeed = {
  x: number;
  y: number;
  phase: number;
  speed: number;
  radius: number;
  alpha: number;
};

type RibbonBuffer = {
  spec: RibbonSpec;
  x: Float32Array;
  y: Float32Array;
  half: Float32Array;
};

const STATIC_TIME = 9.6;

const DEEP_TEAL: Rgb = { r: 22, g: 92, b: 108 };
const DEEP_CYAN: Rgb = { r: 48, g: 158, b: 182 };
const MID_CYAN: Rgb = { r: 72, g: 200, b: 224 };
const BRIGHT_CYAN: Rgb = { r: 100, g: 224, b: 242 };
const PALE_CYAN: Rgb = { r: 154, g: 238, b: 250 };

// Global intensity trims keep the ribbons luminous but well below white.
const BODY_GAIN = 1.75;
const STRAND_GAIN = 1.75;
const HALO_GAIN = 1.7;
const ACCENT_GAIN = 1.7;

const rgba = (color: Rgb, alpha: number) =>
  `rgba(${color.r},${color.g},${color.b},${alpha.toFixed(4)})`;

const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => ({
  r: Math.round(a.r + (b.r - a.r) * t),
  g: Math.round(a.g + (b.g - a.g) * t),
  b: Math.round(a.b + (b.b - a.b) * t),
});

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Five silk ribbons in different depth planes. Their tilts and travelling
// waves move in opposite directions, so they slowly cross and pass each other.
const RIBBONS_DESKTOP: RibbonSpec[] = [
  {
    depth: 0.05,
    base: 0.3,
    tilt: -0.17,
    bow: 0.03,
    amp: [0.06, 0.034, 0.014],
    cycles: [0.6, 1.4, 2.4],
    speed: [-0.19, 0.28, -0.4],
    phase: [0.6, 2.1, 0.3],
    drift: 0.12,
    driftSpeed: 0.085,
    driftPhase: 1.4,
    width: 0.058,
    pinch: 0.5,
    pinchCycles: 1.15,
    pinchSpeed: 0.21,
    pinchPhase: 0.5,
    strands: 16,
    strandWidth: 4,
    strandAlpha: 0.03,
    bodyAlpha: 0.04,
    haloAlpha: 0.052,
    accentAlpha: 0.026,
    shear: 0.06,
    color: DEEP_CYAN,
    pale: MID_CYAN,
    timeScale: 0.82,
  },
  {
    depth: 0.36,
    base: 0.56,
    tilt: 0.2,
    bow: -0.05,
    amp: [0.072, 0.042, 0.018],
    cycles: [0.68, 1.32, 2.2],
    speed: [0.23, -0.33, 0.48],
    phase: [2.4, 0.7, 1.2],
    drift: 0.14,
    driftSpeed: 0.105,
    driftPhase: 2.6,
    width: 0.07,
    pinch: 0.55,
    pinchCycles: 1.05,
    pinchSpeed: 0.24,
    pinchPhase: 1.9,
    strands: 22,
    strandWidth: 2.3,
    strandAlpha: 0.042,
    bodyAlpha: 0.046,
    haloAlpha: 0.052,
    accentAlpha: 0.09,
    shear: 0.1,
    color: MID_CYAN,
    pale: PALE_CYAN,
    timeScale: 0.92,
  },
  {
    depth: 0.7,
    base: 0.48,
    tilt: -0.23,
    bow: -0.03,
    amp: [0.085, 0.05, 0.02],
    cycles: [0.62, 1.28, 2.3],
    speed: [0.27, -0.38, 0.55],
    phase: [4.0, 2.2, 0.9],
    drift: 0.16,
    driftSpeed: 0.125,
    driftPhase: 0.5,
    width: 0.086,
    pinch: 0.55,
    pinchCycles: 0.95,
    pinchSpeed: 0.27,
    pinchPhase: 0.4,
    strands: 28,
    strandWidth: 2.1,
    strandAlpha: 0.052,
    bodyAlpha: 0.05,
    haloAlpha: 0.06,
    accentAlpha: 0.14,
    shear: 0.12,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1,
  },
  {
    depth: 0.5,
    base: 0.27,
    tilt: 0.05,
    bow: 0.02,
    amp: [0.032, 0.022, 0.011],
    cycles: [0.52, 1.2, 2.1],
    speed: [0.3, -0.42, 0.6],
    phase: [0.2, 1.3, 2.0],
    drift: 0.1,
    driftSpeed: 0.14,
    driftPhase: 3.1,
    width: 0.038,
    pinch: 0.6,
    pinchCycles: 1.25,
    pinchSpeed: 0.3,
    pinchPhase: 2.5,
    strands: 16,
    strandWidth: 1.55,
    strandAlpha: 0.052,
    bodyAlpha: 0.04,
    haloAlpha: 0.042,
    accentAlpha: 0.17,
    shear: 0.08,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.06,
  },
  {
    depth: 0.88,
    base: 0.88,
    tilt: 0.02,
    bow: 0.05,
    amp: [0.046, 0.03, 0.014],
    cycles: [0.55, 1.15, 2.1],
    speed: [-0.22, 0.34, -0.48],
    phase: [1.2, 4.2, 2.7],
    drift: 0.13,
    driftSpeed: 0.115,
    driftPhase: 4.4,
    width: 0.1,
    pinch: 0.5,
    pinchCycles: 1.02,
    pinchSpeed: 0.23,
    pinchPhase: 2,
    strands: 24,
    strandWidth: 2.5,
    strandAlpha: 0.047,
    bodyAlpha: 0.046,
    haloAlpha: 0.062,
    accentAlpha: 0.12,
    shear: 0.1,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 0.9,
  },
];

// Portrait keeps the same ribbon language with wider, calmer sweeps that
// leave the reading column steady and bring motion to the edges and corners.
const RIBBONS_MOBILE: RibbonSpec[] = [
  {
    depth: 0.05,
    base: 0.22,
    tilt: -0.08,
    bow: 0.03,
    amp: [0.048, 0.028, 0.012],
    cycles: [0.52, 1.15, 2.1],
    speed: [-0.2, 0.29, -0.41],
    phase: [0.7, 2.0, 0.4],
    drift: 0.13,
    driftSpeed: 0.09,
    driftPhase: 1.8,
    width: 0.062,
    pinch: 0.5,
    pinchCycles: 1,
    pinchSpeed: 0.21,
    pinchPhase: 0.7,
    strands: 14,
    strandWidth: 3.6,
    strandAlpha: 0.03,
    bodyAlpha: 0.04,
    haloAlpha: 0.048,
    accentAlpha: 0.026,
    shear: 0.06,
    color: DEEP_CYAN,
    pale: MID_CYAN,
    timeScale: 0.85,
  },
  {
    depth: 0.34,
    base: 0.37,
    tilt: 0.16,
    bow: 0.05,
    amp: [0.058, 0.034, 0.015],
    cycles: [0.6, 1.25, 2.2],
    speed: [-0.22, 0.32, -0.46],
    phase: [1.6, 0.4, 2.1],
    drift: 0.15,
    driftSpeed: 0.11,
    driftPhase: 3.0,
    width: 0.064,
    pinch: 0.55,
    pinchCycles: 0.95,
    pinchSpeed: 0.24,
    pinchPhase: 2.2,
    strands: 18,
    strandWidth: 2.4,
    strandAlpha: 0.04,
    bodyAlpha: 0.044,
    haloAlpha: 0.048,
    accentAlpha: 0.085,
    shear: 0.1,
    color: MID_CYAN,
    pale: PALE_CYAN,
    timeScale: 0.93,
  },
  {
    depth: 0.7,
    base: 0.56,
    tilt: -0.16,
    bow: -0.03,
    amp: [0.064, 0.038, 0.017],
    cycles: [0.5, 1.12, 2.05],
    speed: [0.25, -0.35, 0.51],
    phase: [4.0, 2.2, 0.9],
    drift: 0.17,
    driftSpeed: 0.13,
    driftPhase: 0.5,
    width: 0.09,
    pinch: 0.55,
    pinchCycles: 0.9,
    pinchSpeed: 0.27,
    pinchPhase: 0.4,
    strands: 22,
    strandWidth: 2.1,
    strandAlpha: 0.05,
    bodyAlpha: 0.05,
    haloAlpha: 0.058,
    accentAlpha: 0.135,
    shear: 0.12,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1,
  },
  {
    depth: 0.88,
    base: 0.985,
    tilt: 0.04,
    bow: 0.04,
    amp: [0.028, 0.02, 0.011],
    cycles: [0.5, 1.05, 1.95],
    speed: [-0.22, 0.33, -0.47],
    phase: [1.3, 4.0, 2.6],
    drift: 0.14,
    driftSpeed: 0.12,
    driftPhase: 4.2,
    width: 0.092,
    pinch: 0.48,
    pinchCycles: 0.95,
    pinchSpeed: 0.23,
    pinchPhase: 2.1,
    strands: 18,
    strandWidth: 2.4,
    strandAlpha: 0.05,
    bodyAlpha: 0.048,
    haloAlpha: 0.072,
    accentAlpha: 0.125,
    shear: 0.1,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 0.93,
  },
];

const MOTES_DESKTOP: MoteSeed[] = [
  { x: 0.76, y: 0.13, phase: 0.4, speed: 0.8, radius: 1.25, alpha: 0.26 },
  { x: 0.93, y: 0.2, phase: 2.1, speed: 1.05, radius: 1.0, alpha: 0.22 },
  { x: 0.86, y: 0.36, phase: 4.0, speed: 0.72, radius: 1.4, alpha: 0.24 },
  { x: 0.98, y: 0.55, phase: 1.2, speed: 0.9, radius: 0.9, alpha: 0.2 },
  { x: 0.79, y: 0.7, phase: 3.3, speed: 0.84, radius: 1.1, alpha: 0.22 },
  { x: 0.94, y: 0.86, phase: 5.1, speed: 0.96, radius: 1.3, alpha: 0.24 },
  { x: 0.55, y: 0.94, phase: 2.8, speed: 0.78, radius: 1.0, alpha: 0.2 },
  { x: 0.06, y: 0.72, phase: 0.9, speed: 0.88, radius: 1.1, alpha: 0.22 },
  { x: 0.17, y: 0.07, phase: 5.7, speed: 0.7, radius: 0.9, alpha: 0.18 },
  { x: 0.67, y: 0.09, phase: 3.9, speed: 1.0, radius: 1.15, alpha: 0.22 },
];

const MOTES_MOBILE: MoteSeed[] = [
  { x: 0.86, y: 0.06, phase: 0.5, speed: 0.8, radius: 1.2, alpha: 0.24 },
  { x: 0.94, y: 0.23, phase: 2.4, speed: 1.0, radius: 1.0, alpha: 0.22 },
  { x: 0.08, y: 0.33, phase: 4.1, speed: 0.74, radius: 1.1, alpha: 0.2 },
  { x: 0.9, y: 0.5, phase: 1.5, speed: 0.92, radius: 1.0, alpha: 0.2 },
  { x: 0.94, y: 0.78, phase: 3.4, speed: 0.86, radius: 1.15, alpha: 0.22 },
  { x: 0.1, y: 0.9, phase: 5.2, speed: 0.78, radius: 1.0, alpha: 0.2 },
];

export default function WorkshopBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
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
    let ribbons: RibbonBuffer[] = [];
    let motes: MoteSeed[] = [];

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

    const setupScene = () => {
      const specs = lowPower ? RIBBONS_MOBILE : RIBBONS_DESKTOP;
      const sampleCount = lowPower ? 40 : 66;
      ribbons = specs.map((spec) => ({
        spec,
        x: new Float32Array(sampleCount),
        y: new Float32Array(sampleCount),
        half: new Float32Array(sampleCount),
      }));
      motes = lowPower ? MOTES_MOBILE : MOTES_DESKTOP;
    };

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      lowPower = coarseQuery.matches || width < 768;
      reduced = reduceQuery.matches;
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      setupScene();

      if (pointer.x === 0 && pointer.y === 0) {
        pointer.x = pointer.tx = width * 0.68;
        pointer.y = pointer.ty = height * 0.34;
      }

      if (reduced) draw(true);
    };

    const drawGlow = (
      nx: number,
      ny: number,
      radiusX: number,
      radiusY: number,
      color: Rgb,
      alpha: number,
    ) => {
      if (alpha <= 0.0005 || radiusX <= 0) return;
      const cx = nx * width;
      const cy = ny * height;
      const ratio = radiusY / radiusX;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ratio);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radiusX);
      gradient.addColorStop(0, rgba(color, alpha));
      gradient.addColorStop(0.42, rgba(color, alpha * 0.58));
      gradient.addColorStop(0.76, rgba(color, alpha * 0.2));
      gradient.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = gradient;
      ctx.fillRect(-radiusX, -radiusX, radiusX * 2, radiusX * 2);
      ctx.restore();
    };

    const draw = (staticMode: boolean, dt = 1 / 60) => {
      if (!width || !height || !ribbons.length) return;

      if (!staticMode) {
        scrollY += (targetScrollY - scrollY) * (1 - Math.exp(-3.8 * dt));
      }

      const t = staticMode ? STATIC_TIME : time;
      const scrollNorm = staticMode ? 0 : clamp(scrollY / height, 0, 2.4);
      const calm = 1 - 0.12 * clamp(scrollNorm / 1.6, 0, 1);

      // Slow auto-drift keeps the light alive on touch screens and while the
      // pointer rests. A moving mouse briefly takes over, then releases back.
      if (!pointer.active || staticMode) {
        pointer.tx = width * (0.68 + 0.09 * Math.sin(t * 0.075) + 0.03 * Math.sin(t * 0.14 + 1.3));
        pointer.ty = height * (0.34 + 0.08 * Math.cos(t * 0.06 + 0.4));
      }
      if (staticMode) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }

      const sigma = lowPower ? 150 : 215;
      const sigma2 = sigma * sigma;
      const pointerLift = pointer.active ? 18 : 8;

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalCompositeOperation = "source-over";

      // 1. Deep graphite-teal atmosphere.
      const base = ctx.createLinearGradient(0, 0, 0, height);
      base.addColorStop(0, "#060a0b");
      base.addColorStop(0.36, "#081012");
      base.addColorStop(0.68, "#0a1618");
      base.addColorStop(1, "#070d0e");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);

      // 2. Two broad, slowly drifting pools of deep teal light.
      drawGlow(
        0.72 + 0.1 * Math.sin(t * 0.058 + 0.8),
        0.71 + 0.05 * Math.cos(t * 0.05 + 0.2),
        width * (lowPower ? 0.78 : 0.62) * (1 + 0.04 * Math.sin(t * 0.045 + 1.4)),
        height * (lowPower ? 0.3 : 0.36),
        DEEP_TEAL,
        (lowPower ? 0.12 : 0.1) * calm,
      );
      drawGlow(
        0.2 + 0.08 * Math.sin(t * 0.05 + 2.6),
        0.24 + 0.05 * Math.cos(t * 0.046 + 1.1),
        width * (lowPower ? 0.62 : 0.48),
        height * 0.3,
        DEEP_TEAL,
        (lowPower ? 0.075 : 0.056) * calm,
      );

      // 3. Flowing ribbons, from far to near.
      for (const ribbon of ribbons) {
        const spec = ribbon.spec;
        const count = ribbon.x.length;
        const naturalT = t * spec.timeScale;
        const phaseT = naturalT + scrollNorm * 0.24;
        const drift = spec.drift * Math.sin(t * spec.driftSpeed + spec.driftPhase);
        const xMin = -width * 0.14;
        const xMax = width * 1.14;
        const step = (xMax - xMin) / (count - 1);
        const scrollLift = scrollNorm * (9 + spec.depth * 22);

        for (let i = 0; i < count; i++) {
          const x = xMin + step * i;
          const xn = (x / width) * 2 - 1;
          const xw = xn - drift;
          const p0 = Math.PI * spec.cycles[0] * xw + phaseT * spec.speed[0] + spec.phase[0];
          const p1 = Math.PI * spec.cycles[1] * xw + phaseT * spec.speed[1] + spec.phase[1];
          const p2 = Math.PI * spec.cycles[2] * xw + phaseT * spec.speed[2] + spec.phase[2];
          let y =
            height *
            (spec.base +
              spec.tilt * xw +
              spec.bow * xw * xw +
              spec.amp[0] * Math.sin(p0) +
              spec.amp[1] * Math.sin(p1) +
              spec.amp[2] * Math.sin(p2));
          y -= scrollLift;

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const influence = Math.exp(-(dx * dx + dy * dy) / (2 * sigma2));
          const direction = dy >= 0 ? 1 : -1;
          y += influence * direction * pointerLift * (0.35 + spec.depth * 0.75) * calm;

          const pinchWave = Math.sin(
            Math.PI * spec.pinchCycles * xw + t * spec.pinchSpeed + spec.pinchPhase,
          );
          const pinchWave2 = Math.sin(
            Math.PI * spec.pinchCycles * 1.9 * xw - t * spec.pinchSpeed * 0.55 + spec.pinchPhase * 1.3,
          );
          const thickness =
            1 - spec.pinch * 0.5 + spec.pinch * 0.34 * pinchWave + spec.pinch * 0.16 * pinchWave2;
          const half = Math.max(2, height * spec.width * thickness);

          ribbon.x[i] = x;
          ribbon.y[i] = y;
          ribbon.half[i] = half;
        }

        const lineColor = spec.color;
        const widthScale = lowPower ? 0.88 : 1;
        const glowPulse = 0.9 + 0.1 * Math.sin(t * 0.115 + spec.phase[0] * 0.7);

        // A slow sheen travels along each ribbon so the light gathers and
        // fades instead of forming flat bands or sharp spots.
        const sheen = ctx.createLinearGradient(xMin, 0, xMax, 0);
        sheen.addColorStop(0, rgba(lineColor, 0.55));
        sheen.addColorStop(0.22, rgba(lineColor, 0.95));
        sheen.addColorStop(0.46, rgba(lineColor, 0.72));
        sheen.addColorStop(0.7, rgba(lineColor, 1));
        sheen.addColorStop(0.88, rgba(lineColor, 0.78));
        sheen.addColorStop(1, rgba(lineColor, 0.52));

        // Soft body: nested translucent bands give feathered edges and a
        // pale luminous core without blurs and without additive overlap.
        const bands: Array<[number, number, number]> = [
          [1, 0.42, 0],
          [0.8, 0.55, 0.06],
          [0.58, 0.62, 0.2],
          [0.34, 0.55, 0.42],
        ];
        for (const [bandScale, bandAlpha, paleMix] of bands) {
          ctx.beginPath();
          for (let i = 0; i < count; i++) {
            const px = ribbon.x[i];
            const py = ribbon.y[i] - ribbon.half[i] * bandScale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          for (let i = count - 1; i >= 0; i--) {
            ctx.lineTo(ribbon.x[i], ribbon.y[i] + ribbon.half[i] * bandScale);
          }
          ctx.closePath();
          if (paleMix === 0) {
            ctx.fillStyle = sheen;
            ctx.globalAlpha = spec.bodyAlpha * BODY_GAIN * bandAlpha * calm * glowPulse;
            ctx.fill();
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = rgba(
              mixRgb(lineColor, spec.pale, paleMix),
              spec.bodyAlpha * BODY_GAIN * bandAlpha * calm * glowPulse,
            );
            ctx.fill();
          }
        }

        // Broad halo around the centreline for a soft, misty glow.
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const px = ribbon.x[i];
          const py = ribbon.y[i];
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const averageHalf = height * spec.width * 0.8;
        ctx.strokeStyle = sheen;
        ctx.globalAlpha = spec.haloAlpha * HALO_GAIN * 0.44 * calm * glowPulse;
        ctx.lineWidth = averageHalf * 2.8;
        ctx.stroke();
        ctx.globalAlpha = spec.haloAlpha * HALO_GAIN * 0.62 * calm * glowPulse;
        ctx.lineWidth = averageHalf * 1.35;
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Parallel silk filaments that breathe and shear gently.
        for (let s = 0; s < spec.strands; s++) {
          const v = spec.strands > 1 ? (s / (spec.strands - 1)) * 2 - 1 : 0;
          const absV = Math.abs(v);
          const core = 1 - Math.pow(absV, 1.55);
          const edge = Math.exp(-Math.pow((absV - 0.9) / 0.11, 2));
          const coreSheen = Math.exp(-Math.pow(v / 0.24, 2));
          const breathe =
            1 + 0.07 * Math.sin(t * 0.22 + s * 0.61 + spec.phase[0]);
          const strandAlpha =
            (spec.strandAlpha * STRAND_GAIN * (0.34 + 0.66 * core) +
              spec.accentAlpha *
                ACCENT_GAIN *
                (edge * 0.56 + coreSheen * 0.3)) *
            calm *
            glowPulse;
          const mix = clamp(core * 0.2 + edge * 0.55 + coreSheen * 0.3, 0, 1);
          ctx.strokeStyle = rgba(mixRgb(lineColor, spec.pale, mix), strandAlpha);
          ctx.lineWidth = spec.strandWidth * widthScale * (0.72 + 0.28 * core);
          ctx.beginPath();
          for (let i = 0; i < count; i++) {
            const px = ribbon.x[i];
            const shearWave = Math.sin(i * 0.17 + t * 0.15 + spec.phase[1]);
            const py =
              ribbon.y[i] +
              v * ribbon.half[i] * breathe +
              spec.shear * v * ribbon.half[i] * shearWave;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }

      // 4. Soft pool of light where the pointer (or its auto-drift) rests.
      drawGlow(
        pointer.x / width,
        pointer.y / height,
        lowPower ? 190 : 300,
        lowPower ? 190 : 300,
        MID_CYAN,
        (pointer.active ? 0.045 : 0.026) * calm,
      );

      // 5. Slow drifting motes, mostly in the free areas and at the edges.
      for (const mote of motes) {
        const x =
          width * (mote.x + 0.026 * Math.sin(t * 0.075 * mote.speed + mote.phase));
        const y =
          height * (mote.y + 0.03 * Math.cos(t * 0.06 * mote.speed + mote.phase * 1.4));
        const pulse = 0.62 + 0.38 * Math.sin(t * 0.2 * mote.speed + mote.phase * 2.1);
        const alpha = mote.alpha * 1.35 * pulse * calm;
        const radius = mote.radius * (lowPower ? 1.15 : 1);
        ctx.fillStyle = rgba(MID_CYAN, alpha * 0.26);
        ctx.beginPath();
        ctx.arc(x, y, radius * 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PALE_CYAN, alpha * 0.82);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Quiet vignette and a darker lower edge anchor the landscape.
      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        Math.min(width, height) * 0.32,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.8,
      );
      vignette.addColorStop(0, "rgba(4,7,8,0)");
      vignette.addColorStop(0.7, "rgba(4,7,8,0.1)");
      vignette.addColorStop(1, "rgba(4,7,8,0.32)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      const bottom = ctx.createLinearGradient(0, height * 0.8, 0, height);
      bottom.addColorStop(0, "rgba(4,7,8,0)");
      bottom.addColorStop(1, "rgba(4,7,8,0.28)");
      ctx.fillStyle = bottom;
      ctx.fillRect(0, height * 0.8, width, height * 0.2);
    };

    const frame = (timestamp: number) => {
      if (destroyed || !running) return;

      if (lowPower && timestamp - lastDraw < 32) {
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
