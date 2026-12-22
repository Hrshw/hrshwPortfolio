"use client";

import React, { useRef } from "react";
import { useTheme } from "next-themes";
import {
  engagementLabel,
  getCalLink,
  getCalUrl,
  type EngagementIntent,
} from "@/lib/booking";

export default function CalBookingTrigger({
  label,
  intent = "aws-audit",
  className = "",
  arrow = "→",
}: {
  label: string;
  intent?: EngagementIntent;
  className?: string;
  arrow?: string;
}) {
  const { resolvedTheme } = useTheme();
  const calTheme = resolvedTheme === "light" ? "light" : "dark";
  const calLink = getCalLink();
  const warmedRef = useRef(false);

  const prewarm = () => {
    if (warmedRef.current) return;
    warmedRef.current = true;
    import("@calcom/embed-react")
      .then(({ getCalApi }) => getCalApi({ namespace: "scope-call-modal" }))
      .then((cal) =>
        cal("ui", {
          theme: calTheme,
          hideEventTypeDetails: false,
          layout: "month_view",
        })
      )
      .catch(() => {
        /* Fallback handled on click */
      });
  };

  const handleOpen = async () => {
    try {
      const { getCalApi } = await import("@calcom/embed-react");
      const cal = await getCalApi({ namespace: "scope-call-modal" });
      cal("ui", {
        theme: calTheme,
        hideEventTypeDetails: false,
        layout: "month_view",
      });
      cal("modal", {
        calLink,
        config: {
          layout: "month_view",
          theme: calTheme,
          notes: `Scope: ${engagementLabel(intent)}`,
        },
      });
    } catch {
      window.open(getCalUrl(), "_blank", "noopener,noreferrer");
    }
  };

  return (
    <button
      type="button"
      onMouseEnter={prewarm}
      onFocus={prewarm}
      onClick={handleOpen}
      className={className}
    >
      <span>{label}</span>
      {arrow ? <span aria-hidden="true">{arrow}</span> : null}
    </button>
  );
}
