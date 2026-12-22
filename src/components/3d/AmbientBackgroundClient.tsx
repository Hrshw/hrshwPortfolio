"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import SmoothScrollProvider from "@/components/3d/SmoothScrollProvider";
import { detectWebGLQuality } from "@/lib/universe-motion";

const CosmicUniverseEngine = dynamic(
  () => import("@/components/3d/CosmicUniverseEngine"),
  { ssr: false }
);

const GsapCursorAura = dynamic(
  () => import("@/components/ui/GsapCursorAura"),
  { ssr: false }
);

interface NetworkInfo {
  saveData?: boolean;
}

/**
 * Defers heavy ambient WebGL and desktop cursor aura so initial hydration,
 * LCP, and TBT remain razor-fast:
 *  - Mobile / coarse-pointer / Save-Data / software-WebGL devices receive
 *    a lightweight CSS aurora background instead of a continuous background WebGL loop.
 *  - Hardware-GPU desktops fade in the 4,200-particle 3D universe on first
 *    interaction or during browser idle time after `window.load`.
 */
export default function AmbientBackgroundClient() {
  const [mountUniverse, setMountUniverse] = useState(false);
  const [mountCursor, setMountCursor] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const saveData = Boolean((navigator as Navigator & { connection?: NetworkInfo }).connection?.saveData);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cursorActivated = false;
    const onFirstFinePointer = (e: PointerEvent) => {
      if (cursorActivated || e.pointerType === "touch") return;
      cursorActivated = true;
      setMountCursor(true);
      window.removeEventListener("pointermove", onFirstFinePointer);
    };

    if (isFinePointer && isDesktop && !reduced) {
      window.addEventListener("pointermove", onFirstFinePointer, { passive: true });
    }

    if (!isDesktop || !isFinePointer || saveData || reduced) {
      return () => {
        window.removeEventListener("pointermove", onFirstFinePointer);
      };
    }

    let universeActivated = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const activateUniverse = () => {
      if (universeActivated) return;
      universeActivated = true;
      cleanupListeners();
      if (detectWebGLQuality() === "fallback") return;
      setMountUniverse(true);
    };

    const events: (keyof WindowEventMap)[] = ["pointermove", "wheel", "scroll", "keydown"];
    const cleanupListeners = () => {
      events.forEach((evt) => window.removeEventListener(evt, activateUniverse));
    };

    events.forEach((evt) =>
      window.addEventListener(evt, activateUniverse, { passive: true, once: true })
    );

    const scheduleIdle = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (win.requestIdleCallback) {
        idleId = win.requestIdleCallback(activateUniverse, { timeout: 2500 });
      } else {
        timeoutId = window.setTimeout(activateUniverse, 2200);
      }
    };

    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      window.addEventListener("load", scheduleIdle, { once: true });
    }

    return () => {
      cleanupListeners();
      window.removeEventListener("load", scheduleIdle);
      window.removeEventListener("pointermove", onFirstFinePointer);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId !== undefined && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <>
      <SmoothScrollProvider />
      {/* Lightweight zero-JS CSS aurora always present for instant first paint & mobile/fallback GPUs */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_75%_18%,rgba(8,145,178,0.11),transparent_65%),radial-gradient(ellipse_75%_55%_at_18%_82%,rgba(139,92,246,0.09),transparent_65%),radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.05),transparent_70%)]" />
      </div>
      {mountUniverse && <CosmicUniverseEngine />}
      {mountCursor && <GsapCursorAura />}
    </>
  );
}
