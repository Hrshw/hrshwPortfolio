"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "next-themes";
import {
  WebGLErrorBoundary,
  useCanvasVisibility,
  useHydrated,
} from "@/components/ui/WebGLErrorBoundary";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

const GLOBE_RADIUS = 1.62;

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Crisp polygon land mask (lat/lng simplified continent contours) so the 3D globe
// renders recognizable illuminated continents (India, Asia, Europe, Africa, Americas, Australia)
type Poly = [number, number][]; // [lng, lat]

const CONTINENT_POLYGONS: { name: string; isIndia?: boolean; poly: Poly }[] = [
  // India & South Asia (highlighted emerald-cyan)
  {
    name: "india",
    isIndia: true,
    poly: [
      [68, 24], [73, 35], [79, 34], [88, 28], [95, 28], [93, 22], [87, 21],
      [81, 15], [77, 8], [73, 15], [69, 21],
    ],
  },
  // Asia (mainland + SE Asia + Japan)
  {
    name: "asia",
    poly: [
      [36, 41], [60, 56], [85, 68], [125, 70], [165, 64], [142, 46], [122, 39],
      [121, 24], [108, 16], [103, 2], [97, 16], [88, 28], [74, 36], [62, 26],
      [52, 26], [42, 13], [35, 30],
    ],
  },
  // Europe
  {
    name: "europe",
    poly: [
      [-9, 37], [-9, 43], [-4, 48], [2, 51], [6, 58], [16, 69], [32, 70],
      [52, 66], [48, 48], [38, 44], [26, 40], [16, 40], [10, 44], [2, 42],
      [-5, 36],
    ],
  },
  // UK & Ireland
  {
    name: "uk",
    poly: [[-8, 51], [-6, 58], [1, 58], [2, 51]],
  },
  // Africa
  {
    name: "africa",
    poly: [
      [-16, 16], [-12, 28], [-5, 35], [11, 37], [25, 32], [33, 31], [42, 12],
      [51, 11], [41, -3], [40, -16], [33, -27], [20, -35], [14, -22],
      [10, -5], [9, 4], [-5, 5], [-15, 11],
    ],
  },
  // North America
  {
    name: "namerica",
    poly: [
      [-165, 62], [-140, 69], [-96, 70], [-64, 62], [-54, 48], [-70, 42],
      [-80, 26], [-88, 16], [-98, 18], [-108, 24], [-118, 33], [-125, 48],
      [-142, 60],
    ],
  },
  // Greenland
  {
    name: "greenland",
    poly: [[-52, 62], [-44, 78], [-20, 81], [-24, 68], [-44, 60]],
  },
  // South America
  {
    name: "samerica",
    poly: [
      [-80, 10], [-62, 11], [-48, 0], [-35, -6], [-38, -18], [-48, -26],
      [-58, -38], [-67, -54], [-74, -50], [-72, -30], [-81, -5],
    ],
  },
  // Australia
  {
    name: "australia",
    poly: [
      [114, -22], [129, -14], [143, -12], [153, -25], [148, -38],
      [136, -35], [115, -34],
    ],
  },
  // Indonesia / SE Islands
  {
    name: "sea",
    poly: [[96, 5], [118, 4], [128, -4], [115, -9], [102, -5]],
  },
];

function pointInPoly(lng: number, lat: number, poly: Poly): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function classifyCoord(lat: number, lng: number): "india" | "land" | "ocean" {
  for (const c of CONTINENT_POLYGONS) {
    if (pointInPoly(lng, lat, c.poly)) {
      return c.isIndia ? "india" : "land";
    }
  }
  return "ocean";
}

const HUB_MUMBAI = {
  code: "ap-south-1",
  city: "Mumbai (Origin)",
  lat: 19.076,
  lng: 72.8777,
};

const GLOBAL_TARGETS = [
  { code: "eu-central-1", city: "Frankfurt", lat: 50.1109, lng: 8.6821, color: "#38bdf8", latency: "118ms" },
  { code: "ap-southeast-1", city: "Singapore", lat: 1.3521, lng: 103.8198, color: "#10b981", latency: "56ms" },
  { code: "us-east-1", city: "N. Virginia", lat: 39.0438, lng: -77.4874, color: "#22d3ee", latency: "184ms" },
  { code: "ap-northeast-1", city: "Tokyo", lat: 35.6762, lng: 139.6503, color: "#a78bfa", latency: "126ms" },
  { code: "eu-west-2", city: "London", lat: 51.5072, lng: -0.1276, color: "#67e8f9", latency: "124ms" },
  { code: "us-west-2", city: "Oregon", lat: 45.5152, lng: -122.6784, color: "#f59e0b", latency: "225ms" },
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
    float rim = pow(1.0 - clamp(dot(vNormal, vViewDir), 0.0, 1.0), 2.8);
    gl_FragColor = vec4(uColor, rim * uIntensity);
  }
`;

function EdgeArc({
  origin,
  dest,
  color,
  phaseOffset,
  highlighted,
}: {
  origin: THREE.Vector3;
  dest: THREE.Vector3;
  color: string;
  phaseOffset: number;
  highlighted: boolean;
}) {
  const packetsRef = useRef<THREE.InstancedMesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const packetCount = 3;

  const { curve, tubeGeo, destQuat } = useMemo(() => {
    const mid = origin.clone().add(dest).multiplyScalar(0.5);
    const dist = origin.distanceTo(dest);
    mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.32 + dist * 0.27);
    const c = new THREE.QuadraticBezierCurve3(origin, mid, dest);
    const g = new THREE.TubeGeometry(c, 52, highlighted ? 0.017 : 0.011, 8, false);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      dest.clone().normalize()
    );
    return { curve: c, tubeGeo: g, destQuat: q };
  }, [origin, dest, highlighted]);

  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);

  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    elapsedRef.current += Math.min(delta, 0.05);
    const t = elapsedRef.current;

    if (packetsRef.current) {
      for (let i = 0; i < packetCount; i++) {
        const u = (t * (highlighted ? 0.55 : 0.34) + phaseOffset + i / packetCount) % 1;
        dummy.position.copy(curve.getPointAt(u));
        const s = (highlighted ? 1.25 : 0.9) * (0.7 + 0.45 * Math.sin(u * Math.PI));
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        packetsRef.current.setMatrixAt(i, dummy.matrix);
      }
      packetsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (ringRef.current) {
      const p = (t * 0.75 + phaseOffset) % 1;
      ringRef.current.scale.setScalar(0.8 + p * 1.9);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - p) * (highlighted ? 0.95 : 0.55);
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={highlighted ? 0.92 : 0.48}
        />
      </mesh>
      <instancedMesh ref={packetsRef} args={[undefined, undefined, packetCount]}>
        <sphereGeometry args={[0.036, 10, 10]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>
      <mesh position={dest}>
        <sphereGeometry args={[highlighted ? 0.062 : 0.046, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={ringRef} position={dest} quaternion={destQuat}>
        <ringGeometry args={[0.055, 0.08, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function EdgeGlobeMesh({
  isDark,
  activeCode,
}: {
  isDark: boolean;
  activeCode: string | null;
}) {
  const globeGroupRef = useRef<THREE.Group>(null);
  const pulseRing1Ref = useRef<THREE.Mesh>(null);
  const pulseRing2Ref = useRef<THREE.Mesh>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const atmoShaderRef = useRef<THREE.ShaderMaterial>(null);

  // Build recognizable glowing continent dots (India emerald, land cyan, sparse ocean lattice)
  const { landPositions, indiaPositions, oceanPositions } = useMemo(() => {
    const total = 4400;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const land: number[] = [];
    const india: number[] = [];
    const ocean: number[] = [];

    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      const lat = Math.asin(y) * (180 / Math.PI);
      // Invert latLngToVec3: x = -sin(phi)*cos(lng+180), z = sin(phi)*sin(lng+180)
      const lng = Math.atan2(z, -x) * (180 / Math.PI) - 180;
      const normLng = ((lng + 540) % 360) - 180;

      const kind = classifyCoord(lat, normLng);
      const rad = GLOBE_RADIUS * (kind === "ocean" ? 1.004 : 1.012);
      const px = x * rad;
      const py = y * rad;
      const pz = z * rad;

      if (kind === "india") {
        india.push(px, py, pz);
      } else if (kind === "land") {
        land.push(px, py, pz);
      } else if (i % 5 === 0) {
        ocean.push(px, py, pz);
      }
    }

    return {
      landPositions: new Float32Array(land),
      indiaPositions: new Float32Array(india),
      oceanPositions: new Float32Array(ocean),
    };
  }, []);

  const originVec = useMemo(
    () => latLngToVec3(HUB_MUMBAI.lat, HUB_MUMBAI.lng, GLOBE_RADIUS * 1.018),
    []
  );

  const originQuat = useMemo(
    () =>
      new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        originVec.clone().normalize()
      ),
    [originVec]
  );

  const targets = useMemo(
    () =>
      GLOBAL_TARGETS.map((t, idx) => ({
        ...t,
        vec: latLngToVec3(t.lat, t.lng, GLOBE_RADIUS * 1.018),
        phase: idx * 0.17,
      })),
    []
  );

  const atmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#22d3ee") },
      uIntensity: { value: 0.9 },
    }),
    []
  );

  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (globeGroupRef.current) {
      globeGroupRef.current.rotation.y += dt * 0.14;
    }
    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.z = t * 0.22;
    }
    const animateSonar = (mesh: THREE.Mesh | null, offset: number) => {
      if (!mesh) return;
      const p = (t * 0.85 + offset) % 1;
      mesh.scale.setScalar(1 + p * 3.1);
      (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.9;
    };
    animateSonar(pulseRing1Ref.current, 0);
    animateSonar(pulseRing2Ref.current, 0.5);

    if (atmoShaderRef.current) {
      atmoShaderRef.current.uniforms.uIntensity.value = isDark ? 0.95 : 0.55;
    }
  });

  // Initial yaw faces India (ap-south-1), Europe & SE Asia directly toward the viewer!
  return (
    <group>
      {/* Tilted Precision Aerospace Orbital Telemetry Ring */}
      <mesh ref={orbitRingRef} rotation={[1.22, 0.25, 0]}>
        <torusGeometry args={[GLOBE_RADIUS * 1.24, 0.008, 12, 128]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.35} />
      </mesh>

      <group ref={globeGroupRef} rotation={[0.28, -2.55, 0.06]}>
        {/* Deep Luminous Navy-Obsidian Planetary Core */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 56, 56]} />
          <meshStandardMaterial
            color={isDark ? "#07111f" : "#0b1a2e"}
            emissive={isDark ? "#082f49" : "#0c4a6e"}
            emissiveIntensity={0.35}
            roughness={0.48}
            metalness={0.45}
          />
        </mesh>

        {/* Precision Holographic Graticule Wireframe */}
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS * 1.003, 28, 18]} />
          <meshBasicMaterial
            color="#38bdf8"
            wireframe
            transparent
            opacity={isDark ? 0.14 : 0.18}
          />
        </mesh>

        {/* Subtle Ocean Telemetry Grid Dots */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[oceanPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color="#0284c7"
            size={0.02}
            transparent
            opacity={0.38}
            sizeAttenuation
          />
        </points>

        {/* Bright Illuminated World Continents */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[landPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color="#67e8f9"
            size={0.042}
            transparent
            opacity={0.92}
            sizeAttenuation
          />
        </points>

        {/* Highlighted India Origin Subcontinent */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[indiaPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color="#34d399"
            size={0.056}
            transparent
            opacity={1.0}
            sizeAttenuation
          />
        </points>

        {/* Glowing Fresnel Atmospheric Halo */}
        <mesh scale={1.13}>
          <sphereGeometry args={[GLOBE_RADIUS, 44, 44]} />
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

        {/* Mumbai (ap-south-1) Origin Beacon + Double Expanding Sonar Rings */}
        <mesh position={originVec}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
        <mesh ref={pulseRing1Ref} position={originVec} quaternion={originQuat}>
          <ringGeometry args={[0.075, 0.105, 28]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={pulseRing2Ref} position={originVec} quaternion={originQuat}>
          <ringGeometry args={[0.075, 0.105, 28]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>

        {/* Multi-Packet Great-Circle Cloud Edge Arcs */}
        {targets.map((t) => (
          <EdgeArc
            key={t.code}
            origin={originVec}
            dest={t.vec}
            color={t.color}
            phaseOffset={t.phase}
            highlighted={activeCode === t.code}
          />
        ))}
      </group>
    </group>
  );
}

function GlobeFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-40 h-40 rounded-full border border-cyan-500/35 bg-gradient-to-br from-cyan-500/20 to-emerald-500/15 flex items-center justify-center font-mono text-[10px] text-cyan-400">
        ap-south-1 → 6 Regions
      </div>
    </div>
  );
}

export default function GlobalEdgeGlobe3D() {
  const { resolvedTheme } = useTheme();
  const mounted = useHydrated();
  const paused = useUniverseMotionPaused();
  const { containerRef, inView, reducedMotion } = useCanvasVisibility("120px");
  const [activeCode, setActiveCode] = useState<string | null>(null);

  const isDark = mounted ? resolvedTheme !== "light" : true;

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-2">
      <div
        className="w-full h-[245px] sm:h-[270px] relative overflow-hidden cursor-grab active:cursor-grabbing"
        title="Drag to spin 3D global cloud deployment topology"
      >
        <WebGLErrorBoundary fallback={<GlobeFallback />}>
          {reducedMotion ? (
            <GlobeFallback />
          ) : (
            <Canvas
              camera={{ position: [0, 0.25, 4.3], fov: 44 }}
              dpr={[1, 1.85]}
              resize={{ offsetSize: true }}
              frameloop={inView && !paused ? "always" : "demand"}
              gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            >
              <ambientLight intensity={isDark ? 0.75 : 1.0} />
              <directionalLight position={[4, 4, 5]} intensity={1.6} />
              <EdgeGlobeMesh isDark={isDark} activeCode={activeCode} />
              <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.06} />
            </Canvas>
          )}
        </WebGLErrorBoundary>
      </div>

      {/* Interactive Global Edge Region Telemetry Pills (hover to highlight arc on 3D globe!) */}
      <div className="flex flex-wrap gap-1.5">
        {GLOBAL_TARGETS.map((r) => {
          const isHot = activeCode === r.code;
          return (
            <button
              key={r.code}
              type="button"
              onMouseEnter={() => setActiveCode(r.code)}
              onMouseLeave={() => setActiveCode(null)}
              onFocus={() => setActiveCode(r.code)}
              onBlur={() => setActiveCode(null)}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[9.5px] border transition-colors ${
                isHot
                  ? "bg-cyan-500/15 border-cyan-400/60 text-cyan-600 dark:text-cyan-300"
                  : "bg-black/[0.03] dark:bg-white/[0.04] border-black/[0.06] dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400"
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: r.color }}
              />
              <span>{r.city}</span>
              <span className="text-zinc-400 dark:text-zinc-500">{r.latency}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
