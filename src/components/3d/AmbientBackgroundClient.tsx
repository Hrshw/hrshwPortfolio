"use client";

import dynamic from "next/dynamic";

const AmbientFlowBackground = dynamic(
  () => import("@/components/3d/AmbientFlowBackground"),
  { ssr: false }
);

export default function AmbientBackgroundClient() {
  return <AmbientFlowBackground />;
}
