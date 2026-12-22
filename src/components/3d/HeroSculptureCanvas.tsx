"use client";

import React, { useMemo, useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { useTheme } from "next-themes";
import { WebGLErrorBoundary, useCanvasVisibility, useHydrated } from "@/components/ui/WebGLErrorBoundary";
import { detectWebGLQuality, universeScrollState, useUniverseMotionPaused } from "@/lib/universe-motion";

export type HeroSystemKey = "observyze" | "pulseguard" | "subtrackhub" | "env-secret-lock";

const SYSTEM_THEMES: Record<
  HeroSystemKey,
  { index: number; primary: string; secondary: string; vein: string }
> = {
  observyze: { index: 0, primary: "#22d3ee", secondary: "#a78bfa", vein: "#67e8f9" },
  pulseguard: { index: 1, primary: "#38bdf8", secondary: "#10b981", vein: "#34d399" },
  subtrackhub: { index: 2, primary: "#a78bfa", secondary: "#22d3ee", vein: "#c4b5fd" },
  "env-secret-lock": { index: 3, primary: "#f59e0b", secondary: "#22d3ee", vein: "#fcd34d" },
};

// ============================================================================
// 1. Custom GLSL 4D Simplex-Noise Liquid Obsidian / Porcelain Singularity Core
//    Computes analytical neighbor-offset normals so reflections stay razor-sharp
// ============================================================================
const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uPulseProgress;
  uniform float uPulseStrength;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vDisplacement;
  varying float vRipple;

  // Compact 3D Simplex Noise (Ashima Arts)
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float evalField(vec3 p) {
    float t = uTime * 0.42;
    float n1 = snoise(p * 1.15 + vec3(t, t * 0.6, -t * 0.5));
    float n2 = snoise(p * 2.35 - vec3(t * 0.8, -t * 0.7, t * 0.4)) * 0.45;
    float ridge = 1.0 - abs(n1);
    float combined = (n1 * 0.65 + n2 + pow(ridge, 2.2) * 0.22);
    float amp = mix(0.24, 0.34, uHover);

    // Expanding equatorial shockwave on click
    float waveAxis = p.y * 0.5 + 0.5;
    float ripple = smoothstep(0.22, 0.0, abs(waveAxis - uPulseProgress)) * uPulseStrength;

    return combined * amp + ripple * 0.16;
  }

  void main() {
    vec3 dir = normalize(position);
    float disp = evalField(dir);
    vec3 displaced = position + dir * disp;

    // Finite-difference tangent basis for crisp displaced normals
    vec3 up = abs(dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(up, dir));
    vec3 bitangent = normalize(cross(dir, tangent));
    float eps = 0.025;

    vec3 pT = normalize(dir + tangent * eps);
    vec3 pB = normalize(dir + bitangent * eps);
    vec3 dT = pT * (length(position) + evalField(pT));
    vec3 dB = pB * (length(position) + evalField(pB));
    vec3 computedNormal = normalize(cross(dT - displaced, dB - displaced));
    if (dot(computedNormal, dir) < 0.0) computedNormal = -computedNormal;

    float waveAxis = dir.y * 0.5 + 0.5;
    vRipple = smoothstep(0.22, 0.0, abs(waveAxis - uPulseProgress)) * uPulseStrength;
    vDisplacement = disp;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * computedNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uVein;
  uniform float uIsDark;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vDisplacement;
  varying float vRipple;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - NdotV, 2.7);

    // Three-point studio directional lighting
    vec3 L1 = normalize(vec3(3.0, 4.0, 3.5));
    vec3 L2 = normalize(vec3(-4.0, -1.5, 2.0));
    vec3 L3 = normalize(vec3(0.5, -3.5, -3.0));

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 48.0);
    float spec2 = pow(max(dot(N, H2), 0.0), 28.0);
    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);
    float rimBack = pow(max(dot(N, L3), 0.0), 2.0);

    // Thin-film spectral iridescence shift
    float film = NdotV * 2.2 + vDisplacement * 2.4 + uTime * 0.12;
    vec3 irid = mix(uPrimary, uSecondary, 0.5 + 0.5 * sin(film * 3.14159));

    // Subsurface razor-crisp contour veins along displacement ridges
    float contourPhase = vDisplacement * 13.5 - uTime * 0.55;
    float f = abs(fract(contourPhase) - 0.5);
    float fw = max(fwidth(contourPhase), 0.02);
    float fineBand = 1.0 - smoothstep(0.032, 0.032 + fw * 1.4, f);
    float ridgeGlow = smoothstep(0.18, 0.29, vDisplacement) * 0.42;

    // Dark mode: Liquid Obsidian + Cyan/Violet plasma veins
    // Light mode: Sculpted Liquid Titanium-Slate Chrome + Vivid Deep Teal/Indigo contours (museum contrast, never washed-out white!)
    vec3 darkBase = vec3(0.018, 0.024, 0.042);
    vec3 lightBase = vec3(0.13, 0.17, 0.25);
    vec3 baseColor = mix(lightBase, darkBase, uIsDark);

    vec3 lightIrid = mix(vec3(0.02, 0.56, 0.70), vec3(0.31, 0.27, 0.90), 0.5 + 0.5 * sin(film * 3.14159));
    vec3 activeIrid = mix(lightIrid, irid, uIsDark);
    vec3 activeVein = mix(mix(uPrimary * 0.82, vec3(0.04, 0.65, 0.78), 0.4), uVein, uIsDark);

    vec3 col = baseColor * (0.45 + diff1 * 0.72 + diff2 * 0.28);

    // Metallic chrome sheen & Fresnel prism edge
    col += activeIrid * fresnel * mix(0.95, 1.38, uIsDark);
    col += mix(vec3(0.92, 0.96, 1.0), uPrimary, 0.30) * spec1 * mix(0.75, 1.4, uIsDark);
    col += activeIrid * spec2 * 0.48;
    col += uPrimary * rimBack * 0.34;

    // Razor-sharp contour veins & click shockwave
    float veinEnergy = (fineBand * 0.92 + ridgeGlow) * mix(0.78, 1.15, uIsDark);
    col += activeVein * veinEnergy;
    col += mix(activeVein, vec3(1.25), 0.55) * vRipple * mix(0.95, 1.45, uIsDark);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ============================================================================
// 2. GPU Particle Morphing Field (2,200 particles morphing across 4 formations)
// ============================================================================
const PARTICLE_COUNT = 2000;

function generateFormations(count: number) {
  const f0 = new Float32Array(count * 3); // Observyze: Neural Trace Lattice
  const f1 = new Float32Array(count * 3); // PulseGuard: Global Meridian Radar
  const f2 = new Float32Array(count * 3); // SubTrackHub: Multi-Cloud Hex Stratum
  const f3 = new Float32Array(count * 3); // env-secret-lock: Cryptographic Torus Helix
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const golden = Math.PI * (3 - Math.sqrt(5));
    seeds[i] = ((i * 2654435761) % 1000) / 1000;

    // Formation 0: Neural Trace Shell + Synaptic Filaments
    {
      const y = 1 - 2 * t;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const radius = 2.45 + (i % 7 === 0 ? 0.55 : 0.12 * Math.sin(i * 0.3));
      f0[i * 3] = Math.cos(theta) * r * radius;
      f0[i * 3 + 1] = y * radius;
      f0[i * 3 + 2] = Math.sin(theta) * r * radius;
    }

    // Formation 1: Meridian Monitoring Rings
    {
      const ring = i % 10;
      const angle = (i / count) * Math.PI * 24;
      const lat = ((ring / 9) - 0.5) * Math.PI * 0.85;
      const R = 2.65;
      f1[i * 3] = R * Math.cos(lat) * Math.cos(angle);
      f1[i * 3 + 1] = R * Math.sin(lat);
      f1[i * 3 + 2] = R * Math.cos(lat) * Math.sin(angle);
    }

    // Formation 2: 3-Layer Multi-Cloud Stratum Disks
    {
      const layer = i % 3;
      const frac = Math.sqrt(((i * 0.61803398875) % 1));
      const a = i * 2.39996;
      const rad = 1.65 + frac * 1.45;
      const yOff = (layer - 1) * 1.05;
      f2[i * 3] = Math.cos(a) * rad;
      f2[i * 3 + 1] = yOff + Math.sin(a * 3.0) * 0.08;
      f2[i * 3 + 2] = Math.sin(a) * rad;
    }

    // Formation 3: Cryptographic Interlocking Double-Helix Torus
    {
      const strand = i % 2;
      const u = t * Math.PI * 2.0 * 4.0;
      const v = t * Math.PI * 2.0 * 14.0 + strand * Math.PI;
      const majorR = 2.35;
      const minorR = 0.52;
      f3[i * 3] = (majorR + minorR * Math.cos(v)) * Math.cos(u);
      f3[i * 3 + 1] = minorR * Math.sin(v) * 1.6;
      f3[i * 3 + 2] = (majorR + minorR * Math.cos(v)) * Math.sin(u);
    }
  }

  return { formations: [f0, f1, f2, f3], seeds };
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aTarget;
  attribute float aSeed;

  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    float ease = smoothstep(0.0, 1.0, uMorph);
    vec3 pos = mix(position, aTarget, ease);

    // Subtle swirl arc mid-transition
    float arc = sin(ease * 3.14159) * 0.55;
    float ang = arc * (0.6 + aSeed);
    float c = cos(ang);
    float s = sin(ang);
    pos.xz = mat2(c, -s, s, c) * pos.xz;

    // Gentle orbital breathing
    pos += normalize(pos + 0.001) * sin(uTime * 1.1 + aSeed * 6.2831) * 0.06;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = uSize * (96.0 / max(-mvPos.z, 1.0)) * (0.55 + aSeed * 0.75);
    vAlpha = 0.32 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.6 + aSeed * 12.0));
    vSeed = aSeed;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    // Crisp jewel-like pinpoint stars instead of fuzzy bokeh blobs
    float glow = pow(1.0 - d * 2.0, 3.2);
    vec3 col = mix(uPrimary, uSecondary, vSeed);
    gl_FragColor = vec4(col * 1.1, glow * vAlpha * uOpacity);
  }
`;

// ============================================================================
// 3. Precision Astrolabe Gyroscopic Rings + Orbiting Fiber Data Packets
// ============================================================================
function AstrolabeAssembly({
  primaryColor,
  secondaryColor,
  isDark,
}: {
  primaryColor: string;
  secondaryColor: string;
  isDark: boolean;
}) {
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const packetsRef = useRef<THREE.InstancedMesh>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const elapsedRef = useRef(0);
  const packetCount = 12;
  const tickCount = 48;

  useEffect(() => {
    if (!ticksRef.current) return;
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const r = 2.18;
      dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.set(i % 4 === 0 ? 1.8 : 0.85, 1, 1);
      dummy.updateMatrix();
      ticksRef.current.setMatrixAt(i, dummy.matrix);
    }
    ticksRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame((_, delta) => {
    elapsedRef.current += Math.min(delta, 0.05);
    const t = elapsedRef.current;
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.14;
      ring1Ref.current.rotation.x = 1.15 + Math.sin(t * 0.25) * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.19;
      ring2Ref.current.rotation.y = 0.72 + Math.cos(t * 0.2) * 0.08;
      ring2Ref.current.rotation.x = -0.68;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.09;
      ring3Ref.current.rotation.x = 0.28;
      ring3Ref.current.rotation.y = -0.85;
    }

    if (packetsRef.current) {
      for (let i = 0; i < packetCount; i++) {
        const lane = i % 3;
        const speed = lane === 0 ? 0.65 : lane === 1 ? -0.82 : 0.52;
        const rad = lane === 0 ? 2.18 : lane === 1 ? 2.52 : 2.86;
        const angle = t * speed + (i * Math.PI * 2) / (packetCount / 3);
        const tilt = lane === 0 ? 0.55 : lane === 1 ? -0.78 : 1.05;

        const x = Math.cos(angle) * rad;
        const y = Math.sin(angle) * rad * Math.cos(tilt);
        const z = Math.sin(angle) * rad * Math.sin(tilt);

        dummy.position.set(x, y, z);
        dummy.scale.setScalar(0.85 + 0.35 * Math.sin(t * 4 + i));
        dummy.updateMatrix();
        packetsRef.current.setMatrixAt(i, dummy.matrix);
      }
      packetsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const ringMetal = isDark ? "#27272a" : "#334155";
  const ringAccent = isDark ? primaryColor : "#0891b2";

  return (
    <group>
      {/* Primary Precision Calibration Ring + Degree Ticks */}
      <group ref={ring1Ref}>
        <mesh>
          <torusGeometry args={[2.18, 0.014, 16, 128]} />
          <meshStandardMaterial
            color={ringMetal}
            metalness={0.85}
            roughness={0.22}
            emissive={ringAccent}
            emissiveIntensity={isDark ? 0.45 : 0.28}
          />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, undefined, tickCount]}>
          <boxGeometry args={[0.07, 0.012, 0.012]} />
          <meshBasicMaterial
            color={ringAccent}
            transparent
            opacity={isDark ? 0.65 : 0.72}
            toneMapped={false}
          />
        </instancedMesh>
      </group>

      {/* Secondary Skewed Glass/Metal Arc */}
      <group ref={ring2Ref}>
        <mesh>
          <torusGeometry args={[2.52, 0.011, 16, 128]} />
          <meshStandardMaterial
            color={ringMetal}
            metalness={0.88}
            roughness={0.2}
            emissive={secondaryColor}
            emissiveIntensity={isDark ? 0.35 : 0.2}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI * 0.25]}>
          <torusGeometry args={[2.52, 0.024, 16, 64, Math.PI * 0.42]} />
          <meshBasicMaterial color={ringAccent} toneMapped={false} transparent opacity={0.9} />
        </mesh>
      </group>

      {/* Outer Observatory Halo Arc */}
      <group ref={ring3Ref}>
        <mesh>
          <torusGeometry args={[2.86, 0.008, 12, 128]} />
          <meshBasicMaterial
            color={isDark ? "#52525b" : "#64748b"}
            transparent
            opacity={isDark ? 0.35 : 0.42}
          />
        </mesh>
      </group>

      {/* Glowing Orbital Data Packets */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, packetCount]}>
        <sphereGeometry args={[0.044, 12, 12]} />
        <meshBasicMaterial color={ringAccent} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

// ============================================================================
// 4. Complete Hero 3D Scene
// ============================================================================
function SingularityScene({
  activeSystem,
  isDark,
  pulseTrigger,
}: {
  activeSystem: HeroSystemKey;
  isDark: boolean;
  pulseTrigger: number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.ShaderMaterial>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);
  const particlesGeoRef = useRef<THREE.BufferGeometry>(null);

  const hoveredRef = useRef(false);
  const hoverSmooth = useRef(0);
  const pulseProgress = useRef(2.0);
  const pulseStrength = useRef(0.0);

  // Morphing state for particles
  const { formations, seeds } = useMemo(() => generateFormations(PARTICLE_COUNT), []);
  const currentFormationIdx = useRef(0);
  const morphValue = useRef(1.0);

  const targetColors = useMemo(() => {
    const cfg = SYSTEM_THEMES[activeSystem];
    return {
      primary: new THREE.Color(cfg.primary),
      secondary: new THREE.Color(cfg.secondary),
      vein: new THREE.Color(cfg.vein),
    };
  }, [activeSystem]);

  // Trigger particle morph when activeSystem changes
  useEffect(() => {
    const nextIdx = SYSTEM_THEMES[activeSystem].index;
    if (nextIdx === currentFormationIdx.current || !particlesGeoRef.current) return;

    const geo = particlesGeoRef.current;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const targetAttr = geo.attributes.aTarget as THREE.BufferAttribute;

    // Copy previous target into start position, load new target
    (posAttr.array as Float32Array).set(targetAttr.array as Float32Array);
    (targetAttr.array as Float32Array).set(formations[nextIdx]);
    posAttr.needsUpdate = true;
    targetAttr.needsUpdate = true;

    currentFormationIdx.current = nextIdx;
    morphValue.current = 0.0;

    // Trigger subtle energy pulse on system switch too
    pulseProgress.current = 0.0;
    pulseStrength.current = 0.75;
  }, [activeSystem, formations]);

  // Trigger shockwave when user clicks canvas OR hovers signature Hero headline words
  useEffect(() => {
    if (pulseTrigger > 0) {
      pulseProgress.current = 0.0;
      pulseStrength.current = 1.0;
    }
  }, [pulseTrigger]);

  useEffect(() => {
    const onEnergy = (e: Event) => {
      const mode = (e as CustomEvent<string>).detail;
      if (mode && mode !== "idle") {
        hoveredRef.current = true;
        pulseProgress.current = 0.0;
        pulseStrength.current = mode === "scale" ? 0.95 : 0.72;
      } else {
        hoveredRef.current = false;
      }
    };
    window.addEventListener("hero-typography-energy", onEnergy);
    return () => window.removeEventListener("hero-typography-energy", onEnergy);
  }, []);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPulseProgress: { value: 2.0 },
      uPulseStrength: { value: 0.0 },
      uPrimary: { value: new THREE.Color("#22d3ee") },
      uSecondary: { value: new THREE.Color("#a78bfa") },
      uVein: { value: new THREE.Color("#67e8f9") },
      uIsDark: { value: 1.0 },
    }),
    []
  );

  const particleUniforms = useMemo(
    () => ({
      uMorph: { value: 1.0 },
      uTime: { value: 0 },
      uSize: { value: 0.58 },
      uPrimary: { value: new THREE.Color("#22d3ee") },
      uSecondary: { value: new THREE.Color("#a78bfa") },
      uOpacity: { value: 0.72 },
    }),
    []
  );

  const initialPos = useMemo(() => new Float32Array(formations[0]), [formations]);
  const initialTarget = useMemo(() => new Float32Array(formations[0]), [formations]);
  const elapsedRef = useRef(0);
  const smoothPortalRef = useRef(0);
  const portalShockFiredRef = useRef(false);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    // Sync Hero 3D Core directly to the Hero pinned scroll-dive progress!
    const targetPortal = universeScrollState.heroPortalProgress;
    smoothPortalRef.current = THREE.MathUtils.damp(
      smoothPortalRef.current,
      targetPortal,
      6.5,
      dt
    );
    const portal = smoothPortalRef.current;

    // Fire an equatorial shader shockwave automatically when entering the portal dive
    if (portal > 0.34 && !portalShockFiredRef.current) {
      portalShockFiredRef.current = true;
      pulseProgress.current = 0;
      pulseStrength.current = 1.15;
    } else if (portal < 0.14 && portalShockFiredRef.current) {
      portalShockFiredRef.current = false;
    }

    hoverSmooth.current = THREE.MathUtils.damp(
      hoverSmooth.current,
      hoveredRef.current ? 1 : Math.min(1, portal * 1.4),
      4.5,
      dt
    );

    if (pulseProgress.current < 1.6) {
      pulseProgress.current += dt * 1.35;
      pulseStrength.current *= Math.pow(0.22, dt);
    } else {
      pulseStrength.current = 0;
    }

    if (morphValue.current < 1.0) {
      morphValue.current = Math.min(1.0, morphValue.current + dt * 1.15);
    }

    // Update core shader uniforms via ref
    if (coreMatRef.current) {
      const u = coreMatRef.current.uniforms;
      u.uTime.value = t + portal * 2.2;
      u.uHover.value = hoverSmooth.current;
      u.uPulseProgress.value = pulseProgress.current;
      u.uPulseStrength.value = pulseStrength.current;
      u.uIsDark.value = THREE.MathUtils.damp(u.uIsDark.value, isDark ? 1.0 : 0.0, 6, dt);
      (u.uPrimary.value as THREE.Color).lerp(targetColors.primary, dt * 4.5);
      (u.uSecondary.value as THREE.Color).lerp(targetColors.secondary, dt * 4.5);
      (u.uVein.value as THREE.Color).lerp(targetColors.vein, dt * 4.5);
    }

    // Update particle shader uniforms via ref
    if (particleMatRef.current) {
      const u = particleMatRef.current.uniforms;
      u.uTime.value = t + portal * 1.6;
      u.uMorph.value = morphValue.current;
      (u.uPrimary.value as THREE.Color).lerp(targetColors.primary, dt * 4.5);
      (u.uSecondary.value as THREE.Color).lerp(targetColors.secondary, dt * 4.5);
      u.uOpacity.value = (isDark ? 0.85 : 0.55) * (1 + portal * 0.25);
    }

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        state.pointer.x * 0.35 + t * 0.08 + portal * 2.1,
        3.5,
        dt
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        -state.pointer.y * 0.25 + portal * 0.32,
        3.5,
        dt
      );
      const diveScale = 1.0 + portal * 0.36;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(rootRef.current.scale.x, diveScale, 5.5, dt)
      );
    }

    if (coreMeshRef.current) {
      const targetScale = 1.0 + hoverSmooth.current * 0.055;
      coreMeshRef.current.scale.setScalar(
        THREE.MathUtils.damp(coreMeshRef.current.scale.x, targetScale, 5, dt)
      );
    }
  });

  const cfg = SYSTEM_THEMES[activeSystem];

  return (
    <>
      {/* 100% Procedural Studio Reflections — zero external HDR CDN fetches (CSP-safe) */}
      <Environment resolution={128}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={3.5}
            position={[0, 5, -6]}
            scale={[10, 2, 1]}
            color={cfg.primary}
          />
          <Lightformer
            form="ring"
            intensity={2.2}
            position={[-5, 2, 4]}
            scale={5}
            color="#ffffff"
          />
          <Lightformer
            form="rect"
            intensity={2.8}
            position={[5, -3, 2]}
            scale={[6, 2, 1]}
            color={cfg.secondary}
          />
        </group>
      </Environment>

      <ambientLight intensity={isDark ? 0.35 : 0.7} />
      <directionalLight position={[5, 6, 5]} intensity={isDark ? 1.6 : 1.4} color="#ffffff" />
      <pointLight position={[-4, -2, 4]} intensity={2.2} color={cfg.primary} distance={14} />

      <group ref={rootRef}>
        {/* Liquid Obsidian / Iridescent Ceramic Core */}
        <mesh
          ref={coreMeshRef}
          onPointerOver={() => {
            hoveredRef.current = true;
            document.body.style.cursor = "grab";
          }}
          onPointerOut={() => {
            hoveredRef.current = false;
            document.body.style.cursor = "auto";
          }}
        >
          <icosahedronGeometry args={[1.38, 28]} />
          <shaderMaterial
            ref={coreMatRef}
            uniforms={coreUniforms}
            vertexShader={CORE_VERTEX_SHADER}
            fragmentShader={CORE_FRAGMENT_SHADER}
          />
        </mesh>

        {/* Outer Refractive Glass Energy Shell */}
        <mesh scale={1.72}>
          <icosahedronGeometry args={[1, 2]} />
          <meshPhysicalMaterial
            color={cfg.primary}
            transparent
            opacity={isDark ? 0.14 : 0.1}
            wireframe
            roughness={0.1}
            metalness={0.8}
          />
        </mesh>

        {/* Precision Gyroscopic Astrolabe Rings + Orbiting Packets */}
        <AstrolabeAssembly
          primaryColor={cfg.primary}
          secondaryColor={cfg.secondary}
          isDark={isDark}
        />

        {/* GPU-Morphed 2,000-Particle Formation Cloud */}
        <points>
          <bufferGeometry ref={particlesGeoRef}>
            <bufferAttribute attach="attributes-position" args={[initialPos, 3]} />
            <bufferAttribute attach="attributes-aTarget" args={[initialTarget, 3]} />
            <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
          </bufferGeometry>
          <shaderMaterial
            ref={particleMatRef}
            uniforms={particleUniforms}
            vertexShader={PARTICLE_VERTEX_SHADER}
            fragmentShader={PARTICLE_FRAGMENT_SHADER}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.65}
      />

      {/* Tighter Selective Mipmap Bloom — dark mode glow, zero washout in light mode without FBO remounting */}
      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={isDark ? 1.0 : 4.0}
          luminanceSmoothing={0.22}
          intensity={isDark ? 0.58 : 0}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

function HeroCanvasFallback({ activeSystem }: { activeSystem: HeroSystemKey }) {
  const cfg = SYSTEM_THEMES[activeSystem];
  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
      <div
        className="w-56 h-56 rounded-full blur-2xl opacity-45 animate-pulse-slow"
        style={{
          background: `radial-gradient(circle, ${cfg.primary}, ${cfg.secondary}, transparent 70%)`,
        }}
      />
      <div className="absolute inset-8 rounded-full border border-dashed border-cyan-500/25" />
      <div className="absolute inset-16 rounded-full border border-cyan-500/20" />
    </div>
  );
}

export default function HeroSculptureCanvas({
  activeSystem,
}: {
  activeSystem: HeroSystemKey;
}) {
  const { resolvedTheme } = useTheme();
  const mounted = useHydrated();
  const paused = useUniverseMotionPaused();
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const { containerRef, inView, reducedMotion } = useCanvasVisibility("120px");

  const isDark = mounted ? resolvedTheme !== "light" : true;
  const softwareFallback = mounted && detectWebGLQuality() === "fallback";

  return (
    <div
      ref={containerRef}
      onClick={() => setPulseTrigger((n) => n + 1)}
      className="w-full h-full relative overflow-hidden cursor-grab active:cursor-grabbing select-none"
      title="Drag to orbit · Click to emit shader pulse"
    >
      <WebGLErrorBoundary fallback={<HeroCanvasFallback activeSystem={activeSystem} />}>
        {reducedMotion || softwareFallback ? (
          <HeroCanvasFallback activeSystem={activeSystem} />
        ) : (
          <Canvas
            camera={{ position: [0, 0, 7.2], fov: 42 }}
            dpr={[1, 1.75]}
            resize={{ offsetSize: true }}
            frameloop={inView && !paused ? "always" : "demand"}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <SingularityScene
              activeSystem={activeSystem}
              isDark={isDark}
              pulseTrigger={pulseTrigger}
            />
          </Canvas>
        )}
      </WebGLErrorBoundary>
    </div>
  );
}
