"use client";

import React, { useCallback, useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, RoundedBox, Edges } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { useTheme } from "next-themes";
import { WebGLErrorBoundary, useCanvasVisibility, useHydrated } from "@/components/ui/WebGLErrorBoundary";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

export type ArchSystemId =
  | "capitalens"
  | "add-esdd"
  | "observyze"
  | "pulseguard"
  | "subtrackhub";
export type ArchSpecCategory = "scaling" | "costOpt" | "monitoring" | "cicd";

export interface ArchNodeMeta {
  id: string;
  label: string;
  sublabel: string;
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  category: ArchSpecCategory;
  shape: "plate" | "ring" | "cylinder" | "prism" | "shield";
  telemetryNormal: string;
  telemetrySpike: string;
  spikeOnly?: boolean;
}

export interface ArchEdgeMeta {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  spikeOnly?: boolean;
}

export const ARCH_TOPOLOGIES: Record<
  ArchSystemId,
  { nodes: ArchNodeMeta[]; edges: ArchEdgeMeta[] }
> = {
  capitalens: {
    nodes: [
      {
        id: "cl-sso",
        label: "SAML 2.0 / OIDC Gate",
        sublabel: "RBAC · TOTP MFA · RSA/AES",
        position: [0, 2.25, 0],
        size: [2.35, 0.24, 1.35],
        color: "#10b981",
        category: "monitoring",
        shape: "shield",
        telemetryNormal: "0 high/crit CVEs · 151/151 tests",
        telemetrySpike: "Tenant isolation enforced under surge",
      },
      {
        id: "cl-redis",
        label: "Tenant Redis Mesh",
        sublabel: "Stampede Lock · Pub/Sub",
        position: [-1.35, 0.75, 0.15],
        size: [1.75, 0.34, 1.2],
        color: "#f59e0b",
        category: "scaling",
        shape: "cylinder",
        telemetryNormal: "Cross-instance cache invalidation",
        telemetrySpike: "Stampede lock prevents DB thundering herd",
      },
      {
        id: "cl-gemini",
        label: "SmartCapture Gemini AI",
        sublabel: "Prefix Cache · JSON Repair · RAG",
        position: [1.35, 0.75, 0.15],
        size: [1.85, 0.36, 1.2],
        color: "#a78bfa",
        category: "costOpt",
        shape: "prism",
        telemetryNormal: "Model tiering + Redis AI cache",
        telemetrySpike: "Prefix/context cache trims token cost",
      },
      {
        id: "cl-ghg",
        label: "ESG & GHG Scope 1–3",
        sublabel: "75+ Services · Socket.IO Live",
        position: [0, -0.75, 0],
        size: [2.35, 0.32, 1.3],
        color: "#22d3ee",
        category: "cicd",
        shape: "plate",
        telemetryNormal: "SFDR · BRSR · ISSB · AIMM engines",
        telemetrySpike: "Atomic thrice-daily KPI digest batches",
      },
      {
        id: "cl-kms",
        label: "MongoDB + AWS KMS",
        sublabel: "48+ Models · AES-256-GCM",
        position: [0, -2.2, 0],
        size: [2.4, 0.4, 1.4],
        color: "#38bdf8",
        category: "monitoring",
        shape: "cylinder",
        telemetryNormal: "Per-tenant envelope encryption + Atlas Vector",
        telemetrySpike: "Isolated KMS keys · Private S3 pre-signed",
      },
    ],
    edges: [
      { from: [-0.45, 2.08, 0], to: [-1.35, 0.96, 0.15], color: "#10b981" },
      { from: [0.45, 2.08, 0], to: [1.35, 0.96, 0.15], color: "#a78bfa" },
      { from: [-1.35, 0.54, 0.15], to: [-0.45, -0.55, 0], color: "#f59e0b" },
      { from: [1.35, 0.54, 0.15], to: [0.45, -0.55, 0], color: "#a78bfa" },
      { from: [0, -0.95, 0], to: [0, -1.96, 0], color: "#22d3ee" },
    ],
  },

  "add-esdd": {
    nodes: [
      {
        id: "add-pwa",
        label: "React 19 PWA + Drive",
        sublabel: "Socket.IO Live Progress",
        position: [0, 2.25, 0],
        size: [2.3, 0.28, 1.3],
        color: "#22d3ee",
        category: "cicd",
        shape: "ring",
        telemetryNormal: "100 docs uploaded/mapped in ~61s",
        telemetrySpike: "Cooperative pause/stop & IP-stripped export",
      },
      {
        id: "add-ocr",
        label: "GCP Vision & Translate",
        sublabel: "EN · HI · MR · KN + IndicXlit",
        position: [-1.35, 0.7, 0.15],
        size: [1.85, 0.34, 1.2],
        color: "#38bdf8",
        category: "costOpt",
        shape: "plate",
        telemetryNormal: "SHA-256 L1/L2 Redis cache · $0 EN path",
        telemetrySpike: "Batched OCR eliminates duplicate calls",
      },
      {
        id: "add-sem",
        label: "Redis Semaphores",
        sublabel: "Concurrency Gate + Adapter",
        position: [1.35, 0.7, 0.15],
        size: [1.75, 0.34, 1.2],
        color: "#f59e0b",
        category: "scaling",
        shape: "cylinder",
        telemetryNormal: "Multi-user fair GPU scheduling",
        telemetrySpike: "Queues 10x burst without OOM",
      },
      {
        id: "add-qwen",
        label: "FastAPI + Qwen 2.5 7B",
        sublabel: "RunPod GPU & GCP Cloud Run",
        position: [0, -0.8, 0],
        size: [2.35, 0.38, 1.35],
        color: "#a78bfa",
        category: "costOpt",
        shape: "prism",
        telemetryNormal: "$0.064 total GPU · ~$0.0006/doc",
        telemetrySpike: "Serverless GPU autoscaling active",
      },
      {
        id: "add-guard",
        label: "Bleed & Conflict Guard",
        sublabel: "CTO vs CTE · Per-Job Cost DB",
        position: [0, -2.2, 0],
        size: [2.35, 0.28, 1.35],
        color: "#10b981",
        category: "monitoring",
        shape: "shield",
        telemetryNormal: "Deep extraction ~73s · Zero facility bleed",
        telemetrySpike: "Corporate vs site permit audit locked",
      },
    ],
    edges: [
      { from: [-0.45, 2.05, 0], to: [-1.35, 0.92, 0.15], color: "#22d3ee" },
      { from: [0.45, 2.05, 0], to: [1.35, 0.92, 0.15], color: "#f59e0b" },
      { from: [-1.35, 0.48, 0.15], to: [-0.45, -0.58, 0], color: "#38bdf8" },
      { from: [1.35, 0.48, 0.15], to: [0.45, -0.58, 0], color: "#f59e0b" },
      { from: [0, -1.04, 0], to: [0, -2.02, 0], color: "#a78bfa" },
    ],
  },

  pulseguard: {
    nodes: [
      {
        id: "pg-sched",
        label: "ECS Scheduler",
        sublabel: "30s Cron Triggers",
        position: [0, 2.25, 0],
        size: [2.1, 0.28, 1.3],
        color: "#22d3ee",
        category: "cicd",
        shape: "ring",
        telemetryNormal: "500 checks / 30s tick",
        telemetrySpike: "5,000 checks queued smoothly",
      },
      {
        id: "pg-queue",
        label: "BullMQ + Redis",
        sublabel: "Back-Pressure Broker",
        position: [0, 0.85, 0],
        size: [2.2, 0.34, 1.35],
        color: "#f59e0b",
        category: "scaling",
        shape: "cylinder",
        telemetryNormal: "Queue lag: 4ms · depth 18",
        telemetrySpike: "Absorbing 10x burst · 0 drops",
      },
      {
        id: "pg-w1",
        label: "Fargate DNS Blade",
        sublabel: "Async UDP dns.resolve4",
        position: [-1.35, -0.65, 0.2],
        size: [1.55, 0.32, 1.15],
        color: "#38bdf8",
        category: "scaling",
        shape: "plate",
        telemetryNormal: "0 libuv lock contention",
        telemetrySpike: "100% non-blocking UDP I/O",
      },
      {
        id: "pg-w2",
        label: "Fargate TLS Blade",
        sublabel: "Raw Socket SNI Auditor",
        position: [1.35, -0.65, 0.2],
        size: [1.55, 0.32, 1.15],
        color: "#38bdf8",
        category: "monitoring",
        shape: "plate",
        telemetryNormal: "Z-score jitter filter active",
        telemetrySpike: "False-alert suppression ON",
      },
      {
        id: "pg-w3",
        label: "Spot Auto-Scale #3",
        sublabel: "70% Cheaper Fargate Spot",
        position: [-2.15, -0.65, -1.25],
        size: [1.3, 0.28, 0.95],
        color: "#10b981",
        category: "costOpt",
        shape: "plate",
        telemetryNormal: "Standby (0 cost)",
        telemetrySpike: "ACTIVE · Spot Blade Scaled",
        spikeOnly: true,
      },
      {
        id: "pg-w4",
        label: "Spot Auto-Scale #4",
        sublabel: "Queue-Depth Triggered",
        position: [2.15, -0.65, -1.25],
        size: [1.3, 0.28, 0.95],
        color: "#10b981",
        category: "costOpt",
        shape: "plate",
        telemetryNormal: "Standby (0 cost)",
        telemetrySpike: "ACTIVE · Spot Blade Scaled",
        spikeOnly: true,
      },
      {
        id: "pg-db",
        label: "TimescaleDB",
        sublabel: "Compressed Time-Series",
        position: [0, -2.15, 0],
        size: [2.4, 0.4, 1.4],
        color: "#10b981",
        category: "costOpt",
        shape: "cylinder",
        telemetryNormal: "7-day auto-compression",
        telemetrySpike: "Batched inserts · stable IOPS",
      },
    ],
    edges: [
      { from: [0, 2.05, 0], to: [0, 1.05, 0], color: "#22d3ee" },
      { from: [-0.45, 0.65, 0], to: [-1.35, -0.45, 0.2], color: "#f59e0b" },
      { from: [0.45, 0.65, 0], to: [1.35, -0.45, 0.2], color: "#f59e0b" },
      { from: [-0.65, 0.65, -0.2], to: [-2.15, -0.45, -1.25], color: "#10b981", spikeOnly: true },
      { from: [0.65, 0.65, -0.2], to: [2.15, -0.45, -1.25], color: "#10b981", spikeOnly: true },
      { from: [-1.35, -0.85, 0.2], to: [-0.45, -1.9, 0], color: "#38bdf8" },
      { from: [1.35, -0.85, 0.2], to: [0.45, -1.9, 0], color: "#38bdf8" },
      { from: [-2.15, -0.85, -1.25], to: [-0.7, -1.9, -0.2], color: "#10b981", spikeOnly: true },
      { from: [2.15, -0.85, -1.25], to: [0.7, -1.9, -0.2], color: "#10b981", spikeOnly: true },
    ],
  },

  observyze: {
    nodes: [
      {
        id: "ob-sdk",
        label: "Native Auto-SDK",
        sublabel: "<1ms Span Instrumentation",
        position: [0, 2.25, 0],
        size: [2.15, 0.28, 1.3],
        color: "#f59e0b",
        category: "scaling",
        shape: "ring",
        telemetryNormal: "0.4ms p50 local capture",
        telemetrySpike: "10x spans buffered non-blocking",
      },
      {
        id: "ob-pii",
        label: "Zero-Trust PII Shield",
        sublabel: "In-Memory Scrub · Direct Bypass",
        position: [0, 0.85, 0],
        size: [2.5, 0.2, 1.5],
        color: "#10b981",
        category: "monitoring",
        shape: "shield",
        telemetryNormal: "100% PII scrubbed pre-egress",
        telemetrySpike: "GDPR boundary intact at 10x",
      },
      {
        id: "ob-buf",
        label: "Async Trace Buffer",
        sublabel: "Decoupled Write Pipeline",
        position: [-1.15, -0.65, 0.15],
        size: [1.75, 0.34, 1.2],
        color: "#22d3ee",
        category: "scaling",
        shape: "cylinder",
        telemetryNormal: "2M+ traces/month batched",
        telemetrySpike: "Back-pressure queue absorbing surge",
      },
      {
        id: "ob-nli",
        label: "Local NLI Filter",
        sublabel: "Zero-LLM Deterministic Checks",
        position: [1.35, -0.65, 0.15],
        size: [1.65, 0.34, 1.15],
        color: "#38bdf8",
        category: "costOpt",
        shape: "plate",
        telemetryNormal: "85% resolved at $0 API cost",
        telemetrySpike: "Prevents frontier LLM bill shock",
      },
      {
        id: "ob-eval",
        label: "4-Layer Eval Prism",
        sublabel: "Entailed / Neutral / Contradicted",
        position: [0, -2.15, 0],
        size: [2.2, 0.4, 1.35],
        color: "#a78bfa",
        category: "monitoring",
        shape: "prism",
        telemetryNormal: "70% faster debugging cycles",
        telemetrySpike: "Circuit breaker armed on drift",
      },
    ],
    edges: [
      { from: [0, 2.05, 0], to: [0, 1.0, 0], color: "#f59e0b" },
      { from: [-0.4, 0.72, 0], to: [-1.15, -0.45, 0.15], color: "#10b981" },
      { from: [0.4, 0.72, 0], to: [1.35, -0.45, 0.15], color: "#10b981" },
      { from: [-1.15, -0.85, 0.15], to: [-0.35, -1.9, 0], color: "#22d3ee" },
      { from: [1.35, -0.85, 0.15], to: [0.35, -1.9, 0], color: "#a78bfa" },
    ],
  },

  subtrackhub: {
    nodes: [
      {
        id: "st-aws",
        label: "AWS Cost Explorer",
        sublabel: "EC2 · RDS · EBS Metrics",
        position: [-1.65, 2.15, 0.1],
        size: [1.45, 0.32, 1.05],
        color: "#f59e0b",
        category: "scaling",
        shape: "plate",
        telemetryNormal: "Cached hourly snapshots",
        telemetrySpike: "Rate-paced via BullMQ",
      },
      {
        id: "st-gcp",
        label: "Azure ARM & GCP",
        sublabel: "Multi-Cloud Billing JSON",
        position: [1.65, 2.15, 0.1],
        size: [1.45, 0.32, 1.05],
        color: "#38bdf8",
        category: "scaling",
        shape: "plate",
        telemetryNormal: "Unified schema normalizer",
        telemetrySpike: "Parallel sweep workers",
      },
      {
        id: "st-cron",
        label: "BullMQ Compactor",
        sublabel: "14-Day → Compact Context",
        position: [0, 0.65, 0],
        size: [2.25, 0.34, 1.35],
        color: "#a78bfa",
        category: "costOpt",
        shape: "cylinder",
        telemetryNormal: "Minimizes LLM token load",
        telemetrySpike: "Zero duplicate AWS API fees",
      },
      {
        id: "st-llm",
        label: "Gemini FinOps Core",
        sublabel: "Key-Rotated Synthesizer",
        position: [0, -0.85, 0],
        size: [2.15, 0.36, 1.3],
        color: "#10b981",
        category: "monitoring",
        shape: "prism",
        telemetryNormal: "Avg -35% cloud spend cut",
        telemetrySpike: "Fallback key rotator active",
      },
      {
        id: "st-ui",
        label: "FinOps Action Portal",
        sublabel: "Safe Rollback Cleanups",
        position: [0, -2.2, 0],
        size: [2.3, 0.3, 1.35],
        color: "#22d3ee",
        category: "cicd",
        shape: "plate",
        telemetryNormal: "CDK-versioned guardrails",
        telemetrySpike: "Human-approved rollbacks",
      },
    ],
    edges: [
      { from: [-1.65, 1.95, 0.1], to: [-0.45, 0.85, 0], color: "#f59e0b" },
      { from: [1.65, 1.95, 0.1], to: [0.45, 0.85, 0], color: "#38bdf8" },
      { from: [0, 0.45, 0], to: [0, -0.62, 0], color: "#a78bfa" },
      { from: [0, -1.08, 0], to: [0, -2.02, 0], color: "#10b981" },
    ],
  },
};

// ============================================================================
// Animated Fiber-Optic Conduit + Travelling HDR Packets
// ============================================================================
function FiberConduit({
  edge,
  spikeMode,
  isDark,
}: {
  edge: ArchEdgeMeta;
  spikeMode: boolean;
  isDark: boolean;
}) {
  const packetsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const packetCount = 4;

  const { curve, tubeGeo } = useMemo(() => {
    const start = new THREE.Vector3(...edge.from);
    const end = new THREE.Vector3(...edge.to);
    const mid1 = new THREE.Vector3(
      THREE.MathUtils.lerp(start.x, end.x, 0.25),
      THREE.MathUtils.lerp(start.y, end.y, 0.42),
      THREE.MathUtils.lerp(start.z, end.z, 0.25)
    );
    const mid2 = new THREE.Vector3(
      THREE.MathUtils.lerp(start.x, end.x, 0.75),
      THREE.MathUtils.lerp(start.y, end.y, 0.62),
      THREE.MathUtils.lerp(start.z, end.z, 0.75)
    );
    const c = new THREE.CatmullRomCurve3([start, mid1, mid2, end]);
    const g = new THREE.TubeGeometry(c, 28, 0.018, 8, false);
    return { curve: c, tubeGeo: g };
  }, [edge.from, edge.to]);

  useEffect(() => {
    return () => tubeGeo.dispose();
  }, [tubeGeo]);

  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!packetsRef.current) return;
    const speed = spikeMode ? 0.92 : 0.34;
    elapsedRef.current += Math.min(delta, 0.05) * speed;
    const t = elapsedRef.current;
    for (let i = 0; i < packetCount; i++) {
      const u = (t + i / packetCount) % 1;
      const pt = curve.getPointAt(u);
      dummy.position.copy(pt);
      dummy.scale.setScalar(spikeMode ? 1.25 : 0.95);
      dummy.updateMatrix();
      packetsRef.current.setMatrixAt(i, dummy.matrix);
    }
    packetsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial
          color={edge.color}
          transparent
          opacity={isDark ? 0.28 : 0.35}
        />
      </mesh>
      <instancedMesh ref={packetsRef} args={[undefined, undefined, packetCount]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshBasicMaterial color={edge.color} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

// ============================================================================
// Interactive 3D Glass Compute Tier Node
// ============================================================================
function GlassComputeNode({
  node,
  selected,
  spikeMode,
  isDark,
  onProjectLabel,
  onSelect,
}: {
  node: ArchNodeMeta;
  selected: boolean;
  spikeMode: boolean;
  isDark: boolean;
  onProjectLabel: (id: string, x: number, y: number, opacity: number) => void;
  onSelect: (node: ArchNodeMeta) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const accentSpinRef = useRef<THREE.Mesh>(null);
  const anchorVecRef = useRef(new THREE.Vector3());
  const [hovered, setHovered] = useState(false);

  const visible = !node.spikeOnly || spikeMode;
  const elapsedRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    if (!groupRef.current) return;

    const targetScale = visible ? (selected || hovered ? 1.07 : 1.0) : 0.001;
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 7, dt);
    groupRef.current.scale.setScalar(s);
    groupRef.current.visible = visible || s > 0.015;

    const floatY = Math.sin(t * 1.4 + node.position[0] + node.position[1]) * 0.045;
    const liftY = selected ? 0.12 : hovered ? 0.06 : 0;
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      node.position[1] + floatY + liftY,
      6,
      dt
    );

    if (accentSpinRef.current) {
      accentSpinRef.current.rotation.y += dt * (spikeMode ? 1.8 : 0.6);
      accentSpinRef.current.rotation.z += dt * 0.3;
    }

    // Project 3D anchor directly to DOM overlay (avoids React 19 nested createRoot unmount race in drei <Html>)
    if (!visible && s <= 0.02) {
      onProjectLabel(node.id, 0, 0, 0);
    } else {
      groupRef.current.updateWorldMatrix(true, false);
      const v = anchorVecRef.current;
      v.set(0, 0.02, node.size[2] / 2 + 0.08);
      groupRef.current.localToWorld(v);
      v.project(state.camera);

      if (v.z > 1) {
        onProjectLabel(node.id, 0, 0, 0);
      } else {
        const x = (v.x * 0.5 + 0.5) * state.size.width;
        const y = (-v.y * 0.5 + 0.5) * state.size.height;
        onProjectLabel(node.id, x, y, visible ? 1 : Math.max(0, Math.min(1, s)));
      }
    }
  });

  // Sleek obsidian-titanium wafer glass in both modes (color lives in crisp neon edges + glow, never muddy brown blocks)
  const waferHeight = Math.min(node.size[1], 0.2);
  const bodyColor = isDark ? "#090d16" : "#111827";
  const emissiveBoost = selected ? 1.25 : hovered ? 0.9 : isDark ? 0.55 : 0.48;

  return (
    <group
      ref={groupRef}
      position={node.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Sleek bevelled obsidian-titanium compute wafer with luminous perimeter edge trim */}
      <RoundedBox args={[node.size[0], waferHeight, node.size[2]]} radius={0.055} smoothness={4}>
        <meshPhysicalMaterial
          color={bodyColor}
          roughness={0.14}
          metalness={0.78}
          clearcoat={1}
          clearcoatRoughness={0.08}
          reflectivity={0.95}
          transparent
          opacity={0.9}
          emissive={node.color}
          emissiveIntensity={selected ? 0.2 : hovered ? 0.12 : 0.04}
        />
        <Edges
          scale={1.005}
          threshold={18}
          color={node.color}
        />
      </RoundedBox>

      {/* Luminous architectural top rim ring */}
      <mesh position={[0, waferHeight / 2 + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[Math.min(node.size[0], node.size[2]) * 0.3, Math.min(node.size[0], node.size[2]) * 0.35, 32]} />
        <meshBasicMaterial
          color={node.color}
          toneMapped={false}
          transparent
          opacity={Math.min(1, emissiveBoost)}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Shape-specific 3D holographic ornament */}
      {node.shape === "ring" && (
        <mesh ref={accentSpinRef} position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.018, 12, 48]} />
          <meshBasicMaterial color={node.color} toneMapped={false} />
        </mesh>
      )}
      {node.shape === "prism" && (
        <mesh ref={accentSpinRef} position={[0, 0.28, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color={node.color}
            emissive={node.color}
            emissiveIntensity={1.2}
            toneMapped={false}
            wireframe
          />
        </mesh>
      )}
      {node.shape === "shield" && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[node.size[0] + 0.14, 0.025, node.size[2] + 0.14]} />
          <meshBasicMaterial color={node.color} toneMapped={false} transparent opacity={0.45} />
        </mesh>
      )}
    </group>
  );
}

// ============================================================================
// Main 3D Architecture Scene
// ============================================================================
function HolographicDiorama({
  systemId,
  selectedNodeId,
  spikeMode,
  isDark,
  onProjectLabel,
  onSelectNode,
}: {
  systemId: ArchSystemId;
  selectedNodeId: string | null;
  spikeMode: boolean;
  isDark: boolean;
  onProjectLabel: (id: string, x: number, y: number, opacity: number) => void;
  onSelectNode: (node: ArchNodeMeta) => void;
}) {
  const topology = ARCH_TOPOLOGIES[systemId];
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    elapsedRef.current += Math.min(delta, 0.05);
    const targetY = Math.sin(elapsedRef.current * 0.25) * 0.12 + state.pointer.x * 0.18;
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetY, 3, delta);
  });

  return (
    <>
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.6} position={[0, 6, 4]} scale={[10, 2, 1]} color="#22d3ee" />
        <Lightformer form="ring" intensity={1.8} position={[-5, 2, -3]} scale={4} color="#a78bfa" />
        <Lightformer form="rect" intensity={2.0} position={[5, -4, 3]} scale={[6, 2, 1]} color="#10b981" />
      </Environment>

      <fog attach="fog" args={[isDark ? "#06080f" : "#eff4fa", 8.5, 16.5]} />
      <ambientLight intensity={isDark ? 0.5 : 0.85} />
      <directionalLight position={[4, 6, 5]} intensity={1.5} />

      <group ref={groupRef} rotation={[0.16, -0.22, 0]} position={[0, -0.1, 0]}>
        {/* Subtle holographic horizon platform grid that dissolves cleanly into fog */}
        <gridHelper
          args={[11, 22, isDark ? "#155e75" : "#cbd5e1", isDark ? "#0f172a" : "#e2e8f0"]}
          position={[0, -2.85, 0]}
        />

        {/* Nodes */}
        {topology.nodes.map((node) => (
          <GlassComputeNode
            key={node.id}
            node={node}
            selected={selectedNodeId === node.id}
            spikeMode={spikeMode}
            isDark={isDark}
            onProjectLabel={onProjectLabel}
            onSelect={onSelectNode}
          />
        ))}

        {/* Fiber-optic pipes & flowing data packets */}
        {topology.edges
          .filter((e) => !e.spikeOnly || spikeMode)
          .map((edge, idx) => (
            <FiberConduit
              key={`${systemId}-edge-${idx}`}
              edge={edge}
              spikeMode={spikeMode}
              isDark={isDark}
            />
          ))}
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 1.7}
      />

      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={isDark ? 0.9 : 4.0}
          luminanceSmoothing={0.25}
          intensity={isDark ? 0.7 : 0}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

export default function ArchitectureScene3D({
  systemId,
  selectedNodeId,
  spikeMode,
  onSelectNode,
  fallback,
}: {
  systemId: ArchSystemId;
  selectedNodeId: string | null;
  spikeMode: boolean;
  onSelectNode: (node: ArchNodeMeta) => void;
  fallback: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const mounted = useHydrated();
  const paused = useUniverseMotionPaused();
  const { containerRef, inView, reducedMotion } = useCanvasVisibility("150px");
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const handleProjectLabel = useCallback(
    (id: string, x: number, y: number, opacity: number) => {
      const el = labelRefs.current[id];
      if (!el) return;
      if (opacity <= 0.001) {
        el.style.opacity = "0";
        return;
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = String(opacity);
    },
    []
  );

  const isDark = mounted ? resolvedTheme !== "light" : true;
  const topology = ARCH_TOPOLOGIES[systemId];

  return (
    <div ref={containerRef} className="w-full h-[460px] sm:h-[520px] relative cursor-grab active:cursor-grabbing">
      <WebGLErrorBoundary fallback={fallback}>
        {reducedMotion ? (
          fallback
        ) : (
          <>
            <Canvas
              camera={{ position: [0, 0.5, 9.2], fov: 42 }}
              dpr={[1, 1.75]}
              frameloop={inView && !paused ? "always" : "demand"}
              gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            >
              <HolographicDiorama
                systemId={systemId}
                selectedNodeId={selectedNodeId}
                spikeMode={spikeMode}
                isDark={isDark}
                onProjectLabel={handleProjectLabel}
                onSelectNode={onSelectNode}
              />
            </Canvas>

            {/* Screen-space projected crisp floating node labels (zero nested React roots) */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
              {topology.nodes.map((node) => {
                const selected = selectedNodeId === node.id;
                const visible = !node.spikeOnly || spikeMode;
                return (
                  <div
                    key={`${systemId}-${node.id}`}
                    ref={(el) => {
                      labelRefs.current[node.id] = el;
                    }}
                    style={{ opacity: 0, willChange: "transform, opacity" }}
                    className="absolute top-0 left-0"
                  >
                    <div
                      className={`px-2.5 py-1 rounded-lg border backdrop-blur-md whitespace-nowrap text-center transition-colors select-none shadow-lg ${
                        !visible
                          ? "hidden"
                          : selected
                          ? "bg-zinc-950/95 border-cyan-400/80 text-white shadow-cyan-500/20 scale-105"
                          : isDark
                          ? "bg-[#090B12]/90 border-white/15 text-zinc-100"
                          : "bg-white/95 border-slate-900/15 text-zinc-900"
                      }`}
                    >
                      <div className="font-mono text-[10px] font-semibold tracking-tight leading-tight">
                        {node.label}
                      </div>
                      <div className="font-mono text-[8px] text-zinc-500 dark:text-zinc-400 leading-tight mt-0.5">
                        {node.sublabel}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </WebGLErrorBoundary>
    </div>
  );
}
