"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
// Shown only in the temporary ?debugMotion=1 panel. Bump for each motion build.
const MOTION_CODE_VERSION = "motion-2026-12-20.1";

const DEEP_TEAL: Rgb = { r: 22, g: 92, b: 108 };
const DEEP_CYAN: Rgb = { r: 48, g: 158, b: 182 };
const MID_CYAN: Rgb = { r: 72, g: 200, b: 224 };
const BRIGHT_CYAN: Rgb = { r: 100, g: 224, b: 242 };
const PALE_CYAN: Rgb = { r: 154, g: 238, b: 250 };
const PEARL_WHITE: Rgb = { r: 224, g: 250, b: 255 };

// Raise the ribbon motion above the earlier slow drift so shapes and
// positions change clearly within one to two seconds.
const MOTION_GAIN = 2.2;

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

type Blocker = { x0: number; y0: number; x1: number; y1: number };

type GlintEvent = {
  ribbonIndex: number;
  startX: number;
  endX: number;
  startedAt: number;
  duration: number;
  pathX0: number;
  pathStep: number;
  pathY: Float32Array;
};

// A short, single glint travels inside one ribbon in a free area, then rests.
const GLINT_FIRST_DELAY = 1.2;
const GLINT_DURATION = 2.4;
const GLINT_INTERVALS = [6.8, 8.1, 7.2, 8.6, 7.6, 6.5];
const GLINT_TRAIL_DESKTOP = 140;
const GLINT_TRAIL_MOBILE = 88;

const smoothstep01 = (value: number) => {
  const x = clamp(value, 0, 1);
  return x * x * (3 - 2 * x);
};

// Ribbon centreline without the pointer lift, used to plan a safe glint path.
const ribbonSampleY = (
  spec: RibbonSpec,
  x: number,
  w: number,
  h: number,
  t: number,
  scrollNorm: number,
) => {
  const xn = (x / w) * 2 - 1;
  const mt = t * MOTION_GAIN;
  const phaseT = mt * spec.timeScale + scrollNorm * 0.24;
  const drift = spec.drift * Math.sin(mt * spec.driftSpeed + spec.driftPhase);
  const xw = xn - drift;
  const p0 = Math.PI * spec.cycles[0] * xw + phaseT * spec.speed[0] + spec.phase[0];
  const p1 = Math.PI * spec.cycles[1] * xw + phaseT * spec.speed[1] + spec.phase[1];
  const p2 = Math.PI * spec.cycles[2] * xw + phaseT * spec.speed[2] + spec.phase[2];
  return (
    h *
      (spec.base +
        spec.tilt * xw +
        spec.bow * xw * xw +
        spec.amp[0] * Math.sin(p0) +
        spec.amp[1] * Math.sin(p1) +
        spec.amp[2] * Math.sin(p2)) -
    scrollNorm * (9 + spec.depth * 22)
  );
};

// Half thickness of a ribbon at x, used to let the glint travel inside the
// body of the band (offset from the centreline) while avoiding text.
const ribbonHalfAt = (
  spec: RibbonSpec,
  x: number,
  w: number,
  h: number,
  t: number,
) => {
  const xn = (x / w) * 2 - 1;
  const mt = t * MOTION_GAIN;
  const drift = spec.drift * Math.sin(mt * spec.driftSpeed + spec.driftPhase);
  const xw = xn - drift;
  const pinchWave = Math.sin(
    Math.PI * spec.pinchCycles * xw + mt * spec.pinchSpeed + spec.pinchPhase,
  );
  const pinchWave2 = Math.sin(
    Math.PI * spec.pinchCycles * 1.9 * xw - mt * spec.pinchSpeed * 0.55 + spec.pinchPhase * 1.3,
  );
  const thickness =
    1 - spec.pinch * 0.5 + spec.pinch * 0.34 * pinchWave + spec.pinch * 0.16 * pinchWave2;
  return Math.max(2, h * spec.width * thickness);
};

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
  const glintCanvasRef = useRef<HTMLCanvasElement>(null);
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
    const glintCanvas = glintCanvasRef.current;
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
    let ribbons: RibbonBuffer[] = [];
    let motes: MoteSeed[] = [];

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

    if (!canvas || !glintCanvas) {
      renderError = "canvas saknas";
      updateDebug();
      return () => cleanupDebug();
    }

    const ctx = canvas.getContext("2d", { alpha: false });
    const gctx = glintCanvas.getContext("2d");
    if (!ctx || !gctx) {
      renderError = "2D-canvas kunde inte skapas";
      canvas.dataset.glint = "off";
      updateDebug();
      return () => cleanupDebug();
    }

    let nextGlintAt = GLINT_FIRST_DELAY;
    let glintTime = 0;
    let glintCount = 0;
    let lastGlintRibbon = -1;
    let glintSeed = 0x6d2b79f5;
    let glintEvent: GlintEvent | null = null;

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
      reduced = reduceQuery.matches;
      const nextWidth = Math.max(1, window.innerWidth);
      const nextHeight = Math.max(1, window.innerHeight);
      const nextLowPower = coarseQuery.matches || nextWidth < 768;
      const nextDpr = Math.min(window.devicePixelRatio || 1, nextLowPower ? 1.5 : 2);
      const pixelW = Math.round(nextWidth * nextDpr);
      const pixelH = Math.round(nextHeight * nextDpr);
      const changed =
        pixelW !== canvas.width ||
        pixelH !== canvas.height ||
        nextWidth !== width ||
        nextHeight !== height ||
        nextDpr !== dpr ||
        nextLowPower !== lowPower ||
        ribbons.length === 0;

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
      glintCanvas.width = pixelW;
      glintCanvas.height = pixelH;
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx.clearRect(0, 0, width, height);

      setupScene();
      glintEvent = null;
      const motionAllowed = !reduced || manualMotionRef.current;
      canvas.dataset.glint = motionAllowed ? "idle" : "off";
      if (nextGlintAt < glintTime + 0.8) nextGlintAt = glintTime + 0.8;

      if (pointer.x === 0 && pointer.y === 0) {
        pointer.x = pointer.tx = width * 0.68;
        pointer.y = pointer.ty = height * 0.34;
      }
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

    const drawGlow = (
      nx: number,
      ny: number,
      radiusX: number,
      radiusY: number,
      color: Rgb,
      alpha: number,
    ) => {
      paintGlow(ctx, nx * width, ny * height, radiusX, radiusY, color, alpha);
    };

    const collectBlockers = (pad: number): Blocker[] => {
      const list: Blocker[] = [];
      const add = (left: number, top: number, right: number, bottom: number) => {
        if (right < -pad || left > width + pad || bottom < -pad || top > height + pad) {
          return;
        }
        list.push({ x0: left, y0: top, x1: right, y1: bottom });
      };
      const hiddenSelector =
        "script, style, noscript, template, .skip-link, .motion-debug, .motion-start, [aria-hidden='true']";

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent;
        if (!text || !text.trim()) continue;
        const el = node.parentElement;
        if (!el || el.closest(hiddenSelector)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") {
          continue;
        }
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = range.getClientRects();
        for (let i = 0; i < rects.length; i++) {
          const rect = rects[i];
          if (rect.width > 1 && rect.height > 1) {
            add(rect.left, rect.top, rect.right, rect.bottom);
          }
        }
      }

      const solids = document.querySelectorAll<HTMLElement>(
        "a, button, input, textarea, select, [role='button'], img, svg, video, header, header *, [role='dialog'], [aria-modal='true'], main *, footer *",
      );
      for (const el of solids) {
        if (el.closest(hiddenSelector)) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 8 || rect.height < 8) continue;
        if (
          rect.right < -pad ||
          rect.left > width + pad ||
          rect.bottom < -pad ||
          rect.top > height + pad
        ) {
          continue;
        }
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") continue;
        let blocks = el.matches(
          "a, button, input, textarea, select, [role='button'], img, svg, video",
        );
        if (!blocks && rect.width > 16 && rect.height > 16) {
          const match = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
          if (match) {
            const parts = match[1].split(/[,\s/]+/).filter(Boolean);
            const alpha = parts.length > 3 ? parseFloat(parts[3]) : 1;
            if (alpha > 0.22) blocks = true;
          }
          if (!blocks && cs.backgroundImage && cs.backgroundImage !== "none") {
            blocks = true;
          }
        }
        if (blocks) add(rect.left, rect.top, rect.right, rect.bottom);
      }
      return list;
    };

    const nextGlintRand = () => {
      glintSeed = (Math.imul(glintSeed, 1664525) + 1013904223) >>> 0;
      return glintSeed / 4294967296;
    };

    const planGlint = (t: number, gNow: number, scrollNorm: number): GlintEvent | null => {
      const edge = lowPower ? 8 : 12;
      const minTravel = lowPower ? 108 : 178;
      const maxTravel = lowPower ? 175 : 255;
      const minRun = minTravel + (lowPower ? 6 : 12);
      const step = lowPower ? 4 : 6;
      const blockers = collectBlockers(0);
      const sampleTimes = [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, GLINT_DURATION].map(
        (offset) => t + offset,
      );
      const midTime = t + GLINT_DURATION * 0.5;
      type Run = {
        ribbonIndex: number;
        length: number;
        pathX0: number;
        pathStep: number;
        pathY: Float32Array;
      };

      const buildRuns = (pad: number): Run[] => {
        const runs: Run[] = [];
        for (let ri = 0; ri < ribbons.length; ri++) {
          const spec = ribbons[ri].spec;
          const safeY: Array<number | null> = [];
          const lowY: number[] = [];
          const highY: number[] = [];
          let prevY: number | null = null;
          for (let x = edge; x <= width - edge + 0.001; x += step) {
            // Vertical range where the whole band body covers x throughout
            // the whole passage.
            let lo = edge;
            let hi = height - edge;
            for (let k = 0; k < sampleTimes.length; k++) {
              const st = sampleTimes[k];
              const y = ribbonSampleY(spec, x, width, height, st, scrollNorm);
              const h = ribbonHalfAt(spec, x, width, height, st);
              lo = Math.max(lo, y - h * 0.9);
              hi = Math.min(hi, y + h * 0.9);
            }
            if (lo >= hi - 1) {
              safeY.push(null);
              lowY.push(0);
              highY.push(0);
              prevY = null;
              continue;
            }
            const blocked: Array<[number, number]> = [];
            for (let bi = 0; bi < blockers.length; bi++) {
              const b = blockers[bi];
              if (x > b.x0 - pad && x < b.x1 + pad) {
                blocked.push([b.y0 - pad, b.y1 + pad]);
              }
            }
            blocked.sort((a, b) => a[0] - b[0]);
            let cur = lo;
            const free: Array<[number, number]> = [];
            for (let i = 0; i < blocked.length; i++) {
              const [a, b] = blocked[i];
              if (b <= cur) continue;
              if (a >= hi) break;
              const end = Math.min(a, hi);
              if (end - cur >= 4) free.push([cur, end]);
              cur = Math.max(cur, b);
              if (cur >= hi) break;
            }
            if (hi - cur >= 4) free.push([cur, hi]);
            if (free.length) {
              const midY = ribbonSampleY(spec, x, width, height, midTime, scrollNorm);
              let pick = free[0];
              if (prevY !== null) {
                let bestDist = Infinity;
                for (const iv of free) {
                  const cy = clamp(midY, iv[0], iv[1]);
                  const dist = Math.abs(cy - prevY);
                  if (dist < bestDist) {
                    bestDist = dist;
                    pick = iv;
                  }
                }
              } else {
                for (const iv of free) {
                  if (iv[1] - iv[0] > pick[1] - pick[0]) pick = iv;
                }
              }
              const y = clamp(midY, pick[0], pick[1]);
              safeY.push(y);
              lowY.push(pick[0]);
              highY.push(pick[1]);
              prevY = y;
            } else {
              safeY.push(null);
              lowY.push(0);
              highY.push(0);
              prevY = null;
            }
          }
          let startIdx = -1;
          for (let i = 0; i <= safeY.length; i++) {
            const filled = i < safeY.length && safeY[i] !== null;
            if (filled) {
              if (startIdx < 0) startIdx = i;
            } else if (startIdx >= 0) {
              const count = i - startIdx;
              const length = (count - 1) * step;
              if (length >= minRun) {
                const pathY = new Float32Array(count);
                for (let j = 0; j < count; j++) pathY[j] = safeY[startIdx + j] as number;
                // Smooth inside each column's free vertical interval so the
                // trail stays clear of text without sharp elbows.
                for (let pass = 0; pass < 40; pass++) {
                  for (let j = 0; j < count; j++) {
                    const idx = startIdx + j;
                    const here = pathY[j];
                    const left = j > 0 ? pathY[j - 1] : here;
                    const right = j < count - 1 ? pathY[j + 1] : here;
                    pathY[j] = clamp(
                      0.5 * here + 0.25 * left + 0.25 * right,
                      lowY[idx],
                      highY[idx],
                    );
                  }
                }
                runs.push({
                  ribbonIndex: ri,
                  length,
                  pathX0: edge + startIdx * step,
                  pathStep: step,
                  pathY,
                });
              }
              startIdx = -1;
            }
          }
        }
        return runs;
      };

      const pads = lowPower ? [12, 9, 6, 4] : [22, 17, 12];
      let runs: Run[] = [];
      for (let pi = 0; pi < pads.length && !runs.length; pi++) {
        runs = buildRuns(pads[pi]);
      }
      if (!runs.length) return null;

      let pool = runs;
      if (runs.length > 1 && lastGlintRibbon >= 0) {
        const varied = runs.filter((run) => run.ribbonIndex !== lastGlintRibbon);
        if (varied.length) pool = varied;
      }
      let total = 0;
      for (const run of pool) total += Math.pow(run.length, 1.6);
      let pick = nextGlintRand() * total;
      let chosen = pool[pool.length - 1];
      for (const run of pool) {
        pick -= Math.pow(run.length, 1.6);
        if (pick <= 0) {
          chosen = run;
          break;
        }
      }

      const maxAllowed = Math.min(maxTravel, chosen.length - 4);
      const travel = clamp(
        chosen.length * (0.7 + 0.16 * nextGlintRand()),
        Math.min(minTravel, maxAllowed),
        maxAllowed,
      );
      const slack = Math.max(0, chosen.length - travel);
      const left = chosen.pathX0 + slack * (0.1 + 0.8 * nextGlintRand());
      const right = left + travel;
      const forward = glintCount % 2 === 0;
      lastGlintRibbon = chosen.ribbonIndex;
      return {
        ribbonIndex: chosen.ribbonIndex,
        startX: forward ? left : right,
        endX: forward ? right : left,
        startedAt: gNow,
        duration: GLINT_DURATION,
        pathX0: chosen.pathX0,
        pathStep: chosen.pathStep,
        pathY: chosen.pathY,
      };
    };

    const updateGlint = (t: number, gNow: number, scrollNorm: number) => {
      if (reduced && !manualMotionRef.current) {
        glintEvent = null;
        canvas.dataset.glint = "off";
        return;
      }
      if (glintEvent && gNow - glintEvent.startedAt >= glintEvent.duration) {
        glintEvent = null;
        canvas.dataset.glint = "idle";
      }
      if (!glintEvent && gNow >= nextGlintAt) {
        const event = planGlint(t, gNow, scrollNorm);
        if (event) {
          glintEvent = event;
          canvas.dataset.glint = "active";
          nextGlintAt =
            event.startedAt + GLINT_INTERVALS[glintCount % GLINT_INTERVALS.length];
          glintCount += 1;
        } else {
          nextGlintAt = gNow + 0.35;
        }
      }
    };

    const drawGlint = (gNow: number) => {
      if (!glintEvent) return;
      const ev = glintEvent;
      const elapsed = gNow - ev.startedAt;
      if (elapsed <= 0 || elapsed >= ev.duration) return;
      const pathLen = ev.pathY.length;
      if (pathLen < 2) return;

      const p = elapsed / ev.duration;
      const env =
        smoothstep01(elapsed / 0.3) * smoothstep01((ev.duration - elapsed) / 0.6);
      if (env <= 0.003) return;

      const travelEase = p * p * (3 - 2 * p);
      const headX = ev.startX + (ev.endX - ev.startX) * travelEase;
      const pathY = (x: number) => {
        const pos = clamp((x - ev.pathX0) / ev.pathStep, 0, pathLen - 1);
        const i = Math.min(pathLen - 2, Math.floor(pos));
        const f = pos - i;
        return ev.pathY[i] + (ev.pathY[i + 1] - ev.pathY[i]) * f;
      };
      const headY = pathY(headX);
      const direction = ev.endX >= ev.startX ? 1 : -1;
      const traveled = Math.abs(headX - ev.startX);
      const trailReach = Math.min(
        lowPower ? GLINT_TRAIL_MOBILE : GLINT_TRAIL_DESKTOP,
        traveled,
      );
      const scale = lowPower ? 1.02 : 1;

      gctx.save();
      gctx.globalCompositeOperation = "source-over";
      gctx.lineCap = "round";
      gctx.lineJoin = "round";

      // Tapered tail: wide, soft glow behind a crisper core that narrows
      // toward the far end of the trail.
      if (trailReach > 3) {
        const tailX = headX - direction * trailReach;
        const segments = 26;
        for (let pass = 0; pass < 2; pass++) {
          const w0 = (pass === 0 ? 1.2 : 0.5) * scale;
          const w1 = (pass === 0 ? 9.0 : 3.8) * scale;
          const aGain = pass === 0 ? 0.24 : 0.92;
          for (let s = 0; s < segments; s++) {
            const f0 = s / segments;
            const f1 = (s + 1) / segments;
            const fm = (f0 + f1) / 2;
            const x0 = tailX + (headX - tailX) * f0;
            const x1 = tailX + (headX - tailX) * f1;
            const w = w0 + (w1 - w0) * Math.pow(fm, 0.85);
            const a = aGain * env * Math.pow(fm, 1.35);
            const color =
              fm < 0.55
                ? mixRgb(MID_CYAN, BRIGHT_CYAN, fm / 0.55)
                : mixRgb(BRIGHT_CYAN, PALE_CYAN, (fm - 0.55) / 0.45);
            gctx.strokeStyle = rgba(color, a);
            gctx.lineWidth = w;
            gctx.beginPath();
            gctx.moveTo(x0, pathY(x0));
            gctx.lineTo(x1, pathY(x1));
            gctx.stroke();
          }
        }
      }

      // Glowing cyan pearl with a clear core and a small hot centre.
      paintGlow(gctx, headX, headY, 34 * scale, 34 * scale, MID_CYAN, 0.28 * env);
      paintGlow(gctx, headX, headY, 16 * scale, 16 * scale, PALE_CYAN, 0.52 * env);
      gctx.fillStyle = rgba(BRIGHT_CYAN, 0.82 * env);
      gctx.beginPath();
      gctx.arc(headX, headY, (lowPower ? 5.0 : 4.6) * scale, 0, Math.PI * 2);
      gctx.fill();
      gctx.fillStyle = rgba(PALE_CYAN, 0.98 * env);
      gctx.beginPath();
      gctx.arc(headX, headY, (lowPower ? 4.2 : 3.9) * scale, 0, Math.PI * 2);
      gctx.fill();
      gctx.fillStyle = rgba(PEARL_WHITE, 0.94 * env);
      gctx.beginPath();
      gctx.arc(headX - direction * 0.4 * scale, headY, (lowPower ? 2.2 : 2.0) * scale, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();
    };

    const draw = (staticMode: boolean, dt = 1 / 60) => {
      if (!width || !height || !ribbons.length) return;

      if (!staticMode) {
        scrollY += (targetScrollY - scrollY) * (1 - Math.exp(-3.8 * dt));
      }

      const t = staticMode ? STATIC_TIME : time;
      const mt = t * MOTION_GAIN;
      const scrollNorm = staticMode ? 0 : clamp(scrollY / height, 0, 2.4);
      const calm = 1 - 0.12 * clamp(scrollNorm / 1.6, 0, 1);
      if (!staticMode) updateGlint(t, glintTime, scrollNorm);

      // Gentle auto-drift keeps the light alive on touch screens and while the
      // pointer rests. A moving mouse briefly takes over, then releases back.
      if (!pointer.active || staticMode) {
        pointer.tx = width * (0.68 + 0.09 * Math.sin(mt * 0.075) + 0.03 * Math.sin(mt * 0.14 + 1.3));
        pointer.ty = height * (0.34 + 0.08 * Math.cos(mt * 0.06 + 0.4));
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
        0.72 + 0.1 * Math.sin(mt * 0.058 + 0.8),
        0.71 + 0.05 * Math.cos(mt * 0.05 + 0.2),
        width * (lowPower ? 0.78 : 0.62) * (1 + 0.04 * Math.sin(mt * 0.045 + 1.4)),
        height * (lowPower ? 0.3 : 0.36),
        DEEP_TEAL,
        (lowPower ? 0.12 : 0.1) * calm,
      );
      drawGlow(
        0.2 + 0.08 * Math.sin(mt * 0.05 + 2.6),
        0.24 + 0.05 * Math.cos(mt * 0.046 + 1.1),
        width * (lowPower ? 0.62 : 0.48),
        height * 0.3,
        DEEP_TEAL,
        (lowPower ? 0.075 : 0.056) * calm,
      );

      // 3. Flowing ribbons, from far to near.
      for (const ribbon of ribbons) {
        const spec = ribbon.spec;
        const count = ribbon.x.length;
        const naturalT = mt * spec.timeScale;
        const phaseT = naturalT + scrollNorm * 0.24;
        const drift = spec.drift * Math.sin(mt * spec.driftSpeed + spec.driftPhase);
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
            Math.PI * spec.pinchCycles * xw + mt * spec.pinchSpeed + spec.pinchPhase,
          );
          const pinchWave2 = Math.sin(
            Math.PI * spec.pinchCycles * 1.9 * xw - mt * spec.pinchSpeed * 0.55 + spec.pinchPhase * 1.3,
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
        const glowPulse = 0.9 + 0.1 * Math.sin(mt * 0.115 + spec.phase[0] * 0.7);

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
            1 + 0.07 * Math.sin(mt * 0.22 + s * 0.61 + spec.phase[0]);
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
            const shearWave = Math.sin(i * 0.17 + mt * 0.15 + spec.phase[1]);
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
          width * (mote.x + 0.026 * Math.sin(mt * 0.075 * mote.speed + mote.phase));
        const y =
          height * (mote.y + 0.03 * Math.cos(mt * 0.06 * mote.speed + mote.phase * 1.4));
        const pulse = 0.62 + 0.38 * Math.sin(mt * 0.2 * mote.speed + mote.phase * 2.1);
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

      // 7. A short-lived glint in a free area, drawn on its own top layer so
      // the hero readability scrim never hides it. Absent in static mode.
      gctx.clearRect(0, 0, width, height);
      if (!staticMode) drawGlint(glintTime);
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
        glintTime += Math.min(1, rawDt);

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
      if (destroyed || running) return;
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
      glintEvent = null;
      canvas.dataset.glint = "off";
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
      if (!reduced || manual) {
        canvas.dataset.glint = "idle";
        if (nextGlintAt < glintTime + 1.2) nextGlintAt = glintTime + 1.2;
      }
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
      glintEvent = null;
      nextGlintAt = Math.max(nextGlintAt, glintTime + 1.2);
      canvas.dataset.glint = "idle";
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
      <canvas
        ref={glintCanvasRef}
        className="workshop-glint"
        aria-hidden="true"
        data-workshop-glint="true"
      />
      {showMotionStart && (
        <button type="button" className="motion-start" onClick={handleStartMotion}>
          Starta bakgrundsrörelsen
        </button>
      )}
    </>
  );
}
