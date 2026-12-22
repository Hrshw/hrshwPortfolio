"use client";

import { useSyncExternalStore } from "react";

export interface UniverseSector {
  index: string;
  id: string;
  domId: string;
  label: string;
  stationName: string;
  coords: string;
  accent: string;
  /** Approximate normalized scroll progress (0..1) */
  t: number;
}

export const UNIVERSE_SECTORS: UniverseSector[] = [
  {
    index: "00",
    id: "hero",
    domId: "section-hero",
    label: "Origin",
    stationName: "HOLO-MONOLITH CORE",
    coords: "00.0° N · 00.0° E",
    accent: "#22d3ee",
    t: 0.0,
  },
  {
    index: "01",
    id: "about",
    domId: "section-about",
    label: "Identity",
    stationName: "AP-SOUTH-1 RELAY",
    coords: "19.0° N · 72.8° E",
    accent: "#38bdf8",
    t: 0.14,
  },
  {
    index: "02",
    id: "projects",
    domId: "section-projects",
    label: "Systems",
    stationName: "PRODUCTION CITADEL",
    coords: "42.4° N · 18.2° W",
    accent: "#a78bfa",
    t: 0.31,
  },
  {
    index: "03",
    id: "system-design",
    domId: "section-system-design",
    label: "Topology",
    stationName: "REACTOR LATTICE",
    coords: "58.1° N · 11.4° E",
    accent: "#10b981",
    t: 0.49,
  },
  {
    index: "04",
    id: "experience",
    domId: "section-experience",
    label: "Timeline",
    stationName: "CHRONOS TUNNEL",
    coords: "71.6° N · 04.9° W",
    accent: "#22d3ee",
    t: 0.65,
  },
  {
    index: "05",
    id: "skills",
    domId: "section-skills",
    label: "Arsenal",
    stationName: "STACK CONSTELLATION",
    coords: "80.2° N · 33.0° E",
    accent: "#f59e0b",
    t: 0.78,
  },
  {
    index: "06",
    id: "writing",
    domId: "section-writing",
    label: "Insights",
    stationName: "KNOWLEDGE NEBULA",
    coords: "88.9° N · 51.7° E",
    accent: "#a78bfa",
    t: 0.89,
  },
  {
    index: "07",
    id: "contact",
    domId: "section-contact",
    label: "Contact",
    stationName: "HORIZON BEACON",
    coords: "99.9° N · 00.0° E",
    accent: "#34d399",
    t: 1.0,
  },
];

/**
 * Shared mutable scroll telemetry read inside WebGL requestAnimationFrame loops
 * without triggering React re-renders.
 */
export const universeScrollState = {
  progress: 0,
  targetProgress: 0,
  velocity: 0,
  scrollY: 0,
  pointerX: 0,
  pointerY: 0,
  activeSectorIndex: 0,
  /** 0..1 scrubbed progress through the pinned Hero 3D Portrait Portal Dive */
  heroPortalProgress: 0,
};

const STORAGE_KEY = "rahul-universe-motion-paused";
const MOTION_EVENT = "universe-motion-change";

let cachedOverride: boolean | null = null;

function readPausedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedOverride !== null) return cachedOverride;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "1") {
      cachedOverride = true;
      return true;
    }
    if (stored === "0") {
      cachedOverride = false;
      return false;
    }
  } catch {
    /* ignore storage errors */
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function setUniverseMotionPaused(paused: boolean): void {
  if (typeof window === "undefined") return;
  cachedOverride = paused;
  try {
    window.localStorage.setItem(STORAGE_KEY, paused ? "1" : "0");
  } catch {
    /* ignore */
  }
  document.documentElement.classList.toggle("universe-paused", paused);
  window.dispatchEvent(new CustomEvent(MOTION_EVENT, { detail: paused }));
}

export function toggleUniverseMotionPaused(): boolean {
  const next = !readPausedSnapshot();
  setUniverseMotionPaused(next);
  return next;
}

function subscribeMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onMq = () => {
    if (cachedOverride === null) callback();
  };
  const onCustom = () => callback();
  mq.addEventListener("change", onMq);
  window.addEventListener(MOTION_EVENT, onCustom);
  return () => {
    mq.removeEventListener("change", onMq);
    window.removeEventListener(MOTION_EVENT, onCustom);
  };
}

export function useUniverseMotionPaused(): boolean {
  return useSyncExternalStore(subscribeMotion, readPausedSnapshot, () => false);
}

export type WebGLQualityTier = "high" | "medium" | "fallback";

let cachedTier: WebGLQualityTier | null = null;

/**
 * Probes WebGL hardware capabilities (inspired by pedagogiaparma.it's GPU probe).
 * Rejects software renderers (SwiftShader / llvmpipe) to keep weak hardware smooth.
 */
export function detectWebGLQuality(): WebGLQualityTier {
  if (typeof window === "undefined") return "medium";
  if (cachedTier) return cachedTier;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2", {
        antialias: false,
      }) as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl", {
        antialias: false,
      }) as WebGLRenderingContext | null);

    if (!gl) {
      cachedTier = "fallback";
      return cachedTier;
    }

    const baseRenderer = String(gl.getParameter(gl.RENDERER) || "");
    const softwareRe = /swiftshader|subzero|llvmpipe|softpipe|software|mesa offscreen|basic render driver/i;
    if (softwareRe.test(baseRenderer)) {
      cachedTier = "fallback";
      return cachedTier;
    }

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (debugInfo) {
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "");
      if (softwareRe.test(renderer)) {
        cachedTier = "fallback";
        return cachedTier;
      }
    }

    const cores = navigator.hardwareConcurrency || 4;
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    cachedTier = !isMobile && cores >= 6 ? "high" : "medium";
    return cachedTier;
  } catch {
    cachedTier = "fallback";
    return cachedTier;
  }
}

let firstInteractionTriggered = false;
const firstInteractionListeners = new Set<() => void>();
let firstInteractionAttached = false;

function fireFirstInteraction() {
  if (firstInteractionTriggered) return;
  firstInteractionTriggered = true;
  const evts: (keyof WindowEventMap)[] = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"];
  evts.forEach((e) => window.removeEventListener(e, fireFirstInteraction));
  firstInteractionListeners.forEach((fn) => fn());
  firstInteractionListeners.clear();
}

/**
 * Defers scroll-triggered animation setup until the user's first scroll/touch/
 * wheel/pointer/key interaction (or immediately if the page is already scrolled).
 * Keeps initial cold-load hydration completely free of offscreen ScrollTrigger
 * / SplitText DOM mutations while preserving 100% of animations on scroll.
 */
export function onFirstScrollInteraction(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (firstInteractionTriggered || window.scrollY > 0) {
    firstInteractionTriggered = true;
    const raf = window.requestAnimationFrame(callback);
    return () => window.cancelAnimationFrame(raf);
  }

  firstInteractionListeners.add(callback);

  if (!firstInteractionAttached) {
    firstInteractionAttached = true;
    const evts: (keyof WindowEventMap)[] = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"];
    evts.forEach((e) => window.addEventListener(e, fireFirstInteraction, { passive: true, once: true }));
  }

  return () => {
    firstInteractionListeners.delete(callback);
  };
}
