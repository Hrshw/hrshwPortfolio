"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";
import { useHydrated } from "@/components/ui/WebGLErrorBoundary";
import {
  detectWebGLQuality,
  universeScrollState,
  useUniverseMotionPaused,
} from "@/lib/universe-motion";

// ============================================================================
// 1. Custom GLSL 5-Formation Scroll-Morphing Quantum Particle Field
//    Zero chunky polygons — 4,200 jewel-crisp GPU photons morphing smoothly
//    across 5 mathematical attractors as the user scrolls 0% -> 100%.
// ============================================================================
const QUANTUM_PARTICLE_VERT = /* glsl */ `
  attribute vec3 aForm1;
  attribute vec3 aForm2;
  attribute vec3 aForm3;
  attribute vec3 aForm4;
  attribute float aSeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uScroll;
  uniform float uWarp;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  varying vec3 vColor;
  varying float vAlpha;

  vec3 sampleFormation(float s) {
    // 5 formations mapped across uScroll 0.0 -> 1.0:
    //   position (0.00), aForm1 (0.25), aForm2 (0.50), aForm3 (0.75), aForm4 (1.00)
    float seg = clamp(s, 0.0, 1.0) * 4.0;
    if (seg < 1.0) {
      float f = smoothstep(0.0, 1.0, seg);
      return mix(position, aForm1, f);
    } else if (seg < 2.0) {
      float f = smoothstep(0.0, 1.0, seg - 1.0);
      return mix(aForm1, aForm2, f);
    } else if (seg < 3.0) {
      float f = smoothstep(0.0, 1.0, seg - 2.0);
      return mix(aForm2, aForm3, f);
    } else {
      float f = smoothstep(0.0, 1.0, seg - 3.0);
      return mix(aForm3, aForm4, f);
    }
  }

  void main() {
    vColor = aColor;
    vec3 p = sampleFormation(uScroll);

    // Fluid orbital swirl during scroll transitions + subtle organic breathing
    float transitionWave = sin(fract(uScroll * 4.0) * 3.14159) * 0.42;
    float swirlAngle = transitionWave * (0.5 + aSeed) + uTime * 0.06 * (aSeed - 0.5);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    p.xz = mat2(cs, -sn, sn, cs) * p.xz;

    p.x += sin(uTime * 0.7 + aSeed * 12.0) * 0.14 + uPointer.x * (0.35 + aSeed * 0.4);
    p.y += cos(uTime * 0.6 + aSeed * 9.0) * 0.14 + uPointer.y * (0.28 + aSeed * 0.3);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float dist = max(1.2, -mvPos.z);

    float twinkle = 0.58 + 0.42 * sin(uTime * 1.9 + aSeed * 25.1327);
    float depthFade = smoothstep(48.0, 7.0, dist) * smoothstep(1.2, 4.2, dist);
    vAlpha = twinkle * depthFade;

    float size = (0.9 + aSeed * 1.55) * uPixelRatio * (52.0 / dist) * (1.0 + uWarp * 0.45);
    gl_PointSize = clamp(size, 1.0, 9.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const QUANTUM_PARTICLE_FRAG = /* glsl */ `
  uniform float uIsDark;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    // Razor-crisp jewel pinpoint core + delicate optical corona
    float core = exp(-d * d * 42.0);
    float halo = pow(max(0.0, 1.0 - d * 2.0), 3.0) * 0.38;
    float energy = core + halo;

    vec3 darkCol = vColor * 1.25;
    vec3 lightCol = mix(vColor * 0.55, vec3(0.03, 0.36, 0.52), 0.35);
    vec3 finalCol = mix(lightCol, darkCol, uIsDark);
    float alpha = energy * vAlpha * mix(0.45, 0.88, uIsDark);

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

// ============================================================================
// 2. Iridescent Liquid-Silk Topographic Wave Horizon Shader
//    Whisper-fine fwidth elevation contours — calm, futuristic, zero clutter
// ============================================================================
const SILK_RIBBON_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;

  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying float vElev;
  varying vec2 vUv;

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

  float evalWave(vec2 p) {
    float t = uTime * 0.14;
    float s = uScroll * 2.2;
    float macro = snoise(vec3(p * 0.085 + vec2(t * 0.24, s * 0.3), t * 0.15)) * 1.45;
    float swell = sin(p.x * 0.16 + p.y * 0.11 + t * 0.5 + s) * 0.72;
    float mouse = exp(-length(p * 0.09 - uPointer * 1.3) * 1.3) * 0.35;
    return macro + swell + mouse;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = evalWave(pos.xy);
    pos.z += h;
    vElev = h;

    float eps = 0.14;
    float hx = evalWave(pos.xy + vec2(eps, 0.0));
    float hy = evalWave(pos.xy + vec2(0.0, eps));
    vec3 n = normalize(cross(
      normalize(vec3(eps, 0.0, hx - h)),
      normalize(vec3(0.0, eps, hy - h))
    ));

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SILK_RIBBON_FRAG = /* glsl */ `
  uniform float uScroll;
  uniform float uIsDark;

  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.5);

    // Whisper-fine anti-aliased topographic contour filaments
    float phase = vElev * 2.6;
    float f = abs(fract(phase) - 0.5);
    float fw = max(fwidth(phase), 0.015);
    float contour = 1.0 - smoothstep(0.018, 0.018 + fw * 1.5, f);

    vec3 cCyan = vec3(0.13, 0.83, 0.93);
    vec3 cViolet = vec3(0.65, 0.55, 0.98);
    vec3 cEmerald = vec3(0.06, 0.72, 0.51);

    vec3 irid = mix(cCyan, cViolet, smoothstep(0.0, 0.5, fract(uScroll + vUv.x * 0.5)));
    irid = mix(irid, cEmerald, smoothstep(0.5, 1.0, fract(uScroll * 1.2 + vUv.y * 0.4)) * 0.65);

    float edgeFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x)
                   * smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);

    vec3 darkCol = irid * (fresnel * 0.55 + contour * 0.75);
    vec3 lightCol = mix(vec3(0.03, 0.52, 0.68), vec3(0.42, 0.22, 0.82), vUv.x) * (fresnel * 0.4 + contour * 0.65);

    vec3 col = mix(lightCol, darkCol, uIsDark);
    float alpha = (fresnel * 0.24 + contour * 0.34) * edgeFade * mix(0.48, 0.78, uIsDark);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
  }
`;

// ============================================================================
// Generate 5 Futuristic Mathematical Formations for the Quantum Particle Field
// ============================================================================
function buildQuantumFormations(count: number) {
  const f0 = new Float32Array(count * 3); // 0.00: Fibonacci Orbital Singularity Halo
  const f1 = new Float32Array(count * 3); // 0.25: Interlocking Double-Helix Tensor Stream
  const f2 = new Float32Array(count * 3); // 0.50: 3-Stratum Quantum Wave Matrix
  const f3 = new Float32Array(count * 3); // 0.75: Relativistic Chronos Vortex Tunnel
  const f4 = new Float32Array(count * 3); // 1.00: Celestial Horizon Ring & Corona
  const seeds = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  const palette = [
    new THREE.Color("#22d3ee"),
    new THREE.Color("#7dd3fc"),
    new THREE.Color("#a78bfa"),
    new THREE.Color("#34d399"),
    new THREE.Color("#e0f2fe"),
  ];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const seed = ((i * 2654435761) % 10000) / 10000;
    seeds[i] = seed;

    const col = palette[i % palette.length];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;

    // F0: Fibonacci Geodesic Shell + Outer Synaptic Ring (framed subtly right-of-center)
    {
      if (i % 4 === 0) {
        const a = t * Math.PI * 2 * 7;
        const r = 8.5 + (seed - 0.5) * 2.2;
        f0[i * 3] = Math.cos(a) * r + 2.4;
        f0[i * 3 + 1] = (seed - 0.5) * 1.4;
        f0[i * 3 + 2] = Math.sin(a) * r - 4.0;
      } else {
        const y = 1 - 2 * t;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * i;
        const rad = 6.2 + Math.sin(i * 0.25) * 0.65;
        f0[i * 3] = Math.cos(theta) * r * rad + 2.4;
        f0[i * 3 + 1] = y * rad * 0.85;
        f0[i * 3 + 2] = Math.sin(theta) * r * rad - 4.0;
      }
    }

    // F1: Sweeping Diagonal Double-Helix DNA / Cryptographic Stream
    {
      const strand = i % 2;
      const u = (t - 0.5) * 26.0;
      const angle = t * Math.PI * 10.0 + strand * Math.PI;
      const radius = 3.4 + (i % 5 === 0 ? seed * 2.4 : 0.25 * Math.sin(i));
      f1[i * 3] = u * 0.72 + Math.cos(angle) * 1.2;
      f1[i * 3 + 1] = Math.sin(angle) * radius;
      f1[i * 3 + 2] = Math.cos(angle) * radius - 5.5;
    }

    // F2: 3-Layer Multi-Cloud Quantum Wavefield
    {
      const layer = (i % 3) - 1;
      const gx = ((i % 64) / 63 - 0.5) * 24.0;
      const gz = (Math.floor(i / 64) / (count / 64) - 0.5) * 18.0;
      const ripple = Math.sin(gx * 0.45) * Math.cos(gz * 0.45) * 0.9;
      f2[i * 3] = gx;
      f2[i * 3 + 1] = layer * 3.1 + ripple;
      f2[i * 3 + 2] = gz - 6.0;
    }

    // F3: Relativistic Chronos Vortex Tunnel (camera flies down center!)
    {
      const z = 8.0 - t * 38.0;
      const twist = t * Math.PI * 18.0 + (i % 3) * ((Math.PI * 2) / 3);
      const tunnelR = 4.6 + Math.sin(t * Math.PI * 4.0) * 1.1 + seed * 0.9;
      f3[i * 3] = Math.cos(twist) * tunnelR;
      f3[i * 3 + 1] = Math.sin(twist) * tunnelR * 0.78;
      f3[i * 3 + 2] = z;
    }

    // F4: Calm Celestial Horizon Ring & Accretion Disk
    {
      const a = golden * i;
      const r = 5.2 + Math.pow(seed, 0.65) * 10.5;
      f4[i * 3] = Math.cos(a) * r;
      f4[i * 3 + 1] = Math.sin(a * 2.0) * 0.65 - 1.2;
      f4[i * 3 + 2] = Math.sin(a) * r * 0.65 - 5.0;
    }
  }

  return { f0, f1, f2, f3, f4, seeds, colors };
}

export default function CosmicUniverseEngine() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();
  const paused = useUniverseMotionPaused();
  const [initFailed, setInitFailed] = useState(false);

  const quality = hydrated ? detectWebGLQuality() : "medium";
  const fallbackMode = initFailed || (hydrated && quality === "fallback");

  const isDarkRef = useRef(true);
  const pausedRef = useRef(paused);

  useEffect(() => {
    isDarkRef.current = resolvedTheme !== "light";
  }, [resolvedTheme]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (!hydrated || !mountRef.current || quality === "fallback") return;

    const container = mountRef.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality === "high",
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      });
    } catch {
      queueMicrotask(() => setInitFailed(true));
      return;
    }

    const applySize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, quality === "high" ? 2 : 1.35);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      return dpr;
    };

    const initialDpr = applySize();
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      140
    );
    camera.position.set(0, 0.4, 15.5);

    // =========================================================================
    // 1. 4,200-Particle Scroll-Morphing Quantum Field
    // =========================================================================
    const count = quality === "high" ? 4200 : 2200;
    const { f0, f1, f2, f3, f4, seeds, colors } = buildQuantumFormations(count);

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(f0, 3));
    pGeo.setAttribute("aForm1", new THREE.BufferAttribute(f1, 3));
    pGeo.setAttribute("aForm2", new THREE.BufferAttribute(f2, 3));
    pGeo.setAttribute("aForm3", new THREE.BufferAttribute(f3, 3));
    pGeo.setAttribute("aForm4", new THREE.BufferAttribute(f4, 3));
    pGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    pGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const pUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uWarp: { value: 0 },
      uPixelRatio: { value: initialDpr },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uIsDark: { value: isDarkRef.current ? 1.0 : 0.0 },
    };

    const pMat = new THREE.ShaderMaterial({
      vertexShader: QUANTUM_PARTICLE_VERT,
      fragmentShader: QUANTUM_PARTICLE_FRAG,
      uniforms: pUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const quantumPoints = new THREE.Points(pGeo, pMat);
    scene.add(quantumPoints);

    // =========================================================================
    // 2. Iridescent Liquid-Silk Topographic Wave Horizon
    // =========================================================================
    const silkGeo = new THREE.PlaneGeometry(
      52,
      36,
      quality === "high" ? 96 : 56,
      quality === "high" ? 72 : 42
    );
    const silkUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uIsDark: { value: isDarkRef.current ? 1.0 : 0.0 },
    };
    const silkMat = new THREE.ShaderMaterial({
      vertexShader: SILK_RIBBON_VERT,
      fragmentShader: SILK_RIBBON_FRAG,
      uniforms: silkUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.rotation.x = -1.12;
    silkMesh.position.set(0, -4.6, -5.0);
    scene.add(silkMesh);

    // =========================================================================
    // 3. Precision Hairline Aerospace Calibration Rings (0.012 razor-thin!)
    // =========================================================================
    const gyroGroup = new THREE.Group();
    gyroGroup.position.set(2.4, 0.2, -4.0);
    scene.add(gyroGroup);

    const makeHairlineRing = (radius: number, color: string, opacity: number) =>
      new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.014, 12, 160),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity,
          depthWrite: false,
        })
      );

    const ring1 = makeHairlineRing(6.35, "#22d3ee", 0.24);
    ring1.rotation.set(1.12, 0.2, 0);
    const ring2 = makeHairlineRing(7.45, "#a78bfa", 0.18);
    ring2.rotation.set(-0.72, 0.55, 0.2);
    const ring3 = makeHairlineRing(8.6, "#10b981", 0.14);
    ring3.rotation.set(0.35, -0.82, 0);
    gyroGroup.add(ring1, ring2, ring3);

    // 72 Precision Degree Calibration Ticks along Ring 1
    const tickCount = 72;
    const tickGeo = new THREE.BoxGeometry(0.14, 0.014, 0.014);
    const tickMat = new THREE.MeshBasicMaterial({
      color: "#22d3ee",
      transparent: true,
      opacity: 0.38,
    });
    const ticks = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 6.35, Math.sin(a) * 6.35, 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.set(i % 6 === 0 ? 2.1 : 0.9, 1, 1);
      dummy.updateMatrix();
      ticks.setMatrixAt(i, dummy.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    ring1.add(ticks);

    // =========================================================================
    // 4. Scroll-Velocity Relativistic Warp Filaments
    // =========================================================================
    const streakCount = quality === "high" ? 140 : 64;
    const streakArr = new Float32Array(streakCount * 6);
    for (let i = 0; i < streakCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 4.5 + Math.random() * 14.0;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r * 0.68;
      const z = 12 - Math.random() * 34;
      streakArr[i * 6] = x;
      streakArr[i * 6 + 1] = y;
      streakArr[i * 6 + 2] = z;
      streakArr[i * 6 + 3] = x;
      streakArr[i * 6 + 4] = y;
      streakArr[i * 6 + 5] = z - 2.2;
    }
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute("position", new THREE.BufferAttribute(streakArr, 3));
    const streakMat = new THREE.LineBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const warpLines = new THREE.LineSegments(streakGeo, streakMat);
    scene.add(warpLines);

    let lastW = window.innerWidth;
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Avoid WebGL flicker from mobile browser URL bar show/hide height shifts
      if (Math.abs(w - lastW) < 2 && w < 1024) return;
      lastW = w;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const dpr = applySize();
      pUniforms.uPixelRatio.value = dpr;
    };
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let smoothScroll = universeScrollState.targetProgress;
    let smoothWarp = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let themeBlend = isDarkRef.current ? 1.0 : 0.0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const isPaused = pausedRef.current;
      if (!isPaused) elapsed += dt;

      // Smooth theme cross-fade
      const targetDark = isDarkRef.current ? 1.0 : 0.0;
      themeBlend += (targetDark - themeBlend) * (1 - Math.exp(-6 * dt));
      pUniforms.uIsDark.value = themeBlend;
      silkUniforms.uIsDark.value = themeBlend;

      // Smooth damped scroll progress & velocity warp
      const prevScroll = smoothScroll;
      smoothScroll +=
        (universeScrollState.targetProgress - smoothScroll) *
        (1 - Math.exp(-(isPaused ? 14 : 6.0) * dt));
      universeScrollState.progress = smoothScroll;

      const speed = Math.abs(smoothScroll - prevScroll) / dt;
      const portalBoost =
        universeScrollState.heroPortalProgress > 0.35 && universeScrollState.heroPortalProgress < 0.99
          ? Math.sin(((universeScrollState.heroPortalProgress - 0.35) / 0.65) * Math.PI) * 0.85
          : 0;
      const targetWarp = isPaused ? 0 : Math.min(1.0, speed * 7.0 + portalBoost);
      smoothWarp += (targetWarp - smoothWarp) * (1 - Math.exp(-8 * dt));

      const ptrTx = isPaused ? 0 : universeScrollState.pointerX;
      const ptrTy = isPaused ? 0 : universeScrollState.pointerY;
      smoothPtrX += (ptrTx - smoothPtrX) * (1 - Math.exp(-4.5 * dt));
      smoothPtrY += (ptrTy - smoothPtrY) * (1 - Math.exp(-4.5 * dt));

      // Scroll-choreographed 3D camera sweep & Hero portal forward dive
      const portalZoom = THREE.MathUtils.smoothstep(universeScrollState.heroPortalProgress, 0.42, 0.98);
      const camX = Math.sin(smoothScroll * Math.PI * 2.0) * 1.65 + smoothPtrX * 0.65;
      const camY = 0.4 + Math.cos(smoothScroll * Math.PI * 1.5) * 0.55 + smoothPtrY * 0.42;
      const camZ = 15.5 - portalZoom * 4.2 - Math.sin(smoothScroll * Math.PI) * 3.0;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(smoothPtrX * 0.3, -0.2 + smoothPtrY * 0.2, -5.0);
      camera.rotation.z = -smoothPtrX * 0.02 + Math.sin(smoothScroll * Math.PI * 3.0) * 0.025;

      // Gyroscope rings glide laterally & rotate smoothly with scroll + time
      gyroGroup.position.x = THREE.MathUtils.lerp(2.4, -1.8, Math.sin(smoothScroll * Math.PI));
      gyroGroup.position.y = 0.2 - smoothScroll * 0.8;
      ring1.rotation.z = elapsed * 0.09 + smoothScroll * 2.4;
      ring2.rotation.z = -elapsed * 0.12 - smoothScroll * 1.8;
      ring3.rotation.z = elapsed * 0.07 + smoothScroll * 1.5;

      pUniforms.uTime.value = elapsed;
      pUniforms.uScroll.value = smoothScroll;
      pUniforms.uWarp.value = smoothWarp;
      pUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);

      silkUniforms.uTime.value = elapsed;
      silkUniforms.uScroll.value = smoothScroll;
      silkUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);

      streakMat.opacity = smoothWarp * THREE.MathUtils.lerp(0.2, 0.52, themeBlend);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hydrated, quality]);

  if (!hydrated) return null;

  if (fallbackMode) {
    return (
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_75%_20%,rgba(8,145,178,0.12),transparent_65%),radial-gradient(ellipse_75%_55%_at_20%_85%,rgba(139,92,246,0.10),transparent_65%)]" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
