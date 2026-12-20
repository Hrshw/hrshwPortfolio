"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { CustomEase } from "gsap/CustomEase";

let registered = false;

/**
 * Registers all official GSAP 3.15 plugins + bespoke studio easing curves once on the client.
 * Safe to invoke inside any client component effect.
 */
export function ensureGsapPlugins(): void {
  if (typeof window === "undefined" || registered) return;

  gsap.registerPlugin(
    ScrollTrigger,
    SplitText,
    ScrambleTextPlugin,
    DrawSVGPlugin,
    Flip,
    MotionPathPlugin,
    ScrollToPlugin,
    CustomEase
  );

  // Prevent mobile browser URL-bar show/hide from resetting active ScrollTriggers
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Bespoke Awwwards-grade deceleration & tactile snap curves
  CustomEase.create("quantumOut", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("silkExpo", "M0,0 C0.19,1 0.22,1 1,1");
  CustomEase.create("kineticSnap", "M0,0 C0.14,0.85 0.25,1.04 0.55,1.01 0.78,0.99 0.9,1 1,1");

  registered = true;
}

/**
 * Smoothly scrolls to a DOM target or selector using GSAP ScrollToPlugin,
 * falling back to native scroll when reduced motion / pause is active.
 */
export function gsapScrollTo(
  target: string | Element,
  options?: { offsetY?: number; duration?: number; instant?: boolean }
): void {
  if (typeof window === "undefined") return;
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (options?.instant || prefersReduced) {
    el.scrollIntoView({ behavior: "auto" });
    return;
  }

  ensureGsapPlugins();
  gsap.to(window, {
    duration: options?.duration ?? 1.05,
    scrollTo: {
      y: el,
      offsetY: options?.offsetY ?? 68,
      autoKill: true,
    },
    ease: "quantumOut",
  });
}

export {
  gsap,
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  DrawSVGPlugin,
  Flip,
  MotionPathPlugin,
  ScrollToPlugin,
  CustomEase,
};
