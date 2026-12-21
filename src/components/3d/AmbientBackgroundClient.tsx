"use client";

import dynamic from "next/dynamic";
import SmoothScrollProvider from "@/components/3d/SmoothScrollProvider";
import GsapCursorAura from "@/components/ui/GsapCursorAura";
import CinematicBootCurtain from "@/components/ui/CinematicBootCurtain";

const CosmicUniverseEngine = dynamic(
  () => import("@/components/3d/CosmicUniverseEngine"),
  { ssr: false }
);

export default function AmbientBackgroundClient() {
  return (
    <>
      <CinematicBootCurtain />
      <SmoothScrollProvider />
      <CosmicUniverseEngine />
      <GsapCursorAura />
    </>
  );
}
