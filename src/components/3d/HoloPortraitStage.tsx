"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { universeScrollState, useUniverseMotionPaused } from "@/lib/universe-motion";

interface CornerShard {
  id: string;
  label: string;
  accent: string;
  /** Offset when hovering separated at scroll = 0 (px) */
  restOffset: [number, number];
  /** Anchor corner class */
  cornerClass: string;
  borderClass: string;
}

const FLOATING_SHARDS: CornerShard[] = [
  {
    id: "aws",
    label: "AWS · CLOUD",
    accent: "#22d3ee",
    restOffset: [-26, -24],
    cornerClass: "-top-3 -left-3",
    borderClass: "border-t-2 border-l-2 border-cyan-400 rounded-tl-xl",
  },
  {
    id: "ai",
    label: "AI · LLM",
    accent: "#a78bfa",
    restOffset: [26, -24],
    cornerClass: "-top-3 -right-3",
    borderClass: "border-t-2 border-r-2 border-violet-400 rounded-tr-xl",
  },
  {
    id: "kms",
    label: "KMS · ZERO-TRUST",
    accent: "#10b981",
    restOffset: [-26, 24],
    cornerClass: "-bottom-3 -left-3",
    borderClass: "border-b-2 border-l-2 border-emerald-400 rounded-bl-xl",
  },
  {
    id: "edge",
    label: "NODE · EDGE",
    accent: "#38bdf8",
    restOffset: [26, 24],
    cornerClass: "-bottom-3 -right-3",
    borderClass: "border-b-2 border-r-2 border-sky-400 rounded-br-xl",
  },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Native-Retina 2K 3D Perspective Hologram Stage with pedagogiaparma.it-style
 * Scroll-Scrubbed 4-Shard Assembly + Portal Aperture Zoom!
 *
 * Reads `universeScrollState.heroPortalProgress` at 60fps directly on the compositor:
 *  - 0.00 -> 0.44: 4 sleek floating holographic corner shards lock magnetically onto the portrait frame
 *  - 0.44 -> 0.85: Portrait pivots in 3D perspective & scales forward as the luminous portal aperture opens
 *  - 0.85 -> 1.00: Smooth portal dive handoff into Section 01 (Engineering Dossier)
 */
export default function HoloPortraitStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const ringOuterRef = useRef<SVGSVGElement>(null);
  const shardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [photoSource, setPhotoSource] = useState<"holo" | "original">("holo");
  const paused = useUniverseMotionPaused();
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!stage || !card) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let hovering = false;
    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let smoothPortal = 0;

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      targetY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      hovering = true;
    };

    const onLeave = () => {
      hovering = false;
      targetX = 0;
      targetY = 0;
    };

    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave, { passive: true });

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (pausedRef.current) {
        card.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
        shardRefs.current.forEach((el) => {
          if (el) el.style.transform = "translate3d(0px, 0px, 34px)";
        });
        return;
      }

      elapsed += dt;
      const damp = 1 - Math.exp(-8.5 * dt);
      smoothPortal += (universeScrollState.heroPortalProgress - smoothPortal) * damp;

      // Phase 1 (0..0.44): 4 shards lock magnetically onto the 4 portrait corners
      const lockT = smoothstep(0.02, 0.44, smoothPortal);
      // Phase 2 (0.42..0.92): 3D pivot & camera portal zoom dive
      const diveT = smoothstep(0.42, 0.94, smoothPortal);

      const idleX = hovering ? targetX : Math.sin(elapsed * 0.72) * 0.22;
      const idleY = hovering ? targetY : Math.cos(elapsed * 0.56) * 0.14;
      curX += (idleX - curX) * damp;
      curY += (idleY - curY) * damp;

      const rotY = curX * 11.5 * (1 - diveT * 0.5) - diveT * 16.0;
      const rotX = -curY * 9.0 * (1 - diveT * 0.5) + diveT * 6.0;
      const scale = 1 + lockT * 0.04 + diveT * 0.24;
      const shiftX = -diveT * 42;

      card.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0px, ${(diveT * 50).toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      // Animate the 4 floating glass-carbon shards locking into the frame corners
      FLOATING_SHARDS.forEach((sh, i) => {
        const el = shardRefs.current[i];
        if (!el) return;
        const bob = Math.sin(elapsed * 1.6 + i * 1.5) * 4.5 * (1 - lockT);
        const ox = sh.restOffset[0] * (1 - lockT);
        const oy = sh.restOffset[1] * (1 - lockT) + bob;
        const z = 44 - lockT * 18;
        el.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, ${z.toFixed(1)}px)`;
      });

      if (glare) {
        const gx = 50 + curX * 36;
        const gy = 45 + curY * 36;
        glare.style.background = `radial-gradient(280px circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(34,211,238,${(0.18 + lockT * 0.1).toFixed(2)}), rgba(167,139,250,0.08) 44%, transparent 72%)`;
      }

      if (scanLineRef.current) {
        const scanPct = ((elapsed * 22 + smoothPortal * 140) % 120) - 10;
        scanLineRef.current.style.top = `${scanPct.toFixed(1)}%`;
        scanLineRef.current.style.opacity = `${(0.18 + lockT * 0.55).toFixed(2)}`;
      }

      if (ringOuterRef.current) {
        const ringScale = 1.06 - lockT * 0.1 + diveT * 0.55;
        ringOuterRef.current.style.transform = `translateZ(-28px) rotate(${(elapsed * 16 + smoothPortal * 160).toFixed(1)}deg) scale(${ringScale.toFixed(3)})`;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full h-full min-h-[300px] sm:min-h-[330px] flex items-center justify-center p-4 sm:p-5 select-none"
      style={{ perspective: "1200px" }}
    >
      {/* Ambient Deep-Space Glow Behind Monolith */}
      <div
        className="pointer-events-none absolute w-64 h-64 rounded-full bg-gradient-to-tr from-cyan-500/25 via-violet-500/20 to-emerald-500/20 blur-3xl"
        aria-hidden="true"
      />

      {/* 3D Preserve-3D Multi-Plane Holographic Monolith */}
      <div
        ref={cardRef}
        className="relative w-full max-w-[248px] sm:max-w-[272px] aspect-[3/4] will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* PLANE -1: Rotating Precision Aerospace Astrolabe SVG Ring */}
        <svg
          ref={ringOuterRef}
          viewBox="0 0 360 360"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-11 w-[calc(100%+88px)] h-[calc(100%+88px)] opacity-75"
          style={{ transform: "translateZ(-28px)" }}
        >
          <circle
            cx="180"
            cy="180"
            r="168"
            stroke="url(#holoRingGrad2)"
            strokeWidth="1.25"
            strokeDasharray="10 10 2 10"
          />
          <circle
            cx="180"
            cy="180"
            r="148"
            stroke="rgba(167,139,250,0.4)"
            strokeWidth="1"
            strokeDasharray="30 14"
          />
          <defs>
            <linearGradient id="holoRingGrad2" x1="0" y1="0" x2="360" y2="360">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
        </svg>

        {/* PLANE 0: 100% Native-Retina 2K Sharp Portrait (zero mipmap blur!) */}
        <div
          className="relative w-full h-full rounded-2xl overflow-hidden bg-[#05070d] border border-cyan-400/40 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),0_0_40px_rgba(34,211,238,0.18)]"
          style={{ transform: "translateZ(0px)" }}
        >
          <Image
            src={photoSource === "holo" ? "/rahul-3d-holo-hd.webp" : "/rahul-hd.webp"}
            alt="Rahul Singh Shekhawat"
            width={768}
            height={1024}
            sizes="(max-width: 640px) 248px, 272px"
            className="w-full h-full object-cover object-top"
          />

          {/* Subtle holographic laser sweep beam driven by scroll */}
          <div
            ref={scanLineRef}
            className="pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent"
            aria-hidden="true"
          />

          {/* Subtle bottom gradient for contrast */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#05070d]/80 via-[#05070d]/20 to-transparent"
            aria-hidden="true"
          />

          {/* Cursor-Tracked Optical Specular Glare */}
          <div
            ref={glareRef}
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            aria-hidden="true"
          />
        </div>

        {/* PLANE +1: 4 Scroll-Locking Holographic Architectural Shards (pedagogiaparma.it assembly!) */}
        {FLOATING_SHARDS.map((sh, idx) => (
          <div
            key={sh.id}
            ref={(el) => {
              shardRefs.current[idx] = el;
            }}
            aria-hidden="true"
            className={`pointer-events-none absolute ${sh.cornerClass} w-8 h-8 ${sh.borderClass} bg-black/45 backdrop-blur-sm shadow-[0_0_18px_rgba(34,211,238,0.22)] will-change-transform`}
            style={{ transform: "translate3d(0px, 0px, 34px)" }}
          >
            <span
              className="hidden sm:block absolute -top-4 left-0 font-mono text-[8px] tracking-widest whitespace-nowrap opacity-80"
              style={{ color: sh.accent }}
            >
              {sh.label}
            </span>
          </div>
        ))}

        {/* PLANE +2: Source HD Toggle Chip */}
        <div
          className="absolute right-2.5 bottom-2.5 flex items-center p-0.5 rounded-full bg-[#070A12]/90 backdrop-blur-md border border-white/15 shadow-lg font-mono text-[9px]"
          style={{ transform: "translateZ(46px)" }}
        >
          <button
            type="button"
            onClick={() => setPhotoSource("holo")}
            className={`px-2 py-0.5 rounded-full transition-colors ${
              photoSource === "holo"
                ? "bg-cyan-400 text-zinc-950 font-semibold"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            3D Rim
          </button>
          <button
            type="button"
            onClick={() => setPhotoSource("original")}
            className={`px-2 py-0.5 rounded-full transition-colors ${
              photoSource === "original"
                ? "bg-white text-zinc-950 font-semibold"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            Original HD
          </button>
        </div>
      </div>
    </div>
  );
}
