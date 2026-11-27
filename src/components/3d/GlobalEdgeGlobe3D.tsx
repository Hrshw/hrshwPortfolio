"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "next-themes";
import { WebGLErrorBoundary, useCanvasVisibility, useHydrated } from "@/components/ui/WebGLErrorBoundary";

const GLOBE_RADIUS = 1.65;

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const HUB_MUMBAI = { name: "ap-south-1", lat: 19.076, lng: 72.8777 };

const GLOBAL_TARGETS = [
  { name: "us-east-1", lat: 39.0438, lng: -77.4874, color: "#22d3ee" },
  { name: "eu-central-1", lat: 50.1109, lng: 8.6821, color: "#38bdf8" },
  { name: "ap-southeast-1", lat: 1.3521, lng: 103.8198, color: "#10b981" },
  { name: "ap-northeast-1", lat: 35.6762, lng: 139.6503, color: "#a78bfa" },
  { name: "us-west-2", lat: 45.5152, lng: -122.6784, color: "#22d3ee" },
];

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = pow(1.0 - clamp(dot(vNormal, vViewDir), 0.0, 1.0), 3.2);
    gl_FragColor = vec4(uColor, rim * uIntensity);
  }
`;

function EdgeArc({
  origin,
  dest,
  color,
  phaseOffset,
}: {
  origin: THREE.Vector3;
  dest: THREE.Vector3;
  color: string;
  phaseOffset: number;
}) {
  const packetRef = useRef<THREE.Mesh>(null);

  const { curve, tubeGeo } = useMemo(() => {
    const mid = origin.clone().add(dest).multiplyScalar(0.5);
    const dist = origin.distanceTo(dest);
    mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.35 + dist * 0.24);
    const c = new THREE.QuadraticBezierCurve3(origin, mid, dest);
    const g = new THREE.TubeGeometry(c, 44, 0.013, 6, false);
    return { curve: c, tubeGeo: g };
  }, [origin, dest]);

  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);

  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!packetRef.current) return;
    elapsedRef.current += Math.min(delta, 0.05);
    const u = (elapsedRef.current * 0.38 + phaseOffset) % 1;
    packetRef.current.position.copy(curve.getPointAt(u));
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial color={color} transparent opacity={0.55} />
      </mesh>
      <mesh ref={packetRef}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={dest}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function EdgeGlobeMesh({ isDark }: { isDark: boolean }) {
  const globeGroupRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const atmoShaderRef = useRef<THREE.ShaderMaterial>(null);

  // Fibonacci surface dots
  const dotPositions = useMemo(() => {
    const count = 1100;
    const arr = new Float32Array(count * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const rad = GLOBE_RADIUS * 1.006;
      arr[i * 3] = Math.cos(theta) * r * rad;
      arr[i * 3 + 1] = y * rad;
      arr[i * 3 + 2] = Math.sin(theta) * r * rad;
    }
    return arr;
  }, []);

  const originVec = useMemo(
    () => latLngToVec3(HUB_MUMBAI.lat, HUB_MUMBAI.lng, GLOBE_RADIUS * 1.015),
    []
  );

  const targets = useMemo(
    () =>
      GLOBAL_TARGETS.map((t, idx) => ({
        ...t,
        vec: latLngToVec3(t.lat, t.lng, GLOBE_RADIUS * 1.015),
        phase: idx * 0.19,
      })),
    []
  );

  const atmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#22d3ee") },
      uIntensity: { value: 0.75 },
    }),
    []
  );

  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    if (globeGroupRef.current) {
      globeGroupRef.current.rotation.y += dt * 0.16;
    }
    if (pulseRingRef.current) {
      const p = (elapsedRef.current * 0.9) % 1;
      const s = 1 + p * 2.4;
      pulseRingRef.current.scale.setScalar(s);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.85;
    }
    if (atmoShaderRef.current) {
      atmoShaderRef.current.uniforms.uIntensity.value = isDark ? 0.72 : 0.38;
    }
  });

  // Align initial rotation so Mumbai faces viewer nicely
  return (
    <group ref={globeGroupRef} rotation={[0.25, -2.15, 0.08]}>
      {/* Deep Obsidian / Ocean-Slate Core Sphere (high contrast in both Light & Dark modes) */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
        <meshStandardMaterial
          color={isDark ? "#080b12" : "#0f172a"}
          roughness={0.55}
          metalness={isDark ? 0.45 : 0.35}
        />
      </mesh>

      {/* Latitude / Longitude Subtle Wireframe */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 1.003, 24, 16]} />
        <meshBasicMaterial
          color={isDark ? "#1e293b" : "#94a3b8"}
          wireframe
          transparent
          opacity={isDark ? 0.25 : 0.22}
        />
      </mesh>

      {/* Surface Fibonacci Dots */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dotPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={isDark ? "#67e8f9" : "#0891b2"}
          size={0.028}
          transparent
          opacity={isDark ? 0.72 : 0.65}
          sizeAttenuation
        />
      </points>

      {/* Fresnel Atmosphere Rim */}
      <mesh scale={1.12}>
        <sphereGeometry args={[GLOBE_RADIUS, 40, 40]} />
        <shaderMaterial
          ref={atmoShaderRef}
          uniforms={atmoUniforms}
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Mumbai Origin Beacon + Expanding Pulse Ring */}
      <mesh position={originVec}>
        <sphereGeometry args={[0.068, 16, 16]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      <mesh
        ref={pulseRingRef}
        position={originVec}
        quaternion={new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          originVec.clone().normalize()
        )}
      >
        <ringGeometry args={[0.07, 0.1, 24]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Great-Circle Data Arcs to Global AWS Regions */}
      {targets.map((t) => (
        <EdgeArc
          key={t.name}
          origin={originVec}
          dest={t.vec}
          color={t.color}
          phaseOffset={t.phase}
        />
      ))}
    </group>
  );
}

function GlobeFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-36 h-36 rounded-full border border-cyan-500/30 bg-gradient-to-br from-cyan-500/15 to-emerald-500/10 flex items-center justify-center font-mono text-[10px] text-cyan-400">
        ap-south-1 → Global
      </div>
    </div>
  );
}

export default function GlobalEdgeGlobe3D() {
  const { resolvedTheme } = useTheme();
  const mounted = useHydrated();
  const { containerRef, inView, reducedMotion } = useCanvasVisibility("120px");

  const isDark = mounted ? resolvedTheme !== "light" : true;

  return (
    <div
      ref={containerRef}
      className="w-full h-[240px] sm:h-[260px] relative cursor-grab active:cursor-grabbing"
      title="Drag to spin global AWS edge topology"
    >
      <WebGLErrorBoundary fallback={<GlobeFallback />}>
        {reducedMotion ? (
          <GlobeFallback />
        ) : (
          <Canvas
            camera={{ position: [0, 0.25, 4.35], fov: 44 }}
            dpr={[1, 1.75]}
            frameloop={inView ? "always" : "demand"}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <ambientLight intensity={isDark ? 0.55 : 0.9} />
            <directionalLight position={[4, 4, 5]} intensity={1.4} />
            <EdgeGlobeMesh isDark={isDark} />
            <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.06} />
          </Canvas>
        )}
      </WebGLErrorBoundary>
    </div>
  );
}
