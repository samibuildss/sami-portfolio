"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Rgb = { r: number; g: number; b: number };

type BandSpec = {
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
  twist: number;
  twistCycles: number;
  twistSpeed: number;
  twistPhase: number;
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

type BandBuffer = {
  spec: BandSpec;
  x: Float32Array;
  y: Float32Array;
  half: Float32Array;
};

type MoteSeed = {
  x: number;
  y: number;
  phase: number;
  speed: number;
  radius: number;
  alpha: number;
};

type Pt = [number, number];

type StreamSpec = {
  points: [Pt, Pt, Pt, Pt];
  period: number;
  phase: number;
  tail: number;
  width: number;
  still: number;
  gain: number;
};

type StreamPath = StreamSpec & { length: number };

type WaveState = {
  cycleT: number;
  active: boolean;
  frontNorm: number;
  energy: number;
  unfold: number;
};

type PointerState = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  active: boolean;
  lastMove: number;
};

const STATIC_TIME = 3.4;
// Shown only in the temporary ?debugMotion=1 panel. Bump for each motion build.
const MOTION_CODE_VERSION = "motion-2026-12-20.2";

const DEEP_TEAL: Rgb = { r: 22, g: 92, b: 108 };
const DEEP_CYAN: Rgb = { r: 48, g: 158, b: 182 };
const MID_CYAN: Rgb = { r: 72, g: 200, b: 224 };
const BRIGHT_CYAN: Rgb = { r: 100, g: 224, b: 242 };
const PALE_CYAN: Rgb = { r: 154, g: 238, b: 250 };
const PEARL_WHITE: Rgb = { r: 224, g: 250, b: 255 };
const NIGHT_INK: Rgb = { r: 6, g: 10, b: 11 };

// The new landscape moves with clear shape changes and a recurring wave.
const MOTION_GAIN = 1.9;
const BODY_GAIN = 2.0;
const STRAND_GAIN = 1.85;
const HALO_GAIN = 1.85;
const ACCENT_GAIN = 1.85;

// Rhythm: a soft wave leaves the ring, runs through the bands, then calm.
const WAVE_START = 0.7;
const WAVE_PERIOD = 11.5;
const WAVE_TRAVEL = 3.6;
const UNFOLD_TIME = 6.4;

const rgba = (color: Rgb, alpha: number) =>
  `rgba(${color.r},${color.g},${color.b},${alpha.toFixed(4)})`;

const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => ({
  r: Math.round(a.r + (b.r - a.r) * t),
  g: Math.round(a.g + (b.g - a.g) * t),
  b: Math.round(a.b + (b.b - a.b) * t),
});

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smoothstep01 = (value: number) => {
  const x = clamp(value, 0, 1);
  return x * x * (3 - 2 * x);
};

const getWaveState = (t: number): WaveState => {
  const cycleT =
    (((t - WAVE_START) % WAVE_PERIOD) + WAVE_PERIOD) % WAVE_PERIOD;
  const active = cycleT < WAVE_TRAVEL;
  const frontNorm = active ? cycleT / WAVE_TRAVEL : 0;
  const energy = active
    ? Math.pow(Math.sin(Math.PI * frontNorm), 0.8)
    : 0;
  const unfold = Math.sin(Math.PI * clamp(cycleT / UNFOLD_TIME, 0, 1));
  return { cycleT, active, frontNorm, energy, unfold };
};

const cubicAt = (pts: [Pt, Pt, Pt, Pt], p: number): Pt => {
  const q = 1 - p;
  const a = q * q * q;
  const b = 3 * q * q * p;
  const c = 3 * q * p * p;
  const d = p * p * p;
  return [
    a * pts[0][0] + b * pts[1][0] + c * pts[2][0] + d * pts[3][0],
    a * pts[0][1] + b * pts[1][1] + c * pts[2][1] + d * pts[3][1],
  ];
};

const cubicLength = (pts: [Pt, Pt, Pt, Pt]) => {
  let len = 0;
  let prev = cubicAt(pts, 0);
  for (let i = 1; i <= 24; i++) {
    const cur = cubicAt(pts, i / 24);
    len += Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    prev = cur;
  }
  return Math.max(1, len);
};

const paintGlow = (
  target: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusX: number,
  radiusY: number,
  color: Rgb,
  alpha: number,
) => {
  if (alpha <= 0.0005 || radiusX <= 0) return;
  const ratio = radiusY / radiusX;
  target.save();
  target.translate(cx, cy);
  target.scale(1, ratio);
  const gradient = target.createRadialGradient(0, 0, 0, 0, 0, radiusX);
  gradient.addColorStop(0, rgba(color, alpha));
  gradient.addColorStop(0.42, rgba(color, alpha * 0.58));
  gradient.addColorStop(0.76, rgba(color, alpha * 0.2));
  gradient.addColorStop(1, rgba(color, 0));
  target.fillStyle = gradient;
  target.fillRect(-radiusX, -radiusX, radiusX * 2, radiusX * 2);
  target.restore();
};

// Wide, expressive light bands in distinct depth planes. Amplitudes, twist
// and speeds are all larger than the earlier calm version.
const BANDS_DESKTOP: BandSpec[] = [
  {
    depth: 0.04,
    base: 0.24,
    tilt: -0.2,
    bow: 0.05,
    amp: [0.075, 0.042, 0.02],
    cycles: [0.58, 1.35, 2.35],
    speed: [-0.3, 0.42, -0.6],
    phase: [0.5, 2.0, 0.9],
    drift: 0.16,
    driftSpeed: 0.11,
    driftPhase: 1.3,
    width: 0.07,
    twist: 0.62,
    twistCycles: 1.15,
    twistSpeed: 0.34,
    twistPhase: 0.5,
    strands: 10,
    strandWidth: 3.4,
    strandAlpha: 0.035,
    bodyAlpha: 0.05,
    haloAlpha: 0.065,
    accentAlpha: 0.035,
    shear: 0.1,
    color: DEEP_CYAN,
    pale: MID_CYAN,
    timeScale: 0.86,
  },
  {
    depth: 0.36,
    base: 0.59,
    tilt: 0.22,
    bow: -0.06,
    amp: [0.1, 0.06, 0.027],
    cycles: [0.7, 1.38, 2.25],
    speed: [0.36, -0.5, 0.72],
    phase: [2.3, 0.6, 1.4],
    drift: 0.19,
    driftSpeed: 0.13,
    driftPhase: 2.7,
    width: 0.095,
    twist: 0.68,
    twistCycles: 1.05,
    twistSpeed: 0.4,
    twistPhase: 1.9,
    strands: 14,
    strandWidth: 2.2,
    strandAlpha: 0.05,
    bodyAlpha: 0.06,
    haloAlpha: 0.07,
    accentAlpha: 0.11,
    shear: 0.18,
    color: MID_CYAN,
    pale: PALE_CYAN,
    timeScale: 0.96,
  },
  {
    depth: 0.5,
    base: 0.29,
    tilt: 0.06,
    bow: 0.025,
    amp: [0.05, 0.03, 0.015],
    cycles: [0.54, 1.22, 2.1],
    speed: [0.46, -0.64, 0.92],
    phase: [0.2, 1.3, 2.0],
    drift: 0.14,
    driftSpeed: 0.17,
    driftPhase: 3.1,
    width: 0.05,
    twist: 0.7,
    twistCycles: 1.25,
    twistSpeed: 0.48,
    twistPhase: 2.5,
    strands: 10,
    strandWidth: 1.6,
    strandAlpha: 0.07,
    bodyAlpha: 0.055,
    haloAlpha: 0.058,
    accentAlpha: 0.21,
    shear: 0.16,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.12,
  },
  {
    depth: 0.72,
    base: 0.5,
    tilt: -0.25,
    bow: -0.035,
    amp: [0.12, 0.072, 0.031],
    cycles: [0.64, 1.3, 2.32],
    speed: [0.44, -0.6, 0.86],
    phase: [4.1, 2.2, 0.8],
    drift: 0.21,
    driftSpeed: 0.15,
    driftPhase: 0.4,
    width: 0.115,
    twist: 0.74,
    twistCycles: 0.95,
    twistSpeed: 0.45,
    twistPhase: 0.4,
    strands: 20,
    strandWidth: 2.0,
    strandAlpha: 0.068,
    bodyAlpha: 0.072,
    haloAlpha: 0.088,
    accentAlpha: 0.18,
    shear: 0.26,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.05,
  },
  {
    depth: 0.9,
    base: 0.9,
    tilt: 0.03,
    bow: 0.055,
    amp: [0.07, 0.045, 0.022],
    cycles: [0.56, 1.18, 2.12],
    speed: [-0.34, 0.5, -0.72],
    phase: [1.2, 4.2, 2.7],
    drift: 0.19,
    driftSpeed: 0.14,
    driftPhase: 4.4,
    width: 0.13,
    twist: 0.68,
    twistCycles: 1.02,
    twistSpeed: 0.38,
    twistPhase: 2.0,
    strands: 16,
    strandWidth: 2.4,
    strandAlpha: 0.062,
    bodyAlpha: 0.066,
    haloAlpha: 0.084,
    accentAlpha: 0.15,
    shear: 0.22,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 0.94,
  },
];
// Portrait uses fewer, broader bands with a custom composition around the
// free top-right area and the gaps in the reading column.
const BANDS_MOBILE: BandSpec[] = [
  {
    depth: 0.05,
    base: 0.16,
    tilt: -0.09,
    bow: 0.035,
    amp: [0.065, 0.04, 0.018],
    cycles: [0.5, 1.15, 2.05],
    speed: [-0.3, 0.44, -0.62],
    phase: [0.6, 2.0, 0.5],
    drift: 0.15,
    driftSpeed: 0.12,
    driftPhase: 1.7,
    width: 0.075,
    twist: 0.6,
    twistCycles: 0.95,
    twistSpeed: 0.34,
    twistPhase: 0.7,
    strands: 8,
    strandWidth: 3.2,
    strandAlpha: 0.035,
    bodyAlpha: 0.05,
    haloAlpha: 0.06,
    accentAlpha: 0.04,
    shear: 0.1,
    color: DEEP_CYAN,
    pale: MID_CYAN,
    timeScale: 0.9,
  },
  {
    depth: 0.34,
    base: 0.32,
    tilt: 0.12,
    bow: 0.05,
    amp: [0.08, 0.05, 0.022],
    cycles: [0.58, 1.25, 2.15],
    speed: [-0.36, 0.52, -0.74],
    phase: [1.5, 0.4, 2.1],
    drift: 0.18,
    driftSpeed: 0.14,
    driftPhase: 3.0,
    width: 0.09,
    twist: 0.66,
    twistCycles: 0.92,
    twistSpeed: 0.4,
    twistPhase: 2.2,
    strands: 12,
    strandWidth: 2.3,
    strandAlpha: 0.052,
    bodyAlpha: 0.06,
    haloAlpha: 0.068,
    accentAlpha: 0.12,
    shear: 0.18,
    color: MID_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.0,
  },
  {
    depth: 0.72,
    base: 0.58,
    tilt: -0.15,
    bow: -0.035,
    amp: [0.09, 0.056, 0.025],
    cycles: [0.5, 1.12, 2.05],
    speed: [0.4, -0.56, 0.82],
    phase: [4.0, 2.2, 0.9],
    drift: 0.2,
    driftSpeed: 0.16,
    driftPhase: 0.5,
    width: 0.115,
    twist: 0.72,
    twistCycles: 0.88,
    twistSpeed: 0.44,
    twistPhase: 0.4,
    strands: 14,
    strandWidth: 2.0,
    strandAlpha: 0.068,
    bodyAlpha: 0.072,
    haloAlpha: 0.082,
    accentAlpha: 0.18,
    shear: 0.26,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.07,
  },
  {
    depth: 0.9,
    base: 0.98,
    tilt: 0.04,
    bow: 0.04,
    amp: [0.045, 0.03, 0.016],
    cycles: [0.5, 1.05, 1.95],
    speed: [-0.34, 0.5, -0.72],
    phase: [1.3, 4.0, 2.6],
    drift: 0.18,
    driftSpeed: 0.15,
    driftPhase: 4.2,
    width: 0.12,
    twist: 0.64,
    twistCycles: 0.92,
    twistSpeed: 0.38,
    twistPhase: 2.1,
    strands: 12,
    strandWidth: 2.4,
    strandAlpha: 0.06,
    bodyAlpha: 0.062,
    haloAlpha: 0.09,
    accentAlpha: 0.15,
    shear: 0.2,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 0.96,
  },
];

const MOTES_DESKTOP: MoteSeed[] = [
  { x: 0.63, y: 0.105, phase: 0.4, speed: 0.8, radius: 1.35, alpha: 0.32 },
  { x: 0.76, y: 0.12, phase: 2.1, speed: 1.05, radius: 1.1, alpha: 0.28 },
  { x: 0.91, y: 0.08, phase: 4.0, speed: 0.72, radius: 1.5, alpha: 0.3 },
  { x: 0.965, y: 0.3, phase: 1.2, speed: 0.9, radius: 1.0, alpha: 0.26 },
  { x: 0.975, y: 0.68, phase: 3.3, speed: 0.84, radius: 1.3, alpha: 0.28 },
  { x: 0.965, y: 0.9, phase: 5.1, speed: 0.96, radius: 1.2, alpha: 0.26 },
  { x: 0.035, y: 0.42, phase: 2.8, speed: 0.78, radius: 1.1, alpha: 0.24 },
  { x: 0.03, y: 0.78, phase: 0.9, speed: 0.88, radius: 1.2, alpha: 0.26 },
  { x: 0.34, y: 0.085, phase: 5.7, speed: 0.7, radius: 1.0, alpha: 0.22 },
  { x: 0.55, y: 0.08, phase: 3.9, speed: 1.0, radius: 1.25, alpha: 0.28 },
];

const MOTES_MOBILE: MoteSeed[] = [
  { x: 0.06, y: 0.097, phase: 0.5, speed: 0.8, radius: 1.3, alpha: 0.28 },
  { x: 0.3, y: 0.09, phase: 2.4, speed: 1.0, radius: 1.1, alpha: 0.26 },
  { x: 0.62, y: 0.088, phase: 4.1, speed: 0.74, radius: 1.2, alpha: 0.26 },
  { x: 0.975, y: 0.12, phase: 1.5, speed: 0.92, radius: 1.1, alpha: 0.26 },
  { x: 0.972, y: 0.3, phase: 3.4, speed: 0.86, radius: 1.2, alpha: 0.26 },
  { x: 0.974, y: 0.66, phase: 5.2, speed: 0.78, radius: 1.1, alpha: 0.24 },
  { x: 0.03, y: 0.5, phase: 2.1, speed: 0.84, radius: 1.0, alpha: 0.22 },
  { x: 0.03, y: 0.86, phase: 4.6, speed: 0.72, radius: 1.1, alpha: 0.22 },
];

const makeStream = (spec: StreamSpec): StreamPath => ({
  ...spec,
  length: cubicLength(spec.points),
});

const buildStreams = (
  mobile: boolean,
  w: number,
  h: number,
  cx: number,
  cy: number,
  r: number,
): StreamPath[] => {
  if (mobile) {
    return [
      // Top corridor into the ring.
      makeStream({
        points: [
          [-16, h * 0.105],
          [w * 0.26, h * 0.09],
          [w * 0.56, h * 0.09],
          [cx - r * 0.82, cy - r * 0.18],
        ],
        period: 5.2,
        phase: 0.08,
        tail: 82,
        width: 4.6,
        still: 0.6,
        gain: 1,
      }),
      // Down the right edge and left through the gap under the title.
      makeStream({
        points: [
          [w * 0.985, h * 0.215],
          [w * 0.985, h * 0.4],
          [w * 0.93, h * 0.434],
          [w * 0.055, h * 0.433],
        ],
        period: 6.0,
        phase: 0.42,
        tail: 105,
        width: 4.8,
        still: 0.62,
        gain: 1,
      }),
      // Between the hero buttons and the switcher card.
      makeStream({
        points: [
          [w * 0.97, h * 0.905],
          [w * 0.66, h * 0.893],
          [w * 0.32, h * 0.908],
          [w * 0.045, h * 0.9],
        ],
        period: 7.2,
        phase: 0.15,
        tail: 85,
        width: 4.2,
        still: 0.58,
        gain: 0.9,
      }),
      // A satellite passes around the main ring.
      makeStream({
        points: [
          [cx + r * 0.15, cy - r * 1.22],
          [cx + r * 1.35, cy - r * 0.35],
          [cx + r * 1.2, cy + r * 0.8],
          [cx - r * 0.1, cy + r * 1.2],
        ],
        period: 4.8,
        phase: 0.7,
        tail: 70,
        width: 4.4,
        still: 0.5,
        gain: 1,
      }),
    ];
  }
  return [
    // Sweeps across the free top area into the ring.
    makeStream({
      points: [
        [-30, h * 0.12],
        [w * 0.22, h * 0.085],
        [w * 0.5, h * 0.085],
        [cx - r * 0.65, cy - r * 0.25],
      ],
      period: 5.4,
      phase: 0.1,
      tail: 150,
      width: 5.0,
      still: 0.62,
      gain: 1,
    }),
    // Leaves the ring, arcs over the card and runs down the right edge.
    makeStream({
      points: [
        [cx + r * 0.55, cy + r * 0.1],
        [w * 0.82, h * 0.235],
        [w * 0.945, h * 0.17],
        [w * 0.968, h * 0.54],
      ],
      period: 6.2,
      phase: 0.55,
      tail: 140,
      width: 5.2,
      still: 0.55,
      gain: 1,
    }),
    // Long flow along the far right edge.
    makeStream({
      points: [
        [w * 0.982, -h * 0.03],
        [w * 0.955, h * 0.32],
        [w * 0.985, h * 0.62],
        [w * 0.972, h * 1.04],
      ],
      period: 7.4,
      phase: 0.3,
      tail: 180,
      width: 5.6,
      still: 0.5,
      gain: 0.95,
    }),
    // Rises along the free left edge.
    makeStream({
      points: [
        [-w * 0.01, h * 1.03],
        [w * 0.05, h * 0.7],
        [w * 0.012, h * 0.35],
        [w * 0.045, h * 0.075],
      ],
      period: 6.8,
      phase: 0.78,
      tail: 160,
      width: 4.8,
      still: 0.55,
      gain: 0.95,
    }),
  ];
};

export default function WorkshopBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const manualMotionRef = useRef(false);
  const enableMotionRef = useRef<(() => void) | null>(null);
  const [showMotionStart, setShowMotionStart] = useState(false);

  const handleStartMotion = useCallback(() => {
    manualMotionRef.current = true;
    setShowMotionStart(false);
    enableMotionRef.current?.();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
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
    let renderedFrames = 0;
    let lastRenderedAt = 0;
    let renderError: string | null = null;
    let stopReason = "";
    let bands: BandBuffer[] = [];
    let motes: MoteSeed[] = [];
    let streams: StreamPath[] = [];
    let ringCx = 0;
    let ringCy = 0;
    let ringR = 60;
    let waveMaxDist = 1;
    let bgCanvas: HTMLCanvasElement | null = null;
    let veilCanvas: HTMLCanvasElement | null = null;

    // Local-only diagnostics for ?debugMotion=1. Nothing is stored or sent.
    let debugEl: HTMLDivElement | null = null;
    let debugTimer = 0;
    const debugEnabled =
      new URLSearchParams(window.location.search).get("debugMotion") === "1";

    const motionStatus = () => {
      if (renderError) return "pausad – renderingsfel";
      if (destroyed) return "pausad – avstängd";
      if (running) {
        if (reduced && manualMotionRef.current) {
          return "igång – manuell start på sidan";
        }
        return "igång – prefers-reduced-motion är av";
      }
      if (document.hidden || stopReason === "fliken är dold") {
        return "pausad – fliken är dold";
      }
      if (reduced && !manualMotionRef.current) {
        return "pausad – prefers-reduced-motion";
      }
      if (stopReason) return `pausad – ${stopReason}`;
      return "pausad – väntar på start";
    };

    const updateDebug = () => {
      if (!debugEl) return;
      const since = lastRenderedAt
        ? `${Math.max(0, Math.round(performance.now() - lastRenderedAt))} ms sedan`
        : "ingen bildruta än";
      debugEl.textContent = [
        `Kodversion: ${MOTION_CODE_VERSION}`,
        `prefers-reduced-motion: ${reduced ? "reduce" : "no-preference"}`,
        `visibilityState: ${document.visibilityState}`,
        `Animation: ${motionStatus()}`,
        `Bildrutor: ${renderedFrames} (${since})`,
        `Renderingsfel: ${renderError ?? "inget"}`,
      ].join("\n");
    };

    const cleanupDebug = () => {
      if (debugTimer) window.clearInterval(debugTimer);
      debugTimer = 0;
      if (debugEl) {
        debugEl.remove();
        debugEl = null;
      }
    };

    if (debugEnabled) {
      debugEl = document.createElement("div");
      debugEl.id = "motion-debug";
      debugEl.className = "motion-debug";
      debugEl.setAttribute("role", "status");
      debugEl.setAttribute("aria-label", "Rörelsediagnostik");
      document.body.appendChild(debugEl);
      updateDebug();
      debugTimer = window.setInterval(updateDebug, 250);
    }

    if (!canvas) {
      renderError = "canvas saknas";
      updateDebug();
      return () => cleanupDebug();
    }

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      renderError = "2D-canvas kunde inte skapas";
      updateDebug();
      return () => cleanupDebug();
    }

    const pointer: PointerState = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      active: false,
      lastMove: 0,
    };

    let targetScrollY = 0;
    let scrollY = 0;

    const layoutScene = () => {
      const headerEl = document.querySelector<HTMLElement>(".site-header");
      const headerBottom = Math.max(
        headerEl ? headerEl.getBoundingClientRect().bottom : 0,
        lowPower ? 69 : 77,
      );

      if (lowPower) {
        ringR = clamp(Math.min(width, height) * 0.098, 34, 44);
        ringCx = Math.min(width * 0.86, width - ringR * 1.38 - 2);
        ringCy = Math.max(
          headerBottom + ringR * 1.12 + 3,
          height * (height > width ? 0.165 : 0.22),
        );
      } else {
        ringR = clamp(Math.min(width, height) * 0.082, 46, 80);
        ringCx = Math.min(
          width * (width < 1200 ? 0.64 : 0.665),
          width - ringR * 1.55 - 24,
        );
        ringCy = Math.max(
          headerBottom + ringR * 1.38 + 4,
          height * 0.2,
        );
      }
      waveMaxDist = Math.hypot(
        Math.max(ringCx, width - ringCx),
        Math.max(ringCy, height - ringCy),
      );
      streams = buildStreams(lowPower, width, height, ringCx, ringCy, ringR);
    };

    const setupScene = () => {
      const specs = lowPower ? BANDS_MOBILE : BANDS_DESKTOP;
      const sampleCount = lowPower ? 38 : 60;
      bands = specs.map((spec) => ({
        spec,
        x: new Float32Array(sampleCount),
        y: new Float32Array(sampleCount),
        half: new Float32Array(sampleCount),
      }));
      motes = lowPower ? MOTES_MOBILE : MOTES_DESKTOP;
      layoutScene();
    };

    // Static atmosphere and readability veils are painted once per resize.
    const buildLayers = (pixelW: number, pixelH: number) => {
      const make = () => {
        const layer = document.createElement("canvas");
        layer.width = pixelW;
        layer.height = pixelH;
        const lc = layer.getContext("2d");
        if (!lc) return null;
        lc.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { canvas: layer, lc };
      };

      const bg = make();
      if (bg) {
        const base = bg.lc.createLinearGradient(0, 0, 0, height);
        base.addColorStop(0, "#060a0b");
        base.addColorStop(0.36, "#081012");
        base.addColorStop(0.68, "#0a1618");
        base.addColorStop(1, "#070d0e");
        bg.lc.fillStyle = base;
        bg.lc.fillRect(0, 0, width, height);
        paintGlow(
          bg.lc,
          width * 0.72,
          height * 0.7,
          width * (lowPower ? 0.8 : 0.62),
          height * (lowPower ? 0.32 : 0.38),
          DEEP_TEAL,
          lowPower ? 0.16 : 0.13,
        );
        paintGlow(
          bg.lc,
          width * 0.2,
          height * 0.24,
          width * (lowPower ? 0.64 : 0.5),
          height * 0.3,
          DEEP_TEAL,
          lowPower ? 0.1 : 0.075,
        );
        paintGlow(
          bg.lc,
          ringCx,
          ringCy,
          ringR * 4.2,
          ringR * 3.4,
          DEEP_TEAL,
          0.11,
        );
      }

      const veil = make();
      if (veil) {
        const lc = veil.lc;
        if (lowPower) {
          const baseVeil = lc.createLinearGradient(0, 0, width, 0);
          baseVeil.addColorStop(0, rgba(NIGHT_INK, 0.58));
          baseVeil.addColorStop(0.55, rgba(NIGHT_INK, 0.52));
          baseVeil.addColorStop(0.7, rgba(NIGHT_INK, 0.42));
          baseVeil.addColorStop(0.82, rgba(NIGHT_INK, 0.26));
          baseVeil.addColorStop(0.93, rgba(NIGHT_INK, 0.1));
          baseVeil.addColorStop(1, rgba(NIGHT_INK, 0.02));
          lc.fillStyle = baseVeil;
          lc.fillRect(0, 0, width, height);

          const lowerVeil = lc.createLinearGradient(width * 0.55, 0, width, 0);
          lowerVeil.addColorStop(0, rgba(NIGHT_INK, 0));
          lowerVeil.addColorStop(0.35, rgba(NIGHT_INK, 0.36));
          lowerVeil.addColorStop(0.7, rgba(NIGHT_INK, 0.6));
          lowerVeil.addColorStop(0.92, rgba(NIGHT_INK, 0.56));
          lowerVeil.addColorStop(1, rgba(NIGHT_INK, 0.28));
          lc.fillStyle = lowerVeil;
          lc.fillRect(width * 0.55, height * 0.42, width * 0.45, height * 0.47);
        } else {
          const leftVeil = lc.createLinearGradient(0, 0, width * 0.62, 0);
          leftVeil.addColorStop(0, rgba(NIGHT_INK, 0.58));
          leftVeil.addColorStop(0.72, rgba(NIGHT_INK, 0.52));
          leftVeil.addColorStop(0.88, rgba(NIGHT_INK, 0.3));
          leftVeil.addColorStop(1, rgba(NIGHT_INK, 0));
          lc.fillStyle = leftVeil;
          lc.fillRect(0, 0, width * 0.62, height);
          paintGlow(
            lc,
            width * 0.845,
            height * 0.165,
            width * 0.18,
            height * 0.06,
            NIGHT_INK,
            0.8,
          );
        }

        const vignette = lc.createRadialGradient(
          width * 0.5,
          height * 0.48,
          Math.min(width, height) * 0.34,
          width * 0.5,
          height * 0.48,
          Math.max(width, height) * 0.82,
        );
        vignette.addColorStop(0, "rgba(4,7,8,0)");
        vignette.addColorStop(0.7, "rgba(4,7,8,0.08)");
        vignette.addColorStop(1, "rgba(4,7,8,0.3)");
        lc.fillStyle = vignette;
        lc.fillRect(0, 0, width, height);

        const bottom = lc.createLinearGradient(0, height * 0.82, 0, height);
        bottom.addColorStop(0, "rgba(4,7,8,0)");
        bottom.addColorStop(1, "rgba(4,7,8,0.24)");
        lc.fillStyle = bottom;
        lc.fillRect(0, height * 0.82, width, height * 0.18);
      }

      bgCanvas = bg ? bg.canvas : null;
      veilCanvas = veil ? veil.canvas : null;
    };

    const resize = () => {
      reduced = reduceQuery.matches;
      const nextWidth = Math.max(1, window.innerWidth);
      const nextHeight = Math.max(1, window.innerHeight);
      const nextLowPower = coarseQuery.matches || nextWidth < 768;
      const nextDpr = Math.min(
        window.devicePixelRatio || 1,
        nextLowPower ? 1.5 : 2,
      );
      const pixelW = Math.round(nextWidth * nextDpr);
      const pixelH = Math.round(nextHeight * nextDpr);
      const changed =
        pixelW !== canvas.width ||
        pixelH !== canvas.height ||
        nextWidth !== width ||
        nextHeight !== height ||
        nextDpr !== dpr ||
        nextLowPower !== lowPower ||
        bands.length === 0;

      // Mobile browsers fire resize when the address bar moves. Skip the
      // scene and canvas reset when the drawing surface is unchanged.
      if (!changed) return;

      width = nextWidth;
      height = nextHeight;
      lowPower = nextLowPower;
      dpr = nextDpr;
      canvas.width = pixelW;
      canvas.height = pixelH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setupScene();
      try {
        buildLayers(pixelW, pixelH);
      } catch (error) {
        if (!renderError) {
          renderError =
            error instanceof Error ? `${error.name}: ${error.message}` : String(error);
        }
        stopReason = "renderingsfel";
        bgCanvas = null;
        veilCanvas = null;
        canvas.dataset.wave = "error";
      }

      if (pointer.x === 0 && pointer.y === 0) {
        pointer.x = pointer.tx = width * 0.82;
        pointer.y = pointer.ty = height * 0.28;
      }
    };

    const drawRing = (
      t: number,
      fade: number,
      unfold: number,
      wavePulse: number,
    ) => {
      if (fade <= 0.01) return;
      const cx = ringCx;
      const cy = ringCy;
      const r = ringR;
      const tilt = 0.9 + 0.05 * Math.sin(t * 0.17);
      const flare = 1 + 0.22 * wavePulse;
      const scale = lowPower ? 0.86 : 1;
      const openGain = lowPower ? 0.36 : 0.42;

      ctx.save();
      paintGlow(ctx, cx, cy, r * 2.7, r * 2.3, DEEP_CYAN, 0.2 * fade * flare);
      paintGlow(ctx, cx, cy, r * 1.55, r * 1.42, MID_CYAN, 0.12 * fade * flare);

      // Thin orbit path with rotating ticks around the main form.
      ctx.strokeStyle = rgba(MID_CYAN, 0.16 * fade);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.16, r * 1.16 * tilt, 0, 0, Math.PI * 2);
      ctx.stroke();
      const tickCount = lowPower ? 18 : 28;
      for (let i = 0; i < tickCount; i++) {
        const a = t * 0.28 + (i * Math.PI * 2) / tickCount;
        const rr = r * (1.16 + 0.055 * Math.sin(i * 2.3 + t * 0.4));
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * tilt;
        const al =
          (0.2 + 0.2 * (0.5 + 0.5 * Math.sin(i * 1.7 + t * 1.2))) *
          fade *
          flare;
        ctx.fillStyle = rgba(i % 3 === 0 ? PALE_CYAN : MID_CYAN, al);
        ctx.beginPath();
        ctx.arc(x, y, i % 3 === 0 ? 1.5 : 1.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bright nucleus at the centre.
      ctx.fillStyle = rgba(BRIGHT_CYAN, Math.min(1, 0.16 * fade * flare));
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(PALE_CYAN, Math.min(1, 0.24 * fade * flare));
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(PALE_CYAN, 0.95 * fade);
      ctx.beginPath();
      ctx.arc(cx, cy, lowPower ? 2.2 : 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(PEARL_WHITE, 0.9 * fade);
      ctx.beginPath();
      ctx.arc(cx, cy, lowPower ? 1.4 : 1.6, 0, Math.PI * 2);
      ctx.fill();

      const innerR = r * 0.36;
      for (let i = 0; i < 6; i++) {
        const a0 = -t * 0.42 + (i * Math.PI) / 3;
        ctx.strokeStyle = rgba(MID_CYAN, 0.42 * fade);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, innerR, innerR * tilt, 0, a0, a0 + 0.52);
        ctx.stroke();
      }

      // Three main arcs rotate, open out and gather again.
      const rot = t * 0.24;
      const arcSpan = 0.92 - 0.52 * unfold;
      for (let k = 0; k < 3; k++) {
        const a0c =
          rot +
          (k * Math.PI * 2) / 3 +
          unfold * 0.26 * Math.sin(k * 1.9 + t * 0.16);
        const halfSpan = arcSpan * (0.96 + 0.04 * Math.sin(t * 0.6 + k * 2.1));
        const a0 = a0c - halfSpan;
        const a1 = a0c + halfSpan;
        const rad =
          r *
            (1 +
              openGain *
                unfold *
                (0.86 + 0.14 * Math.sin(k * 2.1 + 0.7))) +
          0.8 * Math.sin(t * 0.9 + k);
        const yScale = tilt + 0.03 * Math.sin(rot + k * 0.7);

        if (unfold > 0.04) {
          const sx = cx + Math.cos(a0c) * innerR;
          const sy = cy + Math.sin(a0c) * innerR * yScale;
          const ex = cx + Math.cos(a0c) * rad * 0.94;
          const ey = cy + Math.sin(a0c) * rad * 0.94 * yScale;
          ctx.strokeStyle = rgba(MID_CYAN, 0.22 * unfold * fade);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }

        const passes: Array<[number, number, Rgb]> = [
          [(lowPower ? 10 : 14) * scale, 0.07, MID_CYAN],
          [4.4 * scale, 0.3, BRIGHT_CYAN],
          [
            1.9 * scale,
            0.9,
            mixRgb(BRIGHT_CYAN, PALE_CYAN, 0.55 + 0.25 * Math.sin(k * 1.7)),
          ],
        ];
        for (const [lw, alpha, color] of passes) {
          ctx.strokeStyle = rgba(color, Math.min(1, alpha * fade * flare));
          ctx.lineWidth = lw * (0.85 + 0.25 * unfold);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, rad * yScale, 0, a0, a1);
          ctx.stroke();
        }

        // A short bright sweep travels along each arc.
        const sweepPos = a0c + Math.sin(t * 0.8 + k * 2.3) * halfSpan * 0.55;
        const sweepHalf = 0.11 + 0.04 * Math.sin(t * 0.5 + k);
        ctx.strokeStyle = rgba(PEARL_WHITE, 0.42 * fade);
        ctx.lineWidth = 1.1 * scale;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          rad,
          rad * yScale,
          0,
          sweepPos - sweepHalf,
          sweepPos + sweepHalf,
        );
        ctx.stroke();

        for (const [ang, idx] of [
          [a0, 0],
          [a1, 1],
        ] as Array<[number, number]>) {
          const nx = cx + Math.cos(ang) * rad;
          const ny = cy + Math.sin(ang) * rad * yScale;
          ctx.fillStyle = rgba(BRIGHT_CYAN, Math.min(1, 0.18 * fade * flare));
          ctx.beginPath();
          ctx.arc(nx, ny, 6.5 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rgba(PALE_CYAN, 0.9 * fade);
          ctx.beginPath();
          ctx.arc(nx, ny, 1.9 + 0.5 * idx, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    const drawStreams = (
      t: number,
      fade: number,
      wavePulse: number,
      stillMode: boolean,
    ) => {
      if (fade <= 0.01) return;
      const segments = lowPower ? 9 : 12;
      for (const s of streams) {
        const p = stillMode
          ? s.still
          : (((t / s.period + s.phase) % 1) + 1) % 1;
        const envIn = stillMode ? 1 : smoothstep01(p / 0.1);
        const envOut = stillMode ? 1 : smoothstep01((1 - p) / 0.14);
        const env = envIn * envOut * fade * s.gain;
        if (env <= 0.004) continue;
        const tailP = Math.min(p, s.tail / s.length);
        if (tailP <= 0.0005) continue;
        const boost = 1 + 0.35 * wavePulse;

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 0; i < segments; i++) {
          const f0 = i / segments;
          const f1 = (i + 1) / segments;
          const t0 = p - tailP * (1 - f0);
          const t1 = p - tailP * (1 - f1);
          const a = cubicAt(s.points, t0);
          const b = cubicAt(s.points, t1);
          const frac = (f0 + f1) / 2;
          const width = s.width * (0.16 + 0.84 * Math.pow(frac, 1.15));
          const alpha =
            env * (0.08 + 0.85 * Math.pow(frac, 1.7)) * boost;
          const color =
            frac < 0.55
              ? mixRgb(MID_CYAN, BRIGHT_CYAN, (frac / 0.55) * 0.9)
              : mixRgb(BRIGHT_CYAN, PALE_CYAN, (frac - 0.55) / 0.45);
          ctx.strokeStyle = rgba(color, Math.min(0.92, alpha));
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        const head = cubicAt(s.points, p);
        const halo = (lowPower ? 11 : 19) * s.gain;
        ctx.fillStyle = rgba(MID_CYAN, Math.min(1, 0.12 * env * boost));
        ctx.beginPath();
        ctx.arc(head[0], head[1], halo, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(MID_CYAN, Math.min(1, 0.22 * env * boost));
        ctx.beginPath();
        ctx.arc(head[0], head[1], halo * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PALE_CYAN, Math.min(1, 0.32 * env * boost));
        ctx.beginPath();
        ctx.arc(head[0], head[1], halo * 0.27, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(BRIGHT_CYAN, Math.min(1, 0.86 * env * boost));
        ctx.beginPath();
        ctx.arc(head[0], head[1], (lowPower ? 2.8 : 3.2) * Math.min(1.2, s.gain), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PEARL_WHITE, Math.min(1, 0.92 * env * boost));
        ctx.beginPath();
        ctx.arc(head[0], head[1], lowPower ? 1.5 : 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const draw = (staticMode: boolean, dt = 1 / 60) => {
      if (!width || !height || !bands.length) return;

      if (!staticMode) {
        scrollY += (targetScrollY - scrollY) * (1 - Math.exp(-3.8 * dt));
      }

      const t = staticMode ? STATIC_TIME : time;
      const mt = t * MOTION_GAIN;
      const scrollNorm = staticMode ? 0 : clamp(scrollY / height, 0, 2.4);
      const calm = 1 - 0.28 * clamp(scrollNorm / 1.6, 0, 1);
      const fgFade = staticMode ? 1 : smoothstep01(1 - scrollNorm * 1.15);
      const wave = getWaveState(t);
      const frontPx = wave.active
        ? wave.frontNorm * waveMaxDist * 1.08
        : -1e5;
      const waveWidth = lowPower ? 64 : 100;
      const waveAmp = lowPower ? 11 : 18;

      // Gentle auto-drift keeps the light alive on touch screens and while the
      // pointer rests. A moving mouse briefly takes over, then releases back.
      if (!pointer.active || staticMode) {
        pointer.tx =
          width *
          (0.8 +
            0.08 * Math.sin(mt * 0.09) +
            0.03 * Math.sin(mt * 0.17 + 1.3));
        pointer.ty = height * (0.28 + 0.09 * Math.cos(mt * 0.07 + 0.4));
      }
      if (staticMode) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }

      const sigma = lowPower ? 150 : 215;
      const sigma2 = sigma * sigma;
      const pointerLift = pointer.active ? 22 : 9;

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // 1. Cached graphite-teal atmosphere and deep pools.
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (bgCanvas) {
        ctx.drawImage(bgCanvas, 0, 0, width, height);
      } else {
        ctx.fillStyle = "#070d0e";
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Flowing bands, from far to near, deformed by the travelling wave.
      for (const band of bands) {
        const spec = band.spec;
        const count = band.x.length;
        const phaseT = mt * spec.timeScale + scrollNorm * 0.24;
        const drift =
          spec.drift * Math.sin(mt * spec.driftSpeed + spec.driftPhase);
        const xMin = -width * 0.14;
        const xMax = width * 1.14;
        const step = (xMax - xMin) / (count - 1);
        const scrollLift = scrollNorm * (14 + spec.depth * 34);
        let rippleSum = 0;

        for (let i = 0; i < count; i++) {
          const x = xMin + step * i;
          const xn = (x / width) * 2 - 1;
          const xw = xn - drift;
          const p0 =
            Math.PI * spec.cycles[0] * xw +
            phaseT * spec.speed[0] +
            spec.phase[0];
          const p1 =
            Math.PI * spec.cycles[1] * xw +
            phaseT * spec.speed[1] +
            spec.phase[1];
          const p2 =
            Math.PI * spec.cycles[2] * xw +
            phaseT * spec.speed[2] +
            spec.phase[2];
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
          y +=
            influence *
            direction *
            pointerLift *
            (0.35 + spec.depth * 0.75) *
            calm;

          let ripple = 0;
          if (wave.active) {
            const off =
              (Math.hypot(x - ringCx, y - ringCy) - frontPx) / waveWidth;
            if (Math.abs(off) < 2.7) {
              ripple = Math.exp(-off * off) * wave.energy;
              y +=
                ripple *
                waveAmp *
                Math.sin(
                  (x / width) * Math.PI * 2.4 +
                    spec.depth * 6 +
                    spec.phase[0],
                ) *
                (0.35 + spec.depth * 0.9);
            }
          }
          rippleSum += ripple;

          const pinchWave = Math.sin(
            Math.PI * spec.twistCycles * xw +
              mt * spec.twistSpeed +
              spec.twistPhase,
          );
          const pinchWave2 = Math.sin(
            Math.PI * spec.twistCycles * 1.9 * xw -
              mt * spec.twistSpeed * 0.55 +
              spec.twistPhase * 1.3,
          );
          const thickness =
            1 -
            spec.twist * 0.5 +
            spec.twist * 0.34 * pinchWave +
            spec.twist * 0.16 * pinchWave2 +
            ripple * 0.38;
          const half = Math.max(
            2,
            height * spec.width * thickness * (lowPower ? 0.92 : 1),
          );

          band.x[i] = x;
          band.y[i] = y;
          band.half[i] = half;
        }

        const lineColor = spec.color;
        const widthScale = lowPower ? 0.88 : 1;
        const bandWave = rippleSum / count;
        const glowPulse =
          (0.9 + 0.1 * Math.sin(mt * 0.115 + spec.phase[0] * 0.7)) *
          (1 + clamp(bandWave, 0, 1) * 0.8);

        const sheen = ctx.createLinearGradient(xMin, 0, xMax, 0);
        sheen.addColorStop(0, rgba(lineColor, 0.55));
        sheen.addColorStop(0.22, rgba(lineColor, 0.95));
        sheen.addColorStop(0.46, rgba(lineColor, 0.72));
        sheen.addColorStop(0.7, rgba(lineColor, 1));
        sheen.addColorStop(0.88, rgba(lineColor, 0.78));
        sheen.addColorStop(1, rgba(lineColor, 0.52));

        const bodyBands: Array<[number, number, number]> = [
          [1, 0.62, 0],
          [0.72, 0.66, 0.14],
          [0.4, 0.58, 0.42],
        ];
        for (const [bandScale, bandAlpha, paleMix] of bodyBands) {
          ctx.beginPath();
          for (let i = 0; i < count; i++) {
            const px = band.x[i];
            const py = band.y[i] - band.half[i] * bandScale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          for (let i = count - 1; i >= 0; i--) {
            ctx.lineTo(band.x[i], band.y[i] + band.half[i] * bandScale);
          }
          ctx.closePath();
          const fillAlpha = clamp(
            spec.bodyAlpha * BODY_GAIN * bandAlpha * calm * glowPulse,
            0,
            1,
          );
          if (paleMix === 0) {
            ctx.fillStyle = sheen;
            ctx.globalAlpha = fillAlpha;
            ctx.fill();
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = rgba(
              mixRgb(lineColor, spec.pale, paleMix),
              fillAlpha,
            );
            ctx.fill();
          }
        }

        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const px = band.x[i];
          const py = band.y[i];
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const averageHalf = height * spec.width * 0.8;
        ctx.strokeStyle = sheen;
        ctx.globalAlpha = clamp(
          spec.haloAlpha * HALO_GAIN * 0.72 * calm * glowPulse,
          0,
          1,
        );
        ctx.lineWidth = averageHalf * 2.1;
        ctx.stroke();
        ctx.globalAlpha = 1;

        for (let s = 0; s < spec.strands; s++) {
          const v = spec.strands > 1 ? (s / (spec.strands - 1)) * 2 - 1 : 0;
          const absV = Math.abs(v);
          const core = 1 - Math.pow(absV, 1.55);
          const edge = Math.exp(-Math.pow((absV - 0.9) / 0.11, 2));
          const coreSheen = Math.exp(-Math.pow(v / 0.24, 2));
          const breathe =
            1 + 0.09 * Math.sin(mt * 0.35 + s * 0.61 + spec.phase[0]);
          const strandAlpha =
            (spec.strandAlpha * STRAND_GAIN * (0.34 + 0.66 * core) +
              spec.accentAlpha *
                ACCENT_GAIN *
                (edge * 0.56 + coreSheen * 0.3)) *
            calm *
            glowPulse;
          const mix = clamp(core * 0.2 + edge * 0.55 + coreSheen * 0.3, 0, 1);
          ctx.strokeStyle = rgba(
            mixRgb(lineColor, spec.pale, mix),
            Math.min(1, strandAlpha),
          );
          ctx.lineWidth =
            spec.strandWidth * widthScale * (0.72 + 0.28 * core);
          ctx.beginPath();
          for (let i = 0; i < count; i++) {
            const px = band.x[i];
            const shearWave = Math.sin(i * 0.17 + mt * 0.2 + spec.phase[1]);
            const py =
              band.y[i] +
              v * band.half[i] * breathe +
              spec.shear * v * band.half[i] * shearWave;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }

      // 4. Soft wavefront expanding from the main form through the terrain.
      if (wave.active && wave.frontNorm > 0 && frontPx < waveMaxDist * 1.15) {
        ctx.save();
        ctx.strokeStyle = rgba(MID_CYAN, 0.12 * wave.energy * calm);
        ctx.lineWidth = lowPower ? 7 : 11;
        ctx.beginPath();
        ctx.arc(ringCx, ringCy, frontPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = rgba(PALE_CYAN, 0.22 * wave.energy * calm);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(ringCx, ringCy, frontPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. A few drifting motes in free areas and along the edges.
      for (const mote of motes) {
        const x =
          width *
          (mote.x +
            0.024 * Math.sin(mt * 0.12 * mote.speed + mote.phase) +
            0.012 * Math.sin(wave.cycleT * 0.6 + mote.phase));
        const y =
          height *
          (mote.y +
            0.028 * Math.cos(mt * 0.1 * mote.speed + mote.phase * 1.4));
        const pulse =
          0.62 + 0.38 * Math.sin(mt * 0.4 * mote.speed + mote.phase * 2.1);
        const alpha = mote.alpha * 1.35 * pulse * calm * (1 + 0.4 * wave.energy);
        const radius = mote.radius * (lowPower ? 1.15 : 1);
        ctx.fillStyle = rgba(MID_CYAN, Math.min(1, alpha * 0.16));
        ctx.beginPath();
        ctx.arc(x, y, radius * 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(MID_CYAN, Math.min(1, alpha * 0.26));
        ctx.beginPath();
        ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PALE_CYAN, Math.min(1, alpha * 0.86));
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Cached readability veils, vignette and lower edge.
      ctx.globalAlpha = 1;
      if (veilCanvas) ctx.drawImage(veilCanvas, 0, 0, width, height);

      // 7. Main light ring, rotating and unfolding, then the energy streams.
      drawRing(t, fgFade, wave.unfold, wave.energy);
      drawStreams(t, fgFade, wave.energy, staticMode);

      canvas.dataset.wave = staticMode ? "still" : wave.active ? "active" : "calm";
      canvas.dataset.unfold = wave.unfold > 0.55 ? "open" : "gathered";
    };

    const frame = (timestamp: number) => {
      if (destroyed || !running) return;
      rafId = 0;

      try {
        if (lowPower && lastDraw && timestamp - lastDraw < 32) {
          rafId = requestAnimationFrame(frame);
          return;
        }

        const rawDt = lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 1 / 60;
        const dt = Math.min(0.05, rawDt);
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
        renderedFrames += 1;
        lastRenderedAt = performance.now();
      } catch (error) {
        captureError(error);
        return;
      }

      if (running && !destroyed) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const stop = (reason = "") => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (reason) stopReason = reason;
      updateDebug();
    };

    const captureError = (error: unknown) => {
      if (!renderError) {
        renderError =
          error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      }
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      stopReason = "renderingsfel";
      updateDebug();
    };

    const start = () => {
      if (destroyed || running || renderError) return;
      if (document.hidden) {
        stopReason = "fliken är dold";
        updateDebug();
        return;
      }
      if (reduced && !manualMotionRef.current) {
        stopReason = "prefers-reduced-motion";
        updateDebug();
        return;
      }
      // Only one frame chain may be active at a time.
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = true;
      stopReason = "";
      lastTimestamp = 0;
      lastDraw = 0;
      rafId = requestAnimationFrame(frame);
      updateDebug();
    };

    const drawStaticStill = () => {
      if (renderError) return;
      try {
        draw(true);
        renderedFrames += 1;
        lastRenderedAt = performance.now();
      } catch (error) {
        captureError(error);
      }
    };

    const syncMotionState = () => {
      if (destroyed) return;
      if (document.hidden) {
        stop("fliken är dold");
        return;
      }
      if (!reduced || manualMotionRef.current) {
        start();
        return;
      }
      stop("prefers-reduced-motion");
      drawStaticStill();
      updateDebug();
    };

    const onScroll = () => {
      targetScrollY = window.scrollY || 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      if ((reduced && !manualMotionRef.current) || event.pointerType === "touch") return;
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
        stop("fliken är dold");
        return;
      }
      lastTimestamp = 0;
      lastDraw = 0;
      syncMotionState();
    };

    const onPageShow = () => {
      lastTimestamp = 0;
      lastDraw = 0;
      syncMotionState();
    };

    const onPageHide = () => {
      stop("sidan lämnades");
    };

    const onFocus = () => {
      if (document.hidden) return;
      if (!reduced || manualMotionRef.current) start();
    };

    const onReduceChange = () => {
      reduced = reduceQuery.matches;
      const manual = manualMotionRef.current;
      setShowMotionStart(reduced && !manual);
      syncMotionState();
    };

    const onResize = () => {
      resize();
      syncMotionState();
    };

    const enableMotion = () => {
      if (destroyed) return;
      manualMotionRef.current = true;
      setShowMotionStart(false);
      reduced = reduceQuery.matches;
      syncMotionState();
      updateDebug();
    };
    enableMotionRef.current = enableMotion;

    resize();
    targetScrollY = window.scrollY || 0;
    scrollY = targetScrollY;
    setShowMotionStart(reduced && !manualMotionRef.current);
    syncMotionState();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("focus", onFocus);
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (typeof reduceQuery.addEventListener === "function") {
      reduceQuery.addEventListener("change", onReduceChange);
    } else if (typeof reduceQuery.addListener === "function") {
      reduceQuery.addListener(onReduceChange);
    }

    return () => {
      destroyed = true;
      stop("avstängd");
      enableMotionRef.current = null;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (typeof reduceQuery.removeEventListener === "function") {
        reduceQuery.removeEventListener("change", onReduceChange);
      } else if (typeof reduceQuery.removeListener === "function") {
        reduceQuery.removeListener(onReduceChange);
      }
      cleanupDebug();
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="workshop-bg"
        aria-hidden="true"
        data-workshop-bg="true"
      />
      {showMotionStart && (
        <button type="button" className="motion-start" onClick={handleStartMotion}>
          Starta bakgrundsrörelsen
        </button>
      )}
    </>
  );
}
