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
  /** Cached horizontal sheen gradient; it only changes on resize. */
  sheen: CanvasGradient | null;
  /** Cached strand colours; the per-frame alpha is applied with globalAlpha. */
  strandColors: string[];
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

type StarLane = { from: Pt; to: Pt };

type StarRun = {
  lane: StarLane;
  start: number;
  duration: number;
  scale: number;
  depth: number;
};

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
const MOTION_CODE_VERSION = "motion-2026-12-20.4";

const DEEP_TEAL: Rgb = { r: 22, g: 92, b: 108 };
const DEEP_CYAN: Rgb = { r: 48, g: 158, b: 182 };
const MID_CYAN: Rgb = { r: 72, g: 200, b: 224 };
const BRIGHT_CYAN: Rgb = { r: 100, g: 224, b: 242 };
const PALE_CYAN: Rgb = { r: 154, g: 238, b: 250 };
const PEARL_WHITE: Rgb = { r: 224, g: 250, b: 255 };
const NIGHT_INK: Rgb = { r: 6, g: 10, b: 11 };

// Expressive landscape: faster shape changes, a wider ring and a denser wave
// rhythm, while the cached veils keep text zones calm and readable.
const MOTION_GAIN = 2.5;
const BODY_GAIN = 1.72;
const STRAND_GAIN = 1.72;
const HALO_GAIN = 1.58;
const ACCENT_GAIN = 1.85;

// Rhythm: a soft wave leaves the ring, runs through the bands, then calm.
const WAVE_START = 0.55;
const WAVE_PERIOD = 8.8;
const WAVE_TRAVEL = 3.2;
const UNFOLD_TIME = 5.8;

// Shooting stars: first passage shortly after motion starts, then 5-9 s gaps.
const STAR_FIRST_AT = 1.15;
const STAR_GAP_MIN = 5.0;
const STAR_GAP_SPAN = 4.0;
const STAR_MAX_ACTIVE = 2;

// Normalised diagonal lanes in visible free areas and at the edges.
// Desktop: corners, right edge, center corridor between title and card.
// Lanes stay right of the dark hero scrim (x > 0.76) in the visible free
// area above the card and along the right edge.
const STAR_LANES_DESKTOP: StarLane[] = [
  { from: [1.0, 0.19], to: [0.76, 0.31] },
  { from: [0.98, 0.095], to: [0.77, 0.143] },
  { from: [1.01, 0.2], to: [0.955, 0.87] },
  { from: [1.02, 0.185], to: [0.79, 0.3] },
  { from: [0.99, 0.55], to: [0.945, 0.88] },
];
// Portrait: top strip left of the ring, beside the title, in the gap above
// the hero buttons and at the right edge beside the invite text. No lanes
// cross body copy.
const STAR_LANES_MOBILE: StarLane[] = [
  { from: [0.99, 0.56], to: [0.89, 0.72] },
  { from: [0.62, 0.087], to: [0.1, 0.123] },
  { from: [0.78, 0.714], to: [0.16, 0.744] },
  { from: [1.01, 0.255], to: [0.78, 0.432] },
];

const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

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
    amp: [0.108, 0.062, 0.03],
    cycles: [0.58, 1.35, 2.35],
    speed: [-0.38, 0.54, -0.76],
    phase: [0.5, 2.0, 0.9],
    drift: 0.19,
    driftSpeed: 0.15,
    driftPhase: 1.3,
    width: 0.085,
    twist: 0.86,
    twistCycles: 1.2,
    twistSpeed: 0.45,
    twistPhase: 0.5,
    strands: 10,
    strandWidth: 3.4,
    strandAlpha: 0.032,
    bodyAlpha: 0.05,
    haloAlpha: 0.065,
    accentAlpha: 0.035,
    shear: 0.12,
    color: DEEP_CYAN,
    pale: MID_CYAN,
    timeScale: 0.95,
  },
  {
    depth: 0.36,
    base: 0.59,
    tilt: 0.22,
    bow: -0.06,
    amp: [0.145, 0.088, 0.042],
    cycles: [0.7, 1.38, 2.25],
    speed: [0.46, -0.64, 0.92],
    phase: [2.3, 0.6, 1.4],
    drift: 0.22,
    driftSpeed: 0.17,
    driftPhase: 2.7,
    width: 0.115,
    twist: 0.9,
    twistCycles: 1.12,
    twistSpeed: 0.52,
    twistPhase: 1.9,
    strands: 14,
    strandWidth: 2.25,
    strandAlpha: 0.05,
    bodyAlpha: 0.058,
    haloAlpha: 0.07,
    accentAlpha: 0.12,
    shear: 0.22,
    color: MID_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.02,
  },
  {
    depth: 0.5,
    base: 0.29,
    tilt: 0.06,
    bow: 0.025,
    amp: [0.076, 0.048, 0.026],
    cycles: [0.54, 1.22, 2.1],
    speed: [0.58, -0.82, 1.18],
    phase: [0.2, 1.3, 2.0],
    drift: 0.17,
    driftSpeed: 0.22,
    driftPhase: 3.1,
    width: 0.062,
    twist: 0.9,
    twistCycles: 1.3,
    twistSpeed: 0.62,
    twistPhase: 2.5,
    strands: 10,
    strandWidth: 1.65,
    strandAlpha: 0.07,
    bodyAlpha: 0.055,
    haloAlpha: 0.058,
    accentAlpha: 0.22,
    shear: 0.2,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.22,
  },
  {
    depth: 0.72,
    base: 0.5,
    tilt: -0.25,
    bow: -0.035,
    amp: [0.17, 0.105, 0.05],
    cycles: [0.64, 1.3, 2.32],
    speed: [0.56, -0.78, 1.1],
    phase: [4.1, 2.2, 0.8],
    drift: 0.24,
    driftSpeed: 0.19,
    driftPhase: 0.4,
    width: 0.14,
    twist: 0.96,
    twistCycles: 1.02,
    twistSpeed: 0.58,
    twistPhase: 0.4,
    strands: 18,
    strandWidth: 2.05,
    strandAlpha: 0.064,
    bodyAlpha: 0.062,
    haloAlpha: 0.078,
    accentAlpha: 0.18,
    shear: 0.3,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.14,
  },
  {
    depth: 0.9,
    base: 0.9,
    tilt: 0.03,
    bow: 0.055,
    amp: [0.098, 0.065, 0.032],
    cycles: [0.56, 1.18, 2.12],
    speed: [-0.44, 0.64, -0.92],
    phase: [1.2, 4.2, 2.7],
    drift: 0.22,
    driftSpeed: 0.18,
    driftPhase: 4.4,
    width: 0.155,
    twist: 0.9,
    twistCycles: 1.08,
    twistSpeed: 0.5,
    twistPhase: 2.0,
    strands: 14,
    strandWidth: 2.45,
    strandAlpha: 0.058,
    bodyAlpha: 0.058,
    haloAlpha: 0.082,
    accentAlpha: 0.15,
    shear: 0.26,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.05,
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
    amp: [0.095, 0.058, 0.028],
    cycles: [0.5, 1.15, 2.05],
    speed: [-0.38, 0.56, -0.78],
    phase: [0.6, 2.0, 0.5],
    drift: 0.18,
    driftSpeed: 0.16,
    driftPhase: 1.7,
    width: 0.095,
    twist: 0.84,
    twistCycles: 1.0,
    twistSpeed: 0.44,
    twistPhase: 0.7,
    strands: 8,
    strandWidth: 3.2,
    strandAlpha: 0.034,
    bodyAlpha: 0.05,
    haloAlpha: 0.06,
    accentAlpha: 0.04,
    shear: 0.12,
    color: DEEP_CYAN,
    pale: MID_CYAN,
    timeScale: 0.98,
  },
  {
    depth: 0.34,
    base: 0.32,
    tilt: 0.12,
    bow: 0.05,
    amp: [0.12, 0.075, 0.035],
    cycles: [0.58, 1.25, 2.15],
    speed: [-0.46, 0.66, -0.94],
    phase: [1.5, 0.4, 2.1],
    drift: 0.21,
    driftSpeed: 0.18,
    driftPhase: 3.0,
    width: 0.11,
    twist: 0.88,
    twistCycles: 1.0,
    twistSpeed: 0.5,
    twistPhase: 2.2,
    strands: 12,
    strandWidth: 2.3,
    strandAlpha: 0.05,
    bodyAlpha: 0.06,
    haloAlpha: 0.07,
    accentAlpha: 0.12,
    shear: 0.22,
    color: MID_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.08,
  },
  {
    depth: 0.72,
    base: 0.58,
    tilt: -0.15,
    bow: -0.035,
    amp: [0.135, 0.085, 0.04],
    cycles: [0.5, 1.12, 2.05],
    speed: [0.5, -0.7, 1.04],
    phase: [4.0, 2.2, 0.9],
    drift: 0.23,
    driftSpeed: 0.2,
    driftPhase: 0.5,
    width: 0.135,
    twist: 0.94,
    twistCycles: 0.96,
    twistSpeed: 0.56,
    twistPhase: 0.4,
    strands: 14,
    strandWidth: 2.0,
    strandAlpha: 0.064,
    bodyAlpha: 0.064,
    haloAlpha: 0.08,
    accentAlpha: 0.18,
    shear: 0.3,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.16,
  },
  {
    depth: 0.9,
    base: 0.98,
    tilt: 0.04,
    bow: 0.04,
    amp: [0.068, 0.045, 0.024],
    cycles: [0.5, 1.05, 1.95],
    speed: [-0.44, 0.64, -0.92],
    phase: [1.3, 4.0, 2.6],
    drift: 0.21,
    driftSpeed: 0.19,
    driftPhase: 4.2,
    width: 0.14,
    twist: 0.88,
    twistCycles: 1.0,
    twistSpeed: 0.48,
    twistPhase: 2.1,
    strands: 12,
    strandWidth: 2.4,
    strandAlpha: 0.057,
    bodyAlpha: 0.057,
    haloAlpha: 0.085,
    accentAlpha: 0.15,
    shear: 0.24,
    color: BRIGHT_CYAN,
    pale: PALE_CYAN,
    timeScale: 1.04,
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
        period: 3.7,
        phase: 0.08,
        tail: 105,
        width: 5.2,
        still: 0.6,
        gain: 1.02,
      }),
      // Down the right edge and left through the gap under the title.
      makeStream({
        points: [
          [w * 0.985, h * 0.215],
          [w * 0.985, h * 0.4],
          [w * 0.93, h * 0.434],
          [w * 0.055, h * 0.433],
        ],
        period: 4.2,
        phase: 0.42,
        tail: 135,
        width: 5.4,
        still: 0.62,
        gain: 1.02,
      }),
      // Between the hero buttons and the switcher card.
      makeStream({
        points: [
          [w * 0.97, h * 0.905],
          [w * 0.66, h * 0.893],
          [w * 0.32, h * 0.908],
          [w * 0.045, h * 0.9],
        ],
        period: 4.9,
        phase: 0.15,
        tail: 110,
        width: 4.8,
        still: 0.58,
        gain: 0.95,
      }),
      // A satellite passes around the main ring.
      makeStream({
        points: [
          [cx + r * 0.15, cy - r * 1.22],
          [cx + r * 1.35, cy - r * 0.35],
          [cx + r * 1.2, cy + r * 0.8],
          [cx - r * 0.1, cy + r * 1.2],
        ],
        period: 3.4,
        phase: 0.7,
        tail: 92,
        width: 5.0,
        still: 0.5,
        gain: 1.02,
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
      period: 3.8,
      phase: 0.1,
      tail: 190,
      width: 5.6,
      still: 0.62,
      gain: 1.02,
    }),
    // Leaves the ring, arcs over the card and runs down the right edge.
    makeStream({
      points: [
        [cx + r * 0.55, cy + r * 0.1],
        [w * 0.82, h * 0.235],
        [w * 0.945, h * 0.17],
        [w * 0.968, h * 0.54],
      ],
      period: 4.3,
      phase: 0.55,
      tail: 180,
      width: 5.8,
      still: 0.55,
      gain: 1.02,
    }),
    // Long flow along the far right edge.
    makeStream({
      points: [
        [w * 0.982, -h * 0.03],
        [w * 0.955, h * 0.32],
        [w * 0.985, h * 0.62],
        [w * 0.972, h * 1.04],
      ],
      period: 5.0,
      phase: 0.3,
      tail: 230,
      width: 6.2,
      still: 0.5,
      gain: 0.98,
    }),
    // Rises along the free left edge.
    makeStream({
      points: [
        [-w * 0.01, h * 1.03],
        [w * 0.05, h * 0.7],
        [w * 0.012, h * 0.35],
        [w * 0.045, h * 0.075],
      ],
      period: 4.6,
      phase: 0.78,
      tail: 205,
      width: 5.4,
      still: 0.55,
      gain: 0.98,
    }),
  ];
};

export default function WorkshopBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const manualMotionRef = useRef(false);
  const enableMotionRef = useRef<(() => void) | null>(null);
  const disableMotionRef = useRef<(() => void) | null>(null);
  const [reducedUi, setReducedUi] = useState(false);
  const [manualUi, setManualUi] = useState(false);

  const handleToggleMotion = useCallback(() => {
    const next = !manualMotionRef.current;
    manualMotionRef.current = next;
    setManualUi(next);
    if (next) enableMotionRef.current?.();
    else disableMotionRef.current?.();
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

    // Deterministic star schedule driven by animation time. It resets only
    // on a fresh page load, so pause and resume continue the same sequence.
    const starRng = mulberry32(0x51a7c0de);
    let starNextAt = STAR_FIRST_AT;
    let starSeq = 0;
    let starLastLane = -1;
    const activeStars: StarRun[] = [];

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
        `Stjärnfall: ${canvas?.dataset.stars ?? "0"} aktiva (${canvas?.dataset.starSeq ?? "0"} totalt)`,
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
        ringR = clamp(Math.min(width, height) * 0.11, 38, 46);
        ringCx = Math.min(width * 0.875, width - ringR * 1.17 - 2);
        ringCy = Math.max(
          headerBottom + ringR * 1.12 + 3,
          height * (height > width ? 0.165 : 0.22),
        );
      } else {
        ringR = clamp(Math.min(width, height) * 0.09, 50, 84);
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
      const sampleCount = lowPower ? 34 : 52;
      const xMin = -width * 0.14;
      const xMax = width * 1.14;
      bands = specs.map((spec) => {
        const sheen = ctx.createLinearGradient(xMin, 0, xMax, 0);
        sheen.addColorStop(0, rgba(spec.color, 0.55));
        sheen.addColorStop(0.22, rgba(spec.color, 0.95));
        sheen.addColorStop(0.46, rgba(spec.color, 0.72));
        sheen.addColorStop(0.7, rgba(spec.color, 1));
        sheen.addColorStop(0.88, rgba(spec.color, 0.78));
        sheen.addColorStop(1, rgba(spec.color, 0.52));
        const strandColors: string[] = [];
        for (let s = 0; s < spec.strands; s++) {
          const v = spec.strands > 1 ? (s / (spec.strands - 1)) * 2 - 1 : 0;
          const absV = Math.abs(v);
          const core = 1 - Math.pow(absV, 1.55);
          const edge = Math.exp(-Math.pow((absV - 0.9) / 0.11, 2));
          const coreSheen = Math.exp(-Math.pow(v / 0.24, 2));
          const mix = clamp(core * 0.2 + edge * 0.55 + coreSheen * 0.3, 0, 1);
          const c = mixRgb(spec.color, spec.pale, mix);
          strandColors.push(`rgb(${c.r},${c.g},${c.b})`);
        }
        return {
          spec,
          x: new Float32Array(sampleCount),
          y: new Float32Array(sampleCount),
          half: new Float32Array(sampleCount),
          sheen,
          strandColors,
        };
      });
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

          // Soft reading band across body copy and buttons on mobile.
          const readBand = lc.createLinearGradient(0, height * 0.39, 0, height * 0.92);
          readBand.addColorStop(0, rgba(NIGHT_INK, 0));
          readBand.addColorStop(0.2, rgba(NIGHT_INK, 0.34));
          readBand.addColorStop(0.48, rgba(NIGHT_INK, 0.42));
          readBand.addColorStop(0.74, rgba(NIGHT_INK, 0.3));
          readBand.addColorStop(1, rgba(NIGHT_INK, 0));
          lc.fillStyle = readBand;
          lc.fillRect(0, height * 0.39, width, height * 0.53);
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
      try {
        setupScene();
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
      const tilt = 0.9 + 0.06 * Math.sin(t * 0.24);
      const flare = 1 + 0.34 * wavePulse;
      const scale = lowPower ? 0.9 : 1;
      const openGain = lowPower ? 0.46 : 0.52;

      ctx.save();
      paintGlow(ctx, cx, cy, r * 3.1, r * 2.6, DEEP_CYAN, 0.2 * fade * flare);
      paintGlow(ctx, cx, cy, r * 1.7, r * 1.5, MID_CYAN, 0.13 * fade * flare);

      // Thin orbit path with fast rotating ticks around the main form.
      ctx.strokeStyle = rgba(MID_CYAN, 0.2 * fade);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.16, r * 1.16 * tilt, 0, 0, Math.PI * 2);
      ctx.stroke();
      const tickCount = lowPower ? 20 : 32;
      for (let i = 0; i < tickCount; i++) {
        const a = t * 0.42 + (i * Math.PI * 2) / tickCount;
        const rr = r * (1.16 + 0.075 * Math.sin(i * 2.3 + t * 0.7));
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * tilt;
        const al =
          (0.22 + 0.22 * (0.5 + 0.5 * Math.sin(i * 1.7 + t * 1.6))) *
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
      const spokeCount = lowPower ? 6 : 8;
      for (let i = 0; i < spokeCount; i++) {
        const a0 = -t * 0.62 + (i * Math.PI * 2) / spokeCount;
        ctx.strokeStyle = rgba(MID_CYAN, 0.46 * fade);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, innerR, innerR * tilt, 0, a0, a0 + 0.5);
        ctx.stroke();
      }

      // Orbiting sparks with tapered tails pass between ring and streams.
      const sparkCount = lowPower ? 2 : 3;
      for (let j = 0; j < sparkCount; j++) {
        const dir = j % 2 === 0 ? 1 : -1;
        const a = t * (1.05 + 0.1 * j) * dir + j * 2.15 + 0.4;
        const orbitR = r * (1.22 + 0.06 * (j % 2));
        const sparkTilt = tilt + 0.03 * Math.sin(a * 2 + j);
        const tailSpan = 0.62;
        const tailSegs = lowPower ? 7 : 9;
        for (let q = 0; q < tailSegs; q++) {
          const f0 = q / tailSegs;
          const f1 = (q + 1) / tailSegs;
          const b0 = a - dir * tailSpan * (1 - f0);
          const b1 = a - dir * tailSpan * (1 - f1);
          const frac = (f0 + f1) / 2;
          ctx.strokeStyle = rgba(
            mixRgb(MID_CYAN, PALE_CYAN, frac),
            Math.min(
              0.9,
              Math.pow(frac, 1.4) * 0.62 * fade * (1 + 0.3 * wavePulse),
            ),
          );
          ctx.lineWidth =
            (lowPower ? 1.7 : 2.1) * (0.3 + 0.7 * frac) * scale;
          ctx.beginPath();
          ctx.moveTo(
            cx + Math.cos(b0) * orbitR,
            cy + Math.sin(b0) * orbitR * sparkTilt,
          );
          ctx.lineTo(
            cx + Math.cos(b1) * orbitR,
            cy + Math.sin(b1) * orbitR * sparkTilt,
          );
          ctx.stroke();
        }
        const hx = cx + Math.cos(a) * orbitR;
        const hy = cy + Math.sin(a) * orbitR * sparkTilt;
        ctx.fillStyle = rgba(BRIGHT_CYAN, Math.min(1, 0.22 * fade * flare));
        ctx.beginPath();
        ctx.arc(hx, hy, (lowPower ? 7 : 9) * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PALE_CYAN, 0.9 * fade);
        ctx.beginPath();
        ctx.arc(hx, hy, (lowPower ? 1.9 : 2.2) * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PEARL_WHITE, 0.9 * fade);
        ctx.beginPath();
        ctx.arc(hx, hy, 1.1 * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main arcs: three mobile, four desktop. They rotate, open out and gather.
      const rot = t * 0.4;
      const arcCount = lowPower ? 3 : 4;
      const arcSpan = 1.02 - 0.66 * unfold;
      for (let k = 0; k < arcCount; k++) {
        const a0c =
          rot +
          (k * Math.PI * 2) / arcCount +
          unfold * 0.3 * Math.sin(k * 1.9 + t * 0.24);
        const halfSpan = arcSpan * (0.96 + 0.05 * Math.sin(t * 0.85 + k * 2.1));
        const a0 = a0c - halfSpan;
        const a1 = a0c + halfSpan;
        const rad =
          r *
            (1 +
              openGain *
                unfold *
                (0.86 + 0.14 * Math.sin(k * 2.1 + 0.7)) +
              0.025 * Math.sin(t * 1.15 + k)) +
          1.2 * Math.sin(t * 1.15 + k);
        const yScale = tilt + 0.04 * Math.sin(rot + k * 0.8);

        if (unfold > 0.04) {
          const sx = cx + Math.cos(a0c) * innerR;
          const sy = cy + Math.sin(a0c) * innerR * yScale;
          const ex = cx + Math.cos(a0c) * rad * 0.94;
          const ey = cy + Math.sin(a0c) * rad * 0.94 * yScale;
          ctx.strokeStyle = rgba(MID_CYAN, 0.26 * unfold * fade);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }

        const passes: Array<[number, number, Rgb]> = [
          [(lowPower ? 11 : 15) * scale, 0.065, MID_CYAN],
          [4.6 * scale, 0.29, BRIGHT_CYAN],
          [
            2.0 * scale,
            0.92,
            mixRgb(BRIGHT_CYAN, PALE_CYAN, 0.55 + 0.25 * Math.sin(k * 1.7)),
          ],
        ];
        for (const [lw, alpha, color] of passes) {
          ctx.strokeStyle = rgba(color, Math.min(1, alpha * fade * flare));
          ctx.lineWidth = lw * (0.85 + 0.32 * unfold);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, rad * yScale, 0, a0, a1);
          ctx.stroke();
        }

        // A short bright sweep travels along each arc.
        const sweepPos =
          a0c + Math.sin(t * 1.05 + k * 2.3) * halfSpan * 0.6;
        const sweepHalf = 0.13 + 0.05 * Math.sin(t * 0.7 + k);
        ctx.strokeStyle = rgba(PEARL_WHITE, Math.min(1, 0.55 * fade * flare));
        ctx.lineWidth = 1.5 * scale;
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
          ctx.arc(nx, ny, (lowPower ? 5.4 : 6.8) * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rgba(PALE_CYAN, 0.92 * fade);
          ctx.beginPath();
          ctx.arc(nx, ny, 2.0 + 0.5 * idx, 0, Math.PI * 2);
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
      const segments = lowPower ? 10 : 14;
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
        const boost = 1 + 0.5 * wavePulse;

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
        const halo = (lowPower ? 14 : 24) * s.gain;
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
        ctx.fillStyle = rgba(BRIGHT_CYAN, Math.min(1, 0.88 * env * boost));
        ctx.beginPath();
        ctx.arc(head[0], head[1], (lowPower ? 3.2 : 3.8) * Math.min(1.2, s.gain), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(PEARL_WHITE, Math.min(1, 0.94 * env * boost));
        ctx.beginPath();
        ctx.arc(head[0], head[1], lowPower ? 1.7 : 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawStars = (t: number, fade: number, staticMode: boolean) => {
      if (staticMode) {
        canvas.dataset.stars = "0";
        canvas.dataset.starSeq = String(starSeq);
        delete canvas.dataset.starHead;
        return;
      }

      while (t >= starNextAt) {
        if (activeStars.length < STAR_MAX_ACTIVE) {
          const lanes = lowPower ? STAR_LANES_MOBILE : STAR_LANES_DESKTOP;
          let laneIdx = Math.min(
            lanes.length - 1,
            Math.floor(starRng() * lanes.length),
          );
          if (laneIdx === starLastLane && lanes.length > 1) {
            laneIdx =
              (laneIdx + 1 + Math.floor(starRng() * (lanes.length - 1))) %
              lanes.length;
          }
          starLastLane = laneIdx;
          activeStars.push({
            lane: lanes[laneIdx],
            start: starNextAt,
            duration: 2.15 + starRng() * 0.7,
            scale: 0.78 + starRng() * 0.52,
            depth: 0.6 + starRng() * 0.4,
          });
          starSeq += 1;
        }
        starNextAt += STAR_GAP_MIN + starRng() * STAR_GAP_SPAN;
      }

      for (let i = activeStars.length - 1; i >= 0; i--) {
        if (t > activeStars[i].start + activeStars[i].duration) {
          activeStars.splice(i, 1);
        }
      }

      let firstHead = "";
      for (const star of activeStars) {
        const p = clamp((t - star.start) / star.duration, 0, 1);
        const x0 = star.lane.from[0] * width;
        const y0 = star.lane.from[1] * height;
        const x1 = star.lane.to[0] * width;
        const y1 = star.lane.to[1] * height;
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const hx = x0 + dx * p;
        const hy = y0 + dy * p;
        if (!firstHead) {
          firstHead = `${hx.toFixed(1)},${hy.toFixed(1)},${star.scale.toFixed(2)}`;
        }
        const env =
          fade *
          smoothstep01(p / 0.14) *
          smoothstep01((1 - p) / 0.24) *
          star.depth;
        if (env <= 0.004) continue;

        const sz = (lowPower ? 3.4 : 4.8) * star.scale;
        const tailBase = lowPower ? 118 : 205;
        const tailLen = Math.min(
          tailBase * star.scale * (0.78 + 0.34 * star.depth),
          p * len,
        );

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (tailLen > 4) {
          const segs = lowPower ? 10 : 14;
          for (let i = 0; i < segs; i++) {
            const f0 = i / segs;
            const f1 = (i + 1) / segs;
            const frac = (f0 + f1) / 2;
            const q0 = tailLen * f0;
            const q1 = tailLen * f1;
            const ax = hx - ux * q0;
            const ay = hy - uy * q0;
            const bx = hx - ux * q1;
            const by = hy - uy * q1;
            const taper = Math.pow(1 - frac, 1.25);
            ctx.strokeStyle = rgba(
              MID_CYAN,
              Math.min(0.5, 0.15 * env * taper),
            );
            ctx.lineWidth = sz * (1.4 + 2.8 * (1 - frac));
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.strokeStyle = rgba(
              mixRgb(PALE_CYAN, MID_CYAN, smoothstep01(frac)),
              Math.min(0.96, env * (0.98 * Math.pow(1 - frac, 1.15) + 0.05)),
            );
            ctx.lineWidth = sz * (1.35 * taper + 0.26);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        paintGlow(ctx, hx, hy, sz * 8.0, sz * 8.0, MID_CYAN, Math.min(0.5, 0.2 * env));
        paintGlow(ctx, hx, hy, sz * 3.2, sz * 3.2, BRIGHT_CYAN, Math.min(0.55, 0.34 * env));

        // Clear four-point star core: longer spikes along the travel line.
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(Math.atan2(uy, ux));
        ctx.beginPath();
        const corePts: Array<[number, number]> = [
          [sz * 2.8, 0],
          [sz * 0.44, sz * 0.44],
          [0, sz * 1.3],
          [-sz * 0.44, sz * 0.44],
          [-sz * 2.15, 0],
          [-sz * 0.44, -sz * 0.44],
          [0, -sz * 1.3],
          [sz * 0.44, -sz * 0.44],
        ];
        corePts.forEach(([px, py], i) => {
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = rgba(PALE_CYAN, Math.min(1, env));
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.68, 0, Math.PI * 2);
        ctx.fillStyle = rgba(PEARL_WHITE, Math.min(1, 0.96 * env));
        ctx.fill();
        ctx.restore();
        ctx.restore();
      }

      canvas.dataset.stars = String(activeStars.length);
      canvas.dataset.starSeq = String(starSeq);
      if (firstHead) canvas.dataset.starHead = firstHead;
      else delete canvas.dataset.starHead;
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
      const waveWidth = lowPower ? 74 : 112;
      const waveAmp = lowPower ? 19 : 28;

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

      // The cached base layer is opaque, so no separate clear is needed.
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
        const swayTilt =
          spec.tilt +
          0.065 *
            Math.sin(mt * 0.21 + spec.depth * 3.1 + spec.phase[1] * 0.35);
        const swayBow =
          spec.bow +
          0.04 * Math.cos(mt * 0.17 + spec.depth * 4.2 + spec.phase[2] * 0.3);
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
              swayTilt * xw +
              swayBow * xw * xw +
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
                (Math.sin(
                  (x / width) * Math.PI * 2.4 +
                    spec.depth * 6 +
                    spec.phase[0],
                ) *
                  (0.42 + spec.depth * 0.95) +
                  0.36 *
                    Math.sin(
                      (x / width) * Math.PI * 3.7 -
                        spec.depth * 5 +
                        spec.phase[1] +
                        frontPx * 0.004,
                    ));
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
            ripple * 0.56;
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
          (0.9 + 0.12 * Math.sin(mt * 0.14 + spec.phase[0] * 0.7)) *
          (1 + clamp(bandWave, 0, 1) * 1.05);

        const sheen = band.sheen ?? ctx.createLinearGradient(xMin, 0, xMax, 0);
        if (!band.sheen) {
          sheen.addColorStop(0, rgba(lineColor, 0.55));
          sheen.addColorStop(0.22, rgba(lineColor, 0.95));
          sheen.addColorStop(0.46, rgba(lineColor, 0.72));
          sheen.addColorStop(0.7, rgba(lineColor, 1));
          sheen.addColorStop(0.88, rgba(lineColor, 0.78));
          sheen.addColorStop(1, rgba(lineColor, 0.52));
        }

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
        ctx.lineWidth = averageHalf * 1.85;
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
          ctx.strokeStyle = band.strandColors[s] ?? `rgb(${lineColor.r},${lineColor.g},${lineColor.b})`;
          ctx.globalAlpha = Math.min(1, strandAlpha);
          ctx.lineWidth =
            spec.strandWidth * widthScale * (0.72 + 0.28 * core);
          ctx.beginPath();
          for (let i = 0; i < count; i++) {
            const px = band.x[i];
            const shearWave = Math.sin(i * 0.17 + mt * 0.3 + spec.phase[1]);
            const py =
              band.y[i] +
              v * band.half[i] * breathe +
              spec.shear * v * band.half[i] * shearWave;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // 4. Soft wavefront expanding from the main form through the terrain.
      if (wave.active && wave.frontNorm > 0 && frontPx < waveMaxDist * 1.15) {
        ctx.save();
        ctx.strokeStyle = rgba(MID_CYAN, 0.15 * wave.energy * calm);
        ctx.lineWidth = lowPower ? 9 : 14;
        ctx.beginPath();
        ctx.arc(ringCx, ringCy, frontPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = rgba(PALE_CYAN, 0.34 * wave.energy * calm);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ringCx, ringCy, frontPx, 0, Math.PI * 2);
        ctx.stroke();
        const echoPx = frontPx * 0.78;
        if (echoPx > 8) {
          ctx.strokeStyle = rgba(MID_CYAN, 0.1 * wave.energy * calm);
          ctx.lineWidth = lowPower ? 5 : 8;
          ctx.beginPath();
          ctx.arc(ringCx, ringCy, echoPx, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = rgba(BRIGHT_CYAN, 0.2 * wave.energy * calm);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(ringCx, ringCy, echoPx, 0, Math.PI * 2);
          ctx.stroke();
        }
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
      drawStars(t, fgFade, staticMode);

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
        // Keep the visual clock in step with wall time when a slow frame or
        // CPU load delays drawing. A 0.5 s cap only guards against long stalls
        // such as debugging pauses; small smoothing steps still use this dt.
        const dt = Math.min(0.5, rawDt);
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
      setReducedUi(reduced);
      setManualUi(manualMotionRef.current);
      syncMotionState();
    };

    const onResize = () => {
      resize();
      syncMotionState();
    };

    const enableMotion = () => {
      if (destroyed) return;
      manualMotionRef.current = true;
      setManualUi(true);
      reduced = reduceQuery.matches;
      syncMotionState();
      updateDebug();
    };
    const disableMotion = () => {
      if (destroyed) return;
      manualMotionRef.current = false;
      setManualUi(false);
      syncMotionState();
      updateDebug();
    };
    enableMotionRef.current = enableMotion;
    disableMotionRef.current = disableMotion;

    resize();
    targetScrollY = window.scrollY || 0;
    scrollY = targetScrollY;
    setReducedUi(reduced);
    setManualUi(manualMotionRef.current);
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
      disableMotionRef.current = null;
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
      {reducedUi && (
        <div className="motion-controls">
          {!manualUi && (
            <p className="motion-note" role="status">
              Bakgrunden är pausad
            </p>
          )}
          <button
            type="button"
            className="motion-start"
            onClick={handleToggleMotion}
          >
            {manualUi ? "Pausa bakgrunden" : "Starta bakgrundsrörelsen"}
          </button>
        </div>
      )}
    </>
  );
}
