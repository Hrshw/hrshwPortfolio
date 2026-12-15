"use client";

import dynamic from "next/dynamic";
import SmoothScrollProvider from "@/components/3d/SmoothScrollProvider";

const CosmicUniverseEngine = dynamic(
  () => import("@/components/3d/CosmicUniverseEngine"),
  { ssr: false }
);

export default function AmbientBackgroundClient() {
  return (
    <>
      <SmoothScrollProvider />
      <CosmicUniverseEngine />
    </>
  );
}
