"use client";

import React, { useCallback, useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, RoundedBox, Edges } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { useTheme } from "next-themes";
import { WebGLErrorBoundary, useCanvasVisibility, useHydrated } from "@/components/ui/WebGLErrorBoundary";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

import {
  ARCH_TOPOLOGIES,
  type ArchEdgeMeta,
  type ArchNodeMeta,
  type ArchSpecCategory,
  type ArchSystemId,
} from "@/components/3d/architecture-data";

export {
  ARCH_TOPOLOGIES,
  type ArchEdgeMeta,
  type ArchNodeMeta,
  type ArchSpecCategory,
  type ArchSystemId,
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
    <div ref={containerRef} className="w-full h-[460px] sm:h-[520px] relative overflow-hidden cursor-grab active:cursor-grabbing">
      <WebGLErrorBoundary fallback={fallback}>
        {reducedMotion ? (
          fallback
        ) : (
          <>
            <Canvas
              camera={{ position: [0, 0.5, 9.2], fov: 42 }}
              dpr={[1, 1.75]}
              resize={{ offsetSize: true }}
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
