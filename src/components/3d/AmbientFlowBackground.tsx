"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";
import { useHydrated } from "@/components/ui/WebGLErrorBoundary";

// ============================================================================
// Minimalist Luxury 3D Liquid-Silk Horizon Shader (Stripe / Linear restraint)
// Wide, calm, low-frequency iridescent silk waves with whisper-fine contours —
// never busy tangled scribbles, never fights foreground typography!
// ============================================================================
const SILK_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vElevation;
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

  // Calm, wide, sculptural low-frequency ocean-silk waves
  float waveHeight(vec2 p) {
    float t = uTime * 0.14;
    float s = uScroll * 1.9;
    float macro = snoise(vec3(p * 0.11 + vec2(t * 0.28, s * 0.25), t * 0.16));
    float swell = sin(p.x * 0.18 + p.y * 0.12 + t * 0.45 + s) * 0.75;
    float detail = snoise(vec3(p * 0.21 - vec2(t * 0.15, 0.0), t * 0.12)) * 0.28;
    float mouseSoft = exp(-length(p * 0.12 - uMouse * 1.2) * 1.4) * 0.3;
    return macro * 1.35 + swell + detail + mouseSoft;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = waveHeight(pos.xy);
    pos.z += h;

    float eps = 0.12;
    float hx = waveHeight(pos.xy + vec2(eps, 0.0));
    float hy = waveHeight(pos.xy + vec2(0.0, eps));
    vec3 calcNormal = normalize(cross(
      normalize(vec3(eps, 0.0, hx - h)),
      normalize(vec3(0.0, eps, hy - h))
    ));

    vElevation = h;
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * calcNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SILK_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uIsDark;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vElevation;
  varying vec2 vUv;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(abs(dot(N, V)), 0.0, 1.0);
    float fresnel = pow(1.0 - NdotV, 2.6);

    // Evolving restrained architectural palette
    vec3 cCyan = vec3(0.13, 0.82, 0.93);
    vec3 cViolet = vec3(0.55, 0.45, 0.96);
    vec3 cEmerald = vec3(0.06, 0.72, 0.50);

    float scrollPhase = fract(uScroll * 1.15);
    vec3 accentA = mix(cCyan, cEmerald, sin(scrollPhase * 3.14159));
    vec3 accentB = mix(cViolet, cCyan, 0.5 + 0.5 * cos(scrollPhase * 6.28318));
    vec3 irid = mix(accentA, accentB, 0.5 + 0.5 * sin(vUv.x * 3.2 + vElevation * 0.9 + uTime * 0.15));

    vec3 L1 = normalize(vec3(3.0, 5.0, 6.0));
    vec3 H1 = normalize(L1 + V);
    float spec = pow(max(dot(N, H1), 0.0), 48.0);
    float diff = max(dot(N, L1), 0.0);

    // Wide, calm architectural contour lines (sparse & refined — NOT busy topo spaghetti!)
    float contourPhase = vElevation * 1.45 - uTime * 0.14;
    float f = abs(fract(contourPhase) - 0.5);
    float fw = max(fwidth(contourPhase), 0.012);
    float line = 1.0 - smoothstep(0.014, 0.014 + fw * 1.35, f);
    float softGlow = exp(-f * 14.0) * 0.22;

    // Dark Mode: Velvet obsidian liquid silk with subtle luminous ridges
    vec3 darkSilk = vec3(0.012, 0.016, 0.028) * (0.45 + diff * 0.55);
    darkSilk += irid * fresnel * 0.34;
    darkSilk += mix(vec3(1.0), irid, 0.5) * spec * 0.28;
    darkSilk += irid * (line * 0.46 + softGlow * 0.24);

    // Light Mode: Whisper-delicate pearlescent architectural wave lines
    vec3 lightAccent = mix(vec3(0.04, 0.52, 0.68), vec3(0.38, 0.35, 0.80), 0.5 + 0.5 * sin(vUv.x * 3.0 + vElevation));
    vec3 lightSilk = mix(vec3(0.89, 0.92, 0.96), lightAccent, clamp(line * 0.85 + fresnel * 0.32, 0.0, 1.0));

    vec3 col = mix(lightSilk, darkSilk, uIsDark);

    // Smooth peripheral fade + subtle center reading-corridor softening
    float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float edgeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
    float mask = edgeX * edgeY;

    // Keep text floating over the canvas 100% legible without needing boxes
    float darkAlpha = clamp((0.18 + line * 0.22 + fresnel * 0.12) * mask, 0.0, 0.36);
    float lightAlpha = clamp((0.02 + line * 0.16 + fresnel * 0.05) * mask, 0.0, 0.19);
    float alpha = mix(lightAlpha, darkAlpha, uIsDark);

    gl_FragColor = vec4(col, alpha);
  }
`;

export default function AmbientFlowBackground() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();
  const isDarkRef = useRef(true);

  useEffect(() => {
    isDarkRef.current = hydrated ? resolvedTheme !== "light" : true;
  }, [resolvedTheme, hydrated]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    camera.position.set(0, 0.5, 10.5);

    // Single sweeping sculptural silk plane (clean, calm, never chaotic)
    const silkGeo = new THREE.PlaneGeometry(26, 15, 128, 72);
    const silkUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uIsDark: { value: isDarkRef.current ? 1.0 : 0.0 },
    };
    const silkMat = new THREE.ShaderMaterial({
      uniforms: silkUniforms,
      vertexShader: SILK_VERTEX_SHADER,
      fragmentShader: SILK_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.rotation.set(-0.78, 0.14, -0.2);
    silkMesh.position.set(0.4, -0.8, -3.2);
    scene.add(silkMesh);

    let targetScroll = 0;
    let smoothScroll = 0;
    const targetMouse = new THREE.Vector2(0, 0);
    const smoothMouse = new THREE.Vector2(0, 0);

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onMouseMove = (e: MouseEvent) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", onResize);

    const timer = new THREE.Timer();
    let rafId = 0;
    let elapsed = 0;

    const animate = (timestamp: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.05);
      elapsed += dt;

      smoothScroll = THREE.MathUtils.damp(smoothScroll, targetScroll, 3.5, dt);
      smoothMouse.x = THREE.MathUtils.damp(smoothMouse.x, targetMouse.x, 3.0, dt);
      smoothMouse.y = THREE.MathUtils.damp(smoothMouse.y, targetMouse.y, 3.0, dt);

      silkUniforms.uTime.value = elapsed;
      silkUniforms.uScroll.value = smoothScroll;
      silkUniforms.uMouse.value.copy(smoothMouse);
      silkUniforms.uIsDark.value = THREE.MathUtils.damp(
        silkUniforms.uIsDark.value,
        isDarkRef.current ? 1.0 : 0.0,
        5,
        dt
      );

      silkMesh.rotation.z = -0.2 + smoothScroll * 0.5 + smoothMouse.x * 0.05;
      silkMesh.rotation.x = -0.78 + Math.sin(smoothScroll * Math.PI) * 0.22 + smoothMouse.y * 0.04;
      silkMesh.position.y = -0.8 + Math.cos(smoothScroll * Math.PI * 1.2) * 0.8;

      camera.position.x = smoothMouse.x * 0.32;
      camera.position.y = 0.5 + smoothMouse.y * 0.18;
      camera.lookAt(0, 0, -3.0);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      silkGeo.dispose();
      silkMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
    />
  );
}
